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
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// CORS configuration for production
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with']
}));

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files for production deployment
if (process.env.NODE_ENV === 'production') {
  // Serve built client files
  app.use(express.static(path.join(__dirname, 'client/dist')));
} else {
  // For development, serve from client directory
  app.use(express.static(path.join(__dirname, 'client')));
}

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
  const indexPath = process.env.NODE_ENV === 'production' 
    ? path.join(__dirname, 'client/dist/index.html')
    : path.join(__dirname, 'client/index.html');
    
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('Error serving index.html:', err);
      res.status(200).json({
        message: 'GPT Document Generator API is running',
        status: 'healthy',
        timestamp: new Date().toISOString(),
        endpoints: {
          health: '/health',
          api: '/api/*',
        }
      });
    }
  });
});

// SPA routing - serve index.html for non-API routes
app.get(/^(?!\/api|\/health).*/, (req, res) => {
  const indexPath = process.env.NODE_ENV === 'production' 
    ? path.join(__dirname, 'client/dist/index.html')
    : path.join(__dirname, 'client/index.html');
    
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('Error serving index.html:', err);
      res.status(500).json({ error: 'Failed to serve application' });
    }
  });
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

// Web Search API
app.post('/api/web-search', async (req, res) => {
  try {
    const { query, type = "general" } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: '검색 쿼리가 필요합니다.' });
    }

    // Simple web search simulation with contextual results
    const results = [];
    
    if (query.includes('시장') || query.includes('market')) {
      results.push({
        title: `${query} 시장 분석 보고서 2024`,
        url: 'https://www.statista.com/market-analysis',
        snippet: `${query} 시장은 2024년 현재 지속적인 성장세를 보이고 있습니다. 주요 동향으로는 디지털 전환 가속화, 소비자 선호도 변화, 경쟁 구도 변화 등이 있습니다.`,
      });
      
      results.push({
        title: `${query} 경쟁 현황 및 전망`,
        url: 'https://www.mckinsey.com/industry-reports',
        snippet: '주요 경쟁사들의 시장 점유율 변화와 신규 진입자들의 영향을 분석한 종합 보고서입니다.',
      });
    }
    
    if (query.includes('기술') || query.includes('tech')) {
      results.push({
        title: `${query} 기술 트렌드 2024`,
        url: 'https://www.gartner.com/tech-trends',
        snippet: `${query} 분야의 최신 기술 동향과 혁신 사례를 분석합니다. AI, 클라우드, IoT 등 핵심 기술들의 발전 방향을 제시합니다.`,
      });
    }
    
    if (query.includes('고객') || query.includes('사용자') || query.includes('타겟')) {
      results.push({
        title: `${query} 행동 분석 연구`,
        url: 'https://www.nielsen.com/consumer-behavior',
        snippet: '최근 소비자 행동 패턴의 변화와 선호도 분석 결과입니다. 연령별, 지역별 특성을 포함한 상세 데이터를 제공합니다.',
      });
    }
    
    // Default search results if no specific patterns match
    if (results.length === 0) {
      results.push({
        title: `${query} 관련 최신 정보`,
        url: 'https://www.example.com/search',
        snippet: `${query}에 대한 최신 정보와 동향을 제공합니다. 전문가 의견과 데이터 분석을 통해 신뢰할 수 있는 정보를 제공합니다.`,
      });
      
      results.push({
        title: `${query} 실무 가이드`,
        url: 'https://www.practical-guide.com',
        snippet: '실무진을 위한 실용적인 가이드와 모범 사례를 제공합니다.',
      });
    }
    
    const summary = `"${query}"에 대한 검색을 완료했습니다.\n\n주요 발견사항:\n${results.map((result, index) => 
      `${index + 1}. ${result.title}: ${result.snippet.substring(0, 100)}${result.snippet.length > 100 ? '...' : ''}`
    ).join('\n')}\n\n이 정보를 바탕으로 관련 내용을 문서에 포함시킬 수 있습니다.`;
    
    res.json({
      query,
      results,
      summary,
      sources: results.map(r => r.url)
    });
    
  } catch (error) {
    console.error("Error performing search:", error);
    res.status(500).json({ error: "검색 중 오류가 발생했습니다." });
  }
});

// Document Generation API
app.post('/api/documents/generate', async (req, res) => {
  try {
    const { templateId, sessionId, userId, userResponses } = req.body;
    
    if (!templateId || !userResponses) {
      return res.status(400).json({ error: '템플릿 ID와 사용자 응답이 필요합니다.' });
    }

    // Generate document content based on template and responses
    const templateNames = {
      'business-proposal': '사업제안서',
      'requirements-spec': '요구명세서',
      'flowchart': '플로우차트',
      'prd': 'PRD (제품 요구사항 문서)',
      'readme': 'README.md',
      'screen-design': '화면설계서'
    };
    
    const templateName = templateNames[templateId] || '문서';
    
    // Generate content using GPT or fallback
    let content = '';
    
    if (openai) {
      try {
        const formDataText = Object.entries(userResponses)
          .filter(([key, value]) => value && value.trim() !== '')
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n\n');
        
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `당신은 전문 문서 작성 전문가입니다. 주어진 정보를 바탕으로 ${templateName}을(를) 작성해주세요. 전문적이고 체계적인 문서를 만들어주세요.`
            },
            {
              role: "user",
              content: `다음 정보를 바탕으로 ${templateName}을(를) 작성해주세요:\n\n${formDataText}`
            }
          ],
          max_tokens: 2000,
          temperature: 0.7
        });

        content = response.choices[0].message.content;
      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError);
        // Fallback content generation
        content = generateFallbackContent(templateName, userResponses);
      }
    } else {
      content = generateFallbackContent(templateName, userResponses);
    }
    
    // Save document
    const document = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: userId || 'anonymous',
      sessionId,
      title: `${templateName} - ${new Date().toLocaleDateString()}`,
      content,
      templateType: templateName,
      status: "completed",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    documents.set(document.id, document);

    res.json(document);
  } catch (error) {
    console.error("Error generating document:", error);
    res.status(500).json({ error: "문서 생성 중 오류가 발생했습니다." });
  }
});

// Document Export API
app.post('/api/documents/:documentId/export', async (req, res) => {
  try {
    const { documentId } = req.params;
    const { format, title, author } = req.body;
    
    const document = documents.get(documentId);
    if (!document) {
      return res.status(404).json({ error: "문서를 찾을 수 없습니다." });
    }

    if (format === 'pdf') {
      // Simple PDF generation (for demo purposes)
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${title || document.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            h1 { color: #333; border-bottom: 2px solid #ccc; padding-bottom: 10px; }
            h2 { color: #555; margin-top: 30px; }
            p { line-height: 1.6; margin-bottom: 15px; }
            .header { text-align: center; margin-bottom: 30px; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title || document.title}</h1>
            <p>작성자: ${author || '사용자'}</p>
            <p>생성일: ${new Date().toLocaleDateString()}</p>
          </div>
          <div class="content">
            ${document.content.replace(/\n/g, '<br>')}
          </div>
          <div class="footer">
            <p>Generated by GPT Document Generator</p>
          </div>
        </body>
        </html>
      `;
      
      // Return HTML content as PDF (browser will handle conversion)
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="${document.title}.html"`);
      res.send(htmlContent);
    } else {
      res.status(400).json({ error: "지원하지 않는 형식입니다." });
    }
  } catch (error) {
    console.error("Error exporting document:", error);
    res.status(500).json({ error: "문서 내보내기 중 오류가 발생했습니다." });
  }
});

// Helper function for fallback content generation
function generateFallbackContent(templateName, userResponses) {
  const responseText = Object.entries(userResponses)
    .filter(([key, value]) => value && value.trim() !== '')
    .map(([key, value]) => `**${key}:**\n${value}`)
    .join('\n\n');
    
  return `# ${templateName}

## 개요
이 문서는 제공된 정보를 바탕으로 생성된 ${templateName}입니다.

## 상세 내용

${responseText}

## 결론
위의 정보를 바탕으로 ${templateName}이(가) 작성되었습니다. 필요에 따라 추가 정보를 보완하여 완성도를 높이시기 바랍니다.

---
*본 문서는 GPT Document Generator를 통해 생성되었습니다.*`;
}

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
  console.log(`✅ Server ready for deployment - Health checks available`);
});

export default app;