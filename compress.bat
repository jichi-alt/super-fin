@echo off
chcp 65001 >nul
echo ========================================
echo   智能财报对话系统 - 项目压缩
echo ========================================
echo.
echo 正在压缩项目文件...
echo （排除 node_modules, .git 等大文件）
echo.

cd /d "C:\Users\WANG XINGYAO\Trae\chat"

powershell -Command "$ProgressPreference = 'SilentlyContinue'; Get-ChildItem -Path . -Recurse -Exclude node_modules,.git,dist,build,coverage | Where-Object {$_.FullName -notmatch '\\node_modules\\|\\\.git\\|\\dist\\|\\build\\|\\coverage\\'} | Compress-Archive -DestinationPath 'C:\Users\WANG XINGYAO\Trae\智能财报对话系统.zip' -Force"

echo.
echo ========================================
echo   压缩完成！
echo ========================================
echo.
echo 文件位置: C:\Users\WANG XINGYAO\Trae\智能财报对话系统.zip
echo.
echo 提示: node_modules 已排除
echo 部署时需运行: npm install
echo.
pause
