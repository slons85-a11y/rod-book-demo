@echo off
chcp 65001 >nul
cd /d "%~dp0.."
python tools\build_standalone.py
echo.
echo Готово: site\книга-рода.html
pause
