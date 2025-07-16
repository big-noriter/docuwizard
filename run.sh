#!/bin/bash

echo "🚀 GPT-4 문서 생성 플랫폼 시작 중..."

# 기존 프로세스 정리
pkill -f "node server.mjs" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
sleep 1

# 서버와 클라이언트 동시 실행
npx concurrently \
  --kill-others \
  --names "server,client" \
  --prefix-colors "blue,green" \
  "node server.mjs" \
  "cd client && npx vite --port 3000 --host 0.0.0.0"