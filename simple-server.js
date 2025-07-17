// Simplified server for deployment testing
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 Starting Simple GPT Document Generator Server');
console.log(`📍 Port: ${PORT}`);
console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);

// Basic middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-requested-with');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Health check endpoint (required for deployment)
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'GPT Document Generator',
    port: PORT,
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'GPT-4 Server is running', 
    timestamp: new Date().toISOString(),
    openai: process.env.OPENAI_API_KEY ? 'available' : 'not configured'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'GPT Document Generator API is running',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      api_health: '/api/health'
    }
  });
});

// Simple chat endpoint for testing
app.post('/api/chat', (req, res) => {
  const { sessionId, message } = req.body;
  
  // Fallback response
  const aiResponse = `안녕하세요! GPT Document Generator에 오신 것을 환영합니다. 

현재 간단한 테스트 모드로 실행 중입니다. 

실제 AI 기능을 사용하려면 OpenAI API 키를 환경변수에 설정해주세요:
- OPENAI_API_KEY=your_api_key_here

요청하신 메시지: "${message}"
세션 ID: ${sessionId}

어떤 종류의 문서를 작성하고 싶으신가요?
- 📋 사업계획서
- 📄 기술문서
- 📝 회의록
- 📊 보고서
- 💼 제안서`;

  const assistantMessage = {
    id: `msg_${Date.now()}_assistant`,
    sessionId,
    role: 'assistant',
    content: aiResponse,
    createdAt: new Date().toISOString(),
    metadata: {}
  };

  res.json({
    message: assistantMessage,
    templateSuggestion: null,
    nextQuestions: [],
    needsSearch: false,
    needsDiagram: false
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message,
    timestamp: new Date().toISOString()
  });
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 GPT Document Generator is running on port ${PORT}`);
  console.log(`🌐 Access the application at: http://localhost:${PORT}`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log(`🤖 OpenAI integration: ${process.env.OPENAI_API_KEY ? '✅ Available' : '⚠️  Not configured'}`);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('🔄 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🔄 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = app;