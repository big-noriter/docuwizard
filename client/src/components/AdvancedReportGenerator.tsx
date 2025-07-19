import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Brain, 
  BarChart3, 
  Table, 
  Network, 
  Loader2, 
  Sparkles,
  TrendingUp,
  Target,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { formatDateTime } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface AdvancedReportGeneratorProps {
  sessionId: string;
  userId: string;
  onReportGenerated?: (documentId: string) => void;
}

export default function AdvancedReportGenerator({ 
  sessionId, 
  userId, 
  onReportGenerated 
}: AdvancedReportGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [requirements, setRequirements] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'report' | 'swot' | 'analysis'>('report');
  const { toast } = useToast();

  // 심층 보고서 생성
  const handleGenerateReport = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const response = await apiRequest('/api/reports/generate', {
        method: 'POST',
        body: JSON.stringify({
          topic,
          requirements: requirements || '표와 마인드맵이 포함된 상세한 분석 보고서를 작성해주세요.',
          sessionId,
          userId
        })
      });

      onReportGenerated?.(response.document.id);
      setTopic('');
      setRequirements('');
      toast({
        title: "보고서 생성 완료",
        description: "심층 보고서가 성공적으로 생성되었습니다.",
      });
    } catch (error) {
      console.error('심층 보고서 생성 실패:', error);
      toast({
        title: "생성 실패",
        description: "보고서 생성 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // SWOT 분석 생성
  const handleGenerateSWOT = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const response = await apiRequest('/api/analysis/swot', {
        method: 'POST',
        body: JSON.stringify({
          subject: topic,
          sessionId,
          userId
        })
      });

      onReportGenerated?.(response.document.id);
      setTopic('');
      toast({
        title: "SWOT 분석 완료",
        description: "SWOT 분석이 성공적으로 생성되었습니다.",
      });
    } catch (error) {
      console.error('SWOT 분석 생성 실패:', error);
      toast({
        title: "생성 실패",
        description: "SWOT 분석 생성 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // 분석표 생성
  const handleGenerateAnalysisTable = async () => {
    if (!topic.trim()) return;

    const criteria = ['성능', '비용', '사용성', '확장성', '보안성'];
    const entities = topic.split(',').map(item => item.trim()).filter(Boolean);

    setIsGenerating(true);
    try {
      const response = await apiRequest('/api/analysis/table', {
        method: 'POST',
        body: JSON.stringify({
          dataType: '비교 분석',
          criteria,
          entities: entities.length > 0 ? entities : [topic],
          sessionId,
          userId
        })
      });

      toast({
        title: "분석표 생성 완료",
        description: "비교 분석표가 성공적으로 생성되었습니다.",
      });
    } catch (error) {
      console.error('분석표 생성 실패:', error);
      toast({
        title: "생성 실패",
        description: "분석표 생성 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'report':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">보고서 주제</label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: AI 기술의 미래 전망, 전자상거래 시장 분석"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">상세 요구사항</label>
              <Textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="표, 마인드맵, 차트를 포함한 심층 분석을 원합니다. 최신 데이터와 트렌드 분석을 포함해주세요."
                rows={4}
                className="w-full"
              />
            </div>
            <Button 
              onClick={handleGenerateReport}
              disabled={!topic.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              심층 보고서 생성하기
            </Button>
          </div>
        );

      case 'swot':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">SWOT 분석 대상</label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 우리 회사, 특정 제품, 시장 전략"
                className="w-full"
              />
            </div>
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                강점(Strengths), 약점(Weaknesses), 기회(Opportunities), 위험(Threats)을 
                자동으로 분석하고 시각화합니다.
              </p>
            </div>
            <Button 
              onClick={handleGenerateSWOT}
              disabled={!topic.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Target className="w-4 h-4 mr-2" />
              )}
              SWOT 분석 생성하기
            </Button>
          </div>
        );

      case 'analysis':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">분석 대상 (쉼표로 구분)</label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 제품A, 제품B, 제품C"
                className="w-full"
              />
            </div>
            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-300">
                성능, 비용, 사용성, 확장성, 보안성 기준으로 비교 분석표를 생성합니다.
              </p>
            </div>
            <Button 
              onClick={handleGenerateAnalysisTable}
              disabled={!topic.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Table className="w-4 h-4 mr-2" />
              )}
              분석표 생성하기
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          고급 문서 생성기
        </CardTitle>
        
        {/* 탭 버튼들 */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'report' 
                ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm' 
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Brain className="w-4 h-4" />
            심층 보고서
          </button>
          <button
            onClick={() => setActiveTab('swot')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'swot' 
                ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm' 
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Target className="w-4 h-4" />
            SWOT 분석
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'analysis' 
                ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm' 
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            비교 분석
          </button>
        </div>
      </CardHeader>

      <CardContent>
        {renderTabContent()}
        
        {/* 기능 설명 */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            포함되는 요소들
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Table className="w-3 h-3 text-blue-500" />
              분석 데이터표
            </div>
            <div className="flex items-center gap-2">
              <Brain className="w-3 h-3 text-purple-500" />
              마인드맵
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-3 h-3 text-green-500" />
              데이터 차트
            </div>
            <div className="flex items-center gap-2">
              <Network className="w-3 h-3 text-orange-500" />
              관계 다이어그램
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}