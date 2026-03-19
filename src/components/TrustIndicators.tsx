import React from 'react';
import { Award, Shield, Users, TrendingUp } from 'lucide-react';

const TrustIndicators: React.FC = () => {
  return (
    <section className="py-16 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 상단 텍스트 - 삭제됨 */}

        {/* 고객사 로고 영역 (실제 고객사가 생기면 교체) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60 mb-16">
          <div className="text-center">
            <div className="w-32 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
              <span className="text-gray-500 font-medium text-sm">기업 A</span>
            </div>
          </div>
          <div className="text-center">
            <div className="w-32 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
              <span className="text-gray-500 font-medium text-sm">기업 B</span>
            </div>
          </div>
          <div className="text-center">
            <div className="w-32 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
              <span className="text-gray-500 font-medium text-sm">기업 C</span>
            </div>
          </div>
          <div className="text-center">
            <div className="w-32 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
              <span className="text-gray-500 font-medium text-sm">기업 D</span>
            </div>
          </div>
        </div>

        {/* 핵심 통계 지표 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center group">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600 mb-2">95%</div>
            <div className="text-gray-600 font-medium mb-1">메일 전달률</div>
            <div className="text-sm text-gray-500">업계 최고 수준</div>
          </div>

          <div className="text-center group">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600 mb-2">87%</div>
            <div className="text-gray-600 font-medium mb-1">평균 참여율</div>
            <div className="text-sm text-gray-500">직원 자발적 참여</div>
          </div>

          <div className="text-center group">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-200 transition-colors">
              <Shield className="w-8 h-8 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600 mb-2">100%</div>
            <div className="text-gray-600 font-medium mb-1">보안 준수</div>
            <div className="text-sm text-gray-500">AWS 기반 인프라</div>
          </div>

          <div className="text-center group">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-200 transition-colors">
              <Award className="w-8 h-8 text-indigo-600" />
            </div>
            <div className="text-3xl font-bold text-indigo-600 mb-2">5분</div>
            <div className="text-gray-600 font-medium mb-1">평균 설정 시간</div>
            <div className="text-sm text-gray-500">즉시 시작 가능</div>
          </div>
        </div>

        {/* 하단 인증 배지 */}
        <div className="mt-16 pt-8 border-t border-gray-100">
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600 font-medium">ISO 27001 준수</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600 font-medium">GDPR 준수</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-gray-600 font-medium">개인정보보호 준수</span>
            </div>
          </div>
        </div>

        {/* 고객 만족도 */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-yellow-50 px-6 py-3 rounded-full">
            <div className="flex text-yellow-500">
              {'⭐'.repeat(5)}
            </div>
            <span className="text-gray-700 font-medium">4.8/5.0</span>
            <span className="text-gray-500">고객 만족도</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-500">500+ 리뷰</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustIndicators;