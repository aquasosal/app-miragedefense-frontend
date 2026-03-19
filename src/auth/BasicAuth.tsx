import React, { useState } from 'react';
import {
  Mail,
  Globe,
  CreditCard,
  User,
  CheckCircle,
  Loader,
  Star,
  AlertTriangle,
  Copy
} from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import type {
  CompanyEmailAuthRequest,
  CompanyEmailAuthResponse,
  DNSVerifyRequest,
  DNSVerifyResponse,
  PaymentVerifyRequest,
  PaymentVerifyResponse
} from '../types/api';

type AuthMethod = 'company_email' | 'dns' | 'corporate_card' | 'personal_card';
type AuthStatus = 'idle' | 'verifying' | 'success' | 'error';

interface BasicAuthProps {
  onComplete?: (data: {
    method: AuthMethod;
    isVip: boolean;
    verificationData: any;
  }) => void;
}

interface AuthMethodTab {
  key: AuthMethod;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
  isRecommended?: boolean;
  vipEligible: boolean;
}

const authMethods: AuthMethodTab[] = [
  {
    key: 'company_email',
    title: '회사 이메일 인증',
    icon: Mail,
    description: '회사 도메인 이메일로 간편 인증',
    isRecommended: true,
    vipEligible: true,
  },
  {
    key: 'dns',
    title: 'DNS 도메인 인증',
    icon: Globe,
    description: 'DNS 레코드 추가로 도메인 소유권 인증',
    vipEligible: true,
  },
  {
    key: 'corporate_card',
    title: '법인카드 인증',
    icon: CreditCard,
    description: '법인카드로 기업 인증 (VIP 혜택)',
    vipEligible: true,
  },
  {
    key: 'personal_card',
    title: '개인카드 인증',
    icon: User,
    description: '개인카드로 신원 인증',
    vipEligible: false,
  },
];

const BasicAuth: React.FC<BasicAuthProps> = ({ onComplete }) => {
  const [activeTab, setActiveTab] = useState<AuthMethod>('company_email');
  const [status, setStatus] = useState<AuthStatus>('idle');
  const [error, setError] = useState('');
  const [_verificationData, setVerificationData] = useState<any>(null);

  // 회사 이메일 인증 상태
  const [emailForm, setEmailForm] = useState({
    email: '',
    domain: '',
  });

  // DNS 인증 상태
  const [dnsForm, setDnsForm] = useState({
    domain: '',
  });
  const [dnsRecord, setDnsRecord] = useState<{
    type: string;
    name: string;
    value: string;
  } | null>(null);

  // 카드 인증 상태
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    holderName: '',
    amount: 100, // 인증용 소액
  });

  const handleVerification = async () => {
    setStatus('verifying');
    setError('');

    try {
      let result: any = null;
      let isVip = false;

      switch (activeTab) {
        case 'company_email':
          result = await verifyCompanyEmail();
          isVip = true; // 회사 이메일은 VIP 혜택
          break;
        case 'dns':
          result = await verifyDNS();
          isVip = true; // DNS 인증은 VIP 혜택
          break;
        case 'corporate_card':
          result = await verifyCard(true);
          isVip = true; // 법인카드는 VIP 혜택
          break;
        case 'personal_card':
          result = await verifyCard(false);
          isVip = false; // 개인카드는 일반 혜택
          break;
      }

      setVerificationData(result);
      setStatus('success');

      if (onComplete) {
        onComplete({
          method: activeTab,
          isVip,
          verificationData: result,
        });
      }

    } catch (error) {
      console.error('Verification failed:', error);

      let errorMessage = '인증에 실패했습니다. 다시 시도해주세요.';

      if (error && typeof error === 'object' && 'status' in error) {
        const apiError = error as { status: number; message?: string };
        switch (apiError.status) {
          case 400:
            errorMessage = '입력한 정보가 올바르지 않습니다.';
            break;
          case 404:
            errorMessage = '도메인 또는 이메일을 찾을 수 없습니다.';
            break;
          case 409:
            errorMessage = '이미 인증된 정보입니다.';
            break;
          case 422:
            errorMessage = '인증 정보가 유효하지 않습니다.';
            break;
          default:
            errorMessage = apiError.message || errorMessage;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      setStatus('error');
    }
  };

  const verifyCompanyEmail = async () => {
    const request: CompanyEmailAuthRequest = {
      email: emailForm.email,
      company_domain: emailForm.domain,
    };

    const response = await makeApiCall<CompanyEmailAuthResponse>(
      API_ENDPOINTS.AUTH.COMPANY_EMAIL,
      {
        method: 'POST',
        body: request,
        requireAuth: false,
      }
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || '회사 이메일 인증에 실패했습니다.');
    }

    return response.data;
  };

  const verifyDNS = async () => {
    const request: DNSVerifyRequest = {
      domain: dnsForm.domain,
    };

    const response = await makeApiCall<DNSVerifyResponse>(
      API_ENDPOINTS.AUTH.DNS_VERIFY,
      {
        method: 'POST',
        body: request,
        requireAuth: false,
      }
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || 'DNS 인증에 실패했습니다.');
    }

    setDnsRecord(response.data.dns_record);
    return response.data;
  };

  const verifyCard = async (_isCorporate: boolean) => {
    const request: PaymentVerifyRequest = {
      card_number: cardForm.cardNumber.replace(/\s/g, ''),
      expiry_date: cardForm.expiryDate,
      cvv: cardForm.cvv,
      amount: cardForm.amount,
      company_id: 'temp', // 임시 ID
    };

    const response = await makeApiCall<PaymentVerifyResponse>(
      API_ENDPOINTS.PAYMENTS.VERIFY_CARD,
      {
        method: 'POST',
        body: request,
        requireAuth: false,
      }
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || '카드 인증에 실패했습니다.');
    }

    return response.data;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // 탭 헤더 렌더링
  const renderTabHeaders = () => (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8">
        {authMethods.map((method) => {
          const Icon = method.icon;
          const isActive = activeTab === method.key;

          return (
            <button
              key={method.key}
              onClick={() => setActiveTab(method.key)}
              className={`group relative py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                isActive
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Icon className="h-5 w-5" />
                <span>{method.title}</span>
                {method.isRecommended && (
                  <Star className="h-4 w-4 text-yellow-500" />
                )}
                {method.vipEligible && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                    VIP
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-400">{method.description}</p>
            </button>
          );
        })}
      </nav>
    </div>
  );

  // 회사 이메일 인증 폼
  const renderCompanyEmailAuth = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">회사 이메일 인증</h3>
        <p className="text-sm text-gray-600 mb-4">
          회사 도메인 이메일로 기업 소속을 확인합니다. VIP 혜택이 적용됩니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            회사 이메일
          </label>
          <input
            type="email"
            value={emailForm.email}
            onChange={(e) => setEmailForm(prev => ({ ...prev, email: e.target.value }))}
            placeholder="name@company.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            회사 도메인
          </label>
          <input
            type="text"
            value={emailForm.domain}
            onChange={(e) => setEmailForm(prev => ({ ...prev, domain: e.target.value }))}
            placeholder="company.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">VIP 혜택</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• 최대 3명 피싱 훈련 (일반: 1명)</li>
          <li>• 프리미엄 템플릿 3개 이용</li>
          <li>• 상세 분석 리포트</li>
          <li>• 우선 고객 지원</li>
        </ul>
      </div>
    </div>
  );

  // DNS 인증 폼
  const renderDNSAuth = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">DNS 도메인 인증</h3>
        <p className="text-sm text-gray-600 mb-4">
          DNS 레코드를 추가하여 도메인 소유권을 인증합니다.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          도메인
        </label>
        <input
          type="text"
          value={dnsForm.domain}
          onChange={(e) => setDnsForm(prev => ({ ...prev, domain: e.target.value }))}
          placeholder="example.com"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {dnsRecord && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-yellow-900 mb-3">DNS 레코드 추가</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">타입:</span>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">{dnsRecord.type}</code>
                <button onClick={() => copyToClipboard(dnsRecord.type)}>
                  <Copy className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">이름:</span>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">{dnsRecord.name}</code>
                <button onClick={() => copyToClipboard(dnsRecord.name)}>
                  <Copy className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">값:</span>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm truncate max-w-xs">{dnsRecord.value}</code>
                <button onClick={() => copyToClipboard(dnsRecord.value)}>
                  <Copy className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-yellow-700 mt-3">
            DNS 설정 후 전파까지 최대 24시간이 소요될 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );

  // 카드 인증 폼
  const renderCardAuth = (isCorporate: boolean) => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          {isCorporate ? '법인카드' : '개인카드'} 인증
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {isCorporate
            ? '법인카드로 기업 인증을 진행합니다. VIP 혜택이 적용됩니다.'
            : '개인카드로 신원 인증을 진행합니다. 100원 결제 후 즉시 취소됩니다.'
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            카드 번호
          </label>
          <input
            type="text"
            value={cardForm.cardNumber}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
              setCardForm(prev => ({ ...prev, cardNumber: value }));
            }}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            유효기간
          </label>
          <input
            type="text"
            value={cardForm.expiryDate}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').replace(/(\d{2})(\d{2})/, '$1/$2');
              setCardForm(prev => ({ ...prev, expiryDate: value }));
            }}
            placeholder="MM/YY"
            maxLength={5}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CVV
          </label>
          <input
            type="text"
            value={cardForm.cvv}
            onChange={(e) => setCardForm(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '') }))}
            placeholder="123"
            maxLength={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            카드 소유자명
          </label>
          <input
            type="text"
            value={cardForm.holderName}
            onChange={(e) => setCardForm(prev => ({ ...prev, holderName: e.target.value }))}
            placeholder="HONG GILDONG"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-sm text-gray-700">
          <strong>인증 금액:</strong> 100원 (즉시 취소)
        </p>
        <p className="text-xs text-gray-500 mt-1">
          카드 인증 목적으로만 사용되며, 결제 후 즉시 취소됩니다.
        </p>
      </div>
    </div>
  );

  // 탭별 콘텐츠 렌더링
  const renderTabContent = () => {
    if (status === 'success') {
      return (
        <div className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">인증 완료!</h3>
          <p className="text-gray-600 mb-6">
            {authMethods.find(m => m.key === activeTab)?.title} 인증이 성공적으로 완료되었습니다.
          </p>
          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-green-900 mb-2">이제 이용 가능한 기능</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>✅ 최대 3명 피싱 훈련</li>
              <li>✅ 템플릿 3개 중 1개 선택</li>
              <li>✅ 샘플 보고서 생성</li>
              {authMethods.find(m => m.key === activeTab)?.vipEligible && (
                <li>✅ VIP 우선 지원</li>
              )}
            </ul>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'company_email':
        return renderCompanyEmailAuth();
      case 'dns':
        return renderDNSAuth();
      case 'corporate_card':
        return renderCardAuth(true);
      case 'personal_card':
        return renderCardAuth(false);
      default:
        return null;
    }
  };

  // 인증 버튼
  const renderVerificationButton = () => {
    if (status === 'success') {
      return null;
    }

    const isFormValid = () => {
      switch (activeTab) {
        case 'company_email':
          return emailForm.email && emailForm.domain;
        case 'dns':
          return dnsForm.domain;
        case 'corporate_card':
        case 'personal_card':
          return cardForm.cardNumber && cardForm.expiryDate && cardForm.cvv && cardForm.holderName;
        default:
          return false;
      }
    };

    return (
      <button
        onClick={handleVerification}
        disabled={!isFormValid() || status === 'verifying'}
        className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {status === 'verifying' ? (
          <>
            <Loader className="h-5 w-5 animate-spin" />
            인증 중...
          </>
        ) : (
          <>
            <CheckCircle className="h-5 w-5" />
            인증하기
          </>
        )}
      </button>
    );
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">기본 인증</h2>
        <p className="text-gray-600">
          회사 또는 개인 인증으로 확장 기능을 이용해보세요
        </p>
      </div>

      {renderTabHeaders()}

      {renderTabContent()}

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
          <AlertTriangle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {renderVerificationButton()}
    </div>
  );
};

export default BasicAuth;