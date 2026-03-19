import React from 'react';
import { Check, ArrowRight, Play } from 'lucide-react';
import MockDashboard from './MockDashboard';

const HeroSection: React.FC = () => {
  const handleCTAClick = () => {
    const pricingSection = document.querySelector('#pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDemoClick = () => {
    console.log('Demo video clicked');
  };

  return (
    <section className="relative pt-20 pb-16 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-600 rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* 왼쪽: 헤드라인 + 강점 */}
          <div className="animate-fade-in">
            {/* 상단 태그 */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-6 animate-bounce-gentle">
              🇰🇷 종합 보안 솔루션
            </div>

            {/* 메인 헤드라인 */}
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              <span className="text-blue-600">IT팀 없어도</span><br />
              <span className="text-gray-900">5분 완성!</span><br />
              <span className="text-indigo-600">기업 보안 강화</span>
            </h1>

            {/* 서브텍스트 */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              <strong className="text-gray-900">피싱 훈련</strong>과 <strong className="text-gray-900">도메인 모니터링</strong>으로<br />
              내부 직원 교육부터 브랜드 보호까지 완벽하게 관리하세요.
            </p>

            {/* 핵심 혜택 3가지 */}
            <div className="flex flex-col sm:flex-row gap-6 mb-8">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-gray-700 font-medium">피싱 훈련</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-gray-700 font-medium">도메인 보호</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-gray-700 font-medium">AI 자동화</span>
              </div>
            </div>

            {/* CTA 버튼 */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleCTAClick}
                className="group bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-500/50 flex items-center justify-center space-x-2"
              >
                <span>요금제 확인하기</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={handleDemoClick}
                className="group border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg text-lg font-semibold hover:border-blue-600 hover:text-blue-600 transition-colors flex items-center justify-center space-x-2"
              >
                <Play className="w-5 h-5" />
                <span>제품 둘러보기</span>
              </button>
            </div>

            {/* 신뢰도 지표 */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Check className="w-4 h-4 text-green-500" />
                <span>2가지 핵심 보안 솔루션</span>
              </div>
              <div className="flex items-center space-x-1">
                <Check className="w-4 h-4 text-green-500" />
                <span>AWS 기반 안전한 서비스</span>
              </div>
            </div>
          </div>

          {/* 오른쪽: 대시보드 모형 */}
          <div className="relative animate-slide-up">
            <div className="bg-white rounded-2xl shadow-2xl p-6 transform rotate-1 hover:rotate-0 transition-transform duration-300">
              <MockDashboard />
            </div>

            {/* 떠다니는 지표들 */}
            <div className="absolute -top-4 -left-4 bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg animate-bounce-gentle">
              피싱 훈련
            </div>
            <div className="absolute top-1/3 -right-6 bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg animate-bounce-gentle" style={{ animationDelay: '0.5s' }}>
              도메인 모니터링
            </div>
            <div className="absolute -bottom-4 left-1/3 bg-purple-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg animate-bounce-gentle" style={{ animationDelay: '1s' }}>
              AI 자동화
            </div>
          </div>
        </div>

        {/* 하단 통계 */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">2가지</div>
              <div className="text-gray-600 text-sm">핵심 보안 솔루션</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">24/7</div>
              <div className="text-gray-600 text-sm">실시간 모니터링</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-indigo-600 mb-2">AI</div>
              <div className="text-gray-600 text-sm">자동화 시스템</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;