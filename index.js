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
  
  // concurrently 실행
  const concurrently = spawn('npx', [
    'concurrently',
    '--kill-others',
    '--names', 'server,client',
    '--prefix-colors', 'blue,green',
    'node server.mjs',
    'cd client && npx vite --port 3000 --host 0.0.0.0'
  ], {
    stdio: 'inherit',
    cwd: process.cwd()
  });

  concurrently.on('close', (code) => {
    console.log(`프로세스가 종료되었습니다. 코드: ${code}`);
  });

  concurrently.on('error', (error) => {
    console.error('프로세스 실행 오류:', error);
  });

  // 프로세스 종료 신호 처리
  process.on('SIGINT', () => {
    console.log('\n애플리케이션을 종료합니다...');
    concurrently.kill('SIGINT');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n애플리케이션을 종료합니다...');
    concurrently.kill('SIGTERM');
    process.exit(0);
  });

}, 1000);