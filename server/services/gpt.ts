import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is required");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  structure: any;
  promptFlow: any;
}

export interface GPTResponse {
  content: string;
  templateSuggestion?: string;
  nextQuestions?: string[];
  needsSearch?: boolean;
  needsDiagram?: boolean;
  diagramType?: "flowchart" | "sequence" | "erd" | "gantt" | "mindmap" | "pie" | "organizational";
  needsTable?: boolean;
  tableData?: TableData[];
  metadata?: any;
}

export interface TableData {
  title: string;
  headers: string[];
  rows: string[][];
  description?: string;
}

export class GPTService {
  // 템플릿 매칭 및 대화 흐름 관리
  async analyzeUserIntent(message: string, conversationHistory: ChatMessage[]): Promise<GPTResponse> {
    const systemPrompt = `당신은 전문적인 문서 생성 어시스턴트입니다. 사용자의 요청을 분석하고 적절한 문서 템플릿을 추천하며, 단계별 질문을 통해 문서를 완성하도록 도와주세요.

사용 가능한 문서 템플릿:
- business_plan: 사업계획서
- market_research: 시장조사 보고서
- technical_doc: 기술 문서
- proposal: 제안서
- report: 보고서
- presentation: 발표 자료

응답 형식:
{
  "content": "사용자에게 보여줄 응답 메시지",
  "templateSuggestion": "추천 템플릿 ID (선택사항)",
  "nextQuestions": ["다음 단계 질문들"],
  "needsSearch": true/false,
  "needsDiagram": true/false,
  "diagramType": "flowchart|sequence|erd|gantt (선택사항)",
  "metadata": { "추가 정보": "값" }
}

사용자 요청을 분석하고 적절한 응답을 JSON 형식으로 제공하세요.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationHistory,
        { role: "user", content: message }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return result as GPTResponse;
  }

  // 템플릿 기반 문서 생성
  async generateDocument(
    template: DocumentTemplate,
    userResponses: Record<string, string>,
    searchResults?: any[]
  ): Promise<string> {
    const systemPrompt = `당신은 전문적인 문서 작성자입니다. 주어진 템플릿과 사용자 응답을 바탕으로 완성된 문서를 생성하세요.

템플릿 정보:
- 이름: ${template.name}
- 설명: ${template.description}
- 카테고리: ${template.category}

사용자 응답:
${JSON.stringify(userResponses, null, 2)}

${searchResults ? `참고 자료 (검색 결과):
${JSON.stringify(searchResults, null, 2)}` : ''}

Markdown 형식으로 완전한 문서를 생성하세요. 구조화되고 전문적인 내용으로 작성해주세요.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt }
      ],
      temperature: 0.5,
      max_tokens: 4000,
    });

    return response.choices[0].message.content!;
  }

  // 심층 보고서 생성 (표, 차트, 마인드맵 포함)
  async generateInDepthReport(
    topic: string,
    userRequirements: string,
    searchResults?: any[]
  ): Promise<{
    content: string;
    tables: TableData[];
    mindmapData: any;
    chartData: any[];
  }> {
    const systemPrompt = `당신은 전문 연구 분석가입니다. 주어진 주제에 대해 표, 마인드맵, 차트가 포함된 심층 보고서를 생성하세요.

주제: ${topic}
요구사항: ${userRequirements}

${searchResults ? `참고 자료:
${JSON.stringify(searchResults, null, 2)}` : ''}

다음 JSON 형식으로 응답하세요:
{
  "content": "Markdown 형식의 메인 보고서 내용 (최소 3000자 이상의 상세한 분석)",
  "tables": [
    {
      "title": "표 제목",
      "headers": ["컬럼1", "컬럼2", "컬럼3"],
      "rows": [["데이터1", "데이터2", "데이터3"]],
      "description": "표에 대한 설명"
    }
  ],
  "mindmapData": {
    "central_topic": "중심 주제",
    "branches": [
      {
        "topic": "주요 분기 1",
        "subtopics": ["세부항목1", "세부항목2"]
      }
    ]
  },
  "chartData": [
    {
      "type": "pie|bar|line",
      "title": "차트 제목",
      "data": [{"label": "항목", "value": 숫자}]
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_tokens: 4000,
    });

    return JSON.parse(response.choices[0].message.content!);
  }

  // 데이터 기반 분석표 생성
  async generateAnalysisTable(
    dataType: string,
    criteria: string[],
    entities: string[]
  ): Promise<TableData> {
    const systemPrompt = `${dataType}에 대한 분석표를 생성하세요.

분석 기준: ${criteria.join(', ')}
대상 항목: ${entities.join(', ')}

다음 JSON 형식으로 응답하세요:
{
  "title": "분석표 제목",
  "headers": ["항목", ...분석기준들],
  "rows": [각 대상 항목별 데이터 배열],
  "description": "표에 대한 설명"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    return JSON.parse(response.choices[0].message.content!);
  }

  // SWOT 분석 생성
  async generateSWOTAnalysis(subject: string): Promise<{
    content: string;
    table: TableData;
    mindmap: any;
  }> {
    const systemPrompt = `${subject}에 대한 SWOT 분석을 수행하세요.

다음 JSON 형식으로 응답하세요:
{
  "content": "SWOT 분석 설명 (Markdown 형식)",
  "table": {
    "title": "SWOT 분석표",
    "headers": ["구분", "내용", "중요도", "영향도"],
    "rows": [
      ["강점(Strengths)", "구체적 강점", "높음", "긍정적"],
      ["약점(Weaknesses)", "구체적 약점", "중간", "부정적"],
      ["기회(Opportunities)", "구체적 기회", "높음", "긍정적"],
      ["위험(Threats)", "구체적 위험", "중간", "부정적"]
    ],
    "description": "SWOT 요소별 중요도와 영향도 분석"
  },
  "mindmap": {
    "central_topic": "${subject} SWOT 분석",
    "branches": [
      {
        "topic": "강점 (Strengths)",
        "subtopics": ["구체적 강점들"]
      },
      {
        "topic": "약점 (Weaknesses)",
        "subtopics": ["구체적 약점들"]
      },
      {
        "topic": "기회 (Opportunities)",
        "subtopics": ["구체적 기회들"]
      },
      {
        "topic": "위험 (Threats)",
        "subtopics": ["구체적 위험들"]
      }
    ]
  }
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.4,
    });

    return JSON.parse(response.choices[0].message.content!);
  }

  // 문서 개선 제안
  async suggestImprovements(document: string, feedback: string): Promise<string> {
    const systemPrompt = `당신은 문서 개선 전문가입니다. 기존 문서와 사용자 피드백을 바탕으로 개선된 문서를 생성하세요.

기존 문서:
${document}

사용자 피드백:
${feedback}

피드백을 반영하여 개선된 문서를 Markdown 형식으로 제공하세요.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt }
      ],
      temperature: 0.5,
      max_tokens: 4000,
    });

    return response.choices[0].message.content!;
  }

  // 다이어그램 생성을 위한 Mermaid 코드 생성
  async generateMermaidDiagram(
    description: string,
    diagramType: "flowchart" | "sequence" | "erd" | "gantt"
  ): Promise<string> {
    const systemPrompt = `당신은 Mermaid 다이어그램 생성 전문가입니다. 주어진 설명을 바탕으로 ${diagramType} 다이어그램을 생성하세요.

설명: ${description}

다이어그램 유형: ${diagramType}

올바른 Mermaid 문법을 사용하여 다이어그램 코드만 반환하세요. 추가 설명은 포함하지 마세요.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1000,
    });

    return response.choices[0].message.content!;
  }

  // 분석표 생성
  async generateAnalysisTable(
    dataType: string,
    criteria: string[],
    entities: string[]
  ): Promise<{
    table: {
      headers: string[];
      rows: string[][];
    };
    content: string;
    chartData?: Array<{ label: string; value: number }>;
  }> {
    const systemPrompt = `당신은 데이터 분석 전문가입니다. 주어진 정보를 바탕으로 분석표를 생성하세요.

분석 유형: ${dataType}
평가 기준: ${criteria.join(', ')}
비교 대상: ${entities.join(', ')}

다음 형식으로 JSON 응답을 제공하세요:
{
  "table": {
    "headers": ["항목", "기준1", "기준2", ...],
    "rows": [["대상1", "값1", "값2", ...], ...]
  },
  "content": "분석표에 대한 설명과 주요 발견사항을 포함한 상세 내용",
  "chartData": [{"label": "항목명", "value": 숫자값}, ...]
}

값은 점수(1-10), 등급(A-F), 또는 구체적인 수치로 표현하세요.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.4,
    });

    return JSON.parse(response.choices[0].message.content!);
  }
}

export const gptService = new GPTService();