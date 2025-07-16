#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 GPT-4 문서 생성 플랫폼 시작');

// 기존 프로세스 정리
const cleanup = () => {
  try {
    spawn('pkill', ['-f', 'node.*server'], { stdio: 'ignore' });
    spawn('pkill', ['-f', 'vite'], { stdio: 'ignore' });
  } catch (err) {}
};

cleanup();

setTimeout(() => {
  // 서버 시작
  console.log('📊 백엔드 서버 시작 중...');
  const server = spawn('node', ['server.mjs'], {
    stdio: 'pipe',
    env: { ...process.env, PORT: '5000' }
  });

  server.stdout.on('data', (data) => {
    console.log(`서버: ${data.toString().trim()}`);
  });

  server.stderr.on('data', (data) => {
    console.error(`서버 오류: ${data.toString().trim()}`);
  });

  // 클라이언트 시작
  setTimeout(() => {
    console.log('🌐 프론트엔드 클라이언트 시작 중...');
    const client = spawn('npx', ['vite', '--port', '3000', '--host', '0.0.0.0'], {
      cwd: path.join(process.cwd(), 'client'),
      stdio: 'pipe',
      env: { 
        ...process.env,
        VITE_API_URL: 'http://localhost:5000'
      }
    });

    client.stdout.on('data', (data) => {
      const output = data.toString().trim();
      if (output.includes('Local:') || output.includes('ready')) {
        console.log(`클라이언트: ${output}`);
      }
    });

    client.stderr.on('data', (data) => {
      console.error(`클라이언트 오류: ${data.toString().trim()}`);
    });

    // 종료 처리
    const shutdown = () => {
      console.log('\n애플리케이션 종료 중...');
      server.kill('SIGTERM');
      client.kill('SIGTERM');
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    
  }, 3000);

}, 1000);