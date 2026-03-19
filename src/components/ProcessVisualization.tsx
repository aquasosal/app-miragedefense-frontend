import React, { useState } from 'react';
import { Upload, Target, Send, Clock, CheckCircle, ArrowRight } from 'lucide-react';

const ProcessVisualization: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      step: 1,
      title: "엑셀 업로드",
      description: "직원 명단 파일을 드래그 앤 드롭으로 간단히 업로드",
      detail: "이름, 이메일, 부서만 있으면 OK",
      timeRequired: "1분",
      icon: <Upload className="w-8 h-8" />,
      color: "blue",
      demoContent: (
        <div className="bg-white rounded-lg p-6 border-2 border-dashed border-blue-300">
          <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <p className="text-center text-gray-600 mb-4">
            직원명단.xlsx를 여기에<br />드래그하거나 클릭하세요
          </p>
          <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded text-sm text-center">
            ✓ 자동 이메일 검증 ✓ 중복 제거
          </div>
        </div>
      ),
      benefits: [
        "Excel, CSV 파일 모두 지원",
        "업로드 즉시 자동 검증",
        "잘못된 이메일 자동 필터링"
      ]
    },
    {
      step: 2,
      title: "템플릿 선택",
      description: "AI가 추천하는 한국형 시나리오 중에서 선택",
      detail: "택배알림, 급여공지, 보안업데이트 등",
      timeRequired: "2분",
      icon: <Target className="w-8 h-8" />,
      color: "green",
      demoContent: (
        <div className="space-y-3">
          <div className="bg-white rounded-lg p-4 border border-green-200 cursor-pointer hover:border-green-400">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-semibold text-gray-900">택배 배송 알림</h5>
                <p className="text-sm text-gray-600">CJ대한통운 스타일</p>
              </div>
              <div className="text-green-600 text-sm">추천</div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:border-green-400">
            <div>
              <h5 className="font-semibold text-gray-900">급여명세서 확인</h5>
              <p className="text-sm text-gray-600">인사팀 발송 스타일</p>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:border-green-400">
            <div>
              <h5 className="font-semibold text-gray-900">보안 업데이트</h5>
              <p className="text-sm text-gray-600">IT부서 발송 스타일</p>
            </div>
          </div>
        </div>
      ),
      benefits: [
        "50+ 한국 맞춤형 템플릿",
        "업계별 특화 시나리오",
        "난이도별 선택 가능"
      ]
    },
    {
      step: 3,
      title: "원클릭 발송",
      description: "캠페인 시작 버튼 한 번으로 완료",
      detail: "실시간 결과 확인 가능",
      timeRequired: "2분",
      icon: <Send className="w-8 h-8" />,
      color: "purple",
      demoContent: (
        <div className="bg-white rounded-lg p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="w-8 h-8 text-purple-600" />
            </div>
            <h5 className="font-semibold text-gray-900 mb-2">캠페인 준비 완료</h5>
            <p className="text-sm text-gray-600">총 45명에게 발송됩니다</p>
          </div>

          <button className="w-full bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors mb-4">
            캠페인 시작하기
          </button>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded">
              <div className="text-gray-600">예상 소요시간</div>
              <div className="font-semibold">15분</div>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <div className="text-gray-600">발송 대상</div>
              <div className="font-semibold">45명</div>
            </div>
          </div>
        </div>
      ),
      benefits: [
        "즉시 캠페인 시작",
        "실시간 진행 상황 확인",
        "자동 리포트 생성"
      ]
    }
  ];

  const getStepColor = (color: string) => {
    const colors = {
      blue: 'bg-blue-600 text-white',
      green: 'bg-green-600 text-white',
      purple: 'bg-purple-600 text-white'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getIconColor = (color: string) => {
    const colors = {
      blue: 'text-blue-600',
      green: 'text-green-600',
      purple: 'text-purple-600'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <section id="process" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 섹션 헤더 */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            정말 <span className="text-blue-600">5분</span>이면 끝납니다
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            복잡한 기술 설정은 필요 없어요. 사장님이 직접 3단계로 끝!
          </p>

          {/* 프로세스 진행 표시줄 */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center space-x-4">
              {steps.map((step, index) => (
                <React.Fragment key={index}>
                  <button
                    onClick={() => setActiveStep(index)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-200 ${
                      activeStep === index
                        ? getStepColor(step.color)
                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    }`}
                  >
                    {step.step}
                  </button>
                  {index < steps.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* 활성 단계 상세 보기 */}
        <div className="mb-16">
          <div className="bg-gray-50 rounded-2xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* 왼쪽: 단계 설명 */}
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getStepColor(steps[activeStep].color)}`}>
                    {steps[activeStep].icon}
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">STEP {steps[activeStep].step}</div>
                    <h3 className="text-3xl font-bold text-gray-900">{steps[activeStep].title}</h3>
                  </div>
                </div>

                <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                  {steps[activeStep].description}
                </p>

                <div className="flex items-center space-x-4 mb-8">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <span className="text-gray-700 font-medium">소요시간: {steps[activeStep].timeRequired}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">{steps[activeStep].detail}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {steps[activeStep].benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 오른쪽: 데모 영역 */}
              <div>
                {steps[activeStep].demoContent}
              </div>
            </div>
          </div>
        </div>

        {/* 전체 프로세스 요약 */}
        <div className="relative">
          {/* 연결선 */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gray-200"></div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`relative text-center cursor-pointer transition-all duration-200 ${
                  activeStep === index ? 'transform scale-105' : 'hover:transform hover:scale-102'
                }`}
                onClick={() => setActiveStep(index)}
              >
                {/* 스텝 번호 원 */}
                <div className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 transition-all duration-200 ${
                  activeStep === index ? getStepColor(step.color) : 'bg-gray-200 text-gray-500'
                }`}>
                  {step.step}
                </div>

                {/* 아이콘 */}
                <div className={`mb-4 flex justify-center ${
                  activeStep === index ? getIconColor(step.color) : 'text-gray-400'
                }`}>
                  {step.icon}
                </div>

                {/* 제목 */}
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>

                {/* 설명 */}
                <p className="text-gray-600 mb-3">{step.description}</p>

                {/* 상세 */}
                <p className="text-sm text-blue-600 font-medium mb-4">{step.detail}</p>

                {/* 소요 시간 */}
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm transition-colors ${
                  activeStep === index
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  ⏱️ {step.timeRequired}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 총 소요시간 강조 */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-lg font-bold shadow-lg hover:shadow-xl transition-shadow">
            🎉 총 소요시간: 단 5분!
          </div>
          <p className="text-gray-600 mt-4">
            설정 완료 후 바로 캠페인 시작 가능
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProcessVisualization;