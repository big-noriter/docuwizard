#!/usr/bin/env node

// Simple production starter that bypasses TypeScript compilation issues
// This file directly starts the server for deployment

console.log('🚀 Starting GPT Document Generator for Production');

// Set production environment
process.env.NODE_ENV = 'production';
process.env.PORT = process.env.PORT || '3000';

// Import and start the server
import('./server.mjs')
  .then(() => {
    console.log('✅ Server started successfully');
  })
  .catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🔄 Received SIGTERM signal, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🔄 Received SIGINT signal, shutting down gracefully');  
  process.exit(0);
});