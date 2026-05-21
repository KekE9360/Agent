# Agent Platform - 电商低代码 AI Agent 管理系统

## 项目结构

```
Agent/
├── backend/                    # 后端服务
│   ├── app/
│   │   ├── api/               # API 路由
│   │   │   ├── auth.py        # 认证接口
│   │   │   ├── agents.py      # Agent 管理
│   │   │   ├── skills.py      # Skill 管理
│   │   │   ├── debug.py       # 调试接口
│   │   │   └── monitor.py     # 监控接口
│   │   ├── core/              # 核心配置
│   │   │   ├── config.py      # 配置管理
│   │   │   ├── database.py    # 数据库连接
│   │   │   ├── security.py    # 安全工具
│   │   │   └── deps.py        # 依赖注入
│   │   ├── models/            # 数据模型
│   │   ├── schemas/           # Pydantic Schema
│   │   └── main.py            # 应用入口
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                   # 前端应用
│   ├── src/
│   │   ├── components/        # 组件
│   │   │   ├── canvas/        # 画布组件
│   │   │   ├── config/        # 配置面板
│   │   │   ├── debug/         # 调试面板
│   │   │   ├── layout/        # 布局组件
│   │   │   └── skill/         # Skill 面板
│   │   ├── pages/             # 页面
│   │   ├── services/          # API 服务
│   │   ├── stores/            # 状态管理
│   │   ├── types/             # 类型定义
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml          # Docker 编排
└── prd.md                      # 产品需求文档
```

## 快速开始

### 1. 启动基础设施

```bash
docker-compose up -d
```

### 2. 启动后端

```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

### 4. 访问应用

- 前端: http://localhost:3000
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs

## 技术栈

### 后端
- Python 3.11 + FastAPI
- PostgreSQL + MongoDB + Redis
- SQLAlchemy 2.0 (async)
- JWT 认证

### 前端
- React 18 + TypeScript
- Vite
- Ant Design 5
- React Flow (画布)
- Zustand (状态管理)
- React Query (数据请求)

## 核心功能

- ✅ 用户认证与租户管理
- ✅ Agent 可视化编辑器
- ✅ Skill 组件拖拽
- ✅ 流程编排
- ✅ 在线调试
- ✅ 版本管理
- ✅ 监控看板
