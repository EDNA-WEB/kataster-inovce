# Kataster Inovce – nočná aktualizácia dát na tvojom počítači (Windows).
# Pomaly stiahne dáta katastra (1 dopyt naraz), porovná zmeny a nahrá ich na GitHub -> Vercel.
# Spúšťa ho Plánovač úloh (pozri nainstaluj-ulohu.ps1). Ak bol počítač vypnutý, spustí sa po zapnutí.

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$log  = Join-Path $repo 'scripts\posledny-beh.log'
Start-Transcript -Path $log -Force | Out-Null
try {
    Set-Location $repo
    git pull --rebase --quiet
    node scripts/update-data.mjs
    if ($LASTEXITCODE -ne 0) { throw "Aktualizácia zlyhala (kód $LASTEXITCODE)" }
    git add data
    git diff --cached --quiet
    if ($LASTEXITCODE -ne 0) {
        git commit -m ("Dáta katastra " + (Get-Date -Format 'yyyy-MM-dd')) --quiet
        git push --quiet
        Write-Host 'Nové dáta nahraté.'
    } else { Write-Host 'Bez zmien.' }
} finally { Stop-Transcript | Out-Null }
