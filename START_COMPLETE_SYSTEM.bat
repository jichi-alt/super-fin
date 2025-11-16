@echo off
echo ========================================
echo   智能财报对话系统 - 完整启动
echo ========================================
echo.
echo 正在检查端口占用...

REM 检查并关闭占用端口的进程
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    echo 关闭端口 3001 占用进程...
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    echo 关闭端口 3000 占用进程...
    taskkill /PID %%a /F >nul 2>&1
)

echo.
echo 启动后端服务器（端口 3001）...
start "后端服务器" cmd /k "cd server && npm start"

timeout /t 3 >nul

echo.
echo 启动前端界面（端口 3000）...
start "前端界面" cmd /k "npm run dev"

timeout /t 2 >nul

echo.
echo ========================================
echo   系统启动完成！
echo ========================================
echo.
echo 后端 API: http://localhost:3001
echo 前端界面: http://localhost:3000
echo.
echo 浏览器将自动打开...
timeout /t 3 >nul
start http://localhost:3000
echo.
echo 按任意键关闭此窗口...
pause >nul
