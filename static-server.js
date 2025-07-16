const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

// 정적 파일 서빙
app.use(express.static(path.join(__dirname, 'client/dist')));

// API 프록시 설정
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:5000',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/api'
  }
}));

// 모든 요청을 index.html로 리다이렉트 (SPA 지원)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌐 정적 서버가 포트 ${PORT}에서 실행 중입니다`);
  console.log(`📱 브라우저에서 http://localhost:${PORT} 접속 가능`);
});