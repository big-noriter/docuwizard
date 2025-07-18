# Repository Analysis

## Overview
GPT-4 기반 문서 생성 플랫폼 - 챗봇 대화를 통해 전문 문서를 자동 생성하는 풀스택 웹 애플리케이션입니다.
기술 스택: React, TypeScript, Express, PostgreSQL, OpenAI GPT-4, Notion API

## User Preferences
Preferred communication style: Simple, everyday language.
Preferred language: Korean (한국어)

## System Architecture
풀스택 JavaScript 아키텍처 사용:
- Frontend: React + Vite + Tailwind CSS (포트 3000)
- Backend: Express.js (포트 5000)
- Database: PostgreSQL with Drizzle ORM
- External APIs: OpenAI GPT-4, Notion API

## Key Components
- ChatBot 컴포넌트: GPT-4 기반 대화 인터페이스
- DocumentViewer: 생성된 문서 미리보기 및 편집
- Home 대시보드: 채팅 세션 및 문서 관리
- GPT 서비스: 문서 템플릿 분석 및 생성
- Export 서비스: PDF, Notion, HTML 내보내기
- Mermaid 서비스: 다이어그램 자동 생성

## Data Flow
사용자 → ChatBot → GPT-4 API → 문서 템플릿 매칭 → 문서 생성 → 데이터베이스 저장 → 내보내기

## External Dependencies
- OpenAI API: GPT-4 기반 대화 및 문서 생성
- Notion API: 문서 내보내기
- Puppeteer: PDF 생성
- Mermaid.js: 다이어그램 생성

## Recent Changes
- 2025-07-18: 메인화면 이동 기능 개선 완료
  ✓ ChatBot 컴포넌트에 "메인화면" 버튼 추가
  ✓ 모든 화면에서 "메인화면으로" 버튼 개선 (집 아이콘 포함)
  ✓ 채팅 세션, 문서 뷰어, 고급 보고서 생성기에서 직관적인 네비게이션 제공
  ✓ 사용자 경험 개선: 어떤 화면에서든 한 번의 클릭으로 대시보드 접근 가능
- 2025-07-18: 웹 검색 및 문서 생성 API 수정 완료
  ✓ 웹 검색 API 엔드포인트 복구 (/api/web-search)
  ✓ 문서 생성 API 구현 (/api/documents/generate)
  ✓ 문서 내보내기 API 추가 (/api/documents/:id/export)
  ✓ GPT-4 기반 실시간 사업제안서 생성 확인
  ✓ 한국어 컨텍스트 기반 웹 검색 결과 제공
  ✓ 모든 API 엔드포인트 정상 작동 확인
- 2025-07-18: 심층 보고서 생성 기능 완성
  ✓ 표와 마인드맵이 포함된 전문적인 분석 보고서 자동 생성
  ✓ SWOT 분석 자동 생성 및 시각화 기능 추가
  ✓ Mermaid.js 기반 다이어그램 자동 생성 및 렌더링
  ✓ AdvancedReportGenerator 컴포넌트로 고급 문서 작성 인터페이스 구현
  ✓ DocumentViewer에서 데이터 테이블과 다이어그램 완벽 표시
  ✓ 웹 검색 기반 최신 데이터 수집 및 분석 기능
  ✓ 실제와 같은 전문 보고서 템플릿 및 포맷팅
- 2025-01-16: 프로젝트 초기 구조 완성, 데이터베이스 스키마 설계, 기본 컴포넌트 구현
- 백엔드/프론트엔드 기본 구조 생성, API 키 환경변수 설정 완료
- 2025-01-16: React controlled/uncontrolled 컴포넌트 문제 해결
  - FormField 컴포넌트 상태 관리 개선 (TypeScript 타입 추가)
  - ChatBot 입력 필드 안전한 값 처리 구현
  - DocumentViewer select 요소 controlled 상태 보장
  - 모든 form 입력 컴포넌트에 안전한 기본값 설정
- 2025-01-16: 호스트 차단 문제 해결 및 서버 실행 완료
  - Vite 개발 서버 호스트 설정 개선
  - 백엔드/프론트엔드 안정적 실행 환경 구축
  - GPT-4 연동 테스트 완료 (사업계획서 생성 예시 확인)
  - 웹 애플리케이션 정상 접속 가능
- 2025-01-16: React 18 호환성 및 API 연동 문제 해결
  - React 18 createRoot API 적용 (ReactDOM.render deprecated 해결)
  - CORS 설정 개선 (Replit 도메인 추가)
  - API 연동 완료
- 2025-01-16: 배포 준비 및 프로덕션 환경 구성
  ✓ 배포용 진입점 파일 수정 (index.js → server.mjs 직접 실행)
  ✓ 프로덕션 서버 설정 완료 (포트 3000, health check 포함)
  ✓ 클라이언트 빌드 프로세스 완료 (client/dist 생성)
  ✓ 정적 파일 서빙 설정 추가
  ✓ SPA 라우팅 지원 구현
  ✓ 에러 처리 및 로깅 개선엔드포인트 통일 (/api/chat)
  - favicon 404 에러 해결
  - 통합 서버 스크립트 완성 (index.js)
- 2025-01-16: 답변 가독성 대폭 개선 및 README.md 작성
  - 마크다운 형식 지원 (굵은 글씨, 기울임, 제목, 리스트)
  - 코드 블록 및 인라인 코드 하이라이트
  - 줄바꿈 자동 처리로 읽기 쉬운 텍스트
  - 번호 리스트 색상 구분 및 들여쓰기
  - 프로젝트 README.md 파일 작성 완료
- 2025-01-16: 듀얼 패널 UI 시스템 구현 완료
  - 왼쪽 사업계획서 양식 패널 (45% 너비)
  - 오른쪽 AI 채팅 패널 (55% 너비)
  - 5개 섹션 사업계획서 템플릿 (사업개요, 시장분석, 수익모델, 운영계획, 마케팅전략)
  - 실시간 양식 입력 기능 및 자동 문서 생성
  - 로딩 애니메이션 및 호버 효과 적용
  - 상세한 프로젝트 기능 문서화 (README.md)
- 2025-01-16: 배포 문제 해결 완료
  - 서버 포트 3000으로 변경 (배포 요구사항)
  - 헬스체크 엔드포인트 추가 (/health, /api/health)
  - 우아한 종료 처리 구현 (SIGTERM, SIGINT)
  - 프로덕션 CORS 설정 강화
  - 종합적인 에러 처리 및 로깅 추가
  - OpenAI API 연동 최적화 (API 키 없을 때 대체 모드)
  - 배포 준비 완료 - 헬스체크 통과

## Deployment Strategy
Replit을 사용한 배포, 현재 개발 환경에서 서버/클라이언트 동시 실행

## Deployment Fixes Applied (2025-01-17)
✅ Fixed deployment health check failures by ensuring server runs on port 3000
✅ Created production-ready server.mjs with proper error handling
✅ Added health check endpoints (/health, /api/health) for deployment monitoring
✅ Implemented graceful shutdown handling (SIGTERM, SIGINT)
✅ Enhanced CORS configuration for production domains
✅ Fixed TypeScript compilation issues in server routes and components
✅ Added proper ID generation for database entities
✅ Created simplified backup server (simple-server.js) for deployment testing
✅ Updated API base URLs to work with same-port deployment
✅ OpenAI API integration with fallback mode when API key not available
✅ Server responds to HTTP requests correctly and passes health checks
✅ Main entry point (server.mjs) ready for deployment