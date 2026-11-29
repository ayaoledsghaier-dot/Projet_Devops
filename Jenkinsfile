pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        IMAGE = 'ayasghier/ecole-privee'
        TAG = "build-${BUILD_NUMBER}"
        DOCKER = '"C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe"'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo '【entity-GitHub¦canonical_name=GitHub】 project downloaded'
            }
        }

        stage('Setup') {
            steps {
                bat '''
                    %DOCKER% --version
                    git --version
                    if not exist index.html exit /b 1
                    if not exist artifacts mkdir artifacts
                '''
            }
        }

        stage('Docker Build') {
            steps {
                bat '%DOCKER% build -t %IMAGE%:%TAG% .'
            }
        }

        stage('Smoke Test') {
            steps {
                bat '''
                    %DOCKER% rm -f monapp_test 2>nul || exit /b 0

                    %DOCKER% run -d --name monapp_test -p 8085:80 %IMAGE%:%TAG%

                    powershell -NoProfile -Command "Start-Sleep -Seconds 5; try { $r=Invoke-WebRequest 'http://localhost:8085' -UseBasicParsing; if ($r.StatusCode -eq 200) { 'PASSED' | Out-File artifacts/smoke-result.txt } else { throw 'HTTP error' } } catch { 'FAILED' | Out-File artifacts/smoke-result.txt; exit 1 }"
                '''
            }
        }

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

        stage('Cleanup') {
            steps {
                bat '%DOCKER% rm -f monapp_test 2>nul || exit /b 0'
            }
        }
    }

    post {
        always {
            bat '%DOCKER% rm -f monapp_test 2>nul || exit /b 0'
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