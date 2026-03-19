import React, { useState, useEffect } from 'react';
import { Check, X, Crown, Zap, Shield, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authState } from '../utils/auth';
import { getUserLocation } from '../utils/location';

// Paddle 타입 선언
declare global {
  interface Window {
    Paddle?: any;
  }
}

interface PricingSectionProps {
  isInDashboard?: boolean; // /plan 페이지에서 사용 중인지 여부
}

interface BasePlan {
  name: string;
  description: string;
  icon: React.ReactElement;
  color: string;
  features: string[];
  notIncluded: string[];
  popular?: boolean;
  isOneTime?: boolean;
}

interface SubscriptionPlan extends BasePlan {
  monthlyPrice: number;
  annualPrice: number;
  savings: string;
  maxEmployees?: number;
  maxDomains?: number;
  isCustom?: false;
}

interface CustomPlan extends BasePlan {
  isCustom: true;
  minEmployees?: number;
  monthlyPrice?: never;
  annualPrice?: never;
}

type Plan = SubscriptionPlan | CustomPlan;

const PricingSection: React.FC<PricingSectionProps> = ({ isInDashboard = false }) => {
  const navigate = useNavigate();
  const [productTab, setProductTab] = useState<'phishing' | 'domain' | 'cve'>('phishing');
  const [pricingMode, setPricingMode] = useState<'monthly' | 'annual'>('annual');
  const [hoveredPlan, setHoveredPlan] = useState<number | null>(null);

  // Paddle 초기화
  useEffect(() => {
    const paddleEnv = import.meta.env.VITE_PADDLE_ENVIRONMENT || 'sandbox';
    const paddleToken = import.meta.env.VITE_PADDLE_CLIENT_TOKEN;

    console.log('[Paddle] Initializing...', paddleEnv);

    if (window.Paddle) {
      try {
        // 1. 환경 설정 (sandbox 또는 production)
        if (paddleEnv === 'sandbox') {
          window.Paddle.Environment.set('sandbox');
          console.log('[Paddle] Environment set to sandbox');
        }

        // 2. Paddle 초기화
        if (paddleToken) {
          window.Paddle.Initialize({
            token: paddleToken,
            eventCallback: function(data: any) {
              console.log('[Paddle Event]', data);
            }
          });
          console.log('[Paddle] Successfully initialized');
        } else {
          console.error('[Paddle] Token not found in environment variables');
        }
      } catch (error) {
        console.error('[Paddle] Initialization error:', error);
      }
    } else {
      console.error('[Paddle] SDK not loaded!');
    }
  }, []);

  const phishingPlans: Plan[] = [
    {
      name: "스타터",
      description: "소규모 기업을 위한 기본 피싱 훈련",
      monthlyPrice: 140000,
      annualPrice: 112000,
      savings: "20% 절약",
      maxEmployees: 20,
      icon: <Zap className="w-6 h-6" />,
      color: "gray",
      features: [
        "월 2회 피싱 캠페인",
        "기본 한국형 템플릿 10개",
        "간단한 결과 리포트",
        "이메일 지원",
        "기본 교육 자료"
      ],
      notIncluded: [
        "고급 AI 템플릿",
        "실시간 대시보드"
      ]
    },
    {
      name: "그로스",
      description: "성장하는 기업을 위한 전문 솔루션",
      monthlyPrice: 340000,
      annualPrice: 272000,
      savings: "20% 절약",
      maxEmployees: 50,
      icon: <Shield className="w-6 h-6" />,
      color: "blue",
      popular: true,
      features: [
        "월 4회 피싱 캠페인",
        "AI 생성 템플릿 50개",
        "실시간 대시보드",
        "부서별 상세 분석",
        "개인별 교육 추천",
        "맞춤형 교육 자료"
      ],
      notIncluded: []
    },
    {
      name: "비즈니스",
      description: "중견 기업을 위한 완전한 보안 교육 플랫폼",
      monthlyPrice: 640000,
      annualPrice: 512000,
      savings: "20% 절약",
      maxEmployees: 100,
      icon: <Crown className="w-6 h-6" />,
      color: "purple",
      features: [
        "무제한 피싱 캠페인",
        "무제한 AI 템플릿",
        "고급 분석 및 인사이트",
        "다중 도메인 지원",
        "커스텀 브랜딩",
        "규정 준수 리포트"
      ],
      notIncluded: []
    },
    {
      name: "엔터프라이즈",
      description: "대기업을 위한 맞춤형 솔루션",
      isCustom: true,
      minEmployees: 100,
      icon: <Crown className="w-6 h-6" />,
      color: "purple",
      features: [
        "무제한 피싱 캠페인",
        "무제한 AI 템플릿",
        "전담 고객 성공 매니저",
        "우선 기술 지원",
        "맞춤형 기능 개발",
        "온프레미스 배포 옵션",
        "SLA 보장"
      ],
      notIncluded: []
    },
    {
      name: "원타임 패키지",
      description: "대규모 1회성 캠페인을 위한 맞춤형 솔루션",
      isCustom: true,
      minEmployees: 2000,
      icon: <Crown className="w-6 h-6" />,
      color: "green",
      isOneTime: false,
      features: [
        "2000명 이상 대규모 조직",
        "1회성 집중 캠페인",
        "AI 맞춤 템플릿 제작",
        "실시간 대시보드",
        "상세 결과 리포트",
        "전담 프로젝트 매니저",
        "현장 교육 지원 (옵션)"
      ],
      notIncluded: []
    }
  ];

  const domainPlans: Plan[] = [
    {
      name: "스타터",
      description: "소규모 브랜드 보호",
      monthlyPrice: 25000,
      annualPrice: 20000,
      savings: "20% 절약",
      maxDomains: 3,
      icon: <Shield className="w-6 h-6" />,
      color: "gray",
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 3개 도메인 모니터링",
        "타이포스쿼팅 탐지",
        "주간 스캔",
        "기본 이메일 알림",
        "기본 리포트"
      ],
      notIncluded: [
        "실시간 모니터링",
        "이메일 보안 검사"
      ]
    },
    {
      name: "프로페셔널",
      description: "성장하는 브랜드를 위한 완전한 보호",
      monthlyPrice: 62500,
      annualPrice: 50000,
      savings: "20% 절약",
      maxDomains: 10,
      icon: <Shield className="w-6 h-6" />,
      color: "blue",
      popular: true,
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 10개 도메인 모니터링",
        "타이포스쿼팅 탐지",
        "일일 자동 스캔",
        "이메일 보안 검사 (SPF, DKIM, DMARC)",
        "실시간 알림",
        "상세 분석 리포트",
        "우선 지원"
      ],
      notIncluded: []
    },
    {
      name: "엔터프라이즈",
      description: "대규모 브랜드 보호 솔루션",
      monthlyPrice: 125000,
      annualPrice: 100000,
      savings: "20% 절약",
      maxDomains: 30,
      icon: <Crown className="w-6 h-6" />,
      color: "purple",
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 30개 도메인 모니터링",
        "타이포스쿼팅 탐지",
        "실시간 모니터링",
        "이메일 보안 검사",
        "API 통합",
        "커스텀 알림",
        "전담 지원",
        "규정 준수 리포트"
      ],
      notIncluded: []
    }
  ];

  const cvePlans: Plan[] = [
    {
      name: "라이트",
      description: "소규모 웹사이트 보안 점검",
      monthlyPrice: 37500,
      annualPrice: 30000,
      savings: "20% 절약",
      maxDomains: 3,
      icon: <Shield className="w-6 h-6" />,
      color: "gray",
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 3개 도메인 스캔",
        "CVE 취약점 자동 탐지",
        "기술 스택 분석",
        "월간 스캔 리포트",
        "기본 PDF 보고서",
        "이메일 알림"
      ],
      notIncluded: [
        "실시간 모니터링",
        "API 액세스"
      ]
    },
    {
      name: "스탠다드",
      description: "성장하는 비즈니스를 위한 완전한 보안",
      monthlyPrice: 87500,
      annualPrice: 70000,
      savings: "20% 절약",
      maxDomains: 10,
      icon: <Shield className="w-6 h-6" />,
      color: "blue",
      popular: true,
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 10개 도메인 스캔",
        "CVE 취약점 자동 탐지",
        "상세 기술 스택 분석",
        "주간 자동 스캔",
        "상세 PDF 보고서",
        "실시간 알림",
        "취약점 우선순위 분석",
        "수정 가이드 제공"
      ],
      notIncluded: []
    },
    {
      name: "프리미엄",
      description: "엔터프라이즈급 보안 솔루션",
      monthlyPrice: 175000,
      annualPrice: 140000,
      savings: "20% 절약",
      maxDomains: 30,
      icon: <Crown className="w-6 h-6" />,
      color: "purple",
      isOneTime: false,
      isCustom: false,
      features: [
        "최대 30개 도메인 스캔",
        "CVE 취약점 자동 탐지",
        "심층 보안 분석",
        "실시간 연속 스캔",
        "커스텀 PDF 보고서",
        "API 액세스",
        "전담 보안 컨설팅",
        "규정 준수 리포트",
        "우선 지원"
      ],
      notIncluded: []
    }
  ];

  const plans = productTab === 'phishing' ? phishingPlans : productTab === 'domain' ? domainPlans : cvePlans;

  const getCardStyles = (plan: any, index: number) => {
    const baseStyles = "relative bg-white rounded-2xl shadow-lg p-8 transition-all duration-300";
    
    if (plan.popular) {
      return `${baseStyles} ring-2 ring-blue-500 transform scale-105 z-10`;
    }
    
    if (hoveredPlan === index) {
      return `${baseStyles} shadow-xl transform scale-102`;
    }
    
    return baseStyles;
  };

  const getPriceColor = (color: string) => {
    const colors = {
      gray: 'text-gray-900',
      blue: 'text-blue-600',
      purple: 'text-purple-600',
      green: 'text-green-600'
    };
    return colors[color as keyof typeof colors] || colors.gray;
  };

  const getButtonStyles = (plan: any) => {
    if (plan.popular) {
      return "w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-lg";
    }
    return "w-full border-2 border-gray-300 text-gray-700 py-4 rounded-lg font-semibold hover:border-blue-600 hover:text-blue-600 transition-colors text-lg";
  };

  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 섹션 헤더 */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            <span className="text-blue-600">투명한 요금제</span>로 시작하세요
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            숨겨진 비용 없이, 우리 회사 규모에 딱 맞는 요금제를 선택하세요
          </p>

          {/* 제품 탭 */}
          <div className="inline-flex items-center bg-gray-100 rounded-lg p-1 shadow-sm mb-6">
            <button
              onClick={() => {
                setProductTab('phishing');
                setPricingMode('annual'); // Reset to annual when switching
              }}
              className={`px-8 py-3 rounded-md font-semibold transition-all duration-200 ${
                productTab === 'phishing' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              피싱 훈련
            </button>
            <button
              onClick={() => {
                setProductTab('domain');
                setPricingMode('annual'); // Reset to annual when switching
              }}
              className={`px-8 py-3 rounded-md font-semibold transition-all duration-200 ${
                productTab === 'domain' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              도메인 모니터링
            </button>
            <button
              onClick={() => {
                setProductTab('cve');
                setPricingMode('annual'); // Reset to annual when switching
              }}
              className={`px-8 py-3 rounded-md font-semibold transition-all duration-200 ${
                productTab === 'cve' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              CVE 스캐너
            </button>
          </div>

          {/* 월간/연간 토글 - 정기결제만 가능 */}
          <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => setPricingMode('monthly')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                pricingMode === 'monthly' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              월간 결제
            </button>
            <button
              onClick={() => setPricingMode('annual')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 relative ${
                pricingMode === 'annual' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              연간 결제
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                20% 할인
              </span>
            </button>
          </div>
        </div>

        {/* 요금제 카드들 */}
        <div className="grid gap-6 mb-16 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={getCardStyles(plan, index)}
              onMouseEnter={() => setHoveredPlan(index)}
              onMouseLeave={() => setHoveredPlan(null)}
            >
              {/* 인기 배지 */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    가장 인기
                  </div>
                </div>
              )}

              {/* 헤더 */}
              <div className="text-center mb-8">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  plan.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  plan.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                  plan.color === 'green' ? 'bg-green-100 text-green-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {plan.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              {/* 가격 */}
              <div className="text-center mb-8">
                {plan.isCustom ? (
                  // 엔터프라이즈 맞춤 견적
                  <>
                    <div className="flex items-baseline justify-center space-x-1">
                      <span className={`text-3xl font-bold ${getPriceColor(plan.color)}`}>
                        맞춤 견적
                      </span>
                    </div>
                    <div className="text-purple-600 text-sm font-medium mt-2">
                      전문가 상담 후 결정
                    </div>
                    <div className="text-gray-500 text-sm mt-2">
                      {plan.minEmployees ?? 0}명 이상
                    </div>
                  </>
                ) : (
                  // 구독 플랜 가격
                  <>
                    <div className="flex items-baseline justify-center space-x-1">
                      <span className={`text-4xl font-bold ${getPriceColor(plan.color)}`}>
                        ₩{(pricingMode === 'annual' ? (plan.annualPrice ?? 0) : (plan.monthlyPrice ?? 0)).toLocaleString()}
                      </span>
                      <span className="text-gray-500">/월</span>
                    </div>
                    {pricingMode === 'annual' && plan.monthlyPrice && plan.annualPrice && (
                      <div className="text-green-600 text-sm font-medium mt-2">
                        {plan.savings} • 연간 ₩{((plan.monthlyPrice - plan.annualPrice) * 12).toLocaleString()} 절약
                      </div>
                    )}
                    <div className="text-gray-500 text-sm mt-2">
                      {plan.maxEmployees ? `최대 ${plan.maxEmployees}명까지` : plan.maxDomains ? `최대 ${plan.maxDomains}개 도메인` : ''}
                    </div>
                  </>
                )}
              </div>

              {/* 기능 목록 */}
              <div className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
                {plan.notIncluded.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start space-x-3 opacity-50">
                    <X className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-500 line-through">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA 버튼 */}
              <button
                className={getButtonStyles(plan)}
                onClick={async () => {
                  if (plan.isCustom) {
                    // 엔터프라이즈: 문의하기
                    window.location.href = 'mailto:support@miragedefense.com?subject=엔터프라이즈 플랜 문의';
                  } else {
                    // 로그인 체크
                    const isAuthenticated = authState.isAuthenticated();

                    if (!isAuthenticated) {
                      // 로그인하지 않은 경우 - 회원가입 페이지로
                      window.location.href = '/auth?plan=' + plan.name;
                      return;
                    }

                    // 사용자 위치 감지 및 결제 라우팅
                    const location = await getUserLocation();
                    console.log('[Payment] User location:', location);

                    if (location === 'domestic') {
                      // 국내 사용자 → 토스페이먼츠 결제
                      console.log('[Payment] Routing to Toss Payments');
                      navigate(`/checkout?plan=${encodeURIComponent(plan.name)}&mode=${pricingMode}`);
                    } else {
                      // 해외 사용자 → Paddle 결제
                      console.log('[Payment] Routing to Paddle');

                      if (window.Paddle) {
                        try {
                          const paddlePriceId = import.meta.env.VITE_PADDLE_PRICE_ID;

                          if (!paddlePriceId) {
                            console.error('[Paddle] Price ID not configured');
                            alert('결제 설정이 완료되지 않았습니다. 관리자에게 문의하세요.');
                            return;
                          }

                          window.Paddle.Checkout.open({
                            settings: {
                              displayMode: "overlay",
                              theme: "light",
                              locale: "en"
                            },
                            items: [{
                              priceId: paddlePriceId,
                              quantity: 1
                            }],
                            customer: {
                              email: authState.getCurrentUser()?.email || ''
                            }
                          });
                          console.log('[Paddle] Checkout opened successfully');
                        } catch (error) {
                          console.error('[Paddle] Checkout error:', error);
                          alert('결제 시스템 오류: ' + (error as Error).message);
                        }
                      } else {
                        console.error('[Paddle] SDK not available');
                        alert('결제 시스템이 로드되지 않았습니다. 페이지를 새로고침해주세요.');
                      }
                    }
                  }
                }}
              >
                {plan.isCustom ? '문의하기' : '시작하기'}
              </button>

              {/* 하단 정보 */}
              <div className="text-center mt-4 text-sm text-gray-500">
                {plan.isCustom ? '맞춤형 계약 • 전문가 상담' : '정기 결제 • 언제든 취소'}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ 섹션 */}
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
            자주 묻는 질문
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">직원 수가 늘어나면 어떻게 하나요?</h4>
                  <p className="text-gray-600">언제든 상위 요금제로 업그레이드할 수 있으며, 비례 계산으로 차액만 결제하시면 됩니다.</p>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-start space-x-3 mb-6">
                <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">데이터는 안전하게 보관되나요?</h4>
                  <p className="text-gray-600">AWS 기반 보안 인프라와 국내 데이터 센터를 통해 모든 데이터를 안전하게 암호화하여 보관합니다.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">계약 기간이 있나요?</h4>
                  <p className="text-gray-600">계약 기간 없이 월간/연간 구독이 가능하며, 언제든 취소할 수 있습니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 신뢰 지표 */}
        <div className="text-center mt-12">
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
            <div className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600 font-medium">즉시 시작 가능</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600 font-medium">안전한 보안 인프라</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;