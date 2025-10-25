# AudioVibe PowerShell 快速启动脚本
# 用于快速启动开发环境

Write-Host "=== AudioVibe 快速启动 ===" -ForegroundColor Blue
Write-Host ""

# 检查是否存在 Docker 容器
$containers = docker-compose ps --services --filter "status=running" 2>$null
if ($containers -and $containers.Contains("backend") -and $containers.Contains("frontend")) {
    Write-Host "检测到现有容器，正在重启..." -ForegroundColor Yellow
    docker-compose restart
}
else {
    Write-Host "启动新的容器..." -ForegroundColor Blue
    docker-compose up -d
}

Write-Host ""
Write-Host "服务启动完成！" -ForegroundColor Green
Write-Host ""
Write-Host "访问地址：" -ForegroundColor White
Write-Host "  前端: http://localhost:3000" -ForegroundColor Cyan
Write-Host "  后端: http://localhost:8000" -ForegroundColor Cyan
Write-Host "  文档: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "管理命令：" -ForegroundColor White
Write-Host "  查看日志: docker-compose logs -f" -ForegroundColor Gray
Write-Host "  停止服务: docker-compose down" -ForegroundColor Gray