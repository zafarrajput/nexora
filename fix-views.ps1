$growthPath = "D:\nexora\src\features\growth-intelligence\growth-view.tsx"
$dashPath = "D:\nexora\src\features\dashboard\dashboard-view.tsx"

if (Test-Path $growthPath) {
  Copy-Item $growthPath "$growthPath.bak" -Force
  $g = Get-Content $growthPath -Raw
  if ($g -notmatch "export (default )?function GrowthView") {
    $g = @"
"use client";

import React from "react";

export function GrowthView() {
  return (
    <div className="space-y-6 p-6 text-slate-100">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Growth Intelligence</h1>
          <p className="text-sm text-slate-400">Retention, CTR, and SEO diagnostics.</p>
        </div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-300">
        Growth diagnostics workspace ready.
      </div>
    </div>
  );
}

export default GrowthView;
"@
  } else {
    $opens = ([regex]::Matches($g, "<div(\s|>)")).Count
    $closes = ([regex]::Matches($g, "</div>")).Count
    if ($opens -gt $closes) {
      $diff = $opens - $closes
      $g = $g + ("`r`n" + ("</div>`r`n" * $diff))
    }
    if (($g -match "<>") -and ($g -notmatch "</>")) {
      $g = $g + "`r`n</>`r`n"
    }
  }
  Set-Content -Path $growthPath -Value $g -NoNewline
}

if (Test-Path $dashPath) {
  Copy-Item $dashPath "$dashPath.bak" -Force
  $d = Get-Content $dashPath -Raw
  $d = [regex]::Replace($d, "\(\s*goal\s*\)\s*=>", "(goal: Record<string, unknown>) =>")
  $d = [regex]::Replace($d, "\(\s*goal\s*,\s*([a-zA-Z0-9_]+)\s*\)\s*=>", "(goal: Record<string, unknown>, `$1: number) =>")
  Set-Content -Path $dashPath -Value $d -NoNewline
}