#!/usr/bin/env node

const express = require('express');
const path = require('path');
const { spawn } = require('child_process');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 통합 서버 시작');

// 백엔드 서버 시작
console.log('📊 백엔드 API 서버 시작 중...');
const apiServer = spawn('node', ['server.mjs'], {
  env: { ...process.env, PORT: '5000' },
  stdio: 'inherit'
});

// 잠시 대기 후 프론트엔드 서버 설정
setTimeout(() => {
  console.log('🌐 프론트엔드 서버 설정 중...');
  
  // API 프록시 설정
  app.use('/api', createProxyMiddleware({
    target: 'http://localhost:5000',
    changeOrigin: true,
    logLevel: 'silent'
  }));

  // 정적 파일 제공 (개발 모드에서는 Vite에서 제공)
  app.use(express.static(path.join(__dirname, 'client/dist')));

  // SPA 라우팅 지원
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });

  // 서버 시작
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 통합 서버가 포트 ${PORT}에서 실행 중`);
    console.log(`📱 브라우저에서 접속: http://localhost:${PORT}`);
  });

  // 종료 처리
  process.on('SIGINT', () => {
    console.log('\n서버 종료 중...');
    apiServer.kill('SIGTERM');
    process.exit(0);
  });

}, 3000);