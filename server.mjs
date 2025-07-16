import OpenAI from 'openai';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';

const app = express();
const PORT = process.env.PORT || 5000;

// OpenAI 클라이언트 초기화
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 미들웨어 설정
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'https://f875796d-e99b-4669-9598-5785a21ca364-00-1rr5x48f49djl.picard.replit.dev'],
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 임시 저장소 (메모리)
const sessions = new Map();
const messages = new Map();
const documents = new Map();

// 기본 라우트
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'GPT-4 Server is running', timestamp: new Date().toISOString() });
});

// 채팅 세션 API
app.get('/api/chat/sessions/:userId', (req, res) => {
  const { userId } = req.params;
  const userSessions = Array.from(sessions.values()).filter(s => s.userId === userId);
  res.json(userSessions);
});

app.post('/api/chat/sessions', (req, res) => {
  const newSession = {
    id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: req.body.title || '새 채팅',
    userId: req.body.userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  sessions.set(newSession.id, newSession);
  res.json(newSession);
});

// 채팅 메시지 API
app.get('/api/chat/sessions/:sessionId/messages', (req, res) => {
  const { sessionId } = req.params;
  const sessionMessages = messages.get(sessionId) || [];
  res.json(sessionMessages);
});

app.post('/api/chat', async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    
    if (!sessionId || !message) {
      return res.status(400).json({ error: 'sessionId와 message가 필요합니다.' });
    }

    // 기존 대화 히스토리
    const sessionMessages = messages.get(sessionId) || [];
    
    // 사용자 메시지 저장
    const userMessage = {
      id: `msg_${Date.now()}_user`,
      sessionId,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString()
    };
    
    sessionMessages.push(userMessage);

    // GPT-4 응답 생성
    const conversationHistory = sessionMessages.slice(-10).map(m => ({
      role: m.role,
      content: m.content
    }));

    const systemPrompt = `당신은 전문 문서 생성을 도와주는 AI 어시스턴트입니다. 
사용자와 대화하여 다음과 같은 문서 유형을 생성할 수 있습니다:
- 사업계획서
- 기술문서
- 회의록
- 보고서
- 제안서

사용자의 요청을 분석하여 적절한 질문을 하고, 필요한 정보를 수집한 후 전문적인 문서를 생성해드립니다.
응답은 친근하고 도움이 되도록 해주세요.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // 최신 GPT-4 모델 사용
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationHistory
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const aiResponse = response.choices[0].message.content;

    // AI 응답 저장
    const assistantMessage = {
      id: `msg_${Date.now()}_assistant`,
      sessionId,
      role: 'assistant',
      content: aiResponse,
      createdAt: new Date().toISOString(),
      metadata: {}
    };

    sessionMessages.push(assistantMessage);
    messages.set(sessionId, sessionMessages);

    // 세션 업데이트 시간 갱신
    const session = sessions.get(sessionId);
    if (session) {
      session.updatedAt = new Date().toISOString();
      sessions.set(sessionId, session);
    }

    res.json({
      message: assistantMessage,
      templateSuggestion: null,
      nextQuestions: [],
      needsSearch: false,
      needsDiagram: false
    });

  } catch (error) {
    console.error('GPT API 오류:', error);
    res.status(500).json({ 
      error: 'AI 응답 생성 중 오류가 발생했습니다.',
      details: error.message 
    });
  }
});

// 문서 API
app.get('/api/documents/:userId', (req, res) => {
  const { userId } = req.params;
  const userDocuments = Array.from(documents.values()).filter(d => d.userId === userId);
  res.json(userDocuments);
});

// 웹 검색 API
app.post('/api/web-search', async (req, res) => {
  try {
    const { query, fieldId } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: '검색 쿼리가 필요합니다.' });
    }

    // GPT-4를 사용하여 웹 검색 결과 시뮬레이션 (실제 웹 검색 대신)
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "당신은 시장 조사 전문가입니다. 주어진 키워드에 대해 최신 시장 동향, 통계, 업계 현황을 한국어로 제공해주세요. 구체적인 수치와 신뢰할 만한 정보를 포함하여 답변해주세요."
        },
        {
          role: "user",
          content: `"${query}"에 대한 최신 시장 조사 정보를 제공해주세요. 시장 규모, 동향, 주요 플레이어, 성장률 등의 정보를 포함해주세요.`
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });

    const searchResult = {
      query,
      fieldId,
      summary: completion.choices[0].message.content,
      timestamp: new Date().toISOString()
    };

    res.json(searchResult);
  } catch (error) {
    console.error('웹 검색 오류:', error);
    res.status(500).json({ 
      error: '웹 검색 중 오류가 발생했습니다.',
      details: error.message 
    });
  }
});

// 템플릿 API (임시)
app.get('/api/templates', (req, res) => {
  const defaultTemplates = [
    {
      id: 'business_plan',
      name: '사업계획서',
      description: '창업 및 사업 확장을 위한 종합적인 사업계획서',
      category: 'business'
    },
    {
      id: 'technical_doc',
      name: '기술문서',
      description: '시스템 설계 및 기술 사양서',
      category: 'technical'
    },
    {
      id: 'meeting_minutes',
      name: '회의록',
      description: '회의 내용과 결정사항을 정리한 회의록',
      category: 'meeting'
    }
  ];
  res.json(defaultTemplates);
});

const httpServer = createServer(app);

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🤖 GPT-4 integration ready`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});