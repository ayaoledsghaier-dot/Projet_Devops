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
        BaseUrl = "http://localhost:8085"
        DOCKER_IMAGE = "ayaoledsghaier/eleves"
        CONTAINER = "eleves-test-${BUILD_NUMBER}"
        PORT = '8085'
    }

    stages {
        stage('Checkout - Feature Eleve') {
            steps {
                checkout scm
                echo "Test feature/eleve"
                bat '''
                    @echo off
                    git rev-parse --short HEAD
                    git branch --show-current
                '''
            }
        }

        stage('Setup - Verification') {
            steps {
                bat '''
                    @echo off
                    docker --version
                    if errorlevel 1 exit /b 1
                    if not exist Dockerfile exit /b 1
                    if not exist index.html exit /b 1
                    echo === Pages ===
                    if exist pages dir /b pages\\*.html
                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                '''
            }
        }

        stage('Build - Eleve') {
            steps {
                echo "Build projet eleve..."
                bat 'docker build -t %DOCKER_IMAGE%:latest .'
                bat 'docker images %DOCKER_IMAGE%:latest'
            }
        }

        stage('Run App - Eleve') {
            steps {
                echo "Lancement app eleve..."
                bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
                bat 'docker run -d --name %CONTAINER% -p %PORT%:80 %DOCKER_IMAGE%:latest'
                powershell 'Start-Sleep -Seconds 10'
            }
        }

        stage('Smoke Test - Eleve') {
            steps {
                echo "Smoke Test feature eleve sur ${env.BaseUrl}"
                powershell '''
                    $ErrorActionPreference = "Stop"
                    $baseUrl = $env:BaseUrl

                    # Attente serveur
                    for ($i=0; $i -lt 10; $i++) {
                        try {
                            $null = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing -TimeoutSec 3
                            break
                        } catch { Start-Sleep -Seconds 2 }
                    }

                    # 1. Page principale
                    $res = Invoke-WebRequest -Uri "$baseUrl/" -UseBasicParsing -TimeoutSec 10
                    if ($res.StatusCode -ne 200) { throw "Site ma5demch, Status: $($res.StatusCode)" }
                    Write-Host "Site eleve ye5dem - 200 OK"
                    Write-Host "Page size: $($res.Content.Length) caracteres"

                    # 2. Page Eleves - el feature b thabet
                    $eleve = Invoke-WebRequest -Uri "$baseUrl/pages/eleves.html" -UseBasicParsing -TimeoutSec 10
                    if ($eleve.StatusCode -ne 200) { throw "Page eleves ma5demch" }
                    Write-Host "Page eleves.html - 200 OK - $($eleve.Content.Length) caracteres"

                    # 3. Thabet el formulaire mta3 eleve mawjoud
                    if ($eleve.Content -match 'eleve' -or $eleve.Content -match 'Eleve' -or $eleve.Content -match 'Nom') {
                        Write-Host "Formulaire Eleve mawjoud"
                    } else {
                        Write-Host "Attention : contenu Eleve mouch wadhah"
                    }

                    Write-Host "SMOKE TEST ELEVE : PASSED"
                '''
            }
        }

        stage('Archive Rapport - Eleve') {
            steps {
                bat '''
                    @echo off
                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report-eleve.txt
                    echo Image: %DOCKER_IMAGE%:latest >> artifacts\\pipeline-report-eleve.txt
                    echo Branche: feature/eleve >> artifacts\\pipeline-report-eleve.txt
                    echo Port: %PORT% >> artifacts\\pipeline-report-eleve.txt
                    echo Resultat: SUCCESS >> artifacts\\pipeline-report-eleve.txt
                '''
            }
        }
    }

    post {
        always {
            echo "Nettoyage..."
            bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
            archiveArtifacts artifacts: 'artifacts/**', allowEmptyArchive: true, fingerprint: true
        }
        success {
            echo "SMOKE TEST ELEVE NAJAH"
        }
        failure {
            echo "SMOKE TEST ELEVE TI7"
        }
    }
}
