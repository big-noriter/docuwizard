import { webSearch as searchTool } from '../../lib/webSearch';

interface WebSearchResult {
  title: string;
  url: string;
  content?: string;
  snippet?: string;
  description?: string;
}

export async function webSearch(query: string): Promise<WebSearchResult[]> {
  try {
    // 실제 웹 검색 도구 호출
    const results = await searchTool(query);
    
    if (!results || !Array.isArray(results)) {
      throw new Error('웹 검색 결과가 없습니다');
    }
    
    return results.map(result => ({
      title: result.title || '',
      url: result.url || '',
      content: result.content || result.snippet || result.description || '',
      snippet: result.snippet || result.description || '',
      description: result.description || result.snippet || ''
    }));
  } catch (error) {
    console.error('웹 검색 오류:', error);
    throw error;
  }
}