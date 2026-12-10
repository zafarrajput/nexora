$env:Path = 'd:\nexora\.node-portable\node-v20.18.0-win-x64;' + $env:Path
Set-Location 'd:\nexora'
& 'd:\nexora\.node-portable\node-v20.18.0-win-x64\node.exe' 'd:\nexora\.node-portable\node-v20.18.0-win-x64\node_modules\npm\bin\npm-cli.js' install --no-audit --no-fund *>&1 | Out-File -FilePath 'd:\nexora\.npm-install.log' -Encoding utf8
'INSTALL_DONE' | Out-File -FilePath 'd:\nexora\.npm-install.done' -Encoding utf8
