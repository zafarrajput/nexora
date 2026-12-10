$env:Path = 'd:\nexora\.node-portable\node-v20.18.0-win-x64;' + $env:Path
Set-Location 'd:\nexora'
Remove-Item -LiteralPath 'd:\nexora\.typecheck.done' -ErrorAction SilentlyContinue
& 'd:\nexora\.node-portable\node-v20.18.0-win-x64\node.exe' 'd:\nexora\node_modules\typescript\bin\tsc' --noEmit --pretty false *>&1 | Out-File -FilePath 'd:\nexora\.typecheck.log' -Encoding utf8
"TYPECHECK_EXIT=$LASTEXITCODE" | Out-File -FilePath 'd:\nexora\.typecheck.done' -Encoding utf8
