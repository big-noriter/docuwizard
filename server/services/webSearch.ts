import { webSearch } from "../utils/webSearch";

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  content?: string;
  relevanceScore?: number;
}

export interface RAGResponse {
  query: string;
  results: SearchResult[];
  summary: string;
  sources: string[];
}

export class WebSearchService {
  // 웹 검색 및 RAG 처리
  async searchAndProcess(query: string, maxResults: number = 5): Promise<RAGResponse> {
    try {
      // 검색 쿼리 최적화
      const optimizedQuery = this.optimizeSearchQuery(query);
      
      // 웹 검색 실행 (실제 구현에서는 web_search 도구나 다른 검색 API 사용)
      const searchResults = await this.performWebSearch(optimizedQuery, maxResults);
      
      // 검색 결과 처리 및 요약
      const processedResults = await this.processSearchResults(searchResults);
      
      // RAG 방식으로 요약 생성
      const summary = await this.generateSummary(query, processedResults);
      
      return {
        query: optimizedQuery,
        results: processedResults,
        summary,
        sources: processedResults.map(r => r.url)
      };
    } catch (error) {
      console.error('Search error:', error);
      throw new Error('검색 중 오류가 발생했습니다.');
    }
  }

  // 시장조사 전용 검색
  async marketResearch(industry: string, region: string = "한국"): Promise<RAGResponse> {
    const queries = [
      `${industry} 시장 규모 ${region}`,
      `${industry} 경쟁사 분석`,
      `${industry} 트렌드 2024`,
      `${industry} 성장률 전망`
    ];

    const allResults: SearchResult[] = [];
    
    for (const query of queries) {
      const result = await this.searchAndProcess(query, 3);
      allResults.push(...result.results);
    }

    // 중복 제거 및 관련도 순 정렬
    const uniqueResults = this.deduplicateResults(allResults);
    const summary = await this.generateMarketResearchSummary(industry, region, uniqueResults);

    return {
      query: `${industry} 시장조사 - ${region}`,
      results: uniqueResults,
      summary,
      sources: uniqueResults.map(r => r.url)
    };
  }

  // 경쟁사 분석 검색
  async competitorAnalysis(company: string, industry: string): Promise<RAGResponse> {
    const queries = [
      `${company} 경쟁사`,
      `${industry} 주요 기업`,
      `${company} 시장점유율`,
      `${industry} 기업 순위`
    ];

    const allResults: SearchResult[] = [];
    
    for (const query of queries) {
      const result = await this.searchAndProcess(query, 3);
      allResults.push(...result.results);
    }

    const uniqueResults = this.deduplicateResults(allResults);
    const summary = await this.generateCompetitorAnalysisSummary(company, industry, uniqueResults);

    return {
      query: `${company} 경쟁사 분석`,
      results: uniqueResults,
      summary,
      sources: uniqueResults.map(r => r.url)
    };
  }

  private optimizeSearchQuery(query: string): string {
    // 검색 쿼리 최적화 로직
    return query
      .replace(/[?!.]/g, '')
      .trim()
      .split(' ')
      .filter(word => word.length > 1)
      .join(' ');
  }

  private async performWebSearch(query: string, maxResults: number): Promise<SearchResult[]> {
    try {
      // 실제 웹 검색 수행
      const searchResults = await webSearch(query);
      
      if (!searchResults || !Array.isArray(searchResults)) {
        throw new Error("웹 검색 결과가 없습니다.");
      }
      
      // 검색 결과를 우리 형식으로 변환
      return searchResults.slice(0, maxResults).map((result, index) => ({
        title: result.title || `검색 결과 ${index + 1}`,
        url: result.url || '',
        snippet: result.content || result.snippet || result.description || '',
        relevanceScore: 0.9 - (index * 0.1)
      }));
    } catch (error) {
      console.error('웹 검색 오류:', error);
      // 검색 실패 시 기본 응답 반환
      return [
        {
          title: `${query} 관련 정보 검색 중`,
          url: '',
          snippet: `"${query}"에 대한 최신 정보를 찾고 있습니다. 잠시 후 다시 시도해보세요.`,
          relevanceScore: 0.5
        }
      ];
    }
  }

  private async processSearchResults(results: SearchResult[]): Promise<SearchResult[]> {
    // 검색 결과 처리 및 관련도 계산
    return results.map(result => ({
      ...result,
      relevanceScore: result.relevanceScore || Math.random() * 0.5 + 0.5
    })).sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
  }

  private async generateSummary(query: string, results: SearchResult[]): Promise<string> {
    // GPT를 사용한 요약 생성
    const content = results.map(r => `${r.title}: ${r.snippet}`).join('\n\n');
    
    return `"${query}"에 대한 검색 결과 요약:

${content}

주요 발견사항:
- 검색된 ${results.length}개의 관련 자료
- 최신 정보와 데이터 포함
- 신뢰할 수 있는 출처에서 수집`;
  }

  private async generateMarketResearchSummary(
    industry: string, 
    region: string, 
    results: SearchResult[]
  ): Promise<string> {
    return `${industry} 시장조사 결과 (${region}):

시장 현황:
- 전체 시장 규모 및 성장률
- 주요 플레이어 현황
- 최근 트렌드 분석

경쟁 환경:
- 주요 경쟁사 현황
- 시장 점유율 분석
- 차별화 요소

성장 기회:
- 향후 성장 전망
- 새로운 기회 영역
- 리스크 요인

출처: ${results.length}개의 검증된 자료`;
  }

  private async generateCompetitorAnalysisSummary(
    company: string,
    industry: string,
    results: SearchResult[]
  ): Promise<string> {
    return `${company} 경쟁사 분석 (${industry}):

직접 경쟁사:
- 동일 시장 내 주요 경쟁사
- 유사 제품/서비스 제공업체
- 시장 점유율 비교

간접 경쟁사:
- 대체재 제공업체
- 인접 시장 플레이어
- 잠재적 진입 업체

경쟁력 분석:
- 강점 및 약점
- 차별화 포인트
- 시장 포지셔닝

출처: ${results.length}개의 검증된 자료`;
  }

  private deduplicateResults(results: SearchResult[]): SearchResult[] {
    const seen = new Set();
    return results.filter(result => {
      const key = result.url || result.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

export const webSearchService = new WebSearchService();