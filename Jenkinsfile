pipeline {
    agent any

    environment {
        BaseUrl = "http://localhost:8085"
        DOCKER_IMAGE = "ayaoledsghaier/eleves"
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
                powershell 'docker build -t $env:DOCKER_IMAGE:latest .'
            }
        }

        stage('Run App') {
            steps {
                echo "Lancement app eleve..."
                powershell 'docker stop eleves-test; docker rm eleves-test; echo ok'
                powershell 'docker run -d --name eleves-test -p 8085:8085 $env:DOCKER_IMAGE:latest'
                powershell 'Start-Sleep -Seconds 15'
            }
        }

        stage('Smoke Test - Eleve') {
            steps {
                echo "Smoke Test feature eleve sur ${env.BaseUrl}"

                // 1. Test API te5dem wala le
                powershell '''
                    $res = Invoke-WebRequest -Uri "$env:BaseUrl/api/eleves" -UseBasicParsing
                    if ($res.StatusCode -ne 200) { throw "API eleve ma5demch, Status: $($res.StatusCode)" }
                    echo "✅ API eleve ye5dem - 200 OK"
                '''

                // 2. Test liste eleves mouch feragh
                powershell '''
                    $data = Invoke-RestMethod -Uri "$env:BaseUrl/api/eleves" -UseBasicParsing
                    if ($data.Count -eq 0) { throw "Smoke Test FAILED: liste eleves feragh" }
                    echo "✅ Smoke Test najah - $($data.Count) eleves mawjoudin"
                    echo $data | ConvertTo-Json
                '''

                // 3. Test ajout eleve
                powershell '''
                    $body = @{ nom="Test"; prenom="Smoke" } | ConvertTo-Json
                    $res = Invoke-WebRequest -Uri "$env:BaseUrl/api/eleves" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
                    if ($res.StatusCode -ne 201 -and $res.StatusCode -ne 200) { throw "Ajout eleve ma5demch" }
                    echo "✅ Ajout eleve ye5dem"
                '''
            }
        }
    }

    post {
        always {
            echo "Nettoyage..."
            powershell 'docker stop eleves-test; docker rm eleves-test; echo ok'
        }
        success {
            echo "✅ SMOKE TEST ELEVE NAJAH"
        }
        failure {
            echo "❌ SMOKE TEST ELEVE TI7"
        }
    }
}
