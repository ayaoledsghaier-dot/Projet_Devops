pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        IMAGE = 'ayasghier/ecole-privee'
        TAG = "build-${BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo 'GitHub project downloaded'
            }
        }

        stage('Setup') {
            steps {
                bat '''
                    docker --version
                    git --version
                    if not exist index.html exit /b 1
                    if not exist artifacts mkdir artifacts
                '''
            }
        }

        stage('Docker Build') {
            steps {
                bat 'docker build -t %IMAGE%:%TAG% .'
            }
        }

        stage('Smoke Test') {
            steps {
                bat '''
                    docker rm -f monapp_test 2>nul

                    docker run -d --name monapp_test -p 8085:80 %IMAGE%:%TAG%

                    powershell -NoProfile -Command "Start-Sleep -Seconds 5; try { $r=Invoke-WebRequest 'http://localhost:8081' -UseBasicParsing; if ($r.StatusCode -eq 200) { 'PASSED' | Out-File artifacts/smoke-result.txt } else { throw 'HTTP error' } } catch { 'FAILED' | Out-File artifacts/smoke-result.txt; exit 1 }"
                '''
            }
        }

        stage('Push Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'ayasghier',
                        passwordVariable: 'dckr_pat_dWyp5PZAnDGFPNU-WbswC5z5iHA'
                    )
                ]) {
                    bat '''
                        echo %DOCKERHUB_PASS% | docker login -u %DOCKERHUB_USER% --password-stdin

                        docker tag %IMAGE%:%TAG% %IMAGE%:latest

                        docker push %IMAGE%:%TAG%
                        docker push %IMAGE%:latest

                        docker logout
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
                bat 'docker rm -f monapp_test 2>nul'
            }
        }
    }

    post {
        always {
            bat 'docker rm -f monapp_test 2>nul'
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
