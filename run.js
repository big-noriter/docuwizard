#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting GPT-4 Document Platform...');

// Kill existing processes
const killExisting = () => {
  try {
    spawn('pkill', ['-f', 'node.*server'], { stdio: 'ignore' });
    spawn('pkill', ['-f', 'vite'], { stdio: 'ignore' });
  } catch (error) {
    // Ignore errors
  }
};

killExisting();

setTimeout(() => {
  console.log('📊 Starting backend server...');
  
  // Start backend server
  const server = spawn('node', ['server.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, PORT: '5000' }
  });

  setTimeout(() => {
    console.log('🌐 Starting frontend client...');
    
    // Start frontend client
    const client = spawn('npx', ['vite', '--port', '3000', '--host', '0.0.0.0'], {
      stdio: 'inherit',
      cwd: path.join(process.cwd(), 'client'),
      env: { 
        ...process.env,
        VITE_API_URL: 'http://localhost:5000'
      }
    });

    // Handle shutdown
    const cleanup = () => {
      console.log('\nShutting down...');
      server.kill('SIGTERM');
      client.kill('SIGTERM');
      process.exit(0);
    };

    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
    
    server.on('close', () => {
      console.log('Backend server stopped');
      client.kill('SIGTERM');
    });
    
    client.on('close', () => {
      console.log('Frontend client stopped');
      server.kill('SIGTERM');
    });

  }, 3000);

}, 1000);