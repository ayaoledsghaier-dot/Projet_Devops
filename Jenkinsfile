pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    environment {
        IMAGE = 'ayasghier/ecole-privee'
        TAG = "build-${BUILD_NUMBER}"
        CONTAINER = "monapp_test-${BUILD_NUMBER}"
        PORT = '8085'
        BASE_URL = 'http://localhost:8085'
        DOCKER = '"C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe"'
    }

    stages {

        // ==========================================
        // 1. RECUPERATION DU PROJET
        // ==========================================

        stage('Checkout') {
            steps {
                checkout scm
                echo 'Projet GitHub recupere avec succes'
            }
        }

        // ==========================================
        // 2. VERIFICATION DE L'ENVIRONNEMENT
        // ==========================================

        stage('Setup') {
            steps {
                bat '''
                    @echo off

                    %DOCKER% --version
                    if errorlevel 1 exit /b 1

                    %DOCKER% info > nul
                    if errorlevel 1 exit /b 1

                    git --version
                    if errorlevel 1 exit /b 1

                    if not exist index.html exit /b 1
                    if not exist Dockerfile exit /b 1

                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                '''
            }
        }

        // ==========================================
        // 3. CONSTRUCTION DE L'IMAGE DOCKER
        // ==========================================

        stage('Build') {
            steps {
                bat '%DOCKER% build -t %IMAGE%:%TAG% .'
            }
        }

        // ==========================================
        // 4. DEMARRAGE DU CONTENEUR
        // ==========================================

        stage('Run Docker') {
            steps {
                bat '''
                    %DOCKER% rm -f %CONTAINER% 2>nul || exit /b 0
                    %DOCKER% run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:%TAG%
                '''
            }
        }

        // ==========================================
        // 5. SMOKE TEST - ECOLE PRIVEE
        // ==========================================

        stage('Smoke Test') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"

                    $script:passed = 0
                    $script:failed = 0

                    "SMOKE TEST - ECOLE PRIVEE" |
                        Out-File $report

                    function Tester {
                        param(
                            [string]$nom,
                            [bool]$condition
                        )

                        if ($condition) {
                            $message = "[PASS] $nom"
                            $script:passed++
                        }
                        else {
                            $message = "[FAIL] $nom"
                            $script:failed++
                        }

                        Write-Host $message
                        Add-Content $report $message
                    }

                    function RecupererPage {
                        param([string]$chemin)

                        try {
                            $response = Invoke-WebRequest `
                                -Uri "$baseUrl/$chemin" `
                                -UseBasicParsing `
                                -TimeoutSec 10

                            Tester "HTTP 200 : $chemin" `
                                ($response.StatusCode -eq 200)

                            return $response.Content
                        }
                        catch {
                            Tester "HTTP 200 : $chemin" $false
                            return ""
                        }
                    }

                    Start-Sleep -Seconds 5

                    $index = RecupererPage "index.html"
                    Tester "Page index contient du contenu" ($index.Length -gt 100)

                    Add-Content $report ""
                    Add-Content $report "PASSED: $script:passed"
                    Add-Content $report "FAILED: $script:failed"

                    if ($script:failed -gt 0) { exit 1 }
                '''
            }
        }

        // ==========================================
        // 6. PUSH DOCKER HUB
        // ==========================================

        stage('Push Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_PASS'
                    )
                ]) {
                    bat '''
                        echo %DOCKERHUB_PASS% | %DOCKER% login -u %DOCKERHUB_USER% --password-stdin

                        %DOCKER% tag %IMAGE%:%TAG% %IMAGE%:latest

                        %DOCKER% push %IMAGE%:%TAG%
                        %DOCKER% push %IMAGE%:latest

                        %DOCKER% logout
                    '''
                }
            }
        }

        // ==========================================
        // 7. ARCHIVAGE
        // ==========================================

        stage('Archive Artifacts') {
            steps {
                bat '''
                    echo Build: %BUILD_NUMBER% > artifacts/pipeline-report.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts/pipeline-report.txt
                    echo Status: Build and Push >> artifacts/pipeline-report.txt
                '''

                archiveArtifacts artifacts: 'artifacts/**',
                    fingerprint: true
            }
        }

        // ==========================================
        // 8. NETTOYAGE
        // ==========================================

        stage('Cleanup') {
            steps {
                bat '%DOCKER% rm -f %CONTAINER% 2>nul || exit /b 0'
            }
        }
    }

    post {
        always {
            bat '%DOCKER% rm -f %CONTAINER% 2>nul || exit /b 0'
            archiveArtifacts artifacts: 'artifacts/**',
                allowEmptyArchive: true
        }

        success {
            echo 'Build + Test + Push OK'
        }

        failure {
            echo 'Build / Tests / Push KO'
        }
    }
}