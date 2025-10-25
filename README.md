# AudioVibe - 智能音频情感分析平台

AudioVibe 是一个基于人工智能的音频情感分析平台，能够实时分析音频中的情感特征，并提供直观的可视化展示。

## ✨ 特性

- 🎵 **实时音频分析**: 支持实时音频流情感分析
- 📊 **多维度可视化**: 3D粒子系统、波形图、情感雷达图
- 🎨 **交互式界面**: 现代化的用户界面，支持深色/浅色主题
- 🔄 **实时更新**: WebSocket 实时数据传输
- 📱 **响应式设计**: 支持桌面和移动设备
- 🚀 **高性能**: 基于 FastAPI 和 React 的高性能架构

## 🛠️ 技术栈

### 后端
- **FastAPI**: 现代化的 Python Web 框架
- **WebSocket**: 实时通信
- **Librosa**: 音频处理和特征提取
- **Scikit-learn**: 机器学习模型
- **Redis**: 缓存和会话管理

### 前端
- **React 18**: 现代化的前端框架
- **TypeScript**: 类型安全的 JavaScript
- **Three.js**: 3D 可视化
- **Tailwind CSS**: 实用优先的 CSS 框架
- **Zustand**: 轻量级状态管理

### 部署
- **Docker**: 容器化部署
- **Docker Compose**: 多容器编排
- **Nginx**: 反向代理和静态文件服务

## 🚀 快速开始

### 方式一：Docker 部署 (推荐)

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd audiovibe
   ```

2. **一键部署**
   ```bash
   # Linux/macOS
   chmod +x scripts/deploy.sh
   ./scripts/deploy.sh
   
   # Windows PowerShell
   .\scripts\deploy.ps1
   ```

3. **访问应用**
   - 前端: http://localhost:3000
   - 后端: http://localhost:8000
   - API文档: http://localhost:8000/docs

### 方式二：本地开发

#### 后端启动
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

#### 前端启动
```bash
cd frontend
npm install
npm run dev
```

## 📁 项目结构

```
audiovibe/
├── backend/                    # 后端代码
│   ├── main.py                # FastAPI 应用入口
│   ├── routers/               # API 路由
│   ├── services/              # 业务逻辑
│   ├── models/                # 数据模型
│   └── utils/                 # 工具函数
├── frontend/                   # 前端代码
│   ├── src/
│   │   ├── components/        # React 组件
│   │   ├── pages/             # 页面组件
│   │   ├── hooks/             # 自定义 Hooks
│   │   ├── stores/            # 状态管理
│   │   └── utils/             # 工具函数
│   └── public/                # 静态资源
├── scripts/                    # 部署脚本
├── docker-compose.yml          # 开发环境配置
├── docker-compose.prod.yml     # 生产环境配置
└── DEPLOYMENT.md              # 部署指南
```

## 🎯 核心功能

### 1. 音频上传与处理
- 支持多种音频格式 (MP3, WAV, M4A 等)
- 实时音频流处理
- 音频质量检测和优化

### 2. 情感分析
- **基础情感**: 快乐、悲伤、愤怒、恐惧、惊讶、厌恶
- **情感强度**: 0-1 范围的情感强度值
- **时间序列**: 情感随时间的变化趋势

### 3. 可视化展示
- **3D 粒子系统**: 根据情感数据动态变化的粒子效果
- **音频波形图**: 实时音频波形显示
- **情感雷达图**: 多维度情感分析结果
- **时间轴图表**: 情感变化趋势

### 4. 交互功能
- 播放控制 (播放/暂停/跳转)
- 实时参数调节
- 导出分析结果
- 历史记录管理

## 🔧 配置说明

### 环境变量

#### 后端配置 (.env)
```bash
ENVIRONMENT=development
DEBUG=true
HOST=0.0.0.0
PORT=8000
CORS_ORIGINS=http://localhost:3000
MAX_FILE_SIZE=50MB
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key-here
```

#### 前端配置 (frontend/.env)
```bash
VITE_API_BASE_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
VITE_ENVIRONMENT=development
```

详细配置说明请参考 [DEPLOYMENT.md](./DEPLOYMENT.md)

## 📊 API 文档

启动后端服务后，访问 http://localhost:8000/docs 查看完整的 API 文档。

### 主要 API 端点

- `POST /api/upload` - 上传音频文件
- `GET /api/analyze/{file_id}` - 获取分析结果
- `WebSocket /ws` - 实时数据传输
- `GET /health` - 健康检查

## 🧪 测试

### 后端测试
```bash
cd backend
pytest tests/ -v
```

### 前端测试
```bash
cd frontend
npm run test
```

### 端到端测试
```bash
npm run test:e2e
```

## 📈 性能优化

### 后端优化
- 异步处理音频文件
- Redis 缓存频繁查询
- 数据库连接池
- 请求限流和防护

### 前端优化
- 组件懒加载
- 虚拟滚动
- 图片压缩和缓存
- Bundle 分割

## 🔒 安全性

- JWT 身份验证
- CORS 跨域保护
- 文件类型验证
- 请求大小限制
- XSS 和 CSRF 防护

## 🚀 部署

### 开发环境
```bash
./scripts/deploy.sh development
```

### 生产环境
```bash
./scripts/deploy.sh production
```

详细部署指南请参考 [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🤝 贡献

欢迎贡献代码！请遵循以下步骤：

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📝 开发规范

- 使用 TypeScript 进行类型检查
- 遵循 ESLint 和 Prettier 代码规范
- 编写单元测试和集成测试
- 提交信息遵循 Conventional Commits

## 🐛 问题反馈

如果遇到问题，请：

1. 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 故障排除部分
2. 搜索现有的 Issues
3. 创建新的 Issue 并提供详细信息

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [FastAPI](https://fastapi.tiangolo.com/) - 现代化的 Python Web 框架
- [React](https://reactjs.org/) - 用户界面库
- [Three.js](https://threejs.org/) - 3D 图形库
- [Librosa](https://librosa.org/) - 音频分析库
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架

## 📞 联系方式

- 项目主页: [GitHub Repository]
- 文档: [Documentation]
- 问题反馈: [Issues]

---

⭐ 如果这个项目对你有帮助，请给它一个星标！