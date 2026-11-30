pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    environment {
        IMAGE = 'edugest-auth'
        // Si c'est un tag, on prend le tag, sinon build-XXX
        TAG = "${env.TAG_NAME ?: "build-${BUILD_NUMBER}"}"
        CONTAINER = "edugest-auth-${TAG}-${BUILD_NUMBER}"
        PORT = '8087'
        BASE_URL = 'http://localhost:8087'
        VERSION = "${env.TAG_NAME ?: "dev-${BUILD_NUMBER}"}"
    }

    stages {
        stage('Checkout Tag') {
            steps {
                checkout scm
                echo "Build versionne : ${env.TAG_NAME}"
                echo "Version : ${VERSION}"
                bat 'git describe --tags --always'
            }
        }

        stage('Setup') {
            steps {
                bat '''
                    @echo off
                    docker --version
                    if not exist index.html exit /b 1
                    if not exist Dockerfile exit /b 1
                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                    mkdir artifacts\\release
                '''
            }
        }

        stage('Build Versionne') {
            steps {
                // On build 2 tags en meme temps : v1.0.0 et latest
                bat 'docker build -t %IMAGE%:%TAG% -t %IMAGE%:latest .'
                bat 'docker images %IMAGE%:%TAG%'
            }
        }

        stage('Run Docker') {
            steps {
                bat 'docker run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:%TAG%'
            }
        }

        stage('Smoke Test') {
            steps {
                powershell '''
                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"
                    "SMOKE TEST - VERSION $env:VERSION" | Out-File $report
                    Start-Sleep -Seconds 3
                    try {
                        $r = Invoke-WebRequest -Uri "$baseUrl/index.html" -UseBasicParsing -TimeoutSec 10
                        if ($r.StatusCode -eq 200) { "[PASS] index.html - Version $env:VERSION" | Add-Content $report }
                    } catch { "[FAIL] index.html" | Add-Content $report; exit 1 }
                    try {
                        $r2 = Invoke-WebRequest -Uri "$baseUrl/register.html" -UseBasicParsing -TimeoutSec 10
                        if ($r2.StatusCode -eq 200) { "[PASS] register.html" | Add-Content $report }
                    } catch { "[FAIL] register.html" | Add-Content $report; exit 1 }
                    "[PASS] SMOKE TEST VERSION $env:VERSION" | Add-Content $report
                '''
            }
        }

        stage('Archivage Artefacts - Release') {
            steps {
                bat '''
                    echo Version: %VERSION% > artifacts\\release\\version.txt
                    echo Tag Git: %TAG% >> artifacts\\release\\version.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% >> artifacts\\release\\version.txt
                    echo Date: %DATE% %TIME% >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts\\pipeline-report.txt
                    echo Version: %VERSION% >> artifacts\\pipeline-report.txt
                    echo Status: SUCCESS >> artifacts\\pipeline-report.txt
                '''
            }
        }
    }

    post {
        always {
            bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
            // ICI C'EST L'ARCHIVAGE
            archiveArtifacts artifacts: 'artifacts/**', allowEmptyArchive: true, fingerprint: true
        }
        success { echo "BUILD VERSIONNE ${VERSION} : SUCCESS" }
        failure { echo "BUILD VERSIONNE ${VERSION} : FAILURE" }
    }
}