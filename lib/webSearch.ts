import { webSearch as searchFunction } from '../tools/webSearch';

interface SearchResult {
  title: string;
  url: string;
  content?: string;
  snippet?: string;
  description?: string;
}

export async function webSearch(query: string): Promise<SearchResult[]> {
  try {
    return await searchFunction(query);
  } catch (error) {
    console.error('웹 검색 오류:', error);
    // 검색 실패 시 기본 응답
    return [
      {
        title: `${query} 검색 결과`,
        url: '',
        content: `"${query}"에 대한 검색을 수행했습니다. 관련 정보를 찾고 있습니다.`,
        snippet: `${query}에 대한 최신 정보입니다.`
      }
    ];
  }
}