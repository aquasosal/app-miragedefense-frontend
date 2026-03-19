import { Shield, Sparkles, User, Eye, Heart, TrendingUp } from 'lucide-react';
import type { PhishingTemplate } from '../types/template';

interface TemplateCardProps {
  template: PhishingTemplate;
  onView?: (template: PhishingTemplate) => void;
  onUse?: (template: PhishingTemplate) => void;
  onToggleFavorite?: (template: PhishingTemplate) => void;
}

const TemplateCard = ({ template, onView, onUse, onToggleFavorite }: TemplateCardProps) => {
  // Handle both camelCase and snake_case from backend
  const templateData: any = template;

  // Determine creator type - validate to ensure it's one of the expected values
  const rawCreatedBy = template.createdBy || templateData.created_by || 'system';
  const createdBy: 'system' | 'ai' | 'user' =
    ['system', 'ai', 'user'].includes(rawCreatedBy) ? rawCreatedBy as 'system' | 'ai' | 'user' : 'system';

  const category = template.category || templateData.category || 'delivery';

  // Validate difficulty value
  const rawDifficulty = template.difficulty || templateData.difficulty || 'medium';
  const difficulty: 'easy' | 'medium' | 'hard' =
    ['easy', 'medium', 'hard'].includes(rawDifficulty) ? rawDifficulty as 'easy' | 'medium' | 'hard' : 'medium';
  const successRate = template.successRate ?? templateData.success_rate ?? 0;
  const clickRate = template.clickRate ?? templateData.click_rate ?? 0;
  const usageCount = template.usageCount ?? templateData.usage_count ?? 0;
  const tags = Array.isArray(template.tags || templateData.tags) ? (template.tags || templateData.tags) : [];
  const title = templateData.title || templateData.name || 'Untitled';
  const preview = template.preview || {
    subject: templateData.subject || '',
    sender: templateData.sender || 'sender@example.com',
    snippet: templateData.description || ''
  };
  const lastUpdated = template.lastUpdated || templateData.updated_at || new Date().toISOString();
  const isNew = template.isNew ?? false;
  const isTrending = template.isTrending ?? false;
  const isFavorite = template.isFavorite ?? false;

  const difficultyConfig = {
    easy: { color: 'bg-green-100 text-green-800', text: '쉬움' },
    medium: { color: 'bg-yellow-100 text-yellow-800', text: '보통' },
    hard: { color: 'bg-red-100 text-red-800', text: '어려움' }
  };

  const creatorConfig = {
    system: {
      icon: <Shield className="h-4 w-4 text-blue-600" />,
      label: '시스템',
      color: 'text-blue-600'
    },
    ai: {
      icon: <Sparkles className="h-4 w-4 text-purple-600" />,
      label: 'AI 생성',
      color: 'text-purple-600'
    },
    user: {
      icon: <User className="h-4 w-4 text-gray-600" />,
      label: '사용자',
      color: 'text-gray-600'
    }
  };

  const categoryConfig: Record<string, string> = {
    authority: '권위/긴급',
    delivery: '택배/배송',
    payroll: '급여/인사',
    yearend: '연말정산',
    security: '보안업데이트',
    health: '건강검진',
    benefits: '복리후생',
    it: 'IT업계',
    manufacturing: '제조업',
    service: '서비스업'
  };

  const handleView = () => {
    if (onView) onView(template);
  };

  const handleUse = (e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    if (onUse) onUse(template);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFavorite) onToggleFavorite(template);
  };

  // 카드 클릭 시 미리보기 핸들러 (2025-10-29 수정: 미리보기 아이콘 제거하고 카드 전체 클릭으로 변경)
  const handleCardClick = () => {
    handleView();
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden break-inside-avoid mb-4 cursor-pointer"
    >
      {/* 상단 헤더 */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            {creatorConfig[createdBy].icon}
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 leading-tight">
              {title}
            </h3>
          </div>
          <div className="flex items-center space-x-2 flex-shrink-0">
            {isNew && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                NEW
              </span>
            )}
            {isTrending && (
              <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full flex items-center space-x-1">
                <TrendingUp className="h-3 w-3" />
                <span>HOT</span>
              </span>
            )}
          </div>
        </div>

        {/* 카테고리 및 생성자 정보 */}
        <div className="flex items-center justify-between mb-3">
          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
            {categoryConfig[category] || category}
          </span>
          <span className={`text-xs font-medium ${creatorConfig[createdBy].color}`}>
            {creatorConfig[createdBy].label}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
          {template.description || templateData.description}
        </p>

        {/* 통계 지표 */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {successRate}%
            </div>
            <div className="text-xs text-gray-500">성공률</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">
              {clickRate}%
            </div>
            <div className="text-xs text-gray-500">클릭률</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">
              {usageCount.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500">사용횟수</div>
          </div>
        </div>

        {/* 태그들 */}
        <div className="flex flex-wrap gap-1 mb-4">
          {tags.slice(0, 3).map((tag: string) => (
            <span
              key={tag}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
            >
              #{tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="px-2 py-1 bg-gray-50 text-gray-500 text-xs rounded-full">
              +{tags.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* 미리보기 */}
      <div className="px-6 py-4 bg-gray-50 border-t">
        <div className="text-xs text-gray-500 mb-2 font-medium">이메일 미리보기</div>
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-700">발신자:</span>
            <span className="ml-1 text-gray-600">{preview.sender}</span>
          </div>
          <div className="text-sm">
            <span className="font-medium text-gray-700">제목:</span>
            <span className="ml-1 text-gray-900">{preview.subject}</span>
          </div>
          <div className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
            {preview.snippet}
          </div>
        </div>
      </div>

      {/* 액션 버튼들 */}
      <div className="p-6 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${difficultyConfig[difficulty].color}`}>
              {difficultyConfig[difficulty].text}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(lastUpdated).toLocaleDateString('ko-KR')}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {/* 2025-10-29 수정: 미리보기 아이콘 버튼 제거 - 카드 전체 클릭으로 미리보기 가능 */}
            {/* <button
              onClick={handleView}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="미리보기"
            >
              <Eye className="h-4 w-4" />
            </button> */}
            <button
              onClick={handleToggleFavorite}
              className={`p-2 rounded-lg transition-colors ${
                isFavorite
                  ? 'text-red-500 hover:text-red-600 bg-red-50'
                  : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
              }`}
              title="즐겨찾기"
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={handleUse}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
            >
              사용하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateCard;