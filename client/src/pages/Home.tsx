import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, MessageSquare, FileText, Clock, TrendingUp, Brain, Sparkles, Home as HomeIcon } from 'lucide-react';
import { useChatSessions } from '@/hooks/useChat';
import { useDocuments } from '@/hooks/useDocument';
import { generateUserId, formatDateTime, truncateText } from '@/lib/utils';
import ChatBot from '@/components/ChatBot';
import DocumentViewer from '@/components/DocumentViewer';
import AdvancedReportGenerator from '@/components/AdvancedReportGenerator';

export default function Home() {
  const [userId, setUserId] = useState<string>('');
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [currentView, setCurrentView] = useState<'chat' | 'document' | 'list' | 'advanced'>('list');
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>('');

  const { sessions, createSession, isCreating } = useChatSessions(userId);
  const { documents } = useDocuments(userId);

  useEffect(() => {
    // 사용자 ID 생성 (실제 앱에서는 인증 시스템 사용)
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      const newUserId = generateUserId();
      localStorage.setItem('userId', newUserId);
      setUserId(newUserId);
    }
  }, []);

  const handleNewChat = async () => {
    if (!userId) return;
    
    try {
      const newSession = await createSession(`새 채팅 - ${new Date().toLocaleString()}`);
      setCurrentSessionId((newSession as any)?.id || '');
      setCurrentView('chat');
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const handleSessionSelect = (sessionId: string) => {
    setCurrentSessionId(sessionId);
    setCurrentView('chat');
  };

  const handleDocumentSelect = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setCurrentView('document');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setCurrentSessionId('');
    setSelectedDocumentId('');
  };

  const handleAdvancedReportClick = () => {
    setCurrentView('advanced');
  };

  const handleReportGenerated = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setCurrentView('document');
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI 문서 생성 플랫폼</h1>
          <p className="text-muted-foreground">
            GPT-4 기반 챗봇으로 전문적인 문서를 빠르게 생성하세요
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAdvancedReportClick} variant="outline">
            <Sparkles className="w-4 h-4 mr-2" />
            고급 보고서 생성
          </Button>
          <Button onClick={handleNewChat} disabled={isCreating}>
            <Plus className="w-4 h-4 mr-2" />
            새 채팅 시작
          </Button>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">총 채팅 세션</p>
                <p className="text-2xl font-bold">{(sessions as any[]).length}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">생성된 문서</p>
                <p className="text-2xl font-bold">{(documents as any[]).length}</p>
              </div>
              <FileText className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">완료된 문서</p>
                <p className="text-2xl font-bold">
                  {(documents as any[]).filter(d => d.status === 'completed').length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 최근 채팅 세션 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            최근 채팅 세션
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(sessions as any[]).length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">아직 채팅 세션이 없습니다</p>
              <Button onClick={handleNewChat} className="mt-4">
                첫 번째 채팅 시작하기
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {(sessions as any[]).slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleSessionSelect(session.id)}
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{truncateText(session.title, 50)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(session.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    열기
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 최근 문서 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            최근 생성된 문서
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(documents as any[]).length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">아직 생성된 문서가 없습니다</p>
              <Button onClick={handleNewChat} className="mt-4">
                문서 생성하기
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {(documents as any[]).slice(0, 5).map((document) => (
                <div
                  key={document.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleDocumentSelect(document.id)}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{truncateText(document.title, 50)}</p>
                      <p className="text-xs text-muted-foreground">
                        {document.templateType} • {formatDateTime(document.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      document.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {document.status === 'completed' ? '완료' : '진행 중'}
                    </span>
                    <Button variant="ghost" size="sm">
                      열기
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  if (currentView === 'chat' && currentSessionId) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">채팅 세션</h2>
          <Button variant="outline" onClick={handleBackToList}>
            <HomeIcon className="w-4 h-4 mr-2" />
            메인화면으로
          </Button>
        </div>
        <div className="flex-1 min-h-0">
          <ChatBot 
            sessionId={currentSessionId}
            onTemplateSelect={(templateId) => {
              console.log('Template selected:', templateId);
            }}
            onDocumentGenerate={(sessionId, templateId) => {
              console.log('Document generation requested:', { sessionId, templateId });
            }}
            onBackToHome={handleBackToList}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'document' && selectedDocumentId) {
    return (
      <div className="h-full">
        <DocumentViewer
          documentId={selectedDocumentId}
          onBack={handleBackToList}
        />
      </div>
    );
  }

  if (currentView === 'advanced') {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            고급 문서 생성기
          </h2>
          <Button variant="outline" onClick={handleBackToList}>
            <HomeIcon className="w-4 h-4 mr-2" />
            메인화면으로
          </Button>
        </div>
        <div className="flex-1 min-h-0 p-6">
          <div className="max-w-4xl mx-auto h-full">
            <AdvancedReportGenerator
              sessionId={currentSessionId || `temp_${Date.now()}`}
              userId={userId}
              onReportGenerated={handleReportGenerated}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {renderDashboard()}
    </div>
  );
}