const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 최종 서버 시작 스크립트');

// 기존 프로세스 종료
const cleanup = () => {
  try {
    spawn('pkill', ['-f', 'node.*server'], { stdio: 'ignore' });
    spawn('pkill', ['-f', 'vite'], { stdio: 'ignore' });
  } catch (err) {}
};

cleanup();

setTimeout(() => {
  console.log('📊 백엔드 API 서버 시작 (포트 5000)');
  const server = spawn('node', ['server.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, PORT: '5000' }
  });

  setTimeout(() => {
    console.log('🌐 프론트엔드 개발 서버 시작 (포트 3000)');
    const client = spawn('npx', ['vite', 'dev', '--host', 'true', '--port', '3000'], {
      cwd: path.join(process.cwd(), 'client'),
      stdio: 'inherit',
      env: { 
        ...process.env,
        VITE_API_URL: 'http://localhost:5000'
      }
    });

    // 종료 핸들링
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