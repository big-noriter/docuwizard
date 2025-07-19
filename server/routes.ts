import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { gptService } from "./services/gpt";
import { webSearchService } from "./services/webSearch";
import { mermaidService } from "./services/mermaid";
import { exportService } from "./services/export";
import { templateService } from "./services/templates";
import { 
  insertChatSessionSchema, 
  insertChatMessageSchema, 
  insertDocumentSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // 기본 라우트
  app.get("/", (req, res) => {
    res.json({ message: "챗봇 문서 생성 플랫폼 API" });
  });

  // 채팅 세션 관리
  app.post("/api/chat/sessions", async (req, res) => {
    try {
      const validatedData = insertChatSessionSchema.parse(req.body);
      const sessionData = {
        ...validatedData,
        id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: validatedData.title || `새 채팅 - ${new Date().toLocaleString()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      const session = await storage.createChatSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ error: "채팅 세션 생성 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/chat/sessions/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const sessions = await storage.getUserChatSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
      res.status(500).json({ error: "채팅 세션 조회 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/chat/sessions/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getChatMessages(sessionId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ error: "채팅 메시지 조회 중 오류가 발생했습니다." });
    }
  });

  // 채팅 메시지 처리
  app.post("/api/chat", async (req, res) => {
    try {
      const { sessionId, message } = req.body;
      
      // 사용자 메시지 저장
      const userMessage = await storage.createChatMessage({
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sessionId,
        role: "user",
        content: message,
        createdAt: new Date()
      });

      // 이전 대화 내역 조회
      const previousMessages = await storage.getChatMessages(sessionId);
      const conversationHistory = previousMessages.map(m => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content
      }));

      // GPT 응답 생성
      const gptResponse = await gptService.analyzeUserIntent(message, conversationHistory);
      
      // 웹 검색이 필요한 경우
      if (gptResponse.needsSearch) {
        const searchResults = await webSearchService.searchAndProcess(message);
        await storage.createSearchResult({
          id: `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          sessionId,
          query: message,
          results: searchResults,
          createdAt: new Date()
        });
      }

      // 다이어그램 생성이 필요한 경우
      if (gptResponse.needsDiagram && gptResponse.diagramType) {
        const diagramCode = await gptService.generateMermaidDiagram(
          message,
          gptResponse.diagramType as "flowchart" | "sequence" | "erd" | "gantt"
        );
        
        const diagram = await mermaidService.generateDiagram(diagramCode, {
          type: gptResponse.diagramType as any,
          theme: 'default'
        });
        
        gptResponse.metadata = {
          ...gptResponse.metadata,
          diagram: diagram
        };
      }

      // 어시스턴트 응답 저장
      const assistantMessage = await storage.createChatMessage({
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sessionId,
        role: "assistant",
        content: gptResponse.content,
        metadata: gptResponse.metadata,
        createdAt: new Date()
      });

      res.json({
        message: assistantMessage,
        templateSuggestion: gptResponse.templateSuggestion,
        nextQuestions: gptResponse.nextQuestions,
        needsSearch: gptResponse.needsSearch,
        needsDiagram: gptResponse.needsDiagram
      });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ error: "메시지 처리 중 오류가 발생했습니다." });
    }
  });

  // 문서 템플릿 관리
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getDocumentTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ error: "템플릿 조회 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/templates/:templateId", async (req, res) => {
    try {
      const { templateId } = req.params;
      const template = await storage.getDocumentTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "템플릿을 찾을 수 없습니다." });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ error: "템플릿 조회 중 오류가 발생했습니다." });
    }
  });

  // 문서 생성
  app.post("/api/documents/generate", async (req, res) => {
    try {
      const { templateId, sessionId, userResponses } = req.body;
      
      const template = await storage.getDocumentTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "템플릿을 찾을 수 없습니다." });
      }

      // 검색 결과 조회 (필요시)
      const searchResults = await storage.getSearchResults(sessionId);
      
      // 문서 생성
      const documentContent = await gptService.generateDocument(
        template,
        userResponses,
        searchResults.length > 0 ? searchResults.map(r => r.results) : undefined
      );

      // 문서 저장
      const document = await storage.createDocument({
        id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: req.body.userId,
        sessionId,
        title: `${(template as any).name} - ${new Date().toLocaleDateString()}`,
        content: documentContent,
        templateType: (template as any).name,
        status: "completed",
        createdAt: new Date(),
        updatedAt: new Date()
      });

      res.json(document);
    } catch (error) {
      console.error("Error generating document:", error);
      res.status(500).json({ error: "문서 생성 중 오류가 발생했습니다." });
    }
  });

  // 문서 관리
  app.get("/api/documents/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const documents = await storage.getUserDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "문서 조회 중 오류가 발생했습니다." });
    }
  });

  app.get("/api/documents/:documentId/detail", async (req, res) => {
    try {
      const { documentId } = req.params;
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ error: "문서를 찾을 수 없습니다." });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ error: "문서 조회 중 오류가 발생했습니다." });
    }
  });

  // 문서 내보내기
  app.post("/api/documents/:documentId/export", async (req, res) => {
    try {
      const { documentId } = req.params;
      const { format, title, author } = req.body;
      
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ error: "문서를 찾을 수 없습니다." });
      }

      const exportOptions = {
        format,
        title: title || document.title,
        author
      };

      let result;
      switch (format) {
        case 'pdf':
          result = await exportService.exportToPDF(document.content, exportOptions);
          if (result.success) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${document.title}.pdf"`);
            res.send(result.data);
          } else {
            res.status(500).json({ error: result.error });
          }
          break;
        case 'notion':
          result = await exportService.exportToNotion(document.content, exportOptions);
          res.json(result);
          break;
        case 'html':
          result = await exportService.exportToHTML(document.content, exportOptions);
          if (result.success) {
            res.setHeader('Content-Type', 'text/html');
            res.send(result.data);
          } else {
            res.status(500).json({ error: result.error });
          }
          break;
        default:
          res.status(400).json({ error: "지원하지 않는 형식입니다." });
      }
    } catch (error) {
      console.error("Error exporting document:", error);
      res.status(500).json({ error: "문서 내보내기 중 오류가 발생했습니다." });
    }
  });

  // 웹 검색 API
  app.post("/api/web-search", async (req, res) => {
    try {
      const { query, type = "general" } = req.body;
      
      let result;
      switch (type) {
        case "market_research":
          result = await webSearchService.marketResearch(query);
          break;
        case "competitor_analysis":
          result = await webSearchService.competitorAnalysis(query, req.body.industry);
          break;
        default:
          result = await webSearchService.searchAndProcess(query);
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error performing search:", error);
      res.status(500).json({ error: "검색 중 오류가 발생했습니다." });
    }
  });

  // 심층 보고서 생성 API
  app.post("/api/reports/generate", async (req, res) => {
    try {
      const { topic, requirements, sessionId, userId } = req.body;
      
      // 웹 검색 수행 (최신 데이터 수집)
      const searchResults = await webSearchService.searchAndProcess(topic);
      
      // 심층 보고서 생성
      const report = await gptService.generateInDepthReport(
        topic,
        requirements,
        Array.isArray(searchResults) ? searchResults : [searchResults]
      );
      
      // 마인드맵 생성
      let mindmapDiagram;
      if (report.mindmapData) {
        mindmapDiagram = await mermaidService.generateMindmap(report.mindmapData);
      }
      
      // 차트 생성
      const charts = [];
      for (const chartData of report.chartData) {
        if (chartData.type === 'pie') {
          const chart = await mermaidService.generatePieChart(chartData.data);
          charts.push({ ...chart, title: chartData.title });
        }
      }
      
      // SWOT 분석이 포함된 경우 SWOT 다이어그램 생성
      let swotDiagram;
      if (topic.toLowerCase().includes('swot') || requirements.toLowerCase().includes('swot')) {
        const swotAnalysis = await gptService.generateSWOTAnalysis(topic);
        swotDiagram = await mermaidService.generateSWOTDiagram({
          title: topic,
          strengths: swotAnalysis.mindmap.branches.find(b => b.topic.includes('강점'))?.subtopics || [],
          weaknesses: swotAnalysis.mindmap.branches.find(b => b.topic.includes('약점'))?.subtopics || [],
          opportunities: swotAnalysis.mindmap.branches.find(b => b.topic.includes('기회'))?.subtopics || [],
          threats: swotAnalysis.mindmap.branches.find(b => b.topic.includes('위험'))?.subtopics || []
        });
      }
      
      // 문서 저장
      const document = await storage.createDocument({
        id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        sessionId,
        title: `심층 보고서: ${topic}`,
        content: report.content,
        templateType: "심층 보고서",
        status: "completed",
        metadata: {
          tables: report.tables,
          mindmap: mindmapDiagram,
          charts: charts,
          swotDiagram: swotDiagram,
          searchResults: searchResults
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      res.json({
        document,
        tables: report.tables,
        mindmap: mindmapDiagram,
        charts: charts,
        swotDiagram: swotDiagram
      });
    } catch (error) {
      console.error("Error generating in-depth report:", error);
      res.status(500).json({ error: "심층 보고서 생성 중 오류가 발생했습니다." });
    }
  });

  // SWOT 분석 생성 API
  app.post("/api/analysis/swot", async (req, res) => {
    try {
      const { subject, sessionId, userId } = req.body;
      
      // SWOT 분석 생성
      const swotAnalysis = await gptService.generateSWOTAnalysis(subject);
      
      // SWOT 다이어그램 생성
      const swotDiagram = await mermaidService.generateSWOTDiagram({
        title: subject,
        strengths: swotAnalysis.mindmap.branches.find(b => b.topic.includes('강점'))?.subtopics || [],
        weaknesses: swotAnalysis.mindmap.branches.find(b => b.topic.includes('약점'))?.subtopics || [],
        opportunities: swotAnalysis.mindmap.branches.find(b => b.topic.includes('기회'))?.subtopics || [],
        threats: swotAnalysis.mindmap.branches.find(b => b.topic.includes('위험'))?.subtopics || []
      });
      
      // 마인드맵 생성
      const mindmap = await mermaidService.generateMindmap(swotAnalysis.mindmap);
      
      // 문서 저장
      const document = await storage.createDocument({
        id: `swot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        sessionId,
        title: `SWOT 분석: ${subject}`,
        content: swotAnalysis.content,
        templateType: "SWOT 분석",
        status: "completed",
        metadata: {
          table: swotAnalysis.table,
          diagram: swotDiagram,
          mindmap: mindmap
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      res.json({
        document,
        analysis: swotAnalysis,
        diagram: swotDiagram,
        mindmap: mindmap
      });
    } catch (error) {
      console.error("Error generating SWOT analysis:", error);
      res.status(500).json({ error: "SWOT 분석 생성 중 오류가 발생했습니다." });
    }
  });

  // 분석표 생성 API
  app.post("/api/analysis/table", async (req, res) => {
    try {
      const { dataType, criteria, entities, sessionId, userId } = req.body;
      
      // 분석표 생성
      const table = await gptService.generateAnalysisTable(dataType, criteria, entities);
      
      // 차트 데이터 변환 (표 데이터를 기반으로)
      const chartData = table.table.rows.map(row => ({
        label: row[0],
        value: parseFloat(row[1]) || Math.random() * 100
      }));
      
      // 파이 차트 생성
      const pieChart = await mermaidService.generatePieChart(chartData);
      
      res.json({
        table,
        chart: pieChart
      });
    } catch (error) {
      console.error("Error generating analysis table:", error);
      res.status(500).json({ error: "분석표 생성 중 오류가 발생했습니다." });
    }
  });

  // 다이어그램 생성 API
  app.post("/api/diagrams/generate", async (req, res) => {
    try {
      const { type, description, data } = req.body;
      
      let result;
      switch (type) {
        case "mindmap":
          result = await mermaidService.generateMindmap(data);
          break;
        case "swot":
          result = await mermaidService.generateSWOTDiagram(data);
          break;
        case "hierarchical":
          result = await mermaidService.generateHierarchicalMindmap(data);
          break;
        case "flowchart":
          result = await mermaidService.generateBusinessFlowchart(data.steps);
          break;
        case "sequence":
          result = await mermaidService.generateSequenceDiagram(data.interactions);
          break;
        case "erd":
          result = await mermaidService.generateERD(data.entities);
          break;
        case "gantt":
          result = await mermaidService.generateGanttChart(data.tasks);
          break;
        case "pie":
          result = await mermaidService.generatePieChart(data.data);
          break;
        default:
          // GPT로 Mermaid 코드 생성
          const mermaidCode = await gptService.generateMermaidDiagram(description, type);
          result = await mermaidService.generateDiagram(mermaidCode, { type, theme: 'default' });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error generating diagram:", error);
      res.status(500).json({ error: "다이어그램 생성 중 오류가 발생했습니다." });
    }
  });

  // 템플릿 초기화 (개발용)
  app.post("/api/admin/init-templates", async (req, res) => {
    try {
      const defaultTemplates = (templateService as any).getDefaultTemplates();
      
      for (const template of defaultTemplates) {
        await storage.createDocumentTemplate(template);
      }
      
      res.json({ message: "기본 템플릿이 초기화되었습니다." });
    } catch (error) {
      console.error("Error initializing templates:", error);
      res.status(500).json({ error: "템플릿 초기화 중 오류가 발생했습니다." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}