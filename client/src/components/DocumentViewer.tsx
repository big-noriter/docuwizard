import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, ExternalLink, FileText, Loader2 } from 'lucide-react';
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
                돌아가기
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="document-preview">
              <ReactMarkdown>
                {(document as any).content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}