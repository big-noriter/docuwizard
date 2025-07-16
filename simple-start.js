const { spawn } = require('child_process');

console.log('🚀 간단한 서버 시작');

// 백엔드 서버 시작
console.log('📊 백엔드 서버 시작...');
const server = spawn('node', ['server.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '5000' }
});

// 프론트엔드 개발 서버 시작 (호스트 체크 비활성화)
setTimeout(() => {
  console.log('🌐 프론트엔드 서버 시작...');
  const client = spawn('npx', ['vite', '--host', '0.0.0.0', '--port', '3000'], {
    cwd: './client',
    stdio: 'inherit',
    env: { 
      ...process.env,
      VITE_API_URL: 'http://localhost:5000'
    }
  });
}, 2000);