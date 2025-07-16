import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createServer } from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어 설정
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 기본 라우트
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// 간단한 채팅 세션 API (임시)
app.get('/api/chat/sessions/:userId', (req, res) => {
  res.json([]);
});

app.post('/api/chat/sessions', (req, res) => {
  const newSession = {
    id: `session_${Date.now()}`,
    title: req.body.title || '새 채팅',
    userId: req.body.userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  res.json(newSession);
});

// 문서 API (임시)
app.get('/api/documents/:userId', (req, res) => {
  res.json([]);
});

const httpServer = createServer(app);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Basic APIs ready`);
});