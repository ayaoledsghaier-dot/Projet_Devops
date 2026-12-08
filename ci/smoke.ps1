param([string]$Name, [string]$Label)
$report = "artifacts/smoke-$Label.txt"
$port = (docker port $Name 80/tcp | Select-Object -First 1) -replace '.*:', ''
$base = "http://127.0.0.1:$port"
$pages = "index.html", "register.html", "dashboard.html", "absent.html"
$failed = 0

for ($i = 0; $i -lt 10; $i++) {
    try { $null = Invoke-WebRequest -Uri $base -UseBasicParsing -TimeoutSec 3; break }
    catch { Start-Sleep -Seconds 2 }
}

"SMOKE TEST $Label" | Out-File $report
foreach ($page in $pages) {
    try {
        $null = Invoke-WebRequest -Uri "$base/$page" -UseBasicParsing -TimeoutSec 10
        $line = "[PASS] $page"
    } catch {
        $line = "[FAIL] $page"
        $failed++
    }
    Write-Host $line
    $line | Add-Content $report
}

if ($failed -gt 0) { $result = "RESULTAT : FAILED" } else { $result = "RESULTAT : PASSED" }
Write-Host $result
$result | Add-Content $report
if ($failed -gt 0) { exit 1 }
exit 0
