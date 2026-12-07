pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    environment {
        IMAGE = 'edugest-all-dev'
        TAG = "dev-${env.BUILD_NUMBER}"
        CONTAINER = "edugest-all-dev-${env.BUILD_NUMBER}"
        PORT = '8086'
        BASE_URL = 'http://localhost:8086'
        PATH = "C:\\Users\\ASUS LAPTOP\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin;${env.PATH}"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo 'Checkout DEV - Test toutes fonctionnalites'
            }
        }

        stage('Setup - Verif tous fichiers') {
            steps {
                bat '''
                    @echo off
                    docker --version
                    if errorlevel 1 exit /b 1
                    docker info > nul
                    if errorlevel 1 exit /b 1
                    if not exist Dockerfile exit /b 1
                    if not exist index.html exit /b 1
                    echo === Fichiers HTML trouves ===
                    dir /b *.html
                    echo === Fichiers JS ===
                    dir /b /s js\\*.js
                    echo === Fichiers CSS ===
                    dir /b /s css\\*.css
                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                '''
            }
        }

        stage('Build') {
            steps {
                bat 'docker build -t %IMAGE%:%TAG% .'
            }
        }

        stage('Run Docker') {
            steps {
                bat '''
                    docker rm -f %CONTAINER% 2>nul
                    docker run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:%TAG%
                '''
            }
        }

        stage('Smoke Test - TOUTES FONCTIONNALITES') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"
                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result-dev.txt"
                    $script:passed = 0
                    $script:failed = 0
                    "SMOKE TEST DEV - TOUTES FONCTIONNALITES" | Out-File $report
                    function Tester {
                        param([string]$nom, [bool]$condition)
                        if ($condition) { $message = "[PASS] $nom"; $script:passed++ }
                        else { $message = "[FAIL] $nom"; $script:failed++ }
                        Write-Host $message
                        Add-Content $report $message
                    }
                    function RecupererPage {
                        param([string]$chemin)
                        try {
                            $response = Invoke-WebRequest -Uri "$baseUrl/$chemin" -UseBasicParsing -TimeoutSec 10
                            Tester "HTTP 200 : $chemin" ($response.StatusCode -eq 200)
                            return $response.Content
                        } catch {
                            Tester "HTTP 200 : $chemin" $false
                            return ""
                        }
                    }
                    for ($i=0; $i -lt 10; $i++) {
                        try { $null = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing -TimeoutSec 3; break }
                        catch { Start-Sleep -Seconds 2 }
                    }
                    Write-Host "===== AUTH ====="
                    $login = RecupererPage "index.html"
                    Tester "Form Login" ($login -match 'id="lf"')
                    Tester "Champ user Login" ($login -match 'id="u"')
                    Tester "Champ pass Login" ($login -match 'id="p"')
                    $register = RecupererPage "register.html"
                    Tester "Form Register" ($register -match 'id="rf"')
                    Tester "Confirmation pass" ($register -match 'id="p2"')
                    Write-Host "===== DASHBOARD ====="
                    $dash = RecupererPage "dashboard.html"
                    Tester "Dashboard charge" ($dash.Length -gt 100)
                    Write-Host "===== PAGES FONCTIONNALITES ====="
                    $null = RecupererPage "pages/eleves.html"
                    $null = RecupererPage "pages/absences.html"
                    $null = RecupererPage "pages/notes.html"
                    $null = RecupererPage "pages/paiements.html"
                    $total = $passed + $failed
                    Add-Content $report "===== RESULTAT FINAL DEV ====="
                    Add-Content $report "Reussis : $passed"
                    Add-Content $report "Echoues : $failed"
                    Add-Content $report "Total : $total"
                    if ($failed -gt 0) { Add-Content $report "SMOKE TEST DEV : FAILED"; exit 1 }
                    Add-Content $report "SMOKE TEST DEV : PASSED"
                    exit 0
                '''
            }
        }

        stage('Archive') {
            steps {
                bat '''
                    echo Build: %BUILD_NUMBER% > artifacts/pipeline-report.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts/pipeline-report.txt
                    echo Branche: dev >> artifacts/pipeline-report.txt
                    echo Test: Toutes fonctionnalites >> artifacts/pipeline-report.txt
                '''
            }
        }

        stage('Cleanup') {
            steps {
                echo 'Cleanup - Nettoyage conteneur et image de test'
                bat '''
                    @echo off
                    echo Suppression du conteneur de test...
                    docker rm -f %CONTAINER% 2>nul || echo Conteneur deja supprime
                    echo Suppression de l image de test...
                    docker rmi %IMAGE%:%TAG% 2>nul || echo Image deja supprimee
                    echo Nettoyage termine - PC propre pour prochain build
                '''
            }
        }
    }

    post {
        always {
            bat 'docker rm -f %CONTAINER% 2>nul || exit /b 0'
            archiveArtifacts artifacts: 'artifacts/**', allowEmptyArchive: true, fingerprint: true
        }
        success { echo 'DEV - Toutes fonctionnalites : SUCCESS' }
        failure { echo 'DEV - Toutes fonctionnalites : FAILURE' }
    }
}
