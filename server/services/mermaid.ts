import mermaid from 'mermaid';
import puppeteer from 'puppeteer';

export interface DiagramConfig {
  type: 'flowchart' | 'sequence' | 'erd' | 'gantt' | 'pie' | 'gitgraph' | 'mindmap' | 'organizational';
  theme: 'default' | 'dark' | 'forest' | 'neutral';
  width?: number;
  height?: number;
}

export interface DiagramResult {
  svg: string;
  png?: string;
  code: string;
  config: DiagramConfig;
}

export class MermaidService {
  private browser: any | null = null;

  async initialize() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // Mermaid 다이어그램 생성
  async generateDiagram(
    mermaidCode: string,
    config: DiagramConfig = { type: 'flowchart', theme: 'default' }
  ): Promise<DiagramResult> {
    await this.initialize();

    const page = await this.browser!.newPage();
    
    try {
      // HTML 템플릿 생성
      const html = this.createHtmlTemplate(mermaidCode, config);
      
      await page.setContent(html);
      await page.waitForSelector('#diagram', { timeout: 10000 });
      
      // SVG 추출
      const svg = await page.evaluate(() => {
        const element = document.querySelector('#diagram svg');
        return element ? element.outerHTML : '';
      });

      // PNG 생성 (선택사항)
      let png: string | undefined;
      if (config.width && config.height) {
        await page.setViewport({ width: config.width, height: config.height });
        const element = await page.$('#diagram');
        if (element) {
          const buffer = await element.screenshot({ type: 'png' });
          png = buffer.toString('base64');
        }
      }

      return {
        svg,
        png,
        code: mermaidCode,
        config
      };
    } catch (error) {
      console.error('Mermaid diagram generation error:', error);
      throw new Error('다이어그램 생성 중 오류가 발생했습니다.');
    } finally {
      await page.close();
    }
  }

  // 비즈니스 플로우차트 생성
  async generateBusinessFlowchart(processSteps: string[]): Promise<DiagramResult> {
    const mermaidCode = `
flowchart TD
${processSteps.map((step, index) => {
  const nodeId = `A${index}`;
  const nextNodeId = `A${index + 1}`;
  const arrow = index < processSteps.length - 1 ? ` --> ${nextNodeId}` : '';
  return `    ${nodeId}["${step}"]${arrow}`;
}).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'flowchart', theme: 'default' });
  }

  // 조직도 생성
  async generateOrganizationChart(orgData: any): Promise<DiagramResult> {
    const mermaidCode = this.buildOrgChart(orgData);
    return await this.generateDiagram(mermaidCode, { type: 'flowchart', theme: 'default' });
  }

  // 시퀀스 다이어그램 생성
  async generateSequenceDiagram(interactions: Array<{
    from: string;
    to: string;
    message: string;
  }>): Promise<DiagramResult> {
    const mermaidCode = `
sequenceDiagram
${interactions.map(interaction => 
  `    ${interaction.from}->>${interaction.to}: ${interaction.message}`
).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'sequence', theme: 'default' });
  }

  // ERD 생성
  async generateERD(entities: Array<{
    name: string;
    attributes: string[];
    relationships?: Array<{
      target: string;
      type: string;
      cardinality: string;
    }>;
  }>): Promise<DiagramResult> {
    const mermaidCode = `
erDiagram
${entities.map(entity => {
  const attributes = entity.attributes.map(attr => `    ${attr}`).join('\n');
  const relationships = entity.relationships?.map(rel => 
    `    ${entity.name} ${rel.cardinality} ${rel.target} : ${rel.type}`
  ).join('\n') || '';
  
  return `    ${entity.name} {\n${attributes}\n    }\n${relationships}`;
}).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'erd', theme: 'default' });
  }

  // 간트 차트 생성
  async generateGanttChart(tasks: Array<{
    name: string;
    startDate: string;
    endDate: string;
    status?: 'done' | 'active' | 'crit';
  }>): Promise<DiagramResult> {
    const mermaidCode = `
gantt
    title 프로젝트 일정
    dateFormat  YYYY-MM-DD
    section 작업
${tasks.map(task => {
  const status = task.status ? ` :${task.status}` : '';
  return `    ${task.name} ${status}, ${task.startDate}, ${task.endDate}`;
}).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'gantt', theme: 'default' });
  }

  // 파이 차트 생성
  async generatePieChart(data: Array<{ label: string; value: number }>): Promise<DiagramResult> {
    const mermaidCode = `
pie title 데이터 분포
${data.map(item => `    "${item.label}" : ${item.value}`).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'pie', theme: 'default' });
  }

  // 마인드맵 생성
  async generateMindmap(data: {
    central_topic: string;
    branches: Array<{
      topic: string;
      subtopics: string[];
      color?: string;
    }>;
  }): Promise<DiagramResult> {
    const mermaidCode = `
mindmap
  root)${data.central_topic}(
${data.branches.map((branch, branchIndex) => {
  const mainBranch = `    ${branch.topic}`;
  const subBranches = branch.subtopics.map(subtopic => 
    `      ${subtopic}`
  ).join('\n');
  return `${mainBranch}\n${subBranches}`;
}).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'mindmap', theme: 'default' });
  }

  // 계층적 조직도/마인드맵 생성
  async generateHierarchicalMindmap(data: {
    title: string;
    levels: Array<{
      name: string;
      children: Array<{
        name: string;
        details?: string[];
      }>;
    }>;
  }): Promise<DiagramResult> {
    const mermaidCode = `
flowchart TD
    A["${data.title}"] 
${data.levels.map((level, levelIndex) => {
  const levelId = `L${levelIndex}`;
  const levelNode = `    ${levelId}["${level.name}"]`;
  const connection = `    A --> ${levelId}`;
  
  const children = level.children.map((child, childIndex) => {
    const childId = `${levelId}C${childIndex}`;
    const childNode = `    ${childId}["${child.name}"]`;
    const childConnection = `    ${levelId} --> ${childId}`;
    
    if (child.details && child.details.length > 0) {
      const details = child.details.map((detail, detailIndex) => {
        const detailId = `${childId}D${detailIndex}`;
        return `    ${detailId}["${detail}"]\n    ${childId} --> ${detailId}`;
      }).join('\n');
      return `${childNode}\n${childConnection}\n${details}`;
    }
    
    return `${childNode}\n${childConnection}`;
  }).join('\n');
  
  return `${levelNode}\n${connection}\n${children}`;
}).join('\n')}

    classDef titleClass fill:#e1f5fe,stroke:#01579b,stroke-width:3px,color:#000
    classDef levelClass fill:#f3e5f5,stroke:#4a148c,stroke-width:2px,color:#000
    classDef childClass fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px,color:#000
    classDef detailClass fill:#fff3e0,stroke:#e65100,stroke-width:1px,color:#000
    
    class A titleClass
${data.levels.map((_, levelIndex) => `    class L${levelIndex} levelClass`).join('\n')}
`;

    return await this.generateDiagram(mermaidCode, { type: 'flowchart', theme: 'default' });
  }

  // SWOT 분석 다이어그램 생성
  async generateSWOTDiagram(data: {
    title: string;
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  }): Promise<DiagramResult> {
    const mermaidCode = `
flowchart LR
    A["${data.title}<br/>SWOT 분석"]
    
    subgraph "내부 요인"
        S["💪 강점<br/>(Strengths)"]
        W["⚠️ 약점<br/>(Weaknesses)"]
    end
    
    subgraph "외부 요인"
        O["🌟 기회<br/>(Opportunities)"]
        T["⚡ 위험<br/>(Threats)"]
    end
    
    A --> S
    A --> W
    A --> O
    A --> T
    
${data.strengths.map((item, index) => 
  `    S${index + 1}["${item}"]\n    S --> S${index + 1}`
).join('\n')}

${data.weaknesses.map((item, index) => 
  `    W${index + 1}["${item}"]\n    W --> W${index + 1}`
).join('\n')}

${data.opportunities.map((item, index) => 
  `    O${index + 1}["${item}"]\n    O --> O${index + 1}`
).join('\n')}

${data.threats.map((item, index) => 
  `    T${index + 1}["${item}"]\n    T --> T${index + 1}`
).join('\n')}

    classDef centerClass fill:#e3f2fd,stroke:#1976d2,stroke-width:3px,color:#000
    classDef strengthClass fill:#e8f5e8,stroke:#388e3c,stroke-width:2px,color:#000
    classDef weaknessClass fill:#ffebee,stroke:#d32f2f,stroke-width:2px,color:#000
    classDef opportunityClass fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#000
    classDef threatClass fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#000
    
    class A centerClass
    class S strengthClass
    class W weaknessClass
    class O opportunityClass
    class T threatClass
`;

    return await this.generateDiagram(mermaidCode, { type: 'flowchart', theme: 'default' });
  }

  // Mermaid 코드 검증
  async validateMermaidCode(code: string): Promise<{ valid: boolean; error?: string }> {
    try {
      await this.generateDiagram(code);
      return { valid: true };
    } catch (error) {
      return { 
        valid: false, 
        error: error instanceof Error ? error.message : '알 수 없는 오류'
      };
    }
  }

  private createHtmlTemplate(mermaidCode: string, config: DiagramConfig): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
        #diagram { width: 100%; height: auto; }
    </style>
</head>
<body>
    <div id="diagram">
        <div class="mermaid">
${mermaidCode}
        </div>
    </div>
    <script>
        mermaid.initialize({ 
            startOnLoad: true,
            theme: '${config.theme}',
            flowchart: {
                useMaxWidth: true,
                htmlLabels: true
            }
        });
    </script>
</body>
</html>
`;
  }

  private buildOrgChart(orgData: any, parentId = 'root'): string {
    let code = 'flowchart TD\n';
    
    function buildNode(node: any, nodeId: string, parentNodeId?: string): string {
      let nodeCode = `    ${nodeId}["${node.name}${node.title ? '<br/>' + node.title : ''}"]`;
      
      if (parentNodeId) {
        nodeCode += `\n    ${parentNodeId} --> ${nodeId}`;
      }
      
      if (node.children && node.children.length > 0) {
        node.children.forEach((child: any, index: number) => {
          const childId = `${nodeId}_${index}`;
          nodeCode += '\n' + buildNode(child, childId, nodeId);
        });
      }
      
      return nodeCode;
    }
    
    code += buildNode(orgData, 'root');
    return code;
  }
}

export const mermaidService = new MermaidService();