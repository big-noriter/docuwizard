import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Send, Bot, User, FileText, Search, BarChart3, Lightbulb, Home as HomeIcon, ArrowLeft } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { cn, formatTime } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface ChatBotProps {
  sessionId: string;
  onTemplateSelect?: (templateId: string) => void;
  onDocumentGenerate?: (sessionId: string, templateId: string) => void;
  onBackToHome?: () => void;
}

export default function ChatBot({ sessionId, onTemplateSelect, onBackToHome }: ChatBotProps) {
  const [inputValue, setInputValue] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, isTyping, sendMessage, isError, error } = useChat(sessionId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    sendMessage(inputValue);
    setInputValue('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const renderMessage = (message: any) => {
    const isUser = message.role === 'user';
    const isAssistant = message.role === 'assistant';

    return (
      <div
        key={message.id}
        className={cn(
          'flex gap-3 p-4 message-appear',
          isUser ? 'justify-end' : 'justify-start'
        )}
      >
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary" />
          </div>
        )}
        
        <div className={cn(
          'max-w-[80%] rounded-lg p-3 shadow-sm',
          isUser 
            ? 'bg-primary text-primary-foreground ml-auto' 
            : 'bg-card border'
        )}>
          <div className="text-sm prose prose-sm max-w-none">
            <ReactMarkdown components={{}}>
              {message.content}
            </ReactMarkdown>
          </div>
          
          {message.metadata?.diagram && (
            <div className="mt-3 p-2 bg-muted rounded border">
              <div className="text-xs font-medium mb-2">생성된 다이어그램:</div>
              <div dangerouslySetInnerHTML={{ __html: message.metadata.diagram.svg }} />
            </div>
          )}
          
          <div className="flex items-center justify-between mt-2 text-xs opacity-70">
            <span>{formatTime(message.createdAt)}</span>
            {isAssistant && message.metadata?.templateSuggestion && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onTemplateSelect?.(message.metadata.templateSuggestion)}
                className="ml-2"
              >
                <FileText className="w-3 h-3 mr-1" />
                템플릿 사용
              </Button>
            )}
          </div>
        </div>
        
        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  };

  const renderTypingIndicator = () => (
    <div className="flex gap-3 p-4">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
        <Bot className="w-4 h-4 text-primary" />
      </div>
      <div className="max-w-[80%] rounded-lg p-3 bg-card border">
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );

  const suggestions = [
    "사업계획서를 작성하고 싶어요",
    "시장조사 보고서가 필요해요",
    "기술 문서를 만들어주세요",
    "제안서를 작성해야 해요",
    "경쟁사 분석을 해주세요"
  ];

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            AI 문서 생성 어시스턴트
          </CardTitle>
          {onBackToHome && (
            <Button variant="outline" size="sm" onClick={onBackToHome}>
              <HomeIcon className="w-4 h-4 mr-2" />
              메인화면
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {(messages as any[]).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <Bot className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">안녕하세요! 문서 생성을 도와드릴게요</h3>
              <p className="text-muted-foreground mb-6">
                어떤 종류의 문서를 만들고 싶으신지 알려주세요
              </p>
              
              <div className="flex flex-wrap gap-2 max-w-md">
                {suggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {(messages as any[]).map(renderMessage)}
              {isTyping && renderTypingIndicator()}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t p-4">
          {isError && (
            <div className="mb-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
              오류가 발생했습니다: {error?.message}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value ?? '')}
              placeholder="메시지를 입력하세요..."
              disabled={isTyping}
              className="flex-1"
            />
            <Button type="submit" disabled={isTyping || !inputValue.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
          
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Search className="w-3 h-3" />
            <span>웹 검색</span>
            <BarChart3 className="w-3 h-3" />
            <span>다이어그램 생성</span>
            <Lightbulb className="w-3 h-3" />
            <span>GPT-4 분석</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}