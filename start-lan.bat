@echo off
chcp 65001 >nul
cd /d %~dp0
echo ============================================
echo   手机预览：电脑和手机连同一个 Wi-Fi
echo   下面找到 IPv4 地址，例如 192.168.1.23
echo   手机浏览器打开： http://那个IP:8765
echo ============================================
ipconfig | findstr /i "IPv4"
echo.
python -m http.server 8765 --bind 0.0.0.0
pause
