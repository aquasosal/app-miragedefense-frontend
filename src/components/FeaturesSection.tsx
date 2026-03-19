import React, { useState } from 'react';
import { Zap, Flag, Brain, BarChart3, Upload, FileSpreadsheet, Mail, Target } from 'lucide-react';

const FeaturesSection: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <Zap className="w-8 h-8 text-blue-600" />,
      title: "5분 설정",
      description: "엑셀 업로드 → 템플릿 선택 → 발송 완료. IT 지식 없이도 즉시 시작할 수 있습니다.",
      highlight: "경쟁사 대비 95% 시간 절약",
      benefits: [
        "드래그 앤 드롭으로 간편 업로드",
        "자동 이메일 검증 및 중복 제거",
        "원클릭 캠페인 시작"
      ],
      demo: {
        icon: <Upload className="w-6 h-6" />,
        text: "Excel 파일만 있으면 OK!"
      }
    },
    {
      icon: <Flag className="w-8 h-8 text-red-600" />,
      title: "한국 특화",
      description: "택배 알림, 급여 공지 등 한국 기업 문화에 맞는 현실적인 피싱 시나리오를 제공합니다.",
      highlight: "클릭률 30% 더 높음",
      benefits: [
        "택배 배송 알림 시뮬레이션",
        "급여명세서 확인 요청",
        "보안 업데이트 안내 메일"
      ],
      demo: {
        icon: <Mail className="w-6 h-6" />,
        text: "실제와 99% 동일한 메일"
      }
    },
    {
      icon: <Brain className="w-8 h-8 text-purple-600" />,
      title: "AI 템플릿",
      description: "실시간으로 최신 한국형 피싱 메일을 AI가 자동 생성합니다.",
      highlight: "월 100개 새로운 템플릿",
      benefits: [
        "최신 피싱 트렌드 반영",
        "업계별 맞춤 시나리오",
        "난이도별 템플릿 제공"
      ],
      demo: {
        icon: <Target className="w-6 h-6" />,
        text: "AI가 만드는 맞춤 시나리오"
      }
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-green-600" />,
      title: "간편 리포트",
      description: "직원별 결과를 한눈에 확인하고 취약한 직원에게는 맞춤 교육을 제공합니다.",
      highlight: "사장님도 5초 만에 이해",
      benefits: [
        "직원별 상세 분석 리포트",
        "부서별 보안 수준 비교",
        "개선 사항 자동 추천"
      ],
      demo: {
        icon: <FileSpreadsheet className="w-6 h-6" />,
        text: "Excel로 간편하게 다운로드"
      }
    }
  ];

  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 섹션 헤더 */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            기업에 최적화된 <span className="text-blue-600">핵심 기능</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            복잡한 설정은 NO! 5분 만에 전문가 수준의 피싱 훈련을 시작하세요
          </p>

          {/* 기능 탭 네비게이션 */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {features.map((feature, index) => (
              <button
                key={index}
                onClick={() => setActiveFeature(index)}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeFeature === index
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                {feature.title}
              </button>
            ))}
          </div>
        </div>

        {/* 활성 기능 상세 보기 */}
        <div className="mb-16">
          <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* 왼쪽: 기능 설명 */}
              <div>
                <div className="mb-6">{features[activeFeature].icon}</div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">
                  {features[activeFeature].title}
                </h3>
                <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                  {features[activeFeature].description}
                </p>

                <div className="inline-flex items-center px-4 py-2 bg-blue-50 rounded-full text-blue-700 text-sm font-medium mb-8">
                  ✨ {features[activeFeature].highlight}
                </div>

                <div className="space-y-4">
                  {features[activeFeature].benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      </div>
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 오른쪽: 데모 영역 */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    {features[activeFeature].demo.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    {features[activeFeature].demo.text}
                  </h4>
                </div>

                {/* 기능별 미니 데모 */}
                {activeFeature === 0 && (
                  <div className="bg-white rounded-lg p-6 border-2 border-dashed border-blue-300">
                    <div className="text-center">
                      <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">직원명단.xlsx 파일을<br />여기에 드래그하세요</p>
                      <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded text-sm">
                        업로드 즉시 자동 검증 시작
                      </div>
                    </div>
                  </div>
                )}

                {activeFeature === 1 && (
                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="border-l-4 border-red-500 pl-4 mb-4">
                      <h5 className="font-semibold text-gray-900">택배 배송 알림</h5>
                      <p className="text-sm text-gray-600">CJ대한통운에서 발송한 택배가 도착했습니다.</p>
                    </div>
                    <div className="bg-yellow-50 text-yellow-700 px-3 py-2 rounded text-xs">
                      📱 99% 실제와 동일한 메시지
                    </div>
                  </div>
                )}

                {activeFeature === 2 && (
                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="flex items-center space-x-3 mb-4">
                      <Brain className="w-8 h-8 text-purple-600" />
                      <div>
                        <h5 className="font-semibold text-gray-900">AI 생성 중...</h5>
                        <p className="text-sm text-gray-600">새로운 시나리오 생성</p>
                      </div>
                    </div>
                    <div className="bg-purple-50 text-purple-700 px-3 py-2 rounded text-xs">
                      🤖 매월 100개 새로운 템플릿 추가
                    </div>
                  </div>
                )}

                {activeFeature === 3 && (
                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">87%</div>
                        <div className="text-xs text-gray-600">참여율</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">23%</div>
                        <div className="text-xs text-gray-600">클릭률</div>
                      </div>
                    </div>
                    <div className="bg-green-50 text-green-700 px-3 py-2 rounded text-xs">
                      📊 Excel 다운로드로 상세 분석
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 기능 요약 카드들 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer ${
                activeFeature === index ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setActiveFeature(index)}
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                {feature.description.substring(0, 80)}...
              </p>
              <div className="inline-flex items-center px-3 py-1 bg-blue-50 rounded-full text-blue-700 text-xs font-medium">
                ✨ {feature.highlight}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;