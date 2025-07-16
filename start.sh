#!/bin/bash
echo "🚀 GPT 문서 생성 플랫폼 시작"

# 기존 프로세스 종료
pkill -f "node.*server" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# 백엔드 서버 시작
echo "📊 백엔드 API 서버 시작 (포트 5000)"
node server.mjs &
SERVER_PID=$!

# 잠시 대기
sleep 3

# 프론트엔드 서버 시작
echo "🌐 프론트엔드 서버 시작 (포트 3000)"
cd client && npx vite --host 0.0.0.0 --port 3000 &
CLIENT_PID=$!

# 종료 핸들러
cleanup() {
    echo "서버 종료 중..."
    kill $SERVER_PID $CLIENT_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

echo "✅ 서버 실행 완료"
echo "🌐 브라우저에서 접속: http://localhost:3000"

# 서버 유지
wait