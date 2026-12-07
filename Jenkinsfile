pipeline {
    agent any

    environment {
        BaseUrl = "http://localhost:8085"
        DOCKER_IMAGE = "ayaoledsghaier/eleves"
        PATH = "C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin;${env.PATH}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Test feature/eleve"
            }
        }

        stage('Build') {
            steps {
                echo "Build projet eleve..."
                powershell 'docker build -t "$($env:DOCKER_IMAGE):latest" .'
            }
        }

        stage('Run App') {
            steps {
                echo "Lancement app eleve..."
                powershell 'docker rm -f eleves-test; echo ok'
                powershell 'docker run -d --name eleves-test -p 8085:80 "$($env:DOCKER_IMAGE):latest"'
                powershell 'Start-Sleep -Seconds 10'
            }
        }

        stage('Smoke Test - Eleve') {
            steps {
                echo "Smoke Test feature eleve sur ${env.BaseUrl}"

                powershell '''
                    $res = Invoke-WebRequest -Uri "$env:BaseUrl/" -UseBasicParsing
                    if ($res.StatusCode -ne 200) { throw "Site ma5demch, Status: $($res.StatusCode)" }
                    echo "✅ Site eleve ye5dem - 200 OK"
                    echo "✅ Page size: $($res.Content.Length) caracteres"
                '''
            }
        }
    }

    post {
        always {
            echo "Nettoyage..."
            powershell 'docker rm -f eleves-test; echo ok'
        }
        success {
            echo "✅ SMOKE TEST ELEVE NAJAH"
        }
        failure {
            echo "❌ SMOKE TEST ELEVE TI7"
        }
    }
}
