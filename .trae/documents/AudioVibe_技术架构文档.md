# AudioVibe - 技术架构文档

## 1. Architecture design

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[WebSocket连接]
    B --> D[REST API]
    C --> E[FastAPI后端服务]
    D --> E
    E --> F[音频处理引擎]
    E --> G[情绪识别模型]
    E --> H[可视化数据生成器]
    E --> I[SQLite数据库]
    F --> J[PyAudio/SoundDevice]
    G --> K[PyTorch/ONNX模型]
    H --> L[实时数据流]

    subgraph "前端层"
        B
        C
        D
    end

    subgraph "后端服务层"
        E
        F
        G
        H
    end

    subgraph "数据层"
        I
    end

    subgraph "音频处理层"
        J
        K
    end

    subgraph "实时通信层"
        L
    end
```

## 2. Technology Description

* Frontend: React\@18 + TypeScript + Tailwind CSS + Three.js + WebSocket Client

* Backend: FastAPI\@0.104 + uvicorn + WebSocket + asyncio

* Audio Processing: pyaudio\@0.2.11 + librosa\@0.10.1 + numpy\@1.24.3

* Machine Learning: pytorch\@2.0.1 + onnxruntime\@1.15.1 + scikit-learn\@1.3.0

* Visualization: plotly\@5.15.0 + vispy\@0.12.2

* Database: SQLite + SQLAlchemy\@2.0.19

* Real-time Communication: websockets\@11.0.3

## 3. Route definitions

| Route          | Purpose              |
| -------------- | -------------------- |
| /              | 首页，展示产品介绍和快速体验入口     |
| /visualizer    | 实时可视化页面，核心音频处理和可视化功能 |
| /audio-manager | 音频管理页面，文件上传和历史记录管理   |
| /settings      | 可视化设置页面，主题和参数配置      |
| /analytics     | 数据分析页面，统计图表和趋势分析     |
| /profile       | 用户中心页面，个人信息和API管理    |
| /login         | 用户登录页面               |
| /register      | 用户注册页面               |

## 4. API definitions

### 4.1 Core API

用户认证相关

```
POST /api/auth/register
```

Request:

| Param Name | Param Type | isRequired | Description |
| ---------- | ---------- | ---------- | ----------- |
| email      | string     | true       | 用户邮箱地址      |
| password   | string     | true       | 用户密码        |
| username   | string     | true       | 用户名         |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| success    | boolean    | 注册是否成功      |
| user\_id   | string     | 用户唯一标识      |
| token      | string     | JWT访问令牌     |

```
POST /api/auth/login
```

Request:

| Param Name | Param Type | isRequired | Description |
| ---------- | ---------- | ---------- | ----------- |
| email      | string     | true       | 用户邮箱        |
| password   | string     | true       | 用户密码        |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| success    | boolean    | 登录是否成功      |
| token      | string     | JWT访问令牌     |
| user\_info | object     | 用户基本信息      |

音频处理相关

```
POST /api/audio/upload
```

Request:

| Param Name  | Param Type | isRequired | Description |
| ----------- | ---------- | ---------- | ----------- |
| audio\_file | file       | true       | 音频文件        |
| title       | string     | false      | 音频标题        |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| audio\_id  | string     | 音频文件ID      |
| duration   | float      | 音频时长(秒)     |
| file\_path | string     | 文件存储路径      |

```
GET /api/audio/analyze/{audio_id}
```

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| emotions   | array      | 情绪分析结果时间序列  |
| features   | object     | 音频特征数据      |
| metadata   | object     | 音频元数据信息     |

实时WebSocket接口

```
WebSocket /ws/realtime
```

发送消息格式:

| Param Name | Param Type | Description                                                 |
| ---------- | ---------- | ----------------------------------------------------------- |
| type       | string     | 消息类型: "start\_recording", "stop\_recording", "audio\_chunk" |
| data       | object     | 消息数据内容                                                      |

接收消息格式:

| Param Name | Param Type | Description                                             |
| ---------- | ---------- | ------------------------------------------------------- |
| type       | string     | 消息类型: "emotion\_result", "visualization\_data", "error" |
| timestamp  | float      | 时间戳                                                     |
| data       | object     | 结果数据                                                    |

Example

```json
{
  "type": "emotion_result",
  "timestamp": 1634567890.123,
  "data": {
    "emotions": {
      "happy": 0.7,
      "sad": 0.1,
      "angry": 0.1,
      "neutral": 0.1
    },
    "confidence": 0.85,
    "audio_features": {
      "mfcc": [1.2, -0.5, 0.8],
      "spectral_centroid": 2500.0,
      "tempo": 120.0
    }
  }
}
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[客户端请求] --> B[FastAPI路由层]
    B --> C[认证中间件]
    C --> D[业务逻辑层]
    D --> E[音频处理服务]
    D --> F[情绪识别服务]
    D --> G[数据访问层]
    E --> H[音频特征提取]
    F --> I[深度学习推理]
    G --> J[(SQLite数据库)]
    
    K[WebSocket连接] --> L[实时数据处理器]
    L --> M[音频流处理]
    L --> N[实时情绪分析]
    M --> O[可视化数据生成]
    N --> O

    subgraph 服务器端
        B
        C
        D
        E
        F
        G
        H
        I
        L
        M
        N
        O
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ AUDIO_FILE : uploads
    USER ||--o{ ANALYSIS_SESSION : creates
    AUDIO_FILE ||--o{ EMOTION_RESULT : generates
    ANALYSIS_SESSION ||--o{ EMOTION_RESULT : contains
    USER ||--o{ USER_PREFERENCE : has

    USER {
        string id PK
        string email
        string username
        string password_hash
        string user_type
        datetime created_at
        datetime updated_at
    }
    
    AUDIO_FILE {
        string id PK
        string user_id FK
        string filename
        string file_path
        float duration
        string format
        int file_size
        datetime uploaded_at
    }
    
    ANALYSIS_SESSION {
        string id PK
        string user_id FK
        string session_type
        datetime start_time
        datetime end_time
        json metadata
    }
    
    EMOTION_RESULT {
        string id PK
        string audio_file_id FK
        string session_id FK
        float timestamp
        json emotions
        float confidence
        json audio_features
        datetime created_at
    }
    
    USER_PREFERENCE {
        string id PK
        string user_id FK
        string preference_type
        json settings
        datetime updated_at
    }
```

### 6.2 Data Definition Language

用户表 (users)

```sql
-- 创建用户表
CREATE TABLE users (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) DEFAULT 'basic' CHECK (user_type IN ('guest', 'basic', 'premium')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

音频文件表 (audio\_files)

```sql
-- 创建音频文件表
CREATE TABLE audio_files (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    duration REAL NOT NULL,
    format VARCHAR(10) NOT NULL,
    file_size INTEGER NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_audio_files_user_id ON audio_files(user_id);
CREATE INDEX idx_audio_files_uploaded_at ON audio_files(uploaded_at DESC);
```

分析会话表 (analysis\_sessions)

```sql
-- 创建分析会话表
CREATE TABLE analysis_sessions (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    session_type VARCHAR(50) NOT NULL CHECK (session_type IN ('realtime', 'file_analysis', 'batch_processing')),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    metadata TEXT, -- JSON格式存储会话元数据
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_analysis_sessions_user_id ON analysis_sessions(user_id);
CREATE INDEX idx_analysis_sessions_start_time ON analysis_sessions(start_time DESC);
```

情绪识别结果表 (emotion\_results)

```sql
-- 创建情绪识别结果表
CREATE TABLE emotion_results (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    audio_file_id TEXT,
    session_id TEXT,
    timestamp REAL NOT NULL,
    emotions TEXT NOT NULL, -- JSON格式存储情绪分析结果
    confidence REAL NOT NULL,
    audio_features TEXT, -- JSON格式存储音频特征
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (audio_file_id) REFERENCES audio_files(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES analysis_sessions(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_emotion_results_audio_file_id ON emotion_results(audio_file_id);
CREATE INDEX idx_emotion_results_session_id ON emotion_results(session_id);
CREATE INDEX idx_emotion_results_timestamp ON emotion_results(timestamp);
CREATE INDEX idx_emotion_results_confidence ON emotion_results(confidence DESC);
```

用户偏好设置表 (user\_preferences)

```sql
-- 创建用户偏好设置表
CREATE TABLE user_preferences (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    preference_type VARCHAR(50) NOT NULL CHECK (preference_type IN ('visualization_theme', 'audio_settings', 'ui_preferences')),
    settings TEXT NOT NULL, -- JSON格式存储设置数据
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX idx_user_preferences_type ON user_preferences(preference_type);

-- 初始化数据
INSERT INTO users (email, username, password_hash, user_type) VALUES
('demo@audiovibe.com', 'demo_user', 'hashed_password_here', 'premium'),
('test@audiovibe.com', 'test_user', 'hashed_password_here', 'basic');

INSERT INTO user_preferences (user_id, preference_type, settings) VALUES
((SELECT id FROM users WHERE email = 'demo@audiovibe.com'), 'visualization_theme', '{"theme": "neon_blue", "particle_count": 1000, "color_scheme": "gradient"}'),
((SELECT id FROM users WHERE email = 'demo@audiovibe.com'), 'audio_settings', '{"sample_rate": 44100, "buffer_size": 1024, "noise_reduction": true}');
```

