pipeline {
    agent any

    environment {
        BaseUrl = "http://localhost:8085"
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-creds')
    }

    stages {
        stage('Checkout') {
            steps {
                echo "Checkout branch feature/eleve"
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo "Build projet eleves..."
                powershell 'npm install'
                powershell 'npm run build'
            }
        }

        stage('Test') {
            steps {
                echo "Test API: ${env.BaseUrl}"
                powershell 'npm test'
            }
        }

        stage('Deploy') {
            steps {
                echo "Deploy vers ${env.BaseUrl}"
                powershell 'echo Deploy OK'
            }
        }
    }

    post {
        success {
            echo "Build najah ✅"
        }
        failure {
            echo "Build ti7 ❌"
        }
    }
}
