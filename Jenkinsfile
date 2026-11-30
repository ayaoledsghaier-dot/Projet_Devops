param(
    [string]$BaseUrl = "http://localhost:8085",
    [string]$Out = "artifacts/smoke-result.txt"
)

New-Item -ItemType Directory -Force -Path (Split-Path $Out) | Out-Null
$script:passed = 0
$script:failed = 0
$lines = @()

function Tester([string]$nom, [bool]$condition) {
    if ($condition) { $script:passed++; $msg = "[PASS] $nom" }
    else            { $script:failed++; $msg = "[FAIL] $nom" }
    Write-Host $msg
    $script:lines += $msg
}

function RecupererPage([string]$chemin) {
    try {
        $r = Invoke-WebRequest -Uri "$BaseUrl/$chemin" -UseBasicParsing -TimeoutSec 10
        return @{ Code = [int]$r.StatusCode; Contenu = $r.Content }
    } catch {
        return @{ Code = 0; Contenu = "" }
    }
}

Write-Host "Attente du demarrage de Nginx..."
Start-Sleep -Seconds 5

# 1) Page de connexion
$idx = RecupererPage "index.html"
Tester "HTTP 200 : index.html"               ($idx.Code -eq 200)
Tester "index.html contient EduGest"         ($idx.Contenu -match "EduGest")
Tester "Formulaire de login (id=lf)"         ($idx.Contenu -match 'id="lf"')
Tester "Champ identifiant (id=u)"            ($idx.Contenu -match 'id="u"')
Tester "Champ mot de passe (id=p)"           ($idx.Contenu -match 'id="p"')
Tester "Bouton Se connecter"                 ($idx.Contenu -match "Se connecter")
Tester "Lien vers register.html"             ($idx.Contenu -match "register\.html")

# 2) Fichiers references par index.html
foreach ($f in @("css/style.css","css/theme.css","js/auth.js","js/theme.js","register.html","dashboard.html")) {
    $p = RecupererPage $f
    Tester "HTTP 200 : $f" ($p.Code -eq 200)
}

# 3) Rapport
$total = $script:passed + $script:failed
$lines += ""
$lines += "PASSED: $($script:passed) / FAILED: $($script:failed) (total $total)"
$lines | Out-File -FilePath $Out -Encoding utf8
Write-Host "PASSED: $($script:passed) / FAILED: $($script:failed)"

if ($script:failed -gt 0) { exit 1 }
exit 0
