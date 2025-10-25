#!/bin/bash

# AudioVibe 快速启动脚本
# 用于快速启动开发环境

set -e

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}=== AudioVibe 快速启动 ===${NC}"
echo ""

# 检查是否存在 Docker 容器
if docker-compose ps | grep -q "audiovibe"; then
    echo -e "${YELLOW}检测到现有容器，正在重启...${NC}"
    docker-compose restart
else
    echo -e "${BLUE}启动新的容器...${NC}"
    docker-compose up -d
fi

echo ""
echo -e "${GREEN}服务启动完成！${NC}"
echo ""
echo "访问地址："
echo "  前端: http://localhost:3000"
echo "  后端: http://localhost:8000"
echo "  文档: http://localhost:8000/docs"
echo ""
echo "查看日志: docker-compose logs -f"
echo "停止服务: docker-compose down"