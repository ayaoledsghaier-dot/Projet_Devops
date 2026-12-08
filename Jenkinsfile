```groovy
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout()
        timeout(time: 20, unit: 'MINUTES')
    }

    environment {
        IMAGE = 'edugest-all-dev'
        TAG = "dev-${BUILD_NUMBER}"
        CONTAINER = "edugest-all-dev-${BUILD_NUMBER}"
        PORT = '8086'
        BASE_URL = 'http://localhost:8086'
    }

    stages {

        stage('Checkout DEV') {
            steps {
                checkout scm
                echo 'Checkout DEV - Tests avant Merge'

                bat '''
                    @echo off
                    echo === Commit teste ===
                    git rev-parse --short HEAD
                '''
            }
        }

        stage('Setup - Verification fichiers') {
            steps {
                bat '''
                    @echo off

                    docker --version
                    if errorlevel 1 exit /b 1

                    if not exist Dockerfile exit /b 1
                    if not exist index.html exit /b 1

                    echo === Fichiers HTML ===
                    dir /b *.html

                    echo === Fichiers JS ===
                    if exist js dir /s /b js\\*.js

                    echo === Fichiers CSS ===
                    if exist css dir /s /b css\\*.css

                    if exist artifacts rmdir /s /q artifacts
                    mkdir artifacts
                '''
            }
        }

        stage('Build DEV') {
            steps {
                bat '''
                    docker build -t %IMAGE%:%TAG% .
                    if errorlevel 1 exit /b 1

                    docker images %IMAGE%:%TAG%
                '''
            }
        }

        stage('Run Docker DEV') {
            steps {
                bat '''
                    docker rm -f %CONTAINER% 2>nul

                    docker run -d ^
                        --name %CONTAINER% ^
                        -p %PORT%:80 ^
                        %IMAGE%:%TAG%

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Smoke Test - Toutes fonctionnalites') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result-dev.txt"

                    $script:passed = 0
                    $script:failed = 0

                    "SMOKE TEST DEV - TOUTES FONCTIONNALITES" |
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

                    # Attente du demarrage de Nginx
                    Write-Host "Attente du serveur Docker..."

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
                        Tester "Serveur Docker disponible" $false
                    }
                    else {
                        Tester "Serveur Docker disponible" $true
                    }

                    # ===== 1. AUTHENTIFICATION =====

                    Write-Host "===== AUTHENTIFICATION ====="

                    $login = RecupererPage "index.html"

                    Tester "Form Login" ($login -match 'id="lf"')
                    Tester "Champ username" ($login -match 'id="u"')
                    Tester "Champ password" ($login -match 'id="p"')

                    $register = RecupererPage "register.html"

                    Tester "Form Register" ($register -match 'id="rf"')
                    Tester "Confirmation password" ($register -match 'id="p2"')

                    # ===== 2. DASHBOARD =====

                    Write-Host "===== DASHBOARD ====="

                    $dash = RecupererPage "dashboard.html"

                    Tester "Dashboard charge" ($dash.Length -gt 100)

                    # ===== 3. PAGES FONCTIONNELLES =====

                    Write-Host "===== PAGES FONCTIONNALITES ====="

                    $null = RecupererPage "eleves.html"
                    $null = RecupererPage "absences.html"
                    $null = RecupererPage "notes.html"
                    $null = RecupererPage "paiements.html"

                    # ===== 4. RESULTATS =====

                    $total = $script:passed + $script:failed

                    Add-Content $report " "
                    Add-Content $report "===== RESULTAT FINAL DEV ====="
                    Add-Content $report "Reussis : $script:passed"
                    Add-Content $report "Echoues : $script:failed"
                    Add-Content $report "Total : $total"

                    Write-Host " "
                    Write-Host "===== RESULTAT FINAL ====="
                    Write-Host "Reussis : $script:passed"
                    Write-Host "Echoues : $script:failed"
                    Write-Host "Total : $total"

                    if ($script:failed -gt 0) {
                        Add-Content $report "SMOKE TEST DEV : FAILED"
                        throw "Les Smoke Tests DEV ont echoue"
                    }

                    Add-Content $report "SMOKE TEST DEV : PASSED"

                    Write-Host "SMOKE TEST DEV : PASSED"
                '''
            }
        }

        stage('Archive Rapport DEV') {
            steps {
                bat '''
                    @echo off

                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report.txt
                    echo Image: %IMAGE%:%TAG% >> artifacts\\pipeline-report.txt
                    echo Branche: dev >> artifacts\\pipeline-report.txt
                    echo Port: %PORT% >> artifacts\\pipeline-report.txt
                    echo Type: Tests avant Merge >> artifacts\\pipeline-report.txt
                    echo Resultat: SUCCESS >> artifacts\\pipeline-report.txt
                '''
            }
        }

        stage('Cleanup DEV') {
            steps {
                echo 'Nettoyage du conteneur et de image DEV'

                bat '''
                    @echo off

                    docker rm -f %CONTAINER% 2>nul
                    docker rmi %IMAGE%:%TAG% 2>nul

                    echo Nettoyage DEV termine
                '''
            }
        }
    }

    post {
        always {
            echo 'Nettoyage final DEV...'

            bat '''
                @echo off
                docker rm -f %CONTAINER% 2>nul
                docker rmi %IMAGE%:%TAG% 2>nul
                exit /b 0
            '''

            archiveArtifacts(
                artifacts: 'artifacts/**',
                allowEmptyArchive: true,
                fingerprint: true
            )
        }

        success {
            echo 'DEV - Toutes les fonctionnalites : SUCCESS'
            echo 'La branche DEV a passe les tests.'
        }

        failure {
            echo 'DEV - Toutes les fonctionnalites : FAILURE'
            echo 'Corriger les erreurs avant le Merge.'
        }
    }
}
```
