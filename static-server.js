const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

console.log('🌐 정적 파일 서버 시작');

// API 프록시 - 백엔드 서버로 전달
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:5000',
  changeOrigin: true,
  logLevel: 'silent'
}));

// 정적 파일 제공 - 빌드된 React 앱
app.use(express.static(path.join(__dirname, 'client/dist')));

// SPA 라우팅 지원 - 모든 요청을 index.html로 리다이렉트
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ 서버 실행 완료: http://localhost:${PORT}`);
  console.log(`🔗 외부 접속: http://0.0.0.0:${PORT}`);
});