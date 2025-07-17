import { DocumentTemplate } from "@shared/schema";

export const defaultTemplates: Omit<DocumentTemplate, 'id' | 'createdAt'>[] = [
  {
    name: "사업계획서",
    description: "완전한 사업계획서 템플릿",
    category: "business",
    structure: {
      sections: [
        {
          id: "executive_summary",
          title: "경영진 요약",
          required: true,
          fields: ["business_overview", "market_opportunity", "competitive_advantage", "financial_summary"]
        },
        {
          id: "company_description",
          title: "회사 개요",
          required: true,
          fields: ["company_history", "ownership", "location", "legal_structure"]
        },
        {
          id: "market_analysis",
          title: "시장 분석",
          required: true,
          fields: ["industry_analysis", "target_market", "market_size", "competitive_analysis"]
        },
        {
          id: "products_services",
          title: "제품/서비스",
          required: true,
          fields: ["product_description", "competitive_comparison", "sourcing", "technology"]
        },
        {
          id: "marketing_sales",
          title: "마케팅 및 판매",
          required: true,
          fields: ["marketing_strategy", "sales_strategy", "pricing", "advertising"]
        },
        {
          id: "operations",
          title: "운영 계획",
          required: true,
          fields: ["production", "inventory", "quality_control", "customer_service"]
        },
        {
          id: "management",
          title: "경영진",
          required: true,
          fields: ["organizational_structure", "management_team", "personnel_plan"]
        },
        {
          id: "financial_projections",
          title: "재무 계획",
          required: true,
          fields: ["revenue_projections", "expense_budget", "cash_flow", "break_even_analysis"]
        },
        {
          id: "funding_request",
          title: "자금 조달 요청",
          required: false,
          fields: ["funding_requirements", "future_funding", "exit_strategy"]
        }
      ]
    },
    promptFlow: {
      steps: [
        {
          id: "business_idea",
          question: "사업 아이디어를 간단히 설명해주세요.",
          followUp: ["target_customers", "problem_solving"]
        },
        {
          id: "target_customers",
          question: "주요 고객층은 누구인가요?",
          followUp: ["market_research"]
        },
        {
          id: "problem_solving",
          question: "어떤 문제를 해결하나요?",
          followUp: ["solution_approach"]
        },
        {
          id: "market_research",
          question: "시장 규모와 경쟁사 현황을 조사해야 합니다.",
          requiresSearch: true,
          searchQueries: ["industry_analysis", "competitor_analysis"]
        },
        {
          id: "revenue_model",
          question: "어떻게 수익을 창출할 계획인가요?",
          followUp: ["financial_projections"]
        },
        {
          id: "financial_projections",
          question: "예상 매출과 비용을 알려주세요.",
          requiresDiagram: true,
          diagramType: "gantt"
        }
      ]
    }
  },
  {
    name: "시장조사 보고서",
    description: "포괄적인 시장조사 보고서 템플릿",
    category: "research",
    structure: {
      sections: [
        {
          id: "executive_summary",
          title: "요약",
          required: true,
          fields: ["key_findings", "market_size", "growth_trends", "recommendations"]
        },
        {
          id: "methodology",
          title: "조사 방법론",
          required: true,
          fields: ["research_approach", "data_sources", "sample_size", "limitations"]
        },
        {
          id: "market_overview",
          title: "시장 개요",
          required: true,
          fields: ["market_definition", "market_segmentation", "value_chain", "regulations"]
        },
        {
          id: "market_size",
          title: "시장 규모",
          required: true,
          fields: ["current_size", "historical_growth", "future_projections", "key_drivers"]
        },
        {
          id: "competitive_landscape",
          title: "경쟁 환경",
          required: true,
          fields: ["major_players", "market_share", "competitive_strategies", "barriers_to_entry"]
        },
        {
          id: "customer_analysis",
          title: "고객 분석",
          required: true,
          fields: ["customer_segments", "buying_behavior", "preferences", "pain_points"]
        },
        {
          id: "trends_opportunities",
          title: "트렌드 및 기회",
          required: true,
          fields: ["emerging_trends", "growth_opportunities", "threats", "disruptions"]
        },
        {
          id: "recommendations",
          title: "권장 사항",
          required: true,
          fields: ["strategic_recommendations", "action_plan", "success_metrics"]
        }
      ]
    },
    promptFlow: {
      steps: [
        {
          id: "industry_focus",
          question: "조사하려는 산업이나 시장을 알려주세요.",
          followUp: ["geographic_scope"]
        },
        {
          id: "geographic_scope",
          question: "조사 대상 지역은 어디인가요?",
          followUp: ["research_objectives"]
        },
        {
          id: "research_objectives",
          question: "조사의 주요 목적은 무엇인가요?",
          followUp: ["market_research"]
        },
        {
          id: "market_research",
          question: "시장 데이터를 수집하겠습니다.",
          requiresSearch: true,
          searchQueries: ["market_size", "industry_trends", "competitor_analysis"]
        },
        {
          id: "competitive_analysis",
          question: "주요 경쟁사를 분석하겠습니다.",
          requiresSearch: true,
          searchQueries: ["major_competitors", "market_share"]
        }
      ]
    }
  },
  {
    name: "기술 문서",
    description: "기술 사양서 및 개발 문서 템플릿",
    category: "technical",
    structure: {
      sections: [
        {
          id: "overview",
          title: "개요",
          required: true,
          fields: ["project_description", "objectives", "scope", "audience"]
        },
        {
          id: "requirements",
          title: "요구사항",
          required: true,
          fields: ["functional_requirements", "non_functional_requirements", "constraints"]
        },
        {
          id: "architecture",
          title: "시스템 아키텍처",
          required: true,
          fields: ["system_overview", "components", "interfaces", "data_flow"]
        },
        {
          id: "implementation",
          title: "구현 세부사항",
          required: true,
          fields: ["technology_stack", "development_approach", "coding_standards"]
        },
        {
          id: "testing",
          title: "테스팅",
          required: true,
          fields: ["testing_strategy", "test_cases", "quality_assurance"]
        },
        {
          id: "deployment",
          title: "배포",
          required: true,
          fields: ["deployment_strategy", "infrastructure", "monitoring"]
        },
        {
          id: "maintenance",
          title: "유지보수",
          required: true,
          fields: ["maintenance_plan", "support", "documentation"]
        }
      ]
    },
    promptFlow: {
      steps: [
        {
          id: "project_type",
          question: "개발하려는 프로젝트의 종류를 알려주세요.",
          followUp: ["technical_requirements"]
        },
        {
          id: "technical_requirements",
          question: "주요 기술적 요구사항을 설명해주세요.",
          followUp: ["architecture_design"]
        },
        {
          id: "architecture_design",
          question: "시스템 아키텍처를 설계하겠습니다.",
          requiresDiagram: true,
          diagramType: "flowchart"
        },
        {
          id: "technology_stack",
          question: "사용할 기술 스택을 알려주세요.",
          followUp: ["implementation_plan"]
        }
      ]
    }
  },
  {
    name: "제안서",
    description: "비즈니스 제안서 템플릿",
    category: "business",
    structure: {
      sections: [
        {
          id: "cover_page",
          title: "표지",
          required: true,
          fields: ["title", "client_name", "proposal_date", "company_info"]
        },
        {
          id: "executive_summary",
          title: "제안 요약",
          required: true,
          fields: ["proposal_overview", "key_benefits", "investment_required"]
        },
        {
          id: "problem_statement",
          title: "문제 정의",
          required: true,
          fields: ["current_situation", "challenges", "impact"]
        },
        {
          id: "proposed_solution",
          title: "제안 솔루션",
          required: true,
          fields: ["solution_description", "approach", "deliverables"]
        },
        {
          id: "implementation_plan",
          title: "실행 계획",
          required: true,
          fields: ["timeline", "milestones", "resources", "roles"]
        },
        {
          id: "budget",
          title: "예산",
          required: true,
          fields: ["cost_breakdown", "payment_schedule", "terms"]
        },
        {
          id: "company_qualifications",
          title: "회사 자격",
          required: true,
          fields: ["experience", "team", "references", "certifications"]
        },
        {
          id: "terms_conditions",
          title: "계약 조건",
          required: true,
          fields: ["contract_terms", "warranties", "limitations"]
        }
      ]
    },
    promptFlow: {
      steps: [
        {
          id: "client_needs",
          question: "고객의 주요 요구사항이나 문제점을 알려주세요.",
          followUp: ["solution_approach"]
        },
        {
          id: "solution_approach",
          question: "제안하려는 솔루션의 접근 방법을 설명해주세요.",
          followUp: ["project_timeline"]
        },
        {
          id: "project_timeline",
          question: "프로젝트 일정을 알려주세요.",
          requiresDiagram: true,
          diagramType: "gantt"
        },
        {
          id: "budget_estimate",
          question: "예상 예산과 비용 구성을 알려주세요.",
          followUp: ["company_credentials"]
        }
      ]
    }
  }
];

export class TemplateService {
  // 기본 템플릿 초기화
  static getDefaultTemplates(): Omit<DocumentTemplate, 'id' | 'createdAt'>[] {
    return defaultTemplates;
  }

  // 템플릿 매칭
  static matchTemplate(userInput: string): string | null {
    const input = userInput.toLowerCase();
    
    if (input.includes('사업계획') || input.includes('비즈니스') || input.includes('창업')) {
      return 'business_plan';
    }
    
    if (input.includes('시장조사') || input.includes('시장분석') || input.includes('경쟁사')) {
      return 'market_research';
    }
    
    if (input.includes('기술') || input.includes('개발') || input.includes('시스템') || input.includes('아키텍처')) {
      return 'technical_doc';
    }
    
    if (input.includes('제안') || input.includes('프로포절') || input.includes('견적')) {
      return 'proposal';
    }
    
    return null;
  }

  // 템플릿 구조 분석
  static analyzeTemplateStructure(template: DocumentTemplate): {
    totalSections: number;
    requiredSections: number;
    estimatedTime: number;
    complexity: 'low' | 'medium' | 'high';
  } {
    const sections = (template.structure as any).sections || [];
    const totalSections = sections.length;
    const requiredSections = sections.filter((s: any) => s.required).length;
    
    let complexity: 'low' | 'medium' | 'high' = 'medium';
    if (totalSections < 5) complexity = 'low';
    else if (totalSections > 8) complexity = 'high';
    
    const estimatedTime = totalSections * 10; // 각 섹션당 10분 추정
    
    return {
      totalSections,
      requiredSections,
      estimatedTime,
      complexity
    };
  }

  // 다음 질문 결정
  static getNextQuestion(
    template: DocumentTemplate,
    currentStep: string,
    userResponses: Record<string, string>
  ): {
    question: string;
    followUp?: string[];
    requiresSearch?: boolean;
    requiresDiagram?: boolean;
    diagramType?: string;
  } | null {
    const steps = (template.promptFlow as any).steps;
    const currentStepIndex = steps.findIndex((step: any) => step.id === currentStep);
    
    if (currentStepIndex === -1 || currentStepIndex >= steps.length - 1) {
      return null;
    }
    
    const nextStep = steps[currentStepIndex + 1];
    return {
      question: nextStep.question,
      followUp: nextStep.followUp,
      requiresSearch: nextStep.requiresSearch,
      requiresDiagram: nextStep.requiresDiagram,
      diagramType: nextStep.diagramType
    };
  }

  // 템플릿 진행률 계산
  static calculateProgress(
    template: DocumentTemplate,
    userResponses: Record<string, string>
  ): {
    percentage: number;
    completedSteps: number;
    totalSteps: number;
    remainingSteps: string[];
  } {
    const steps = (template.promptFlow as any).steps;
    const completedSteps = Object.keys(userResponses).length;
    const totalSteps = steps.length;
    const percentage = Math.round((completedSteps / totalSteps) * 100);
    
    const remainingSteps = steps
      .filter((step: any) => !userResponses[step.id])
      .map((step: any) => step.id);
    
    return {
      percentage,
      completedSteps,
      totalSteps,
      remainingSteps
    };
  }
}

export const templateService = new TemplateService();