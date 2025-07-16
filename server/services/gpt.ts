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
  diagramType?: "flowchart" | "sequence" | "erd" | "gantt";
  metadata?: any;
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
}

export const gptService = new GPTService();