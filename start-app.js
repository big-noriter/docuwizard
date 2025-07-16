const { spawn } = require('child_process');

console.log('🚀 GPT-4 문서 생성 플랫폼 시작...');

// 서버 시작 (포트 5000)
const server = spawn('node', ['server.mjs'], { 
  stdio: 'inherit',
  env: { ...process.env, PORT: '5000' }
});

console.log('📊 서버가 포트 5000에서 시작됩니다...');

// 2초 후 클라이언트 시작 (포트 3000)
setTimeout(() => {
  console.log('🌐 클라이언트가 포트 3000에서 시작됩니다...');
  
  const client = spawn('npx', ['vite'], {
    stdio: 'inherit',
    cwd: './client',
    env: { ...process.env, PORT: '3000' }
  });

  // 종료 처리
  const cleanup = () => {
    server.kill();
    client.kill();
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  
}, 2000);