#!/bin/bash

# AudioVibe 停止脚本
# 用于停止所有服务

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=== AudioVibe 服务停止 ===${NC}"
echo ""

# 停止 Docker 容器
echo -e "${BLUE}停止 Docker 容器...${NC}"
docker-compose down

# 可选：清理未使用的镜像和容器
read -p "是否清理未使用的 Docker 资源？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${BLUE}清理未使用的 Docker 资源...${NC}"
    docker system prune -f
    echo -e "${GREEN}清理完成${NC}"
fi

echo ""
echo -e "${GREEN}所有服务已停止${NC}"