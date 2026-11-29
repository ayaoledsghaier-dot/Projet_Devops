
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    environment {
        IMAGE = 'edugest-auth'
        TAG = "build-${BUILD_NUMBER}"
        CONTAINER = "edugest-auth-test-${BUILD_NUMBER}"
        PORT = '8085'
        BASE_URL = 'http://localhost:8085'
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

                    docker --version
                    if errorlevel 1 exit /b 1

                    docker info > nul
                    if errorlevel 1 exit /b 1

                    git --version
                    if errorlevel 1 exit /b 1

                    if not exist index.html exit /b 1
                    if not exist register.html exit /b 1
                    if not exist js/auth.js exit /b 1
                    if not exist js/register.js exit /b 1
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
                bat 'docker build -t %IMAGE%:%TAG% .'
            }
        }

        // ==========================================
        // 4. DEMARRAGE DU CONTENEUR
        // ==========================================

        stage('Run Docker') {
            steps {
                bat '''
                    docker run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:%TAG%
                '''
            }
        }

        // ==========================================
        // 5. SMOKE TEST AUTHENTIFICATION
        // ==========================================

        stage('Smoke Test') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"

                    $script:passed = 0
                    $script:failed = 0

                    "SMOKE TEST - FEATURE AUTH" |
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

                    # Attendre le demarrage de Nginx

                    for ($i = 0; $i -lt 10; $i++) {
                        try {
                            $null = Invoke-WebRequest `
                                -Uri $baseUrl `
                                -UseBasicParsing `
                                -TimeoutSec 3

                            break
                        }
                        catch {
                            Start-Sleep -Seconds 2
                        }
                    }

                    # ------------------------------
                    # TESTS LOGIN
                    # ------------------------------

                    Write-Host "===== LOGIN ====="
                    Add-Content $report "===== LOGIN ====="

                    $login = RecupererPage "index.html"

                    Tester "Formulaire Login" `
                        ($login -match 'id="lf"')

                    Tester "Champ identifiant Login" `
                        ($login -match 'id="u"')

                    Tester "Champ mot de passe Login" `
                        ($login -match 'id="p"')

                    Tester "Bouton afficher mot de passe" `
                        ($login -match 'id="togglePassword"')

                    Tester "Bouton reinitialiser" `
                        ($login -match 'id="resetForm"')

                    Tester "Zone message erreur" `
                        ($login -match 'id="err"')

                    Tester "Lien vers inscription" `
                        ($login -match 'href="register.html"')

                    # ------------------------------
                    # TESTS REGISTER
                    # ------------------------------

                    Write-Host "===== REGISTER ====="
                    Add-Content $report "===== REGISTER ====="

                    $register = RecupererPage "register.html"

                    Tester "Formulaire Register" `
                        ($register -match 'id="rf"')

                    Tester "Champ identifiant Register" `
                        ($register -match 'id="u"')

                    Tester "Champ mot de passe Register" `
                        ($register -match 'id="p"')

                    Tester "Confirmation mot de passe" `
                        ($register -match 'id="p2"')

                    Tester "Force du mot de passe" `
                        ($register -match 'id="strength"')

                    Tester "Bouton inscription" `
                        ($register -match 'id="btn"')

                    Tester "Lien vers connexion" `
                        ($register -match 'href="index.html"')

                    # ------------------------------
                    # TESTS DES RESSOURCES
                    # ------------------------------

                    Write-Host "===== RESSOURCES ====="
                    Add-Content $report "===== RESSOURCES ====="

                    $null = RecupererPage "js/auth.js"
                    $null = RecupererPage "js/register.js"
                    $null = RecupererPage "css/style.css"
                    $null = RecupererPage "dashboard.html"

                    # ------------------------------
                    # RESULTAT FINAL
                    # ------------------------------

                    $total = $passed + $failed

                    $resultats = @(
                        "===== RESULTAT FINAL ====="
                        "Tests reussis : $passed"
                        "Tests echoues : $failed"
                        "Total : $total"
                    )

                    foreach ($ligne in $resultats) {
                        Write-Host $ligne
                        Add-Content $report $ligne
                    }

                    if ($failed -gt 0) {
                        Add-Content $report "SMOKE TEST AUTH : FAILED"
                        exit 1
                    }

                    Add-Content $report "SMOKE TEST AUTH : PASSED"
                    Write-Host "SMOKE TEST AUTH : PASSED"
                    exit 0
                '''
            }
        }

        // ==========================================
        // 6. ARCHIVAGE DES RESULTATS
        // ==========================================

        stage('Archive Artifacts') {
            steps {
                bat '''
                    echo Build: %BUILD_NUMBER% > artifacts/pipeline-report.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts/pipeline-report.txt
                    echo Feature: Authentification >> artifacts/pipeline-report.txt
                    echo Status: SUCCESS >> artifacts/pipeline-report.txt
                '''
            }
        }
    }

    // ==========================================
    // NETTOYAGE ET RESULTAT DU PIPELINE
    // ==========================================

    post {
        always {
            bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'

            archiveArtifacts artifacts: 'artifacts/**',
                allowEmptyArchive: true,
                fingerprint: true
        }

        success {
            echo 'Smoke Test Authentification : SUCCESS'
        }

        failure {
            echo 'Smoke Test Authentification : FAILURE'
        }
    }
}
