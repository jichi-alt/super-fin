@echo off
chcp 65001 >nul
title 后端服务器 - 自动重启
color 0A

echo.
echo ========================================
echo   后端服务器 - 自动重启
echo ========================================
echo.

echo [1/3] 检查端口占用...
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  端口 3001 被占用，正在释放...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
        echo 结束进程 %%a
        taskkill /PID %%a /F >nul 2>&1
    )
    timeout /t 2 /nobreak >nul
    echo ✅ 端口已释放
) else (
    echo ✅ 端口 3001 可用
)
echo.

echo [2/3] 检查依赖...
if exist "node_modules" (
    echo ✅ 依赖已安装
) else (
    echo ⚠️  依赖未安装，正在安装...
    npm install
)
echo.

echo [3/3] 启动服务器...
echo.
echo ════════════════════════════════════════
echo   服务器正在启动...
echo   端口: 3001
echo   API: http://localhost:3001/api/health
echo ════════════════════════════════════════
echo.

node server.js

pause
