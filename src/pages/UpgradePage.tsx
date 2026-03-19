import React from 'react';
import { Check, Zap, Shield, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UpgradePage: React.FC = () => {
  const navigate = useNavigate();

  const plans = [
    {
      name: '스타터',
      price: '₩140,000',
      period: '월',
      description: '소규모 기업을 위한 기본 피싱 훈련',
      features: [
        '월 2회 피싱 캠페인',
        '임직원 최대 20명',
        '기본 한국형 템플릿 10개',
        '간단한 결과 리포트',
        '이메일 지원',
        '기본 교육 자료'
      ],
      buttonText: '스타터 시작하기',
      highlighted: false
    },
    {
      name: '그로스',
      price: '₩340,000',
      period: '월',
      description: '성장하는 기업을 위한 전문 솔루션',
      features: [
        '월 4회 피싱 캠페인',
        '임직원 최대 50명',
        'AI 생성 템플릿 50개',
        '실시간 대시보드',
        '부서별 상세 분석',
        '개인별 교육 추천',
        '맞춤형 교육 자료'
      ],
      buttonText: '그로스 시작하기',
      highlighted: true
    },
    {
      name: '비즈니스',
      price: '₩640,000',
      period: '월',
      description: '중견 기업을 위한 완전한 보안 교육 플랫폼',
      features: [
        '무제한 피싱 캠페인',
        '임직원 최대 100명',
        '무제한 AI 템플릿',
        '고급 분석 및 인사이트',
        '다중 도메인 지원',
        '커스텀 브랜딩',
        '규정 준수 리포트'
      ],
      buttonText: '비즈니스 시작하기',
      highlighted: false
    }
  ];

  const handleSelectPlan = (planName: string) => {
    // TODO: Implement payment logic
    alert(`${planName} 플랜이 선택되었습니다. 결제 페이지는 개발 중입니다.`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            비즈니스에 맞는 플랜을 선택하세요
          </h1>
          <p className="text-lg text-gray-600">
            피싱 훈련으로 조직의 보안을 강화하세요
          </p>
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">강력한 보안 교육</h3>
            <p className="text-sm text-gray-600">
              실제 피싱 시나리오로 임직원의 보안 인식을 향상시킵니다
            </p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Zap className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">간편한 캠페인 생성</h3>
            <p className="text-sm text-gray-600">
              AI 기반 템플릿으로 몇 분 안에 훈련 캠페인을 시작하세요
            </p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Check className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">상세한 분석</h3>
            <p className="text-sm text-gray-600">
              실시간 대시보드와 리포트로 보안 수준을 모니터링하세요
            </p>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-white rounded-2xl shadow-lg p-8 ${
                plan.highlighted ? 'ring-2 ring-blue-600 scale-105' : ''
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="inline-flex items-center px-4 py-1 rounded-full text-sm font-semibold bg-blue-600 text-white">
                    추천
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  {plan.period && <span className="text-gray-600 ml-2">/ {plan.period}</span>}
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelectPlan(plan.name)}
                className={`w-full py-3 px-4 rounded-lg font-semibold text-sm flex items-center justify-center transition-colors ${
                  plan.highlighted
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {plan.buttonText}
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          ))}
        </div>

        {/* FAQ or additional info */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-4">
            14일 무료 체험 가능 | 언제든 취소 가능 | 신용카드 등록 불필요
          </p>
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            ← 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpgradePage;
