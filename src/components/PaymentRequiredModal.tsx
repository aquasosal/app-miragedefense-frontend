import React from 'react';
import { Lock, CreditCard, X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PaymentRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

const PaymentRequiredModal: React.FC<PaymentRequiredModalProps> = ({ isOpen, onClose, featureName }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleUpgrade = () => {
    onClose();
    navigate('/upgrade');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      {/* Backdrop with blur effect - 더 투명하게 */}
      <div className="fixed inset-0 bg-black bg-opacity-20 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative transform overflow-hidden rounded-lg bg-white shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-500"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-16 sm:w-16">
                <Lock className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left flex-1">
                <h3 className="text-lg font-semibold leading-6 text-gray-900" id="modal-title">
                  {featureName} 이용을 위해<br />구독이 필요합니다
                </h3>
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-4">
                    현재 무료 플랜을 사용 중입니다. {featureName} 기능은 유료 구독 시 이용 가능합니다.
                  </p>

                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-blue-900 mb-2">구독 시 이용 가능한 기능</h4>
                    <ul className="space-y-2 text-sm text-blue-800">
                      <li className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                        <span>피싱 훈련 캠페인 무제한 생성</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                        <span>임직원 대상 보안 인식 교육</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                        <span>상세 분석 리포트 및 대시보드</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                        <span>프리미엄 템플릿 이용</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-0.5 text-green-600 flex-shrink-0" />
                        <span>우선 고객 지원</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-500">베이직 플랜</p>
                        <p className="text-lg font-bold text-gray-900">월 ₩29,000</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">프로페셔널 플랜</p>
                        <p className="text-lg font-bold text-gray-900">월 ₩79,000</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 gap-3">
            <button
              type="button"
              onClick={handleUpgrade}
              className="inline-flex w-full justify-center items-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 sm:w-auto"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              구독 플랜 보기
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentRequiredModal;
