#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 GPT-4 문서 생성 플랫폼 시작 중...');

// 기존 프로세스 정리
const killProcesses = () => {
  try {
    spawn('pkill', ['-f', 'node server.mjs'], { stdio: 'ignore' });
    spawn('pkill', ['-f', 'vite'], { stdio: 'ignore' });
  } catch (error) {
    // 무시
  }
};

killProcesses();

// 잠시 대기
setTimeout(() => {
  console.log('📊 서버와 클라이언트를 동시에 시작합니다...');
  
  // 먼저 서버 시작
  const server = spawn('node', ['server.mjs'], {
    stdio: 'inherit',
    cwd: process.cwd(),
    env: { ...process.env, PORT: '5000' }
  });

  // 잠시 후 클라이언트 시작
  setTimeout(() => {
    const client = spawn('npx', ['vite'], {
      stdio: 'inherit',
      cwd: path.join(process.cwd(), 'client'),
      env: { 
        ...process.env, 
        PORT: '3000',
        VITE_API_URL: 'http://localhost:5000'
      }
    });

    // 프로세스 종료 신호 처리
    const cleanup = () => {
      console.log('\n애플리케이션을 종료합니다...');
      server.kill('SIGTERM');
      client.kill('SIGTERM');
      process.exit(0);
    };

    server.on('close', cleanup);
    client.on('close', cleanup);
    
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  }, 2000);

}, 1000);