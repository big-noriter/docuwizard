import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, ExternalLink, FileText, Loader2, Table, Network, BarChart3, Brain, Home as HomeIcon, ArrowLeft } from 'lucide-react';
import { useDocumentDetail, useDocumentExport } from '@/hooks/useDocument';
import { formatDateTime } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface DocumentViewerProps {
  documentId: string;
  onBack?: () => void;
}

export default function DocumentViewer({ documentId, onBack }: DocumentViewerProps) {
  const { document, isLoading } = useDocumentDetail(documentId);
  const { exportDocument, isExporting } = useDocumentExport();
  const [exportFormat, setExportFormat] = useState<'pdf' | 'html' | 'notion'>('pdf');

  const renderTables = (tables: any[]) => {
    if (!tables || !Array.isArray(tables)) return null;
    
    return tables.map((table, tableIndex) => (
      <div key={tableIndex} className="mb-6">
        {table.title && (
          <h4 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-200">
            {table.title}
          </h4>
        )}
        {table.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {table.description}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                {table.headers?.map((header: string, headerIndex: number) => (
                  <th 
                    key={headerIndex}
                    className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left font-medium text-gray-900 dark:text-gray-100"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows?.map((row: string[], rowIndex: number) => (
                <tr 
                  key={rowIndex}
                  className={rowIndex % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}
                >
                  {row.map((cell: string, cellIndex: number) => (
                    <td 
                      key={cellIndex}
                      className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-700 dark:text-gray-300"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ));
  };

  const handleExport = async () => {
    if (!document) return;

    try {
      await exportDocument({
        documentId: (document as any).id,
        format: exportFormat,
        title: (document as any).title,
        author: '사용자',
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (isLoading) {
    return (
      <Card className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">문서를 불러오는 중...</p>
        </div>
      </Card>
    );
  }

  if (!document) {
    return (
      <Card className="h-full flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">문서를 찾을 수 없습니다</h3>
          <p className="text-muted-foreground">요청하신 문서가 존재하지 않습니다.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-lg">{(document as any).title}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {(document as any).templateType} • {formatDateTime((document as any).createdAt)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={exportFormat || 'pdf'}
              onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'html' | 'notion')}
              className="px-3 py-1 border rounded-md text-sm"
            >
              <option value="pdf">PDF</option>
              <option value="html">HTML</option>
              <option value="notion">Notion</option>
            </select>
            
            <Button
              onClick={handleExport}
              disabled={isExporting}
              size="sm"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              내보내기
            </Button>
            
            {onBack && (
              <Button variant="outline" onClick={onBack} size="sm">
                <HomeIcon className="w-4 h-4 mr-2" />
                메인화면으로
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* 메인 문서 내용 */}
            <div className="document-preview mb-8">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-200">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-xl font-medium mb-3 mt-6 text-gray-700 dark:text-gray-300">{children}</h3>,
                  p: ({ children }) => <p className="mb-4 leading-relaxed text-gray-700 dark:text-gray-300">{children}</p>,
                  ul: ({ children }) => <ul className="mb-4 pl-6 list-disc space-y-2">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-4 pl-6 list-decimal space-y-2">{children}</ol>,
                  li: ({ children }) => <li className="text-gray-700 dark:text-gray-300">{children}</li>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-blue-500 pl-4 my-4 italic text-gray-600 dark:text-gray-400">{children}</blockquote>,
                  code: ({ children }) => <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm font-mono">{children}</code>,
                  pre: ({ children }) => <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto my-4">{children}</pre>
                }}
              >
                {(document as any).content}
              </ReactMarkdown>
            </div>

            {/* 메타데이터 기반 추가 콘텐츠 표시 */}
            {(document as any).metadata && (
              <div className="space-y-8">
                {/* 분석표 표시 */}
                {((document as any).metadata.tables || (document as any).metadata.table) && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Table className="w-5 h-5 text-blue-600" />
                      <h3 className="text-xl font-semibold">분석 데이터</h3>
                    </div>
                    {renderTables((document as any).metadata.tables || [(document as any).metadata.table])}
                  </div>
                )}

                {/* 마인드맵 표시 */}
                {(document as any).metadata.mindmap && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Brain className="w-5 h-5 text-purple-600" />
                      <h3 className="text-xl font-semibold">마인드맵</h3>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                      <div dangerouslySetInnerHTML={{ __html: (document as any).metadata.mindmap.svg }} />
                    </div>
                  </div>
                )}

                {/* 다이어그램 표시 */}
                {(document as any).metadata.diagram && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Network className="w-5 h-5 text-green-600" />
                      <h3 className="text-xl font-semibold">다이어그램</h3>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                      <div dangerouslySetInnerHTML={{ __html: (document as any).metadata.diagram.svg }} />
                    </div>
                  </div>
                )}

                {/* SWOT 다이어그램 표시 */}
                {(document as any).metadata.swotDiagram && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <BarChart3 className="w-5 h-5 text-orange-600" />
                      <h3 className="text-xl font-semibold">SWOT 분석 다이어그램</h3>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                      <div dangerouslySetInnerHTML={{ __html: (document as any).metadata.swotDiagram.svg }} />
                    </div>
                  </div>
                )}

                {/* 차트들 표시 */}
                {(document as any).metadata.charts && (document as any).metadata.charts.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                      <h3 className="text-xl font-semibold">데이터 차트</h3>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {(document as any).metadata.charts.map((chart: any, index: number) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                          {chart.title && <h4 className="font-medium mb-3 text-center">{chart.title}</h4>}
                          <div dangerouslySetInnerHTML={{ __html: chart.svg }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}