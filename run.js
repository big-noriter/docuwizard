const express = require('express');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;

console.log('🚀 통합 애플리케이션 시작');

// 백엔드 서버 시작 (포트 5000)
const backendServer = spawn('node', ['server.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '5000' }
});

// 잠시 대기 후 프론트엔드 설정
setTimeout(() => {
  console.log('🌐 프론트엔드 서버 설정 중...');
  
  // API 프록시 미들웨어 설정
  app.use('/api', (req, res) => {
    const { createProxyMiddleware } = require('http-proxy-middleware');
    const proxy = createProxyMiddleware({
      target: 'http://localhost:5000',
      changeOrigin: true,
      logLevel: 'silent'
    });
    proxy(req, res);
  });

  // 정적 파일 제공
  app.use(express.static(path.join(__dirname, 'client')));

  // SPA 라우팅 지원
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ 프론트엔드 서버 실행: http://localhost:${PORT}`);
    console.log(`🌐 외부 접속: http://0.0.0.0:${PORT}`);
  });

}, 3000);

// 종료 처리
process.on('SIGINT', () => {
  console.log('\n애플리케이션 종료 중...');
  backendServer.kill('SIGTERM');
  process.exit(0);
});