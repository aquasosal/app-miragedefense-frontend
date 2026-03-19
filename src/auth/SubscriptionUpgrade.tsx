import React, { useState } from 'react';
import { CheckCircle, Star, ArrowRight, Crown } from 'lucide-react';

interface SubscriptionUpgradeProps {
  onComplete?: (data: { plan: string; subscriptionId: string }) => void;
  userTier: 'free' | 'basic' | 'premium';
  isVipEligible: boolean;
}

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  period: string;
  features: string[];
  isPopular?: boolean;
  vipDiscount?: number;
}

const plans: PricingPlan[] = [
  {
    id: 'standard',
    name: '스탠다드',
    price: 49000,
    period: '월',
    features: [
      '직원 50명까지',
      '기본 템플릿 10개',
      '월간 리포트',
      '이메일 지원',
    ],
  },
  {
    id: 'professional',
    name: '프로페셔널',
    price: 99000,
    originalPrice: 129000,
    period: '월',
    features: [
      '직원 200명까지',
      '프리미엄 템플릿 30개',
      '실시간 대시보드',
      '상세 분석 리포트',
      '우선 이메일 지원',
    ],
    isPopular: true,
    vipDiscount: 30,
  },
  {
    id: 'enterprise',
    name: '엔터프라이즈',
    price: 199000,
    originalPrice: 249000,
    period: '월',
    features: [
      '무제한 직원',
      '모든 템플릿 + 커스텀',
      '실시간 알림',
      '전담 고객성공 매니저',
      'API 연동',
      '온사이트 교육',
    ],
    vipDiscount: 40,
  },
];

const SubscriptionUpgrade: React.FC<SubscriptionUpgradeProps> = ({
  onComplete,
  userTier: _userTier,
  isVipEligible
}) => {
  const [selectedPlan, setSelectedPlan] = useState<string>('professional');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async (planId: string) => {
    setIsProcessing(true);

    try {
      // 실제 구현에서는 결제 API 호출
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (onComplete) {
        onComplete({
          plan: planId,
          subscriptionId: `sub_${Date.now()}`,
        });
      }
    } catch (error) {
      console.error('Subscription failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const calculatePrice = (plan: PricingPlan): number => {
    if (isVipEligible && plan.vipDiscount) {
      return Math.round(plan.price * (1 - plan.vipDiscount / 100));
    }
    return plan.price;
  };

  const PricingCard = ({ plan }: { plan: PricingPlan }) => {
    const finalPrice = calculatePrice(plan);
    const hasDiscount = isVipEligible && plan.vipDiscount;

    return (
      <div
        className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all cursor-pointer ${
          selectedPlan === plan.id
            ? 'border-blue-500 shadow-blue-100'
            : 'border-gray-200 hover:border-gray-300'
        } ${plan.isPopular ? 'ring-2 ring-blue-500' : ''}`}
        onClick={() => setSelectedPlan(plan.id)}
      >
        {plan.isPopular && (
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
              <Star className="h-4 w-4 mr-1" />
              추천
            </div>
          </div>
        )}

        {hasDiscount && (
          <div className="absolute top-4 right-4">
            <div className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
              <Crown className="h-3 w-3 mr-1" />
              VIP {plan.vipDiscount}% 할인
            </div>
          </div>
        )}

        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{plan.name}</h3>

          <div className="mb-4">
            <div className="flex items-baseline">
              <span className="text-3xl font-bold text-gray-900">
                {finalPrice.toLocaleString()}원
              </span>
              <span className="text-gray-500 ml-1">/{plan.period}</span>
            </div>
            {hasDiscount && (
              <div className="flex items-center mt-1">
                <span className="text-sm text-gray-500 line-through mr-2">
                  {plan.price.toLocaleString()}원
                </span>
                <span className="text-sm text-red-600 font-medium">
                  {plan.vipDiscount}% 할인 적용
                </span>
              </div>
            )}
          </div>

          <ul className="space-y-3 mb-6">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={() => handleSubscribe(plan.id)}
            disabled={isProcessing}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center ${
              selectedPlan === plan.id
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isProcessing ? (
              '처리 중...'
            ) : (
              <>
                구독하기
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">구독 플랜 선택</h2>
        <p className="text-lg text-gray-600">
          비즈니스에 맞는 플랜으로 업그레이드하세요
        </p>
        {isVipEligible && (
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-purple-100 text-purple-800 rounded-lg">
            <Crown className="h-5 w-5 mr-2" />
            VIP 고객 특별 할인 혜택 적용
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {plans.map((plan) => (
          <PricingCard key={plan.id} plan={plan} />
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">구독 혜택</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <h4 className="font-medium mb-2">✅ 즉시 이용 가능</h4>
            <ul className="space-y-1 text-gray-600">
              <li>• 선택한 플랜의 모든 기능</li>
              <li>• 실시간 캠페인 모니터링</li>
              <li>• 상세 분석 리포트</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">🔄 언제든 변경 가능</h4>
            <ul className="space-y-1 text-gray-600">
              <li>• 플랜 업그레이드/다운그레이드</li>
              <li>• 언제든 구독 취소</li>
              <li>• 7일 무료 체험</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="text-center mt-6">
        <p className="text-sm text-gray-500">
          구독 후 7일 내 취소 시 100% 환불 | 카드 자동 결제 | VAT 별도
        </p>
      </div>
    </div>
  );
};

export default SubscriptionUpgrade;