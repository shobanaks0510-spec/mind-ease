$env:Path += ";C:\Program Files\Git\cmd;C:\Program Files\Git\bin"
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  Pushing MindEase to GitHub Repository" -ForegroundColor Green
Write-Host "  Target: https://github.com/shobanaks0510-spec/mind-ease.git" -ForegroundColor Yellow
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""
& "C:\Program Files\Git\cmd\git.exe" push -u origin main
Write-Host ""
Read-Host "Press Enter to exit"
