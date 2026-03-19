import React, { useState } from 'react';
import { Quote, Star, ChevronLeft, ChevronRight, Building2, Users } from 'lucide-react';

const TestimonialsSection: React.FC = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: "김대표",
      title: "대표이사",
      company: "테크스타트업 A",
      companySize: "직원 45명",
      industry: "IT서비스",
      avatar: "🧑‍💼",
      rating: 5,
      quote: "IT 전문가가 없는 우리 회사도 5분 만에 피싱 훈련을 시작할 수 있었어요. 직원들이 실제 피싱 메일과 구분하기 어려울 정도로 퀄리티가 높아서 놀랐습니다.",
      highlight: "5분 만에 시작",
      results: {
        before: "보안교육 경험 없음",
        after: "직원 95% 피싱 메일 식별 가능",
        improvement: "보안 의식 200% 향상"
      }
    },
    {
      id: 2,
      name: "박과장",
      title: "총무팀장",
      company: "중소제조업 B",
      companySize: "직원 120명",
      industry: "제조업",
      avatar: "👩‍💼",
      rating: 5,
      quote: "한국 상황에 맞는 택배 알림, 급여 공지 시나리오가 너무 현실적이에요. 직원들이 실제로 클릭할 뻔한 메일들이라 효과가 확실합니다. 리포트도 이해하기 쉬워서 사장님께 보고하기 좋아요.",
      highlight: "한국 맞춤형 시나리오",
      results: {
        before: "피싱 클릭률 40%",
        after: "피싱 클릭률 8%",
        improvement: "보안사고 위험 80% 감소"
      }
    },
    {
      id: 3,
      name: "이사장",
      title: "IT담당자",
      company: "서비스업 C",
      companySize: "직원 85명",
      industry: "서비스업",
      avatar: "👨‍💻",
      rating: 5,
      quote: "다른 솔루션들은 설정이 너무 복잡했는데, MirageDefense는 정말 간단해요. 엑셀 파일만 올리면 끝! AI가 만든 템플릿들도 매번 새로워서 직원들이 적응할 틈이 없어요.",
      highlight: "AI 자동 템플릿",
      results: {
        before: "수동 교육으로 월 8시간 소요",
        after: "자동화로 월 30분 소요",
        improvement: "업무 효율성 1600% 향상"
      }
    },
    {
      id: 4,
      name: "최팀장",
      title: "인사팀장",
      company: "스타트업 D",
      companySize: "직원 60명",
      industry: "핀테크",
      avatar: "👩‍🏫",
      rating: 5,
      quote: "무료 체험으로 시작했는데 첫 캠페인 결과가 너무 충격적이었어요. 우리 직원 중 30%가 피싱에 걸릴 뻔했다니... 지금은 정기적으로 훈련하고 있고, 보안 수준이 확실히 올라갔습니다.",
      highlight: "즉시 효과 확인",
      results: {
        before: "보안 인식 부족",
        after: "전 직원 보안 의식 개선",
        improvement: "보안 사고 0건 달성"
      }
    }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const current = testimonials[currentTestimonial];

  return (
    <section id="testimonials" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 섹션 헤더 */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            기업이 <span className="text-blue-600">선택한 이유</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            기업 사장님들이 직접 경험한 솔직한 후기를 확인해보세요
          </p>
        </div>

        {/* 메인 증언 */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 lg:p-12 mb-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* 왼쪽: 증언 내용 */}
            <div>
              <div className="flex items-center mb-6">
                <Quote className="w-8 h-8 text-blue-600 mr-4" />
                <div className="flex text-yellow-500">
                  {Array.from({ length: current.rating }, (_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
              </div>

              <blockquote className="text-xl text-gray-800 leading-relaxed mb-8 font-medium">
                "{current.quote}"
              </blockquote>

              <div className="inline-flex items-center px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium mb-6">
                ✨ {current.highlight}
              </div>

              {/* 프로필 */}
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{current.avatar}</div>
                <div>
                  <div className="font-semibold text-gray-900">{current.name}</div>
                  <div className="text-blue-600">{current.title}</div>
                  <div className="text-gray-600 text-sm">{current.company}</div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                    <Users className="w-4 h-4" />
                    <span>{current.companySize}</span>
                    <span>•</span>
                    <span>{current.industry}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 오른쪽: 성과 지표 */}
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h4 className="text-xl font-bold text-gray-900 mb-6 text-center">
                도입 전후 비교
              </h4>

              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="text-gray-600">도입 전</div>
                  <div className="text-red-600 font-medium">{current.results.before}</div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: '30%' }}></div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-gray-600">도입 후</div>
                  <div className="text-green-600 font-medium">{current.results.after}</div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '90%' }}></div>
                </div>

                <div className="text-center bg-green-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {current.results.improvement}
                  </div>
                  <div className="text-green-700 text-sm">성과 개선</div>
                </div>
              </div>
            </div>
          </div>

          {/* 네비게이션 */}
          <div className="flex justify-center items-center space-x-4 mt-8">
            <button
              onClick={prevTestimonial}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>

            <div className="flex space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentTestimonial ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextTestimonial}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* 하단 통계 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="bg-blue-50 rounded-xl p-6">
            <div className="text-3xl font-bold text-blue-600 mb-2">4.8★</div>
            <div className="text-gray-600 font-medium">고객 만족도</div>
            <div className="text-sm text-gray-500 mt-1">500+ 리뷰</div>
          </div>

          <div className="bg-green-50 rounded-xl p-6">
            <div className="text-3xl font-bold text-green-600 mb-2">95%</div>
            <div className="text-gray-600 font-medium">추천 의향</div>
            <div className="text-sm text-gray-500 mt-1">동업계 추천</div>
          </div>

          <div className="bg-purple-50 rounded-xl p-6">
            <div className="text-3xl font-bold text-purple-600 mb-2">80%</div>
            <div className="text-gray-600 font-medium">보안사고 감소</div>
            <div className="text-sm text-gray-500 mt-1">평균 개선율</div>
          </div>

          <div className="bg-orange-50 rounded-xl p-6">
            <div className="text-3xl font-bold text-orange-600 mb-2">24시간</div>
            <div className="text-gray-600 font-medium">평균 설정 완료</div>
            <div className="text-sm text-gray-500 mt-1">첫 캠페인까지</div>
          </div>
        </div>

        {/* 업계별 후기 */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
            업계별 고객 후기
          </h3>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <Building2 className="w-8 h-8 text-blue-600 mx-auto mb-4" />
              <h4 className="font-semibold text-gray-900 mb-2">IT/테크</h4>
              <p className="text-gray-600 text-sm">
                "개발자들도 속을 정도로 정교한 시나리오에 감탄했어요"
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <Building2 className="w-8 h-8 text-green-600 mx-auto mb-4" />
              <h4 className="font-semibold text-gray-900 mb-2">제조업</h4>
              <p className="text-gray-600 text-sm">
                "현장 직원들도 이해하기 쉬운 한국형 시나리오가 최고"
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <Building2 className="w-8 h-8 text-purple-600 mx-auto mb-4" />
              <h4 className="font-semibold text-gray-900 mb-2">서비스업</h4>
              <p className="text-gray-600 text-sm">
                "고객 개인정보 보호가 강화되어 신뢰도가 올라갔습니다"
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;