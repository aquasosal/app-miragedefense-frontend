import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, SlidersHorizontal, Grid3X3, List, Loader } from 'lucide-react';
import type { PhishingTemplate } from '../types/template';
import { apiClient } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import TemplateCard from './TemplateCard';
import TemplateFilters from './TemplateFilters';
import TemplatePreviewModal from '../components/TemplatePreviewModal';
import PaymentRequiredModal from '../components/PaymentRequiredModal';

type ViewMode = 'grid' | 'list';
type SortBy = 'popular' | 'recent' | 'success' | 'name';

const TemplateLibrary = () => {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<PhishingTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>('popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [previewTemplateId, setPreviewTemplateId] = useState<string | null>(null);
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; featureName: string }>({
    isOpen: false,
    featureName: ''
  });

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      const response = await apiClient.listTemplates();
      if (response.success && Array.isArray(response.data)) {
        console.log('--- RAW TEMPLATE DATA --- Please provide this entire log output. ---', JSON.stringify(response.data, null, 2));
        setTemplates(response.data);
      } else {
        setError(response.error || 'Failed to load templates.');
      }
      setLoading(false);
    };
    fetchTemplates();
  }, []);

  const filteredAndSortedTemplates = useMemo(() => {
    // 먼저 유효하지 않은 템플릿(null 또는 id가 없는 경우)을 제거하여 안정성 확보
    const validTemplates = templates.filter(t => t && t.id);

    let filtered = [...validTemplates];

    if (searchQuery.trim()) {
      const searchLower = searchQuery.toLowerCase();
      filtered = filtered.filter(template => {
        const templateData: any = template;
        const name = templateData.title || templateData.name || '';
        const description = template.description || '';
        return name.toLowerCase().includes(searchLower) || description.toLowerCase().includes(searchLower);
      });
    }

    // TODO: Update filter logic based on backend model if needed
    // if (activeFilters.length > 0) {
    //   filtered = filtered.filter(template =>
    //     activeFilters.some(filter => template.filters.includes(filter))
    //   );
    // }

    filtered.sort((a, b) => {
      const aData: any = a;
      const bData: any = b;
      switch (sortBy) {
        case 'recent':
          return new Date(bData.updated_at || 0).getTime() - new Date(aData.updated_at || 0).getTime();
        case 'success':
          return (bData.success_rate || 0) - (aData.success_rate || 0);
        case 'name':
          return (aData.name || aData.title || '').localeCompare(bData.name || bData.title || '');
        case 'popular':
        default:
          return (bData.usage_count || 0) - (aData.usage_count || 0);
      }
    });

    return filtered;
  }, [templates, searchQuery, activeFilters, sortBy]);

  const navigate = useNavigate();

  // Check if user has paid subscription
  const hasPaidSubscription = user?.subscription_tier && user.subscription_tier !== 'free';

  const handleTemplateView = (template: PhishingTemplate) => {
    const templateData: any = template;
    const category = template.category || templateData.category || '';

    // 샘플 템플릿(delivery 카테고리)은 무료 사용자도 미리보기 가능
    // 나머지는 유료 구독 필요
    if (category !== 'delivery' && !hasPaidSubscription) {
      setPaymentModal({ isOpen: true, featureName: '프리미엄 템플릿 미리보기' });
      return;
    }

    setPreviewTemplateId(template.id);
  };

  const handleTemplateUse = (template: PhishingTemplate) => {
    // 무료 사용자는 모든 템플릿 사용 불가
    if (!hasPaidSubscription) {
      setPaymentModal({ isOpen: true, featureName: '템플릿 사용' });
      return;
    }

    navigate(`/phishing/new?template=${template.id}`);
  };

  const handleAITemplateCreate = () => {
    // 무료 사용자는 AI 템플릿 생성 불가
    if (!hasPaidSubscription) {
      setPaymentModal({ isOpen: true, featureName: 'AI 템플릿 생성' });
      return;
    }

    navigate('/templates/create');
  };

  const handleToggleFavorite = (template: PhishingTemplate) => {
    console.log('Toggle favorite for:', template.name);
    // TODO: 즐겨찾기 토글 구현
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader className="animate-spin h-8 w-8 text-blue-600" /></div>;
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">템플릿 라이브러리</h1>
          <p className="text-gray-600 mt-2">AI 기반 피싱 훈련 템플릿을 찾아보세요</p>
        </div>
        <button
          onClick={handleAITemplateCreate}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center space-x-2 font-medium transition-colors"
        >
          <Sparkles className="h-5 w-5" />
          <span>AI 템플릿 생성</span>
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500">
              {filteredAndSortedTemplates.length}개 템플릿
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:mx-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="템플릿 검색... (택배, 급여, 연말정산)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                showFilters
                  ? 'bg-blue-50 border-blue-300 text-blue-600'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              필터
            </button>

            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 ${
                  viewMode === 'grid'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                title="그리드 뷰"
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 border-l border-gray-300 ${
                  viewMode === 'list'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                title="리스트 뷰"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {showFilters && (
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">필터</h3>
              <TemplateFilters
                activeFilters={activeFilters}
                onFiltersChange={setActiveFilters}
                templateCount={filteredAndSortedTemplates.length}
              />
            </div>
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <div className="text-sm text-gray-600">
              {filteredAndSortedTemplates.length}개 템플릿
              {activeFilters.length > 0 && (
                <span className="ml-2 text-blue-600">
                  ({activeFilters.length}개 필터 적용됨)
                </span>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="text-sm border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="popular">인기순</option>
              <option value="recent">최신순</option>
              <option value="success">성공률순</option>
              <option value="name">이름순</option>
            </select>
          </div>

          {filteredAndSortedTemplates.length > 0 ? (
            <div className={`
              ${viewMode === 'grid'
                ? 'columns-1 md:columns-2 xl:columns-3 gap-8 space-y-8'
                : 'space-y-6'
              }
            `}>
              {filteredAndSortedTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onView={handleTemplateView}
                  onUse={handleTemplateUse}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-3">
                템플릿을 찾을 수 없습니다
              </h3>
              <p className="text-gray-500 mb-8 text-lg">
                다른 검색어나 필터를 시도해보세요.
              </p>
            </div>
          )}
        </div>
      </div>

      {previewTemplateId && (
        <TemplatePreviewModal
          templateId={previewTemplateId}
          onClose={() => setPreviewTemplateId(null)}
        />
      )}

      <PaymentRequiredModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, featureName: '' })}
        featureName={paymentModal.featureName}
      />
    </div>
  );
};

export default TemplateLibrary;
