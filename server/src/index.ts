import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { config } from './config';
import { connectDatabase } from './config/database';
import { authRoutes } from './routes/auth.routes';
import { userRoutes } from './routes/user.routes';
import { recipeRoutes } from './routes/recipe.routes';
import { commentRoutes } from './routes/comment.routes';
import { feedRoutes } from './routes/feed.routes';
import { uploadRoutes } from './routes/upload.routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadDir));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/feeds', feedRoutes);
app.use('/api/upload', uploadRoutes);

app.use(errorHandler);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '美食分享平台API运行正常' });
});

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(config.port, () => {
      console.log(`🚀 服务器运行在端口 ${config.port}`);
      console.log(`📊 API地址: http://localhost:${config.port}/api`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

startServer();
