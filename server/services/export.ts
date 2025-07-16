import puppeteer from 'puppeteer';
import { Client } from "@notionhq/client";
import { marked } from 'marked';

export interface ExportOptions {
  format: 'pdf' | 'notion' | 'html';
  title?: string;
  author?: string;
  metadata?: Record<string, any>;
}

export interface ExportResult {
  success: boolean;
  data?: string | Buffer;
  url?: string;
  error?: string;
}

export class ExportService {
  private browser: puppeteer.Browser | null = null;
  private notion: Client | null = null;

  constructor() {
    if (process.env.NOTION_INTEGRATION_SECRET) {
      this.notion = new Client({
        auth: process.env.NOTION_INTEGRATION_SECRET,
      });
    }
  }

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

  // Markdown을 PDF로 변환
  async exportToPDF(
    markdownContent: string,
    options: ExportOptions = { format: 'pdf' }
  ): Promise<ExportResult> {
    try {
      await this.initialize();

      const html = await this.markdownToHtml(markdownContent, options);
      const page = await this.browser!.newPage();

      await page.setContent(html);
      await page.emulateMediaType('print');

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '1cm',
          bottom: '1cm',
          left: '1cm',
          right: '1cm'
        }
      });

      await page.close();

      return {
        success: true,
        data: pdf
      };
    } catch (error) {
      console.error('PDF export error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'PDF 생성 중 오류가 발생했습니다.'
      };
    }
  }

  // Notion으로 내보내기
  async exportToNotion(
    markdownContent: string,
    options: ExportOptions = { format: 'notion' }
  ): Promise<ExportResult> {
    if (!this.notion) {
      return {
        success: false,
        error: 'Notion 통합이 설정되지 않았습니다. NOTION_INTEGRATION_SECRET을 설정해주세요.'
      };
    }

    if (!process.env.NOTION_PAGE_URL) {
      return {
        success: false,
        error: 'NOTION_PAGE_URL이 설정되지 않았습니다.'
      };
    }

    try {
      const pageId = this.extractPageIdFromUrl(process.env.NOTION_PAGE_URL);
      const blocks = await this.markdownToNotionBlocks(markdownContent);

      const response = await this.notion.pages.create({
        parent: {
          type: 'page_id',
          page_id: pageId
        },
        properties: {
          title: {
            title: [
              {
                text: {
                  content: options.title || '생성된 문서'
                }
              }
            ]
          }
        },
        children: blocks
      });

      return {
        success: true,
        url: response.url
      };
    } catch (error) {
      console.error('Notion export error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Notion 내보내기 중 오류가 발생했습니다.'
      };
    }
  }

  // HTML로 내보내기
  async exportToHTML(
    markdownContent: string,
    options: ExportOptions = { format: 'html' }
  ): Promise<ExportResult> {
    try {
      const html = await this.markdownToHtml(markdownContent, options);
      
      return {
        success: true,
        data: html
      };
    } catch (error) {
      console.error('HTML export error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'HTML 생성 중 오류가 발생했습니다.'
      };
    }
  }

  // Markdown을 HTML로 변환
  private async markdownToHtml(
    markdownContent: string,
    options: ExportOptions
  ): Promise<string> {
    const htmlContent = marked(markdownContent);
    
    return `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${options.title || '문서'}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            color: #333;
        }
        
        h1, h2, h3, h4, h5, h6 {
            color: #2c3e50;
            margin-top: 2rem;
            margin-bottom: 1rem;
        }
        
        h1 {
            border-bottom: 3px solid #3498db;
            padding-bottom: 0.5rem;
        }
        
        h2 {
            border-bottom: 2px solid #ecf0f1;
            padding-bottom: 0.3rem;
        }
        
        p {
            margin-bottom: 1rem;
        }
        
        ul, ol {
            margin-bottom: 1rem;
            padding-left: 2rem;
        }
        
        li {
            margin-bottom: 0.5rem;
        }
        
        blockquote {
            border-left: 4px solid #3498db;
            margin: 1rem 0;
            padding-left: 1rem;
            font-style: italic;
            color: #7f8c8d;
        }
        
        code {
            background-color: #f8f9fa;
            padding: 0.2rem 0.4rem;
            border-radius: 3px;
            font-family: 'Consolas', 'Monaco', monospace;
        }
        
        pre {
            background-color: #f8f9fa;
            padding: 1rem;
            border-radius: 5px;
            overflow-x: auto;
            margin: 1rem 0;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 1rem 0;
        }
        
        th, td {
            border: 1px solid #ddd;
            padding: 0.5rem;
            text-align: left;
        }
        
        th {
            background-color: #f8f9fa;
            font-weight: bold;
        }
        
        .metadata {
            background-color: #f8f9fa;
            padding: 1rem;
            border-radius: 5px;
            margin-bottom: 2rem;
            border-left: 4px solid #3498db;
        }
        
        @media print {
            body {
                font-size: 12px;
            }
            
            .no-print {
                display: none;
            }
        }
    </style>
</head>
<body>
    ${options.author || options.metadata ? `
    <div class="metadata">
        ${options.author ? `<p><strong>작성자:</strong> ${options.author}</p>` : ''}
        ${options.metadata ? Object.entries(options.metadata).map(([key, value]) => 
          `<p><strong>${key}:</strong> ${value}</p>`
        ).join('') : ''}
        <p><strong>생성일:</strong> ${new Date().toLocaleDateString('ko-KR')}</p>
    </div>
    ` : ''}
    
    <main>
        ${htmlContent}
    </main>
    
    <script>
        // Mermaid 다이어그램 렌더링
        if (window.mermaid) {
            mermaid.initialize({ startOnLoad: true });
        }
    </script>
</body>
</html>
`;
  }

  // Markdown을 Notion 블록으로 변환
  private async markdownToNotionBlocks(markdownContent: string): Promise<any[]> {
    const lines = markdownContent.split('\n');
    const blocks = [];

    for (const line of lines) {
      if (line.trim() === '') continue;

      // 헤딩 처리
      if (line.startsWith('# ')) {
        blocks.push({
          type: 'heading_1',
          heading_1: {
            rich_text: [{ text: { content: line.slice(2) } }]
          }
        });
      } else if (line.startsWith('## ')) {
        blocks.push({
          type: 'heading_2',
          heading_2: {
            rich_text: [{ text: { content: line.slice(3) } }]
          }
        });
      } else if (line.startsWith('### ')) {
        blocks.push({
          type: 'heading_3',
          heading_3: {
            rich_text: [{ text: { content: line.slice(4) } }]
          }
        });
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        blocks.push({
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [{ text: { content: line.slice(2) } }]
          }
        });
      } else if (line.match(/^\d+\. /)) {
        blocks.push({
          type: 'numbered_list_item',
          numbered_list_item: {
            rich_text: [{ text: { content: line.replace(/^\d+\. /, '') } }]
          }
        });
      } else if (line.startsWith('> ')) {
        blocks.push({
          type: 'quote',
          quote: {
            rich_text: [{ text: { content: line.slice(2) } }]
          }
        });
      } else {
        blocks.push({
          type: 'paragraph',
          paragraph: {
            rich_text: [{ text: { content: line } }]
          }
        });
      }
    }

    return blocks;
  }

  // Notion 페이지 URL에서 페이지 ID 추출
  private extractPageIdFromUrl(pageUrl: string): string {
    const match = pageUrl.match(/([a-f0-9]{32})(?:[?#]|$)/i);
    if (match && match[1]) {
      return match[1];
    }
    throw new Error('유효하지 않은 Notion 페이지 URL입니다.');
  }
}

export const exportService = new ExportService();