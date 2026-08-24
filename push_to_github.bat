@echo off
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\Git\bin"
echo ====================================================
echo   Pushing MindEase to GitHub Repository
echo   Target: https://github.com/shobanaks0510-spec/mind-ease.git
echo ====================================================
echo.
git push -u origin main
echo.
pause
