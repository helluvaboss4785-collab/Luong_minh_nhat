@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang khoi dong Phong Tap Vai (co nhan dien giong noi tieng Viet cuc bo)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0register_protocol.ps1" -Silent >nul 2>&1
start "" http://localhost:8765/
python server.py
pause

