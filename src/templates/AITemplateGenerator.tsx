import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronLeft, ChevronRight, Check, Loader2, Wand2, Brain } from 'lucide-react';
import type { AIGenerationRequest } from '../types/template';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';

interface FormStep {
  title: string;
  description: string;
}

const steps: FormStep[] = [
  {
    title: '기본 정보',
    description: '회사 업종과 대상 직원을 선택해주세요'
  },
  {
    title: '시나리오 선택',
    description: '피싱 공격 시나리오를 선택해주세요'
  },
  {
    title: '커스터마이징',
    description: '템플릿을 세부적으로 조정해주세요'
  },
  {
    title: '미리보기',
    description: '생성된 템플릿을 확인하고 저장하세요'
  }
];

const AITemplateGenerator = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTemplate, setGeneratedTemplate] = useState<any>(null);
  const [formData, setFormData] = useState<AIGenerationRequest>({
    industry: '',
    scenario: '',
    difficulty: 'medium',
    targetRole: '',
    customRequirements: '',
    model: 'claude' // Default to Claude
  });
  const customRequirementsRef = useRef('');

  const updateFormData = (updates: Partial<AIGenerationRequest>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.industry && formData.targetRole;
      case 2:
        return formData.scenario;
      case 3:
        return true; // 커스터마이징은 선택사항
      case 4:
        return generatedTemplate && generatedTemplate.title && generatedTemplate.subject && generatedTemplate.content;
      default:
        return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 3) {
      // AI 생성 시작
      setIsGenerating(true);
      try {
        // 실제 API 호출
        const response = await makeApiCall(API_ENDPOINTS.AI.GENERATE_TEMPLATE, {
          method: 'POST',
          body: {
            industry: formData.industry,
            scenario: formData.scenario,
            difficulty: formData.difficulty,
            target_role: formData.targetRole,
            custom_requirements: formData.customRequirements,
            model: formData.model, // Send the selected AI model
          },
          requireAuth: true, // AI 생성은 인증 필요
        });

        if (response.success && response.data) {
          setGeneratedTemplate({
            title: response.data.title,
            subject: response.data.subject,
            content: response.data.content,
            successPrediction: response.data.success_prediction,
            tips: response.data.tips || [],
          });
          setCurrentStep(4);
          toast.success(`AI 템플릿 생성 완료! (${formData.model === 'claude' ? 'Claude' : 'Gemini'} 사용)`);
        } else {
          throw new Error(response.error || 'Template generation failed');
        }
      } catch (error) {
        console.error('Template generation failed:', error);
        const errorMessage = error instanceof Error ? error.message : '템플릿 생성에 실패했습니다.';
        toast.error(errorMessage);

        // Fallback to mock data on error
        setGeneratedTemplate({
          title: `${formData.scenario} 피싱 템플릿`,
          subject: `중요한 안내사항`,
          content: `AI 생성에 실패하여 기본 템플릿을 사용합니다.`,
          successPrediction: 70,
          tips: ['다시 시도해보세요']
        });
        setCurrentStep(4); // Move to preview step even on error
      } finally {
        setIsGenerating(false);
      }
    } else if (currentStep === 4) {
      // 템플릿 저장
      await handleSaveTemplate();
    } else if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSaveTemplate = async () => {
    if (!generatedTemplate) {
      toast.error('저장할 템플릿이 없습니다.');
      return;
    }

    setIsGenerating(true);
    try {
      const categoryMap: { [key: string]: string } = {
        'delivery': 'delivery',
        'payroll': 'payroll',
        'security': 'security',
        'yearend': 'payroll',
        'benefits': 'payroll'
      };

      const category = categoryMap[formData.scenario] || 'general';

      const response = await makeApiCall(API_ENDPOINTS.TEMPLATES.CREATE, {
        method: 'POST',
        body: {
          name: generatedTemplate.title,
          description: `${formData.industry} 업종 - ${formData.targetRole} 대상`,
          category: category,
          difficulty: formData.difficulty,
          subject: generatedTemplate.subject,
          content: generatedTemplate.content,
          created_by: 'ai',
          is_active: true,
        },
        requireAuth: true,
      });

      if (response.success) {
        toast.success('템플릿이 저장되었습니다!');
        // Reset form and navigate to template library
        setTimeout(() => {
          setCurrentStep(1);
          setGeneratedTemplate(null);
          setFormData({
            industry: '',
            scenario: '',
            difficulty: 'medium',
            targetRole: '',
            customRequirements: '',
            model: 'claude'
          });
          customRequirementsRef.current = '';
          navigate('/templates');
        }, 1500);
      } else {
        throw new Error(response.error || 'Failed to save template');
      }
    } catch (error) {
      console.error('Template save failed:', error);
      const errorMessage = error instanceof Error ? error.message : '템플릿 저장에 실패했습니다.';
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const BasicInfoStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          회사 업종 <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { id: 'it', name: 'IT/소프트웨어', emoji: '💻' },
            { id: 'manufacturing', name: '제조업', emoji: '🏭' },
            { id: 'finance', name: '금융업', emoji: '🏦' },
            { id: 'retail', name: '소매업', emoji: '🛍️' },
            { id: 'healthcare', name: '의료업', emoji: '🏥' },
            { id: 'education', name: '교육업', emoji: '🎓' }
          ].map((industry) => (
            <button
              key={industry.id}
              onClick={() => updateFormData({ industry: industry.id })}
              className={`p-4 rounded-lg border-2 text-center transition-all ${
                formData.industry === industry.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <div className="text-2xl mb-1">{industry.emoji}</div>
              <div className="text-sm font-medium">{industry.name}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          주요 대상 직급 <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { id: 'employee', name: '일반 직원', desc: '신입~3년차 직원' },
            { id: 'manager', name: '팀장/관리자', desc: '중간 관리자급' },
            { id: 'executive', name: '임원/경영진', desc: '고위 임원급' },
            { id: 'all', name: '전체 직원', desc: '직급 상관없이 전체' }
          ].map((role) => (
            <button
              key={role.id}
              onClick={() => updateFormData({ targetRole: role.id })}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                formData.targetRole === role.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-gray-900">{role.name}</div>
              <div className="text-sm text-gray-500">{role.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const ScenarioStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          피싱 시나리오 <span className="text-red-500">*</span>
        </label>
        <div className="space-y-3">
          {[
            {
              id: 'delivery',
              name: '택배/배송 알림',
              desc: '가짜 택배 배송 알림으로 개인정보 탈취',
              popularity: '매우 높음',
              success: '78%'
            },
            {
              id: 'payroll',
              name: '급여/인사 관련',
              desc: '급여명세서, 인사발령 등 내부 정보',
              popularity: '높음',
              success: '85%'
            },
            {
              id: 'security',
              name: '보안 업데이트',
              desc: '시스템 보안 업데이트, 비밀번호 변경',
              popularity: '보통',
              success: '69%'
            },
            {
              id: 'yearend',
              name: '연말정산',
              desc: '세무 관련 서류 제출 및 확인',
              popularity: '시즌성',
              success: '88%'
            },
            {
              id: 'benefits',
              name: '복리후생',
              desc: '복지혜택, 건강검진 등 안내',
              popularity: '보통',
              success: '72%'
            }
          ].map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => updateFormData({ scenario: scenario.id })}
              className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                formData.scenario === scenario.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{scenario.name}</div>
                  <div className="text-sm text-gray-500 mt-1">{scenario.desc}</div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-sm font-medium text-green-600">성공률 {scenario.success}</div>
                  <div className="text-xs text-gray-500">인기도: {scenario.popularity}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const CustomizationStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          AI 모델 선택
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'claude', name: 'Claude', desc: 'Anthropic Claude 3.5 Sonnet', icon: Brain },
            { id: 'gemini', name: 'Gemini', desc: 'Google Gemini 2.0 Flash', icon: Sparkles }
          ].map((model) => (
            <button
              key={model.id}
              onClick={() => updateFormData({ model: model.id as 'claude' | 'gemini' })}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                formData.model === model.id
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1">
                <model.icon className="h-5 w-5" />
                <div className="font-medium text-gray-900">{model.name}</div>
              </div>
              <div className="text-xs text-gray-500">{model.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          난이도 설정
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'easy', name: '쉬움', desc: '명백한 피싱 신호', color: 'green' },
            { id: 'medium', name: '보통', desc: '일반적인 수준', color: 'yellow' },
            { id: 'hard', name: '어려움', desc: '정교한 피싱 공격', color: 'red' }
          ].map((level) => (
            <button
              key={level.id}
              onClick={() => updateFormData({ difficulty: level.id as any })}
              className={`p-4 rounded-lg border-2 text-center transition-all ${
                formData.difficulty === level.id
                  ? `border-${level.color}-500 bg-${level.color}-50 text-${level.color}-700`
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <div className="font-medium">{level.name}</div>
              <div className="text-xs mt-1">{level.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          추가 요구사항 (선택사항)
        </label>
        <textarea
          defaultValue={customRequirementsRef.current}
          onChange={(e) => {
            customRequirementsRef.current = e.target.value;
          }}
          onBlur={(e) => {
            updateFormData({ customRequirements: e.target.value });
          }}
          rows={4}
          placeholder="특별한 요구사항이나 회사만의 특징을 입력해주세요. 예: 사내 메신저 사용, 특정 시스템명 등"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );

  const PreviewStep = () => (
    <div className="space-y-6">
      {generatedTemplate ? (
        <div className="bg-white border-2 border-green-200 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Check className="h-5 w-5 text-green-600" />
            <span className="font-medium text-green-800">템플릿 생성 완료!</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">템플릿 제목</label>
              <div className="text-lg font-semibold text-gray-900">{generatedTemplate.title}</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">이메일 제목</label>
              <div className="bg-gray-50 p-3 rounded border">{generatedTemplate.subject}</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">내용 미리보기</label>
              <div
                className="bg-gray-50 p-3 rounded border max-h-64 overflow-y-auto prose prose-sm"
                dangerouslySetInnerHTML={{ __html: generatedTemplate.content }}
              />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-800">
                  AI 예측 성공률: {generatedTemplate.successPrediction}%
                </span>
              </div>
              {generatedTemplate.tips && generatedTemplate.tips.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-blue-900 mb-2">피싱 신호:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    {generatedTemplate.tips.map((tip: string, index: number) => (
                      <li key={index}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <div className="text-lg font-medium text-gray-900 mb-2">AI가 템플릿을 생성하고 있습니다...</div>
          <div className="text-sm text-gray-500">잠시만 기다려주세요 (약 10-20초 소요)</div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* 헤더 */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Wand2 className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI 템플릿 생성기</h1>
        </div>
        <p className="text-gray-600">AI가 회사 환경에 맞는 맞춤형 피싱 템플릿을 생성해드립니다</p>
      </div>

      {/* 진행 단계 표시 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">{steps[currentStep - 1].title}</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>{currentStep}</span>
            <span>/</span>
            <span>{steps.length}</span>
          </div>
        </div>

        <p className="text-gray-600 mb-6">{steps[currentStep - 1].description}</p>

        {/* 진행 바 */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>

        {/* 단계 표시 */}
        <div className="flex justify-between text-sm">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`text-center ${
                index + 1 <= currentStep ? 'text-purple-600' : 'text-gray-400'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full mx-auto mb-1 flex items-center justify-center ${
                  index + 1 < currentStep
                    ? 'bg-purple-600 text-white'
                    : index + 1 === currentStep
                    ? 'bg-purple-100 text-purple-600 border-2 border-purple-600'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {index + 1 < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="text-xs font-medium">{index + 1}</span>
                )}
              </div>
              <span className="text-xs">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 단계별 폼 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        {currentStep === 1 && <BasicInfoStep />}
        {currentStep === 2 && <ScenarioStep />}
        {currentStep === 3 && <CustomizationStep />}
        {currentStep === 4 && <PreviewStep />}
      </div>

      {/* 네비게이션 버튼 */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 1}
          className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>이전</span>
        </button>

        <button
          onClick={handleNext}
          disabled={!canProceed() || isGenerating}
          className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>생성 중...</span>
            </>
          ) : currentStep === 4 ? (
            <>
              <Check className="h-4 w-4" />
              <span>템플릿 저장</span>
            </>
          ) : currentStep === 3 ? (
            <>
              <Sparkles className="h-4 w-4" />
              <span>AI 생성 시작</span>
            </>
          ) : (
            <>
              <span>다음</span>
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AITemplateGenerator;