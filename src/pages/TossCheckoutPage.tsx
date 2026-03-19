import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';

// Toss Payments 타입 정의
declare global {
  const TossPayments: any;
}

interface PlanInfo {
  name: string;
  price: number;
  mode: 'monthly' | 'annual' | 'onetime';
}

const PLAN_PRICES: Record<string, { monthly: number; annual: number; onetime?: number }> = {
  '스타터': { monthly: 140000, annual: 112000 },      // 월 14만원, 연 112,000원/월 (일시불 1,344,000원)
  '그로스': { monthly: 340000, annual: 272000 },      // 월 34만원, 연 272,000원/월 (일시불 3,264,000원)
  '비즈니스': { monthly: 640000, annual: 512000 },    // 월 64만원, 연 512,000원/월 (일시불 6,144,000원)
  '원타임 패키지': { monthly: 0, annual: 0, onetime: 3500000 },
};

const TossCheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const paymentWidgetRef = useRef<any>(null);

  const planName = searchParams.get('plan') || '그로스';
  const mode = (searchParams.get('mode') || 'annual') as 'monthly' | 'annual' | 'onetime';

  const planInfo: PlanInfo = {
    name: planName,
    price: mode === 'onetime'
      ? (PLAN_PRICES[planName]?.onetime || 0)
      : mode === 'annual'
        ? (PLAN_PRICES[planName]?.annual || 0) * 12  // 연간: 월간 할인 요금 × 12
        : (PLAN_PRICES[planName]?.monthly || 0),     // 월간: 그대로
    mode: mode,
  };

  useEffect(() => {
    const loadTossPayments = async () => {
      try {
        const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY;
        if (!clientKey) {
          throw new Error('토스페이먼츠 클라이언트 키가 설정되지 않았습니다.');
        }

        // TossPayments 초기화 (API 개별 연동)
        const tossPayments = TossPayments(clientKey);
        paymentWidgetRef.current = tossPayments;

        setLoading(false);
      } catch (err: any) {
        console.error('토스페이먼츠 로드 실패:', err);
        setError(err.message || '결제 시스템을 불러오는 중 오류가 발생했습니다.');
        setLoading(false);
      }
    };

    if (typeof TossPayments !== 'undefined') {
      loadTossPayments();
    } else {
      setError('토스페이먼츠 SDK가 로드되지 않았습니다.');
      setLoading(false);
    }
  }, []);

  const handlePayment = async () => {
    if (!paymentWidgetRef.current) {
      alert('토스페이먼츠가 초기화되지 않았습니다.');
      return;
    }

    try {
      const customerKey = `CUSTOMER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // 월간/연간 플랜: 정기결제 (자동 갱신) - 빌링키 발급
      if (mode === 'monthly' || mode === 'annual') {
        await paymentWidgetRef.current.requestBillingAuth('카드', {
          customerKey: customerKey,
          successUrl: `${window.location.origin}/payment/billing-success?plan=${encodeURIComponent(planInfo.name)}&mode=${mode}&customerKey=${customerKey}&amount=${planInfo.price}`,
          failUrl: `${window.location.origin}/payment/fail`,
        });
      }
    } catch (err: any) {
      console.error('결제 요청 실패:', err);
      alert(err.message || '결제 요청 중 오류가 발생했습니다.');
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-2xl">✕</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">오류가 발생했습니다</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/pricing')}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            요금제 페이지로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">결제하기</h1>
          <p className="text-gray-600">안전한 토스페이먼츠로 결제가 진행됩니다</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* 주문 정보 */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">주문 정보</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">플랜</span>
                  <span className="font-medium text-gray-900">{planInfo.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">결제 주기</span>
                  <span className="font-medium text-gray-900">
                    {mode === 'monthly' ? '월간' : mode === 'annual' ? '연간' : '1회'}
                  </span>
                </div>
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">총 결제 금액</span>
                    <span className="text-xl font-bold text-blue-600">
                      ₩{planInfo.price.toLocaleString()}
                    </span>
                  </div>
                  {mode !== 'onetime' && (
                    <p className="text-xs text-gray-500 mt-1">
                      {mode === 'monthly' ? '/월' : '/년'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 결제 정보 */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <p className="text-gray-600">결제 시스템을 불러오는 중...</p>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">결제 정보</h3>

                  <div className="space-y-4 mb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-2">상품명</p>
                      <p className="text-lg font-medium text-gray-900">
                        MirageDefense {planInfo.name} {mode === 'monthly' ? '월간' : mode === 'annual' ? '연간' : ''} 플랜
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-2">결제 방식</p>
                      <p className="text-lg font-medium text-gray-900">정기결제 (자동 갱신)</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {mode === 'monthly' ? '매월 자동 결제 (언제든지 해지 가능)' : '매년 자동 결제 (언제든지 해지 가능)'}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-2">결제 수단</p>
                      <p className="text-lg font-medium text-gray-900">신용카드</p>
                      <p className="text-xs text-gray-500 mt-1">결제 버튼 클릭 시 카드 정보 입력 창이 나타납니다</p>
                    </div>
                  </div>

                  {/* 결제 버튼 */}
                  <button
                    onClick={handlePayment}
                    className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors"
                  >
                    {mode === 'monthly' ? '월' : '년'} ₩{planInfo.price.toLocaleString()} 정기결제 시작
                  </button>

                  {/* 보안 안내 */}
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <ShieldCheck className="w-5 h-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">안전한 결제</p>
                        <p>토스페이먼츠의 보안 시스템으로 결제 정보가 안전하게 보호됩니다.</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 취소 버튼 */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            ← 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default TossCheckoutPage;
