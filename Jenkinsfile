
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
        timeout(time: 15, unit: 'MINUTES')
    }

    environment {
        IMAGE = 'docker.io/ayasghier/edugest-versionne'
        TAG = 'v1.0.0'
        VERSION = 'v1.0.0'

        CONTAINER = "edugest-v1-0-0-${env.BUILD_NUMBER}"

        PORT = '8087'
        BASE_URL = 'http://localhost:8087'

        PATH = "C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin;${env.PATH}"
    }

    stages {

        // ==========================================
        // 1. CHECKOUT
        // ==========================================

        stage('Checkout Tag v1.0.0') {
            steps {
                checkout scm

                echo "Build versionne : ${VERSION}"
                echo "Version : ${VERSION}"
                echo "Tag attendu : ${TAG}"
                echo "Branche : ${env.BRANCH_NAME}"

                bat '''
                    git rev-parse --short HEAD
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        // ==========================================
        // 2. SETUP
        // ==========================================

        stage('Setup') {
            steps {
                bat '''
                    @echo off

                    echo ===== SETUP =====

                    docker --version
                    if errorlevel 1 exit /b 1

                    docker info > nul
                    if errorlevel 1 exit /b 1

                    if not exist index.html (
                        echo ERREUR : index.html introuvable
                        exit /b 1
                    )

                    if not exist Dockerfile (
                        echo ERREUR : Dockerfile introuvable
                        exit /b 1
                    )

                    if exist artifacts rmdir /s /q artifacts

                    mkdir artifacts
                    mkdir artifacts\\release

                    echo Setup termine avec succes
                '''
            }
        }

        // ==========================================
        // 3. BUILD DOCKER IMAGE
        // ==========================================

        stage('Build Versionne v1.0.0') {
            steps {
                echo "Construction de l'image Docker ${VERSION}"

                bat '''
                    docker build -t %IMAGE%:%TAG% -t %IMAGE%:latest .

                    if errorlevel 1 exit /b 1

                    docker images %IMAGE%
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        // ==========================================
        // 4. RUN DOCKER
        // ==========================================

        stage('Run Docker') {
            steps {
                echo 'Demarrage du conteneur EduGest'

                bat '''
                    @echo off

                    docker rm -f %CONTAINER% 2>nul

                    docker run -d ^
                        --name %CONTAINER% ^
                        -p %PORT%:80 ^
                        %IMAGE%:%TAG%

                    if errorlevel 1 exit /b 1

                    docker ps
                '''
            }
        }

        // ==========================================
        // 5. SMOKE TEST
        // ==========================================

        stage('Smoke Test v1.0.0') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"

                    "SMOKE TEST - VERSION v1.0.0" |
                        Out-File $report -Encoding utf8

                    "Image : $($env:IMAGE):$($env:TAG)" |
                        Add-Content $report

                    "Build : $env:BUILD_NUMBER" |
                        Add-Content $report

                    # Verification du demarrage du serveur

                    $ready = $false

                    for ($i = 0; $i -lt 10; $i++) {
                        try {
                            $response = Invoke-WebRequest `
                                -Uri $baseUrl `
                                -UseBasicParsing `
                                -TimeoutSec 3

                            if ($response.StatusCode -eq 200) {
                                $ready = $true
                                break
                            }
                        }
                        catch {
                            Start-Sleep -Seconds 2
                        }
                    }

                    if (-not $ready) {
                        "[FAIL] Serveur HTTP indisponible" |
                            Add-Content $report

                        exit 1
                    }

                    "[PASS] Serveur HTTP disponible" |
                        Add-Content $report

                    # Test 1 : index.html

                    try {
                        $r = Invoke-WebRequest `
                            -Uri "$baseUrl/index.html" `
                            -UseBasicParsing `
                            -TimeoutSec 10

                        if ($r.StatusCode -ne 200) {
                            throw "index.html non accessible"
                        }

                        "[PASS] index.html - HTTP 200" |
                            Add-Content $report

                        Write-Host "[PASS] index.html"
                    }
                    catch {
                        "[FAIL] index.html" |
                            Add-Content $report

                        exit 1
                    }

                    # Test 2 : register.html

                    try {
                        $r2 = Invoke-WebRequest `
                            -Uri "$baseUrl/register.html" `
                            -UseBasicParsing `
                            -TimeoutSec 10

                        if ($r2.StatusCode -ne 200) {
                            throw "register.html non accessible"
                        }

                        "[PASS] register.html - HTTP 200" |
                            Add-Content $report

                        Write-Host "[PASS] register.html"
                    }
                    catch {
                        "[FAIL] register.html" |
                            Add-Content $report

                        exit 1
                    }

                    # Resultat final

                    "[PASS] SMOKE TEST VERSION v1.0.0" |
                        Add-Content $report

                    Write-Host "SMOKE TEST VERSION v1.0.0 : PASSED"
                '''
            }
        }

        // ==========================================
        // 6. ARCHIVAGE DES ARTEFACTS
        // ==========================================

        stage('Archivage Artefacts - Release v1.0.0') {
            steps {
                bat '''
                    @echo off

                    echo Version: v1.0.0 > artifacts\\release\\version.txt
                    echo Tag Git: v1.0.0 >> artifacts\\release\\version.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% >> artifacts\\release\\version.txt
                    echo Branche: %BRANCH_NAME% >> artifacts\\release\\version.txt
                    echo Date: %DATE% %TIME% >> artifacts\\release\\version.txt

                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Version: v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Push: En attente >> artifacts\\pipeline-report.txt
                '''
            }
        }

        // ==========================================
        // 7. PUSH TO DOCKER HUB
        // ==========================================

        stage('Push Image v1.0.0') {
            steps {
                echo 'Authentification et publication sur Docker Hub'

                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds-v3',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {

                    bat '''
                        @echo off

                        echo ===== DOCKER LOGIN =====

                        echo %DOCKER_PASS% | docker login ^
                            -u %DOCKER_USER% ^
                            --password-stdin

                        if errorlevel 1 (
                            echo ERREUR : Docker Login echoue
                            exit /b 1
                        )

                        echo ===== PUSH VERSION v1.0.0 =====

                        docker push %IMAGE%:%TAG%

                        if errorlevel 1 (
                            echo ERREUR : Push v1.0.0 echoue
                            exit /b 1
                        )

                        echo ===== PUSH LATEST =====

                        docker push %IMAGE%:latest

                        if errorlevel 1 (
                            echo ERREUR : Push latest echoue
                            exit /b 1
                        )

                        echo ===== PUSH TERMINE =====
                    '''
                }
            }
        }

        // ==========================================
        // 8. CLEANUP
        // ==========================================

        stage('Cleanup') {
            steps {
                echo 'Nettoyage des ressources Docker'

                bat '''
                    @echo off

                    docker rm -f %CONTAINER% 2>nul

                    docker rmi %IMAGE%:%TAG% 2>nul
                    docker rmi %IMAGE%:latest 2>nul

                    echo Nettoyage termine
                '''
            }
        }
    }

    // ==========================================
    // POST ACTIONS
    // ==========================================

    post {

        always {
            echo 'Nettoyage final et archivage'

            bat '''
                @echo off

                docker rm -f %CONTAINER% 2>nul

                docker logout 2>nul

                if not exist artifacts mkdir artifacts

                if "%BUILD_NUMBER%"=="" exit /b 0
            '''

            archiveArtifacts(
                artifacts: 'artifacts/**',
                allowEmptyArchive: true,
                fingerprint: true
            )
        }

        success {
            echo 'BUILD VERSIONNE v1.0.0 : SUCCESS'
            echo 'Docker Hub Push : SUCCESS'
            echo 'Smoke Tests : PASSED'
        }

        failure {
            echo 'BUILD VERSIONNE v1.0.0 : FAILURE'
            echo 'Verifier le Jenkins Console Output'
        }

        aborted {
            echo 'BUILD VERSIONNE v1.0.0 : ABORTED'
        }
    }
}
