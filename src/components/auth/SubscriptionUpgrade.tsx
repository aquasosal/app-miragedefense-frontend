import React, { useState, useCallback, memo } from 'react';
import {
  Check, Star, Users, FileText, Crown,
  Building, CreditCard, Loader2, ArrowRight, Shield, Zap
} from 'lucide-react';
import { useNotification } from '../../contexts/NotificationContext';
import { useComponentLoading } from '../../contexts/LoadingContext';
import { makeApiCall, API_ENDPOINTS } from '../../config/api';

interface SubscriptionUpgradeProps {
  isVip?: boolean;
  onSuccess: (data: { plan: string; subscriptionId: string }) => void;
}

interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  popular?: boolean;
  features: PlanFeature[];
  maxEmployees: number;
  templates: number;
  reportLevel: string;
  support: string;
}

interface CompanyInfo {
  name: string;
  businessNumber: string;
  email: string;
  phone: string;
  address: string;
}

interface PaymentInfo {
  cardNumber: string;
  expiry: string;
  cvc: string;
  name: string;
}

const SubscriptionUpgrade: React.FC<SubscriptionUpgradeProps> = ({ isVip = false, onSuccess }) => {
  const [selectedPlan, setSelectedPlan] = useState<string>('standard');
  const [step, setStep] = useState<'plan' | 'company' | 'payment' | 'processing'>('plan');
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    name: '',
    businessNumber: '',
    email: '',
    phone: '',
    address: '',
  });
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    cardNumber: '',
    expiry: '',
    cvc: '',
    name: '',
  });

  const { success, error } = useNotification();
  const { setLoading } = useComponentLoading('subscription-upgrade');

  const plans: Plan[] = [
    {
      id: 'basic',
      name: '베이직',
      price: isVip ? 60000 : 80000,
      originalPrice: isVip ? 80000 : undefined,
      maxEmployees: 20,
      templates: 5,
      reportLevel: '기본',
      support: '이메일',
      features: [
        { text: '최대 20명 직원 훈련', included: true },
        { text: '기본 피싱 템플릿 5개', included: true },
        { text: '월간 보고서', included: true },
        { text: '이메일 지원', included: true },
        { text: '기본 분석 대시보드', included: true },
        { text: '고급 분석 리포트', included: false },
        { text: '실시간 알림', included: false },
      ],
    },
    {
      id: 'standard',
      name: '스탠다드',
      price: isVip ? 112500 : 150000,
      originalPrice: isVip ? 150000 : undefined,
      popular: true,
      maxEmployees: 50,
      templates: 12,
      reportLevel: '상세',
      support: '전화+이메일',
      features: [
        { text: '최대 50명 직원 훈련', included: true },
        { text: '전문가 피싱 템플릿 12개', included: true },
        { text: '주간 상세 보고서', included: true },
        { text: '고급 분석 대시보드', included: true },
        { text: '실시간 위험 알림', included: true },
        { text: '맞춤형 훈련 추천', included: true, highlight: true },
      ],
    },
    {
      id: 'premium',
      name: '프리미엄',
      price: isVip ? 187500 : 250000,
      originalPrice: isVip ? 250000 : undefined,
      maxEmployees: 100,
      templates: 25,
      reportLevel: '완전분석',
      support: 'VIP 전담',
      features: [
        { text: '최대 100명 직원 훈련', included: true },
        { text: '전체 피싱 템플릿 25개', included: true },
        { text: '실시간 상세 보고서', included: true },
        { text: '완전 분석 대시보드', included: true },
        { text: '즉시 위험 알림', included: true },
        { text: 'AI 맞춤형 훈련', included: true, highlight: true },
      ],
    },
  ];

  const formatCardNumber = useCallback((value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    return parts.length ? parts.join(' ') : v;
  }, []);

  const formatExpiry = useCallback((value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  }, []);

  const formatBusinessNumber = useCallback((value: string) => {
    const v = value.replace(/[^0-9]/g, '');
    if (v.length <= 3) return v;
    if (v.length <= 5) return v.substring(0, 3) + '-' + v.substring(3);
    return v.substring(0, 3) + '-' + v.substring(3, 5) + '-' + v.substring(5, 10);
  }, []);

  const handleCompanyInputChange = useCallback((field: keyof CompanyInfo, value: string) => {
    if (field === 'businessNumber') {
      value = formatBusinessNumber(value);
    }
    setCompanyInfo(prev => ({ ...prev, [field]: value }));
  }, [formatBusinessNumber]);

  const handlePaymentInputChange = useCallback((field: keyof PaymentInfo, value: string) => {
    if (field === 'cardNumber') {
      value = formatCardNumber(value);
    } else if (field === 'expiry') {
      value = formatExpiry(value);
    } else if (field === 'cvc') {
      value = value.replace(/[^0-9]/g, '').substring(0, 4);
    }
    setPaymentInfo(prev => ({ ...prev, [field]: value }));
  }, [formatCardNumber, formatExpiry]);

  const handlePlanSelect = useCallback((planId: string) => {
    setSelectedPlan(planId);
    setStep('company');
  }, []);

  const handleCompanySubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  }, []);

  const handlePaymentSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setStep('processing');

      setLoading(true);
      try {
        const plan = plans.find(p => p.id === selectedPlan)!;

        const response = await makeApiCall(API_ENDPOINTS.SUBSCRIPTIONS.CREATE, {
          method: 'POST',
          body: {
            planId: selectedPlan,
            planName: plan.name,
            amount: plan.price,
            companyInfo,
            paymentInfo: {
              ...paymentInfo,
              cardNumber: paymentInfo.cardNumber.replace(/\s/g, ''),
            },
            isVip,
            discountRate: isVip ? 25 : 0,
          }
        });

        onSuccess({
          plan: selectedPlan,
          subscriptionId: response.data.subscriptionId,
        });

        success(`${plan.name} 플랜 구독이 완료되었습니다!`);

      } catch (err: any) {
        setStep('payment');
        error(err?.response?.data?.message || '구독 처리 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    } catch (err: any) {
      setStep('payment');
      error(err?.response?.data?.message || '구독 처리 중 오류가 발생했습니다.');
    }
  }, [selectedPlan, companyInfo, paymentInfo, isVip, plans, onSuccess, success, error, setLoading]);

  const renderPlanSelection = () => (
    <div>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Crown className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          모든 기능을 활용해보세요
        </h1>
        <p className="text-gray-600 text-lg">
          조직의 보안 수준을 한 단계 높일 시간입니다
        </p>
        {isVip && (
          <div className="mt-4 inline-flex items-center bg-purple-100 text-purple-800 px-4 py-2 rounded-full">
            <Star className="w-4 h-4 mr-2" />
            VIP 고객 25% 할인 적용
          </div>
        )}
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
              plan.popular
                ? 'border-blue-500 ring-2 ring-blue-200'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            {/* Popular Badge */}
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-medium flex items-center">
                  <Star className="w-4 h-4 mr-1" />
                  가장 인기
                </div>
              </div>
            )}

            <div className="p-6">
              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  {plan.originalPrice && (
                    <p className="text-sm text-gray-500 line-through">
                      월 {plan.originalPrice.toLocaleString()}원
                    </p>
                  )}
                  <p className="text-3xl font-bold text-gray-900">
                    월 {plan.price.toLocaleString()}
                    <span className="text-lg text-gray-600">원</span>
                  </p>
                  {isVip && plan.originalPrice && (
                    <p className="text-sm text-purple-600 font-medium">
                      25% 할인 적용
                    </p>
                  )}
                </div>

                {/* Plan Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                  <div className="text-center">
                    <Users className="w-4 h-4 mx-auto mb-1" />
                    <p>{plan.maxEmployees}명</p>
                  </div>
                  <div className="text-center">
                    <FileText className="w-4 h-4 mx-auto mb-1" />
                    <p>{plan.templates}개</p>
                  </div>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    {feature.included ? (
                      <Check className={`w-5 h-5 mt-0.5 mr-3 flex-shrink-0 ${
                        feature.highlight ? 'text-purple-500' : 'text-green-500'
                      }`} />
                    ) : (
                      <div className="w-5 h-5 mt-0.5 mr-3 flex-shrink-0 rounded-full border-2 border-gray-300" />
                    )}
                    <span className={`text-sm ${
                      feature.included
                        ? feature.highlight
                          ? 'text-purple-700 font-medium'
                          : 'text-gray-700'
                        : 'text-gray-400'
                    }`}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <button
                onClick={() => handlePlanSelect(plan.id)}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {plan.name} 시작하기
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-12">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-2xl mx-auto">
          <h3 className="font-bold text-blue-900 mb-2">🛡️ 14일 무료 체험</h3>
          <p className="text-blue-800 text-sm">
            모든 플랜에서 14일 무료 체험을 제공합니다. 언제든지 취소 가능합니다.
          </p>
        </div>
      </div>
    </div>
  );

  const renderCompanyInfo = () => (
    <form onSubmit={handleCompanySubmit} className="max-w-lg mx-auto">
      <div className="text-center mb-8">
        <Building className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          회사 정보 입력
        </h2>
        <p className="text-gray-600">
          정확한 서비스 제공을 위해 회사 정보를 입력해주세요
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="company-name" className="block text-sm font-medium text-gray-700 mb-2">
            회사명 *
          </label>
          <input
            id="company-name"
            type="text"
            value={companyInfo.name}
            onChange={(e) => handleCompanyInputChange('name', e.target.value)}
            placeholder="(주)회사명"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="business-number" className="block text-sm font-medium text-gray-700 mb-2">
            사업자등록번호 *
          </label>
          <input
            id="business-number"
            type="text"
            value={companyInfo.businessNumber}
            onChange={(e) => handleCompanyInputChange('businessNumber', e.target.value)}
            placeholder="123-45-67890"
            maxLength={12}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="company-email" className="block text-sm font-medium text-gray-700 mb-2">
            담당자 이메일 *
          </label>
          <input
            id="company-email"
            type="email"
            value={companyInfo.email}
            onChange={(e) => handleCompanyInputChange('email', e.target.value)}
            placeholder="manager@company.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="company-phone" className="block text-sm font-medium text-gray-700 mb-2">
            연락처 *
          </label>
          <input
            id="company-phone"
            type="tel"
            value={companyInfo.phone}
            onChange={(e) => handleCompanyInputChange('phone', e.target.value)}
            placeholder="02-1234-5678"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="company-address" className="block text-sm font-medium text-gray-700 mb-2">
            회사 주소 *
          </label>
          <input
            id="company-address"
            type="text"
            value={companyInfo.address}
            onChange={(e) => handleCompanyInputChange('address', e.target.value)}
            placeholder="서울시 강남구 테헤란로 123"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div className="flex space-x-4 pt-6">
          <button
            type="button"
            onClick={() => setStep('plan')}
            className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            이전
          </button>
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            다음
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      </div>
    </form>
  );

  const renderPaymentInfo = () => {
    const selectedPlanDetails = plans.find(p => p.id === selectedPlan)!;

    return (
      <form onSubmit={handlePaymentSubmit} className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <CreditCard className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            결제 정보
          </h2>
          <p className="text-gray-600">
            안전한 토스페이먼츠로 결제가 진행됩니다
          </p>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-3">주문 요약</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>플랜:</span>
              <span className="font-medium">{selectedPlanDetails.name}</span>
            </div>
            <div className="flex justify-between">
              <span>월 이용료:</span>
              <span>{selectedPlanDetails.price.toLocaleString()}원</span>
            </div>
            {isVip && selectedPlanDetails.originalPrice && (
              <div className="flex justify-between text-purple-600">
                <span>VIP 할인 (25%):</span>
                <span>-{(selectedPlanDetails.originalPrice - selectedPlanDetails.price).toLocaleString()}원</span>
              </div>
            )}
            <hr className="my-2" />
            <div className="flex justify-between font-bold">
              <span>총 결제 금액:</span>
              <span>{selectedPlanDetails.price.toLocaleString()}원/월</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="payment-card-number" className="block text-sm font-medium text-gray-700 mb-2">
              카드 번호 *
            </label>
            <input
              id="payment-card-number"
              type="text"
              value={paymentInfo.cardNumber}
              onChange={(e) => handlePaymentInputChange('cardNumber', e.target.value)}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="payment-expiry" className="block text-sm font-medium text-gray-700 mb-2">
                유효기간 *
              </label>
              <input
                id="payment-expiry"
                type="text"
                value={paymentInfo.expiry}
                onChange={(e) => handlePaymentInputChange('expiry', e.target.value)}
                placeholder="MM/YY"
                maxLength={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                required
              />
            </div>
            <div>
              <label htmlFor="payment-cvc" className="block text-sm font-medium text-gray-700 mb-2">
                CVC *
              </label>
              <input
                id="payment-cvc"
                type="text"
                value={paymentInfo.cvc}
                onChange={(e) => handlePaymentInputChange('cvc', e.target.value)}
                placeholder="123"
                maxLength={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="payment-name" className="block text-sm font-medium text-gray-700 mb-2">
              카드 소유자명 *
            </label>
            <input
              id="payment-name"
              type="text"
              value={paymentInfo.name}
              onChange={(e) => handlePaymentInputChange('name', e.target.value)}
              placeholder="홍길동"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">안전한 결제</p>
                <p>토스페이먼츠의 보안 시스템으로 카드 정보가 안전하게 보호됩니다.</p>
              </div>
            </div>
          </div>

          <div className="flex space-x-4 pt-6">
            <button
              type="button"
              onClick={() => setStep('company')}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              이전
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center"
            >
              <Zap className="w-4 h-4 mr-2" />
              구독 시작하기
            </button>
          </div>
        </div>
      </form>
    );
  };

  const renderProcessing = () => (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        구독을 설정하고 있습니다...
      </h2>
      <p className="text-gray-600 mb-6">
        결제 처리 및 계정 설정이 진행 중입니다. 잠시만 기다려주세요.
      </p>
      <div className="max-w-md mx-auto bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 곧 대시보드로 이동하여 모든 기능을 이용하실 수 있습니다.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {step === 'plan' && renderPlanSelection()}
        {step === 'company' && renderCompanyInfo()}
        {step === 'payment' && renderPaymentInfo()}
        {step === 'processing' && renderProcessing()}
      </div>
    </div>
  );
};

export default memo(SubscriptionUpgrade);