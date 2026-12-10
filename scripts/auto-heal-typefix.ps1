$ErrorActionPreference = "Continue"
$r = "D:\nexora"
$nodeDir = "$r\.node-portable\node-v20.18.0-win-x64"
$node = "$nodeDir\node.exe"
$tsc = "$r\node_modules\typescript\bin\tsc"
$next = "$r\node_modules\next\dist\bin\next"
$env:Path = "$nodeDir;" + $env:Path
Set-Location $r

Write-Host "[1/4] Fixing dashboard-view.tsx goal parameter type..."
$dash = "$r\src\features\dashboard\dashboard-view.tsx"
if (Test-Path $dash) {
  $d = Get-Content $dash -Raw
  $d = $d -replace "\(\s*goal\s*:\s*Record<[^>]+>\s*\)", "(goal)"
  Set-Content -Path $dash -Value $d -NoNewline
}

Write-Host "[2/4] Ensuring ui.tsx exports Button and store.ts has types & state..."
$ui = "$r\src\components\ui.tsx"
if (Test-Path $ui) {
  $u = Get-Content $ui -Raw
  if ($u -notmatch "export function Button") {
    $u += "`r`nexport function Button({ children, className = '', type = 'button', onClick, disabled }: { children: React.ReactNode; className?: string; type?: 'button' | 'submit' | 'reset'; onClick?: () => void; disabled?: boolean }) {`r`n  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition ${className}`}>{children}</button>;`r`n}`r`n"
    Set-Content -Path $ui -Value $u -NoNewline
  }
}

$st = "$r\src\lib\store.ts"
if (Test-Path $st) {
  $sCode = Get-Content $st -Raw
  if ($sCode -notmatch "export type PacingPreset") {
    $sCode = "export type PacingPreset = 'slow' | 'balanced' | 'fast' | 'energetic';`r`nexport type ColorGrade = 'clean' | 'warm' | 'cool' | 'cinematic' | 'vivid';`r`n" + $sCode
  }
  if ($sCode -notmatch "trendingSongs\s*:") {
    $sCode = $sCode -replace "(interface AppState\s*\{)", "`$1`r`n  trendingSongs: any[];`r`n  projects: any[];`r`n  clips: any[];`r`n  autoPickTrending: boolean;`r`n  applyColorLuts: boolean;`r`n  smartPeakFlagging: boolean;"
  }
  $sCode = $sCode -replace "clips:\s*\[\]\s*\}\)\]\s*\}\)\),", "clips: [], createdAt: now(), updatedAt: now() }] })),"
  if ($sCode -notmatch "export const useProject") {
    $sCode += "`r`nexport function useProject(projectId?: string) {`r`n  return useAppStore((s) => (s.projects || []).find((p: any) => p.id === projectId) || (s.projects || [])[0] || null);`r`n}`r`n"
  }
  Set-Content -Path $st -Value $sCode -NoNewline
}

Write-Host "[3/4] Running TypeScript & Next.js build..."
& $node $tsc --noEmit
& $node $next build
if ($LASTEXITCODE -ne 0) {
  Write-Host "BUILD_STILL_HAS_ERRORS_ABOVE" -ForegroundColor Red
  exit 1
}

Write-Host "[4/4] Starting NEXORA server & opening http://localhost:3000/studio ..."
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Process -FilePath $node -ArgumentList "`"$next`" start -p 3000" -WorkingDirectory $r -WindowStyle Minimized
Start-Sleep -Seconds 3
Start-Process "http://localhost:3000/studio"
Write-Host "NEXORA_LIVE_AND_READY" -ForegroundColor Green
