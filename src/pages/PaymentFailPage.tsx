import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';

const PaymentFailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const code = searchParams.get('code');
  const message = searchParams.get('message');
  const orderId = searchParams.get('orderId');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">결제 실패</h2>
          <p className="text-gray-600 mb-6">
            {message || '결제가 취소되었거나 오류가 발생했습니다.'}
          </p>

          {(code || orderId) && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">오류 정보</h3>
              <div className="space-y-2 text-sm">
                {code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">오류 코드</span>
                    <span className="font-mono text-gray-900">{code}</span>
                  </div>
                )}
                {orderId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">주문번호</span>
                    <span className="font-mono text-gray-900">{orderId}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              결제가 진행되지 않았으며, 어떠한 금액도 청구되지 않았습니다.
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
            <button
              onClick={() => navigate(-1)}
              className="w-full text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              ← 이전 페이지로
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailPage;
