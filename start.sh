#!/bin/bash

echo "🚀 GPT-4 문서 생성 플랫폼 시작 중..."

# 기존 프로세스 정리
pkill -f "node server.mjs" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# 잠시 대기
sleep 2

echo "📊 서버와 클라이언트를 동시에 시작합니다..."

# 서버와 클라이언트를 동시에 실행
npx concurrently \
  --kill-others \
  --names "server,client" \
  --prefix-colors "blue,green" \
  "node server.mjs" \
  "cd client && npx vite --port 3000 --host 0.0.0.0"