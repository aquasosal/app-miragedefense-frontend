import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Clock, CheckCircle, Sparkles } from 'lucide-react';

const CTASection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-white rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* 메인 헤드라인 */}
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              지금 바로 시작하세요!
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
              5분만 투자하고<br />
              <span className="text-yellow-300">회사 보안을 완성</span>하세요
            </h2>

            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8 leading-relaxed">
              복잡한 설정 없이 엑셀 파일 하나로 시작하는 AI 피싱 훈련.<br />
              오늘 시작하면 내일부터 더 안전한 회사가 됩니다.
            </p>
          </div>

          {/* 혜택 강조 */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <Clock className="w-8 h-8 text-yellow-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">5분 설정</h3>
              <p className="text-blue-100 text-sm">IT 담당자 없이도<br />즉시 시작 가능</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <Shield className="w-8 h-8 text-yellow-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">안전한 인프라</h3>
              <p className="text-blue-100 text-sm">AWS 기반<br />보안 서비스</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <CheckCircle className="w-8 h-8 text-yellow-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">즉시 효과</h3>
              <p className="text-blue-100 text-sm">첫 캠페인부터<br />확실한 결과</p>
            </div>
          </div>

          {/* 메인 CTA 버튼 */}
          <div className="text-center mb-8">
            <Link
              to="/auth"
              className="inline-flex items-center px-12 py-5 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold text-lg rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-200 transform hover:scale-105"
            >
              <span>30초만에 시작하기</span>
              <ArrowRight className="ml-3 h-6 w-6" />
            </Link>
            <p className="mt-4 text-blue-100 text-sm">
              ✓ 간편한 가입 ✓ 언제든 취소 가능 ✓ 개인정보 안전 보호
            </p>
          </div>

          {/* 대체 CTA 버튼들 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors flex items-center justify-center space-x-2">
              <span>데모 영상 보기</span>
            </button>
          </div>

          {/* 신뢰 지표 */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-yellow-300 mb-2">95%</div>
              <div className="text-blue-100 text-sm">고객 만족도</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-300 mb-2">5분</div>
              <div className="text-blue-100 text-sm">평균 설정 시간</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-300 mb-2">24/7</div>
              <div className="text-blue-100 text-sm">고객 지원</div>
            </div>
          </div>

          {/* 긴급성 메시지 */}
          <div className="mt-12 bg-red-500/20 border border-red-400/30 rounded-xl p-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
              <span className="text-white font-semibold">보안 위험 알림</span>
              <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
            </div>
            <p className="text-white text-lg">
              <strong>매일 3,000건</strong>의 피싱 공격이 한국 기업을 노리고 있습니다.<br />
              지금 시작하지 않으면 우리 회사가 다음 타겟이 될 수 있어요.
            </p>
          </div>
        </div>
      </div>

      {/* 하단 물결 효과 */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-12 fill-white">
          <path d="M0,0V60c0,0,200,120,600,60s600-60,600-60V0H0z" />
        </svg>
      </div>
    </section>
  );
};

export default CTASection;