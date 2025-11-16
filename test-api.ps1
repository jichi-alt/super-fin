# 测试后端 API
Write-Host "测试后端 API..." -ForegroundColor Green
Write-Host ""

# 测试 1: 健康检查
Write-Host "1. 测试健康检查..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing
    Write-Host "✅ 健康检查成功!" -ForegroundColor Green
    Write-Host $response.Content
} catch {
    Write-Host "❌ 健康检查失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试 2: 搜索 API
Write-Host "2. 测试搜索 API..." -ForegroundColor Cyan
try {
    $body = @{
        companyName = "Apple Inc."
        stockCode = "AAPL"
        year = 2024
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/crawler/search" `
        -Method Post `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    Write-Host "✅ 搜索 API 成功!" -ForegroundColor Green
    $result = $response.Content | ConvertFrom-Json
    Write-Host "找到 $($result.count) 条结果"
    Write-Host ""
    Write-Host "响应内容:"
    Write-Host $response.Content
} catch {
    Write-Host "❌ 搜索 API 失败: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "测试完成!" -ForegroundColor Green
