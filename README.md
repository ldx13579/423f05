# 美食分享平台

一个功能完整的美食分享平台，用户可以分享菜谱、发布美食动态、关注其他创作者。

## 功能特性

### 用户系统
- 用户注册与登录（JWT认证）
- 个人主页展示
- 编辑个人资料（头像、用户名、简介）
- 关注/粉丝系统

### 菜谱系统
- 发布新菜谱（支持步骤图文、食材、烹饪时间、难度）
- 编辑已有菜谱
- 按菜系、口味、难度筛选浏览
- 关键词搜索
- 评分与评论（支持图片）
- 收藏与点赞

### 动态系统
- 发布美食动态（类似朋友圈）
- 支持图片上传
- 点赞功能

### 个人中心
- 查看发布的菜谱
- 查看发布的动态
- 查看收藏的菜谱
- 关注列表和粉丝列表

## 技术栈

### 后端
- **运行环境**: Node.js
- **框架**: Express.js
- **语言**: TypeScript
- **数据库**: MongoDB + Mongoose
- **认证**: JWT (jsonwebtoken)
- **文件上传**: Multer
- **密码加密**: bcryptjs
- **数据验证**: express-validator

### 前端
- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **语言**: TypeScript
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP客户端**: Axios

## 项目结构

```
food-sharing-platform/
├── client/                     # 前端项目
│   ├── src/
│   │   ├── api/               # API接口封装
│   │   ├── components/        # 公共组件
│   │   ├── router/            # 路由配置
│   │   ├── stores/            # Pinia状态管理
│   │   ├── types/             # TypeScript类型定义
│   │   ├── views/             # 页面组件
│   │   ├── App.vue            # 根组件
│   │   └── main.ts            # 入口文件
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                     # 后端项目
│   ├── src/
│   │   ├── config/            # 配置文件
│   │   ├── controllers/       # 控制器
│   │   ├── middleware/        # 中间件
│   │   ├── models/            # 数据模型
│   │   ├── routes/            # 路由定义
│   │   └── index.ts           # 入口文件
│   ├── .env                   # 环境变量
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
├── LICENSE
└── README.md
```

## 快速开始

### 环境要求
- Node.js >= 16.x
- MongoDB >= 5.x
- npm 或 yarn 或 pnpm

### 安装依赖

1. 安装后端依赖
```bash
cd server
npm install
```

2. 安装前端依赖
```bash
cd ../client
npm install
```

### 配置环境变量

在 `server` 目录下创建 `.env` 文件（已默认创建）：

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/food-sharing
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

### 启动项目

1. 确保MongoDB已启动

2. 启动后端服务
```bash
cd server
npm run dev
```
后端服务将在 http://localhost:3000 运行

3. 启动前端开发服务器（新终端）
```bash
cd client
npm run dev
```
前端服务将在 http://localhost:5173 运行

### 构建生产版本

1. 构建后端
```bash
cd server
npm run build
npm start
```

2. 构建前端
```bash
cd client
npm run build
```

## API接口概览

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 用户接口
- `GET /api/users/profile/:userId` - 获取用户资料
- `PUT /api/users/profile` - 更新用户资料
- `GET /api/users/:userId/recipes` - 获取用户菜谱
- `GET /api/users/:userId/feeds` - 获取用户动态
- `GET /api/users/:userId/favorites` - 获取用户收藏
- `POST /api/users/follow/:userId` - 关注用户
- `DELETE /api/users/follow/:userId` - 取消关注

### 菜谱接口
- `GET /api/recipes` - 获取菜谱列表（支持筛选和搜索）
- `GET /api/recipes/:id` - 获取菜谱详情
- `POST /api/recipes` - 发布菜谱
- `PUT /api/recipes/:id` - 编辑菜谱
- `DELETE /api/recipes/:id` - 删除菜谱
- `POST /api/recipes/:id/like` - 点赞菜谱
- `DELETE /api/recipes/:id/like` - 取消点赞
- `POST /api/recipes/:id/favorite` - 收藏菜谱
- `DELETE /api/recipes/:id/favorite` - 取消收藏

### 评论接口
- `GET /api/comments/recipe/:recipeId` - 获取菜谱评论
- `POST /api/comments/recipe/:recipeId` - 发表评论
- `DELETE /api/comments/:id` - 删除评论

### 动态接口
- `GET /api/feeds` - 获取动态列表
- `GET /api/feeds/:id` - 获取动态详情
- `POST /api/feeds` - 发布动态
- `DELETE /api/feeds/:id` - 删除动态

### 上传接口
- `POST /api/upload` - 上传单张图片
- `POST /api/upload/multiple` - 上传多张图片

## 数据模型

### User (用户)
- `username`: 用户名
- `email`: 邮箱
- `password`: 密码（加密存储）
- `avatar`: 头像URL
- `bio`: 个人简介
- `following`: 关注的用户ID列表
- `followers`: 粉丝用户ID列表

### Recipe (菜谱)
- `title`: 标题
- `description`: 描述
- `coverImage`: 封面图片
- `cuisine`: 菜系
- `taste`: 口味
- `difficulty`: 难度（easy/medium/hard）
- `cookingTime`: 烹饪时间（分钟）
- `servings`: 份量
- `ingredients`: 食材列表
- `steps`: 步骤列表
- `author`: 作者ID
- `averageRating`: 平均评分
- `ratingCount`: 评分次数
- `likeCount`: 点赞数
- `favoriteCount`: 收藏数

### Comment (评论)
- `content`: 内容
- `rating`: 评分（1-5）
- `images`: 图片列表
- `author`: 作者ID
- `recipe`: 菜谱ID
- `likes`: 点赞用户ID列表

### Feed (动态)
- `content`: 内容
- `images`: 图片列表
- `author`: 作者ID
- `likes`: 点赞用户ID列表

### Favorite (收藏)
- `user`: 用户ID
- `recipe`: 菜谱ID

### Like (点赞)
- `user`: 用户ID
- `targetId`: 目标ID
- `targetType`: 目标类型（recipe/comment/feed）

## License

MIT License
