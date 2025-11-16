@echo off
chcp 65001 >nul
title 压缩分享版本

echo.
echo ════════════════════════════════════════
echo   压缩分享版本
echo ════════════════════════════════════════
echo.

echo 正在压缩项目...
echo.
echo 排除以下内容以减小体积:
echo   - node_modules/
echo   - server/node_modules/
echo   - server/.env (保护API密钥)
echo   - server/database/chat.db
echo   - server/uploads/
echo   - server/logs/
echo   - .git/
echo.

REM 使用 tar 命令压缩
cd ..
tar -czf "智能财报对话系统-分享版.zip" ^
    --exclude="node_modules" ^
    --exclude="server/node_modules" ^
    --exclude="server/.env" ^
    --exclude="server/database/chat.db" ^
    --exclude="server/uploads" ^
    --exclude="server/logs" ^
    --exclude=".git" ^
    --exclude="*.log" ^
    -C chat .

if %errorlevel% equ 0 (
    echo.
    echo ════════════════════════════════════════
    echo   ✅ 压缩成功！
    echo ════════════════════════════════════════
    echo.
    echo 📦 文件位置:
    echo    C:\Users\WANG XINGYAO\Trae\智能财报对话系统-分享版.zip
    echo.
    
    REM 获取文件大小
    for %%F in ("智能财报对话系统-分享版.zip") do (
        set size=%%~zF
    )
    echo 📊 文件大小: %size% 字节
    echo.
    echo 📋 包含内容:
    echo    ✅ 所有源代码
    echo    ✅ 所有文档
    echo    ✅ 配置示例
    echo    ✅ 启动脚本
    echo.
    echo ❌ 已排除:
    echo    ❌ node_modules (需要重新安装)
    echo    ❌ .env 文件 (保护API密钥)
    echo    ❌ 数据库和日志
    echo.
    echo 💡 接收者需要:
    echo    1. 解压文件
    echo    2. 运行 npm install 安装依赖
    echo    3. 配置自己的 API Key
    echo    4. 双击 "一键启动并测试.bat"
    echo.
    echo ⚠️  重要提醒:
    echo    确保查看 "分享清单.md" 了解详细信息
    echo.
) else (
    echo.
    echo ════════════════════════════════════════
    echo   ❌ 压缩失败
    echo ════════════════════════════════════════
    echo.
    echo 可能的原因:
    echo   - tar 命令不可用
    echo   - 磁盘空间不足
    echo   - 权限问题
    echo.
    echo 建议:
    echo   使用右键 → 发送到 → 压缩文件夹
    echo   手动排除 node_modules 文件夹
    echo.
)

pause
