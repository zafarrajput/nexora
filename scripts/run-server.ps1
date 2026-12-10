$env:Path = 'D:\nexora\.node-portable\node-v20.18.0-win-x64;' + $env:Path
Set-Location 'D:\nexora'
& 'D:\nexora\.node-portable\node-v20.18.0-win-x64\node.exe' 'D:\nexora\node_modules\next\dist\bin\next' start -p 3000 *>&1 | Out-File -FilePath 'D:\nexora\.server.log' -Encoding utf8
