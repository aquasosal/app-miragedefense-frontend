import {
  TrendingUp, Star, Sparkles, Package, CreditCard, Calculator,
  Shield, Heart, Gift, Monitor, Factory, Store, CheckCircle,
  AlertCircle, XCircle, User, X
} from 'lucide-react';

interface TemplateFiltersProps {
  activeFilters: string[];
  onFiltersChange: (filters: string[]) => void;
  templateCount: number;
}

const TemplateFilters = ({ activeFilters, onFiltersChange, templateCount }: TemplateFiltersProps) => {
  const filterCategories = {
    status: {
      title: '상태',
      filters: [
        { id: 'trending', name: '트렌드', icon: TrendingUp },
        { id: 'popular', name: '인기', icon: Star },
        { id: 'new', name: '신규', icon: Sparkles }
      ]
    },
    scenario: {
      title: '시나리오',
      filters: [
        { id: 'delivery', name: '택배/배송', icon: Package },
        { id: 'payroll', name: '급여/인사', icon: CreditCard },
        { id: 'yearend', name: '연말정산', icon: Calculator },
        { id: 'security', name: '보안업데이트', icon: Shield },
        { id: 'health', name: '건강검진', icon: Heart },
        { id: 'benefits', name: '복리후생', icon: Gift }
      ]
    },
    industry: {
      title: '업종',
      filters: [
        { id: 'it', name: 'IT업계', icon: Monitor },
        { id: 'manufacturing', name: '제조업', icon: Factory },
        { id: 'service', name: '서비스업', icon: Store }
      ]
    },
    difficulty: {
      title: '난이도',
      filters: [
        { id: 'easy', name: '쉬움', icon: CheckCircle },
        { id: 'medium', name: '보통', icon: AlertCircle },
        { id: 'hard', name: '어려움', icon: XCircle }
      ]
    },
    personal: {
      title: '개인화',
      filters: [
        { id: 'custom', name: '나만의 템플릿', icon: User },
        { id: 'favorite', name: '즐겨찾기', icon: Heart }
      ]
    }
  };

  const toggleFilter = (filterId: string) => {
    const newFilters = activeFilters.includes(filterId)
      ? activeFilters.filter(id => id !== filterId)
      : [...activeFilters, filterId];
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    onFiltersChange([]);
  };

  return (
    <div className="space-y-4">
      {/* 필터 요약 */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {templateCount}개 템플릿
          {activeFilters.length > 0 && (
            <span className="ml-2 text-blue-600">
              ({activeFilters.length}개 필터 적용됨)
            </span>
          )}
        </div>
        {activeFilters.length > 0 && (
          <button
            onClick={clearAllFilters}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200 transition-colors"
          >
            <X className="h-3 w-3" />
            <span>전체 해제</span>
          </button>
        )}
      </div>

      {/* 필터 태그들 */}
      <div className="space-y-3">
        {Object.entries(filterCategories).map(([categoryKey, category]) => (
          <div key={categoryKey}>
            <h4 className="text-sm font-medium text-gray-700 mb-2">{category.title}</h4>
            <div className="flex flex-wrap gap-2">
              {category.filters.map((filter) => {
                const isActive = activeFilters.includes(filter.id);
                return (
                  <button
                    key={filter.id}
                    onClick={() => toggleFilter(filter.id)}
                    className={`
                      inline-flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-blue-100 text-blue-700 border border-blue-300 ring-2 ring-blue-100'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                      }
                    `}
                  >
                    <filter.icon className="h-4 w-4" />
                    <span>{filter.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 빠른 필터 (자주 사용하는 조합) */}
      <div className="pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2">빠른 필터</h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onFiltersChange(['trending', 'popular'])}
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors"
          >
            🔥 인기 & 트렌드
          </button>
          <button
            onClick={() => onFiltersChange(['delivery', 'payroll'])}
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
          >
            📦 일상 시나리오
          </button>
          <button
            onClick={() => onFiltersChange(['easy', 'medium'])}
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
          >
            ⭐ 초급자용
          </button>
          <button
            onClick={() => onFiltersChange(['new'])}
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors"
          >
            ✨ 새로운 템플릿
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateFilters;