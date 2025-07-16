// Production deployment entry point for Replit
// This file starts the server.mjs directly for deployment
const { spawn } = require('child_process');

console.log('🚀 Starting GPT Document Generator for Production Deployment');
console.log(`📍 Environment: ${process.env.NODE_ENV || 'production'}`);
console.log(`🔑 OpenAI API Key: ${process.env.OPENAI_API_KEY ? 'Available' : 'Missing'}`);

// Start the main server directly
const server = spawn('node', ['server.mjs'], {
  stdio: 'inherit',
  env: { 
    ...process.env, 
    NODE_ENV: process.env.NODE_ENV || 'production',
    PORT: process.env.PORT || '3000'
  }
});

// Handle server errors
server.on('error', (error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

server.on('exit', (code, signal) => {
  if (code !== 0) {
    console.error(`❌ Server exited with code ${code} and signal ${signal}`);
    process.exit(1);
  }
});

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`\n🔄 Received ${signal}, shutting down gracefully`);
  server.kill('SIGTERM');
  setTimeout(() => {
    console.log('⚠️  Forced shutdown');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));