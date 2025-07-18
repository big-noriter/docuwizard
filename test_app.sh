#!/bin/bash

echo "=== GPT Document Generator API Testing ==="
echo ""

# Test 1: Health Check
echo "1. Health Check Test:"
curl -s http://localhost:3000/health | head -1
echo ""

# Test 2: Web Search API
echo "2. Web Search API Test:"
curl -s -X POST http://localhost:3000/api/web-search \
  -H "Content-Type: application/json" \
  -d '{"query":"AI 기술","type":"general"}' | grep -o '"query":"[^"]*"'
echo ""

# Test 3: Chat API
echo "3. Chat API Test:"
curl -s -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"test123","message":"안녕하세요"}' | grep -o '"role":"[^"]*"'
echo ""

# Test 4: Document Generation API
echo "4. Document Generation API Test:"
curl -s -X POST http://localhost:3000/api/documents/generate \
  -H "Content-Type: application/json" \
  -d '{"templateId":"business-proposal","sessionId":"test123","userResponses":{"회사명":"테스트회사","사업분야":"AI 솔루션"}}' | grep -o '"title":"[^"]*"'
echo ""

echo "=== All Tests Completed ==="
