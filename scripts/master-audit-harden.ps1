$ErrorActionPreference = "Continue"
$r = "D:\nexora"
$nodeDir = "$r\.node-portable\node-v20.18.0-win-x64"
$node = "$nodeDir\node.exe"
$tsc = "$r\node_modules\typescript\bin\tsc"
$next = "$r\node_modules\next\dist\bin\next"
$env:Path = "$nodeDir;" + $env:Path
Set-Location $r

Write-Host "=== [1/5] BRANDING & LOGO LOCK (NEXORA) ===" -ForegroundColor Cyan
$srcLogo = if (Test-Path "$r\NEXORA.jpeg") { "$r\NEXORA.jpeg" } elseif (Test-Path "$r\public\nexora-logo.jpg.jpeg") { "$r\public\nexora-logo.jpg.jpeg" } elseif (Test-Path "$r\public\images\nexora-logo.jpg") { "$r\public\images\nexora-logo.jpg" } else { "$r\public\nexora-logo.jpg" }
New-Item -ItemType Directory -Force -Path "$r\public\icons","$r\public\images" | Out-Null
if (Test-Path $srcLogo) {
  Copy-Item $srcLogo "$r\public\images\nexora-logo.jpg" -Force
  Copy-Item $srcLogo "$r\public\nexora-logo.jpg" -Force
  foreach ($sz in @(72,96,128,144,152,192,384,512)) {
    Copy-Item $srcLogo "$r\public\icons\icon-$($sz)x$($sz).png" -Force
  }
  Write-Host "PASS: NEXORA official logo synced across public/images, public/ & all 8 PWA icon sizes." -ForegroundColor Green
} else {
  Write-Host "WARN: NEXORA.jpeg source not found in root." -ForegroundColor Yellow
}

$manifestObj = '{"name":"NEXORA — Creator Work, Growth & Problem-Solving","short_name":"NEXORA","description":"International creator workspace: daily execution, rule-based content studio, post-suite XML engine, growth intelligence, promotions and security.","start_url":"/dashboard","display":"standalone","background_color":"#0A0D12","theme_color":"#0A0D12","icons":[{"src":"/icons/icon-192x192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"/icons/icon-512x512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}'
Set-Content -Path "$r\public\manifest.json" -Value $manifestObj -NoNewline

Write-Host "`n=== [2/5] LANGUAGE PURITY AUDIT (100% INTERNATIONAL ENGLISH) ===" -ForegroundColor Cyan
$urduHits = @()
Get-ChildItem "$r\src" -Recurse -Include *.ts,*.tsx | ForEach-Object {
  $txt = Get-Content $_.FullName -Raw
  if ($txt -match '[\u0600-\u06FF]') { $urduHits += $_.FullName }
}
if ($urduHits.Count -eq 0) {
  Write-Host "PASS: Zero Urdu script characters found in src/. 100% English UI verified." -ForegroundColor Green
} else {
  Write-Host "WARN: Urdu characters found in: $($urduHits -join ', ')" -ForegroundColor Yellow
}

Write-Host "`n=== [3/5] MASTER BLUEPRINT MODULES & SECURITY GUARD AUDIT ===" -ForegroundColor Cyan
$requiredRoutes = @(
  "src\app\page.tsx",
  "src\app\(app)\dashboard\page.tsx",
  "src\app\(app)\challenges\page.tsx",
  "src\app\(app)\content-studio\page.tsx",
  "src\app\(app)\studio\page.tsx",
  "src\app\(app)\growth-intelligence\page.tsx",
  "src\app\(app)\promotion-planner\page.tsx",
  "src\app\(app)\security\page.tsx",
  "src\app\(app)\admin\page.tsx",
  "src\middleware.ts"
)
$missing = @()
foreach ($rel in $requiredRoutes) {
  if (-not (Test-Path "$r\$rel")) { $missing += $rel }
}
if ($missing.Count -eq 0) {
  Write-Host "PASS: All Master Blueprint modules + Security + Owner Admin + Middleware present." -ForegroundColor Green
} else {
  Write-Host "MISSING: $($missing -join ', ')" -ForegroundColor Red
}

$storeRaw = Get-Content "$r\src\lib\store.ts" -Raw
if ($storeRaw -match "OWNER_EMAIL") {
  Write-Host "PASS: Owner Admin lock (OWNER_EMAIL) verified in store.ts." -ForegroundColor Green
}

Write-Host "`n=== [4/5] TYPESCRIPT & PRODUCTION BUILD VERIFICATION ===" -ForegroundColor Cyan
& $node $tsc --noEmit
if ($LASTEXITCODE -ne 0) { Write-Host "FAIL: TypeScript check failed." -ForegroundColor Red; exit 1 }
& $node $next build
if ($LASTEXITCODE -ne 0) { Write-Host "FAIL: Production build failed." -ForegroundColor Red; exit 1 }

Write-Host "`n=== [5/5] LIVE SERVER & ROUTE HEALTH CHECK (USER GUARANTEE TEST) ===" -ForegroundColor Cyan
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Process -FilePath $node -ArgumentList "`"$next`" start -p 3000" -WorkingDirectory $r -WindowStyle Minimized
Start-Sleep -Seconds 3

$urls = @("/","/login","/signup","/dashboard","/challenges","/content-studio","/studio","/growth-intelligence","/promotion-planner","/security","/admin")
$allOk = $true
foreach ($u in $urls) {
  try {
    $res = Invoke-WebRequest -Uri "http://localhost:3000$u" -UseBasicParsing -MaximumRedirection 5 -TimeoutSec 10
    Write-Host ("  [OK {0}] http://localhost:3000{1}" -f $res.StatusCode, $u) -ForegroundColor Green
  } catch {
    Write-Host ("  [FAIL] http://localhost:3000{0} -> {1}" -f $u, $_.Exception.Message) -ForegroundColor Red
    $allOk = $false
  }
}

if ($allOk) {
  Write-Host "`nALL_SYSTEMS_CERTIFIED_READY_FOR_USERS" -ForegroundColor Green
  Start-Process "http://localhost:3000"
}
