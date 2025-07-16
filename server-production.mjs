import OpenAI from 'openai';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Environment validation
console.log('🚀 Starting GPT Document Generator Platform');
console.log(`📍 Port: ${PORT}`);
console.log(`🔑 OpenAI API Key: ${process.env.OPENAI_API_KEY ? 'Available' : 'Missing'}`);

// OpenAI client initialization with error handling
let openai = null;
try {
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    console.log('✅ OpenAI client initialized');
  } else {
    console.warn('⚠️  OpenAI API key not found - API will return fallback responses');
  }
} catch (error) {
  console.error('❌ OpenAI initialization failed:', error.message);
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
  crossOriginEmbedderPolicy: false
}));

// CORS configuration for production
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://*.replit.dev',
    'https://*.replit.app',
    process.env.REPLIT_DEV_DOMAIN,
    process.env.REPL_SLUG && `https://${process.env.REPL_SLUG}.replit.app`
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with']
}));

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// In-memory storage (for demo purposes)
const sessions = new Map();
const messages = new Map();
const documents = new Map();

// Health check endpoint (required for deployment)
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'GPT Document Generator',
    port: PORT
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'GPT-4 Server is running', 
    timestamp: new Date().toISOString(),
    openai: openai ? 'connected' : 'not configured'
  });
});

// Root endpoint for basic connectivity check
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'index.html'), (err) => {
    if (err) {
      res.status(200).json({
        message: 'GPT Document Generator API is running',
        status: 'healthy',
        endpoints: {
          health: '/health',
          api: '/api/*',
          frontend: 'Served from /client'
        }
      });
    }
  });
});

// API Routes
// Chat session management
app.get('/api/chat/sessions/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userSessions = Array.from(sessions.values()).filter(s => s.userId === userId);
    res.json(userSessions);
  } catch (error) {
    console.error('Session retrieval error:', error);
    res.status(500).json({ error: 'Failed to retrieve sessions' });
  }
});

app.post('/api/chat/sessions', (req, res) => {
  try {
    const newSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: req.body.title || '새 채팅',
      userId: req.body.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    sessions.set(newSession.id, newSession);
    res.json(newSession);
  } catch (error) {
    console.error('Session creation error:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Chat messages
app.get('/api/chat/sessions/:sessionId/messages', (req, res) => {
  try {
    const { sessionId } = req.params;
    const sessionMessages = messages.get(sessionId) || [];
    res.json(sessionMessages);
  } catch (error) {
    console.error('Message retrieval error:', error);
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// Main chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    
    if (!sessionId || !message) {
      return res.status(400).json({ error: 'sessionId와 message가 필요합니다.' });
    }

    // Store user message
    const sessionMessages = messages.get(sessionId) || [];
    const userMessage = {
      id: `msg_${Date.now()}_user`,
      sessionId,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString()
    };
    sessionMessages.push(userMessage);

    let aiResponse = '';
    
    if (openai) {
      try {
        // Prepare conversation history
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
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            ...conversationHistory
          ],
          max_tokens: 1000,
          temperature: 0.7
        });

        aiResponse = response.choices[0].message.content;
      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError);
        aiResponse = '죄송합니다. 현재 AI 서비스에 일시적인 문제가 있습니다. 잠시 후 다시 시도해주세요.';
      }
    } else {
      // Fallback response when OpenAI is not configured
      aiResponse = `안녕하세요! GPT Document Generator에 오신 것을 환영합니다. 

현재 OpenAI API 키가 설정되지 않아 데모 모드로 실행 중입니다. 

실제 AI 기능을 사용하려면 OpenAI API 키를 환경변수에 설정해주세요:
- OPENAI_API_KEY=your_api_key_here

그럼에도 불구하고 시스템의 기본 기능들을 테스트해볼 수 있습니다.

어떤 종류의 문서를 작성하고 싶으신가요?
- 📋 사업계획서
- 📄 기술문서
- 📝 회의록
- 📊 보고서
- 💼 제안서`;
    }

    // Store AI response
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

    // Update session timestamp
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
    console.error('Chat API error:', error);
    res.status(500).json({ 
      error: 'AI 응답 생성 중 오류가 발생했습니다.',
      details: error.message 
    });
  }
});

// Documents API
app.get('/api/documents/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userDocuments = Array.from(documents.values()).filter(d => d.userId === userId);
    res.json(userDocuments);
  } catch (error) {
    console.error('Document retrieval error:', error);
    res.status(500).json({ error: 'Failed to retrieve documents' });
  }
});

// Web search API (using GPT-4 for simulation)
app.post('/api/web-search', async (req, res) => {
  try {
    const { query, fieldId } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: '검색 쿼리가 필요합니다.' });
    }

    let searchResult = {
      query,
      fieldId,
      timestamp: new Date().toISOString()
    };

    if (openai) {
      try {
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

        searchResult.summary = completion.choices[0].message.content;
      } catch (openaiError) {
        console.error('OpenAI search error:', openaiError);
        searchResult.summary = `"${query}"에 대한 검색 결과: 현재 AI 서비스에 문제가 있어 상세한 시장 조사 정보를 제공할 수 없습니다.`;
      }
    } else {
      searchResult.summary = `"${query}"에 대한 검색 결과: OpenAI API가 설정되지 않아 실제 시장 조사를 수행할 수 없습니다. API 키를 설정하시면 실시간 시장 분석이 가능합니다.`;
    }

    res.json(searchResult);
  } catch (error) {
    console.error('Web search error:', error);
    res.status(500).json({ 
      error: '웹 검색 중 오류가 발생했습니다.',
      details: error.message 
    });
  }
});

// Templates API
app.get('/api/templates', (req, res) => {
  try {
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
  } catch (error) {
    console.error('Templates error:', error);
    res.status(500).json({ error: 'Failed to retrieve templates' });
  }
});

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, 'client')));
app.use(express.static(path.join(__dirname, 'client/dist')));

// SPA routing - serve index.html for all non-API routes
app.get('*', (req, res) => {
  // First try to serve from client/dist (built version)
  const distIndexPath = path.join(__dirname, 'client/dist/index.html');
  const clientIndexPath = path.join(__dirname, 'client/index.html');
  
  res.sendFile(distIndexPath, (err) => {
    if (err) {
      res.sendFile(clientIndexPath, (fallbackErr) => {
        if (fallbackErr) {
          res.status(404).json({
            error: 'Frontend not found',
            message: 'Please build the client application first',
            suggestion: 'Run: cd client && npm run build'
          });
        }
      });
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown handling
const httpServer = createServer(app);

process.on('SIGTERM', () => {
  console.log('🔄 SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🔄 SIGINT received, shutting down gracefully');
  httpServer.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Start server
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 GPT Document Generator is running on port ${PORT}`);
  console.log(`🌐 Access the application at: http://localhost:${PORT}`);
  console.log(`🔌 API endpoints available at: http://localhost:${PORT}/api`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log(`🤖 OpenAI integration: ${openai ? '✅ Ready' : '⚠️  Not configured'}`);
});

export default app;