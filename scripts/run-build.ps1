$env:Path = 'D:\nexora\.node-portable\node-v20.18.0-win-x64;' + $env:Path
Set-Location 'D:\nexora'
Remove-Item -LiteralPath 'D:\nexora\.next' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'D:\nexora\.build.done' -ErrorAction SilentlyContinue
& 'D:\nexora\.node-portable\node-v20.18.0-win-x64\node.exe' 'D:\nexora\node_modules\next\dist\bin\next' build *>&1 | Out-File -FilePath 'D:\nexora\.build.log' -Encoding utf8
"BUILD_EXIT=$LASTEXITCODE" | Out-File -FilePath 'D:\nexora\.build.done' -Encoding utf8
