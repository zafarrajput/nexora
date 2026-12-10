$ErrorActionPreference = "Continue"
$r = "D:\nexora"
$nodeDir = "$r\.node-portable\node-v20.18.0-win-x64"
$node = "$nodeDir\node.exe"
$tsc = "$r\node_modules\typescript\bin\tsc"
$next = "$r\node_modules\next\dist\bin\next"
$env:Path = "$nodeDir;" + $env:Path
Set-Location $r

Write-Host "[1/4] Fixing store.ts lines 182-189 cleanly..."
$storeFile = "$r\src\lib\store.ts"
if (Test-Path $storeFile) {
  $raw = Get-Content $storeFile -Raw
  $lines = $raw -split "\r?\n"
  for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match "clips:\s*\[\]") {
      $lines[$i] = '        set((s) => ({ projects: [...s.projects, { id: uid(), name, pace, colorGrade, applyColorLuts: applyLuts, smartPeakFlagging: smartPeak, autoPickTrending: autoPick, musicMode, selectedSongId: selectedId, customSongId: customId, clips: [] }] })),'
    }
    if ($lines[$i] -match "deleteProject" -and $lines[$i] -match "filter") {
      $lines[$i] = '      deleteProject: (id: string) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),'
    }
  }
  Set-Content -Path $storeFile -Value ($lines -join "`r`n") -NoNewline
}

Write-Host "[2/4] Running TypeScript check..."
& $node $tsc --noEmit
if ($LASTEXITCODE -ne 0) {
  Write-Host "TSC_FAILED_ABOVE" -ForegroundColor Red
  exit 1
}

Write-Host "[3/4] Building production bundle..."
& $node $next build
if ($LASTEXITCODE -ne 0) {
  Write-Host "BUILD_FAILED_ABOVE" -ForegroundColor Red
  exit 1
}

Write-Host "[4/4] Starting NEXORA server on http://localhost:3000 ..."
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Process -FilePath $node -ArgumentList "`"$next`" start -p 3000" -WorkingDirectory $r -WindowStyle Minimized
Start-Sleep -Seconds 3
Start-Process "http://localhost:3000/studio"
Write-Host "NEXORA_LIVE_AND_READY" -ForegroundColor Green
