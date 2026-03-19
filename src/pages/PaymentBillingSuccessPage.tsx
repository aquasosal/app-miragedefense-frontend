import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

const PaymentBillingSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('빌링키를 등록하고 첫 결제를 진행하는 중입니다...');

  const authKey = searchParams.get('authKey');
  const customerKey = searchParams.get('customerKey');
  const amount = searchParams.get('amount');
  const planName = searchParams.get('plan');
  const mode = searchParams.get('mode');

  useEffect(() => {
    const processBillingAuth = async () => {
      if (!authKey || !customerKey || !amount) {
        setStatus('error');
        setMessage('빌링키 발급 정보가 올바르지 않습니다.');
        return;
      }

      try {
        // 백엔드에 빌링키 발급 및 첫 결제 요청
        const response = await makeApiCall(API_ENDPOINTS.PAYMENTS.BILLING_CONFIRM, {
          method: 'POST',
          body: {
            authKey,
            customerKey,
            amount: parseInt(amount),
            planName,
            mode,
          },
        });

        if (response.success) {
          setStatus('success');
          setMessage('정기결제가 성공적으로 등록되었습니다!');

          // 3초 후 대시보드로 이동
          setTimeout(() => {
            navigate('/dashboard');
          }, 3000);
        } else {
          throw new Error(response.error || '빌링키 등록 실패');
        }
      } catch (error: any) {
        console.error('빌링키 등록 오류:', error);
        setStatus('error');
        setMessage(error.message || '빌링키 등록 중 오류가 발생했습니다.');
      }
    };

    processBillingAuth();
  }, [authKey, customerKey, amount, planName, mode, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        {status === 'processing' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">정기결제 등록 중</h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                잠시만 기다려 주세요. 빌링키를 발급하고 첫 결제를 처리하고 있습니다.
              </p>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">정기결제 등록 완료!</h2>
            <p className="text-gray-600 mb-6">{message}</p>

            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-3">결제 정보</h3>
              <div className="space-y-2 text-sm">
                {planName && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">플랜</span>
                    <span className="font-medium text-gray-900">{planName}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">결제 주기</span>
                  <span className="font-medium text-gray-900">
                    {mode === 'monthly' ? '매월' : '매년'} 자동 결제
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">결제 금액</span>
                  <span className="font-medium text-gray-900">₩{parseInt(amount || '0').toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                대시보드로 이동
              </button>
              <p className="text-sm text-gray-500">
                3초 후 자동으로 이동합니다...
              </p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">정기결제 등록 실패</h2>
            <p className="text-gray-600 mb-6">{message}</p>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-800">
                정기결제 등록이 정상적으로 처리되지 않았습니다. 문제가 계속되면 고객센터로 문의해 주세요.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/pricing')}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                요금제 페이지로 돌아가기
              </button>
              <button
                onClick={() => navigate('/help')}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                고객센터 문의
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentBillingSuccessPage;
