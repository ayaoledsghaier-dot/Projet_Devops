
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
        IMAGE = 'docker.io/ayasghier/edugest-versionne'
        TAG = "${env.TAG_NAME ?: 'v1.0.0'}"
        CONTAINER = "edugest-v1-0-0-${BUILD_NUMBER}"
        PORT = '8087'
        BASE_URL = 'http://localhost:8087'
        VERSION = "${env.TAG_NAME ?: 'v1.0.0'}"
    }

    stages {

        stage('Checkout Tag v1.0.0') {
            steps {
                checkout scm
                echo "Build versionne : ${VERSION}"
                echo "Tag attendu : v1.0.0"
                echo "Branche : ${env.BRANCH_NAME ?: 'non definie'}"
                bat 'git rev-parse --short HEAD'
            }
        }

        stage('Setup') {
            steps {
                bat '''
                    @echo off
                    docker --version
                    if errorlevel 1 exit /b 1

                    if not exist index.html exit /b 1
                    if not exist Dockerfile exit /b 1

                    if exist artifacts rmdir /s /q artifacts

                    mkdir artifacts
                    mkdir artifacts\\release
                '''
            }
        }

        stage('Build Versionne v1.0.0') {
            steps {
                bat '''
                    docker build -t %IMAGE%:v1.0.0 -t %IMAGE%:latest .
                    if errorlevel 1 exit /b 1

                    docker images %IMAGE%:v1.0.0
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Run Docker') {
            steps {
                bat '''
                    docker rm -f %CONTAINER% 2>nul
                    docker run -d --name %CONTAINER% -p %PORT%:80 %IMAGE%:v1.0.0

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Smoke Test v1.0.0') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $baseUrl = $env:BASE_URL
                    $report = "artifacts/smoke-result.txt"

                    "SMOKE TEST - VERSION v1.0.0" | Out-File $report
                    "Image : $($env:IMAGE):v1.0.0" | Add-Content $report
                    "Build : $env:BUILD_NUMBER" | Add-Content $report

                    # Attendre que le conteneur soit disponible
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
                        "[FAIL] Serveur Docker non disponible" | Add-Content $report
                        throw "Le conteneur ne repond pas sur le port $env:PORT"
                    }

                    # Test index.html
                    try {
                        $r = Invoke-WebRequest `
                            -Uri "$baseUrl/index.html" `
                            -UseBasicParsing `
                            -TimeoutSec 10

                        if ($r.StatusCode -ne 200) {
                            throw "Status HTTP incorrect"
                        }

                        "[PASS] index.html - Version v1.0.0" | Add-Content $report
                        Write-Host "[PASS] index.html"
                    }
                    catch {
                        "[FAIL] index.html" | Add-Content $report
                        throw "Smoke Test index.html echoue"
                    }

                    # Test register.html
                    try {
                        $r2 = Invoke-WebRequest `
                            -Uri "$baseUrl/register.html" `
                            -UseBasicParsing `
                            -TimeoutSec 10

                        if ($r2.StatusCode -ne 200) {
                            throw "Status HTTP incorrect"
                        }

                        "[PASS] register.html - Version v1.0.0" | Add-Content $report
                        Write-Host "[PASS] register.html"
                    }
                    catch {
                        "[FAIL] register.html" | Add-Content $report
                        throw "Smoke Test register.html echoue"
                    }

                    "[PASS] SMOKE TEST VERSION v1.0.0" | Add-Content $report
                    Write-Host "SMOKE TEST VERSION v1.0.0 : PASSED"
                '''
            }
        }

        stage('Archivage Artefacts - Release v1.0.0') {
            steps {
                bat '''
                    @echo off

                    echo Version: v1.0.0 > artifacts\\release\\version.txt
                    echo Tag Git: v1.0.0 >> artifacts\\release\\version.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\release\\version.txt
                    echo Build: %BUILD_NUMBER% >> artifacts\\release\\version.txt
                    echo Branche: %BRANCH_NAME% >> artifacts\\release\\version.txt
                    echo Date: %DATE% %TIME% >> artifacts\\release\\version.txt

                    echo Build: %BUILD_NUMBER% > artifacts\\pipeline-report.txt
                    echo Image: %IMAGE%:v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Version: v1.0.0 >> artifacts\\pipeline-report.txt
                    echo Status: SUCCESS >> artifacts\\pipeline-report.txt
                '''
            }
        }

        stage('Push Image v1.0.0') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds-new',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    powershell '''
                        $ErrorActionPreference = "Stop"

                        # Verification des identifiants Jenkins
                        if ([string]::IsNullOrWhiteSpace($env:DOCKER_USER)) {
                            throw "DOCKER_USER est vide"
                        }

                        if ([string]::IsNullOrWhiteSpace($env:DOCKER_PASS)) {
                            throw "DOCKER_PASS est vide"
                        }
        
                               Write-Host "Username utilise par Jenkins :" $env:DOCKER_USER
        Write-Host "Longueur username :" $env:DOCKER_USER.Length
        Write-Host "Compte Windows Jenkins :"
        whoami
        
        Write-Host "Docker utilise :"
        (Get-Command docker).Source
        
        Write-Host "Docker context :"
        docker context show

                        # Calcul de l'empreinte SHA256
                        # Le token n'est jamais affiche
                        $bytes = [System.Text.Encoding]::UTF8.GetBytes(
                            $env:DOCKER_PASS.Trim()
                        )

                        $sha = [System.Security.Cryptography.SHA256]::Create()

                        try {
                            $hash = [BitConverter]::ToString(
                                $sha.ComputeHash($bytes)
                            ).Replace("-", "")

                            Write-Host "Empreinte Jenkins :" $hash
                        }
                        finally {
                            $sha.Dispose()
                        }

                        Write-Host "Connexion a Docker Hub..."

                        # Connexion Docker Hub securisee
                        $psi = New-Object System.Diagnostics.ProcessStartInfo
                        $psi.FileName = "docker"
                        $psi.Arguments = "login --username `"$($env:DOCKER_USER)`" --password-stdin"
                        $psi.UseShellExecute = $false
                        $psi.RedirectStandardInput = $true
                        $psi.RedirectStandardOutput = $true
                        $psi.RedirectStandardError = $true
                        $psi.CreateNoWindow = $true

                        $process = New-Object System.Diagnostics.Process
                        $process.StartInfo = $psi

                        [void]$process.Start()

                        $process.StandardInput.WriteLine($env:DOCKER_PASS.Trim())
                        $process.StandardInput.Close()

                        $output = $process.StandardOutput.ReadToEnd()
                        $errors = $process.StandardError.ReadToEnd()

                        $process.WaitForExit()

                        if ($output) {
                            Write-Host $output
                        }

                        if ($errors) {
                            Write-Host $errors
                        }

                        if ($process.ExitCode -ne 0) {
                            throw "Echec de connexion Docker Hub"
                        }

                        Write-Host "Connexion Docker Hub reussie !"

                        try {
                            $image = $env:IMAGE
                            $tagVersion = "${image}:v1.0.0"
                            $tagLatest = "${image}:latest"

                            # Push version v1.0.0
                            Write-Host "Push de v1.0.0..."

                            & docker push $tagVersion

                            if ($LASTEXITCODE -ne 0) {
                                throw "Echec du Push v1.0.0"
                            }

                            # Push latest
                            Write-Host "Push de latest..."

                            & docker push $tagLatest

                            if ($LASTEXITCODE -ne 0) {
                                throw "Echec du Push latest"
                            }

                            Write-Host "Push Docker Hub termine avec succes"
                        }
                        finally {
                            Write-Host "Deconnexion Docker Hub..."
                            & docker logout
                        }
                    '''
                }
            }
        }

        stage('Cleanup') {
            steps {
                echo 'Cleanup - Nettoyage conteneur et images v1.0.0'

                bat '''
                    @echo off

                    docker rm -f %CONTAINER% 2>nul
                    if errorlevel 1 echo Conteneur deja supprime

                    docker rmi %IMAGE%:v1.0.0 2>nul
                    if errorlevel 1 echo Image v1.0.0 deja supprimee

                    docker rmi %IMAGE%:latest 2>nul
                    if errorlevel 1 echo Image latest deja supprimee

                    echo Nettoyage termine - Port 8087 libre
                '''
            }
        }
    }

    post {
        always {
            echo 'Nettoyage final du conteneur...'

            bat '''
                @echo off
                docker rm -f %CONTAINER% 2>nul
                exit /b 0
            '''

            archiveArtifacts(
                artifacts: 'artifacts/**',
                allowEmptyArchive: true,
                fingerprint: true
            )
        }

        success {
            echo 'BUILD VERSIONNE v1.0.0 : SUCCESS'
        }

        failure {
            echo 'BUILD VERSIONNE v1.0.0 : FAILURE'
        }
    }
}
