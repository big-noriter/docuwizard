import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { registerRoutes } from './routes';
import { initializeDefaultTemplates } from './init-templates';

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어 설정
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 초기화 및 서버 시작
async function startServer() {
  try {
    // 템플릿 초기화
    await initializeDefaultTemplates();
    
    // 라우트 등록
    const server = await registerRoutes(app);
    
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Database connected`);
      console.log(`🤖 GPT-4 integration ready`);
      console.log(`📝 Templates initialized`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();