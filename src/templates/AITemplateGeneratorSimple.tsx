import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, TrendingUp, Building2, ChevronRight } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface ScenarioOption {
  id: string;
  name: string;
  description: string;
  category: string;
  popularity?: number; // 클릭률 기반
  recommended?: boolean; // 업종 추천
}

// 시나리오 목록 (인기순으로 정렬)
const SCENARIOS: ScenarioOption[] = [
  // 인기 시나리오 (상단 고정)
  {
    id: 'delivery',
    name: '📦 택배 배송 알림',
    description: '택배 조회/확인을 유도하는 시나리오',
    category: 'delivery',
    popularity: 95,
  },
  {
    id: 'hr_notice',
    name: '👔 인사팀 공지',
    description: '급여, 인사 정보 확인 유도',
    category: 'hr',
    popularity: 88,
  },
  {
    id: 'security_update',
    name: '🔒 보안 업데이트',
    description: '시스템 보안 업데이트 안내',
    category: 'security',
    popularity: 82,
  },
  {
    id: 'invoice',
    name: '💰 청구서/세금계산서',
    description: '거래 문서 확인 요청',
    category: 'finance',
    popularity: 78,
  },
  {
    id: 'meeting',
    name: '📅 회의 초대장',
    description: '긴급 회의 참석 요청',
    category: 'meeting',
    popularity: 72,
  },
  {
    id: 'password_reset',
    name: '🔑 비밀번호 재설정',
    description: '계정 보안을 위한 비밀번호 변경',
    category: 'security',
    popularity: 68,
  },
  // 일반 시나리오
  {
    id: 'prize',
    name: '🎁 경품 당첨',
    description: '이벤트 당첨 알림',
    category: 'social',
    popularity: 55,
  },
  {
    id: 'sns',
    name: '📱 SNS 알림',
    description: 'LinkedIn, Facebook 등 SNS 알림',
    category: 'social',
    popularity: 48,
  },
  {
    id: 'support',
    name: '🛠️ 고객 지원',
    description: '서비스 문의 응답',
    category: 'support',
    popularity: 42,
  },
];

// 업종별 추천 시나리오 매핑
const INDUSTRY_RECOMMENDATIONS: Record<string, string[]> = {
  'manufacturing': ['delivery', 'invoice', 'security_update'],
  'it': ['security_update', 'password_reset', 'meeting'],
  'finance': ['invoice', 'hr_notice', 'security_update'],
  'retail': ['delivery', 'prize', 'invoice'],
  'healthcare': ['hr_notice', 'security_update', 'meeting'],
  'education': ['hr_notice', 'meeting', 'security_update'],
};

const AITemplateGeneratorSimple = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [customScenario, setCustomScenario] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const selectedModel = 'gemini';

  // 회사 정보 자동 로드
  const companyInfo = {
    name: user?.company || '우리 회사',
    industry: user?.industry || 'it', // TODO: user 모델에 industry 필드 추가 필요
    employeeCount: user?.employee_count || 50, // TODO: 필드 추가 필요
  };

  // 업종별 추천 시나리오 필터링
  const recommendedScenarios = SCENARIOS.filter(scenario =>
    INDUSTRY_RECOMMENDATIONS[companyInfo.industry]?.includes(scenario.id)
  ).map(s => ({ ...s, recommended: true }));

  // 인기 시나리오 (추천 제외)
  const popularScenarios = SCENARIOS
    .filter(s => !recommendedScenarios.find(r => r.id === s.id))
    .filter((_, index) => index < 6); // 상위 6개만

  const handleGenerateTemplate = async () => {
    const scenario = customScenario || selectedScenario;
    if (!scenario) {
      toast.error('시나리오를 선택하거나 입력해주세요');
      return;
    }

    setIsGenerating(true);
    const toastId = toast.loading('AI가 템플릿을 생성하고 있습니다...');

    try {
      // AI 템플릿 생성 API 호출
      const response = await makeApiCall(API_ENDPOINTS.AI.GENERATE_TEMPLATE, {
        method: 'POST',
        body: {
          // 자동으로 회사 정보 포함
          company_name: companyInfo.name,
          industry: companyInfo.industry,
          employee_count: companyInfo.employeeCount,

          // 사용자 선택 시나리오
          scenario: scenario,

          // 기본값으로 자동 설정
          difficulty: 'medium',
          target_role: 'all',

          // 커스터마이징 (선택사항)
          custom_requirements: customScenario ? `사용자 지정 시나리오: ${customScenario}` : '',
          model: selectedModel,
        },
        requireAuth: true, // 2025-10-30 수정: AI 템플릿 생성은 인증 필요
      });

      if (response.success && response.data) {
        toast.success('AI 템플릿 생성 완료!', { id: toastId });

        // 자동으로 템플릿 저장
        await saveTemplate(response.data);
      } else {
        throw new Error(response.error || 'Template generation failed');
      }
    } catch (error) {
      console.error('Template generation failed:', error);
      const errorMessage = error instanceof Error ? error.message : '템플릿 생성에 실패했습니다.';

      // 인증 에러인 경우 더 명확한 메시지
      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('세션이 만료')) {
        toast.error('로그인 세션이 만료되었습니다. 다시 로그인해주세요.', { id: toastId, duration: 5000 });
      } else {
        toast.error(errorMessage, { id: toastId });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const saveTemplate = async (templateData: any) => {
    try {
      const scenarioObj = SCENARIOS.find(s => s.id === selectedScenario);
      const category = scenarioObj?.category || 'other';

      const response = await makeApiCall(API_ENDPOINTS.TEMPLATES.CREATE, {
        method: 'POST',
        body: {
          name: templateData.title,
          description: `${companyInfo.industry} 업종 - ${companyInfo.name}`,
          category: category,
          difficulty: 'medium',
          subject: templateData.subject,
          content: templateData.content,
          created_by: 'ai',
          is_active: true,
        },
        requireAuth: true, // 2025-10-30 수정: 템플릿 저장도 인증 필요
      });

      if (response.success) {
        toast.success('템플릿이 저장되었습니다!');
        setTimeout(() => {
          navigate('/templates');
        }, 1000);
      } else {
        throw new Error(response.error || 'Failed to save template');
      }
    } catch (error) {
      console.error('Template save failed:', error);
      toast.error('템플릿 저장에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full mb-4">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">AI 템플릿 생성기</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            30초 안에 맞춤 피싱 템플릿 생성
          </h1>
          <p className="text-lg text-gray-600">
            시나리오만 선택하면 AI가 {companyInfo.name}에 최적화된 템플릿을 생성합니다
          </p>
        </div>

        {/* 회사 정보 표시 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <Building2 className="w-5 h-5 text-gray-400" />
            <h3 className="font-semibold text-gray-900">회사 정보 (자동 적용)</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">회사명:</span>
              <span className="ml-2 font-medium text-gray-900">{companyInfo.name}</span>
            </div>
            <div>
              <span className="text-gray-500">업종:</span>
              <span className="ml-2 font-medium text-gray-900">
                {companyInfo.industry === 'it' ? 'IT/소프트웨어' :
                 companyInfo.industry === 'manufacturing' ? '제조업' :
                 companyInfo.industry === 'finance' ? '금융' :
                 companyInfo.industry === 'retail' ? '유통/소매' :
                 companyInfo.industry === 'healthcare' ? '의료' :
                 companyInfo.industry === 'education' ? '교육' : '기타'}
              </span>
            </div>
            <div>
              <span className="text-gray-500">직원 수:</span>
              <span className="ml-2 font-medium text-gray-900">{companyInfo.employeeCount}명</span>
            </div>
          </div>
        </div>

        {/* 추천 시나리오 (업종 기반) */}
        {recommendedScenarios.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">{companyInfo.industry === 'it' ? 'IT 업종' : companyInfo.industry} 추천 시나리오</h3>
              <span className="text-sm text-gray-500">(업종 맞춤)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedScenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => {
                    setSelectedScenario(scenario.id);
                    setCustomScenario('');
                    setShowCustomInput(false);
                  }}
                  className={`p-5 rounded-lg border-2 text-left transition-all relative ${
                    selectedScenario === scenario.id
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-200 hover:border-green-300 hover:shadow-sm'
                  }`}
                >
                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                      추천
                    </span>
                  </div>
                  <div className="text-lg font-semibold text-gray-900 mb-2">
                    {scenario.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    {scenario.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 인기 시나리오 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">인기 시나리오</h3>
            <span className="text-sm text-gray-500">(클릭률 높음)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {popularScenarios.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => {
                  setSelectedScenario(scenario.id);
                  setCustomScenario('');
                  setShowCustomInput(false);
                }}
                className={`p-5 rounded-lg border-2 text-left transition-all ${
                  selectedScenario === scenario.id
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="text-lg font-semibold text-gray-900">
                    {scenario.name}
                  </div>
                  {scenario.popularity && (
                    <div className="text-xs text-gray-500">
                      {scenario.popularity}%
                    </div>
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  {scenario.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 직접 입력 */}
        <div className="mb-8">
          <button
            onClick={() => setShowCustomInput(!showCustomInput)}
            className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-all"
          >
            <div className="flex items-center justify-center gap-2">
              <span className="font-medium">또는 시나리오를 직접 입력하기</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${showCustomInput ? 'rotate-90' : ''}`} />
            </div>
          </button>

          {showCustomInput && (
            <div className="mt-4">
              <textarea
                value={customScenario}
                onChange={(e) => {
                  setCustomScenario(e.target.value);
                  if (e.target.value) setSelectedScenario('');
                }}
                placeholder="예: 신규 복리후생 제도 안내, 긴급 IT 보안 점검, 분기 실적 보고서 제출 등..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
              <p className="mt-2 text-sm text-gray-500">
                💡 구체적으로 입력할수록 더 정확한 템플릿이 생성됩니다
              </p>
            </div>
          )}
        </div>

        {/* 생성 버튼 */}
        <div className="flex justify-center">
          <button
            onClick={handleGenerateTemplate}
            disabled={!selectedScenario && !customScenario || isGenerating}
            className={`inline-flex items-center gap-3 px-8 py-4 rounded-lg text-lg font-semibold transition-all ${
              selectedScenario || customScenario
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>AI가 생성중...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                <span>AI 템플릿 생성하기</span>
              </>
            )}
          </button>
        </div>

        {/* 안내 문구 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            생성된 템플릿은 자동으로 템플릿 라이브러리에 저장됩니다
          </p>
        </div>
      </div>
    </div>
  );
};

export default AITemplateGeneratorSimple;
