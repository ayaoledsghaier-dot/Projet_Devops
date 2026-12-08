pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
        timeout(time: 15, unit: 'MINUTES')
    }

    environment {
        PATH = "C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin;C:\\Program Files\\Docker\\Docker\\resources\\bin;${env.PATH}"
        IMAGE = 'docker.io/ayasghier/edugest-versionne'
        TAG = "${env.TAG_NAME ?: "v1.0.0"}"
        CONTAINER = "edugest-v1-0-0-${BUILD_NUMBER}"
        PORT = '8087'
        BASE_URL = 'http://localhost:8087'
        VERSION = "${env.TAG_NAME ?: "v1.0.0"}"
    }

    stages {
        stage('Checkout Tag v1.0.0') {
            steps {
                checkout scm
                echo "Build versionne : ${env.TAG_NAME}"
                echo "Version : ${VERSION}"
                echo "Tag attendu : v1.0.0"
                echo "Branche : ${env.BRANCH_NAME}"
                bat 'git rev-parse --short HEAD'
            }
        }

        stage('Setup') {
            steps {
                bat '''
                    @echo off
                    docker --version
                    if errorlevel 1 exit /b 1
                    if not exist index.html exit /b 1
                    if not exist Dockerfile exit /b 1
                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                    mkdir artifacts\\release
                '''
            }
        }

        stage('Build Versionne v1.0.0') {
            steps {
                bat 'docker build -t %IMAGE%:v1.0.0 -t %IMAGE%:latest .'
                bat 'docker images %IMAGE%:v1.0.0'
            }
        }

        stage('Run Docker') {
            steps {
                bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
                bat 'docker run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:v1.0.0'
            }
        }

        stage('Smoke Test v1.0.0') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"
                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"
                    "SMOKE TEST - VERSION v1.0.0" | Out-File $report
                    "Image : %IMAGE%:v1.0.0" | Add-Content $report
                    "Build : $env:BUILD_NUMBER" | Add-Content $report
                    for ($i=0; $i -lt 10; $i++) {
                        try {
                            $null = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing -TimeoutSec 3
                            break
                        } catch { Start-Sleep -Seconds 2 }
                    }
                    try {
                        $r = Invoke-WebRequest -Uri "$baseUrl/index.html" -UseBasicParsing -TimeoutSec 10
                        if ($r.StatusCode -eq 200) {
                            "[PASS] index.html - Version v1.0.0" | Add-Content $report
                            Write-Host "[PASS] index.html"
                        }
                    } catch {
                        "[FAIL] index.html" | Add-Content $report
                        exit 1
                    }
                    try {
                        $r2 = Invoke-WebRequest -Uri "$baseUrl/register.html" -UseBasicParsing -TimeoutSec 10
                        if ($r2.StatusCode -eq 200) {
                            "[PASS] register.html - Version v1.0.0" | Add-Content $report
                            Write-Host "[PASS] register.html"
                        }
                    } catch {
                        "[FAIL] register.html" | Add-Content $report
                        exit 1
                    }
                    "[PASS] SMOKE TEST VERSION v1.0.0" | Add-Content $report
                    Write-Host "SMOKE TEST VERSION v1.0.0 : PASSED"
                '''
            }
        }

        stage('Archivage Artefacts - Release v1.0.0') {
            steps {
                bat '''
                    echo Version: v1.0.0 > artifacts\\release\\version.txt
                    echo Tag Git: v1.0.0 >> artifacts\\release\\version.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% >> artifacts\\release\\version.txt
                    echo Branche: %BRANCH_NAME% >> artifacts\\release\\version.txt
                    echo Date: %DATE% %TIME% >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Version: v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Status: SUCCESS >> artifacts\\pipeline-report.txt
                '''
            }
        }

        
stage('Push Image v1.0.0') {
    steps {
        withCredentials([usernamePassword(
            credentialsId: 'dockerhub-creds-new',
            usernameVariable: 'DOCKER_USER',
            passwordVariable: 'DOCKER_PASS'
        )]) {
            powershell '''
                $ErrorActionPreference = "Stop"

                Write-Host "Connexion a Docker Hub..."

                $env:DOCKER_PASS | docker login `
                    --username $env:DOCKER_USER `
                    --password-stdin

                if ($LASTEXITCODE -ne 0) {
                    throw "Echec de connexion Docker Hub"
                }

                Write-Host "Connexion reussie"

                Write-Host "Push de v1.0.0..."
                docker push "$env:IMAGE`:v1.0.0"

                if ($LASTEXITCODE -ne 0) {
                    throw "Echec du Push v1.0.0"
                }

                Write-Host "Push de latest..."
                docker push "$env:IMAGE`:latest"

                if ($LASTEXITCODE -ne 0) {
                    throw "Echec du Push latest"
                }

                docker logout

                Write-Host "Push Docker Hub termine avec succes"
            '''
        }
    }
}


        stage('Cleanup') {
            steps {
                echo 'Cleanup - Nettoyage conteneur et image v1.0.0'
                bat '''
                    @echo off
                    docker rm -f %CONTAINER% 2>nul || echo Conteneur deja supprime
                    docker rmi %IMAGE%:v1.0.0 2>nul || echo Image v1.0.0 deja supprimee
                    docker rmi %IMAGE%:latest 2>nul || echo Image latest deja supprimee
                    echo Nettoyage termine - Port 8087 libre pour prochain build
                '''
            }
        }
    }

    post {
        always {
            bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
            archiveArtifacts artifacts: 'artifacts/**', allowEmptyArchive: true, fingerprint: true
        }
        success {
            echo "BUILD VERSIONNE v1.0.0 : SUCCESS"
        }
        failure {
            echo "BUILD VERSIONNE v1.0.0 : FAILURE"
        }
    }
}
