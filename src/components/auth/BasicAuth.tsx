import React, { useState, useCallback, memo } from 'react';
import {
  Mail, Globe, CreditCard, User, Shield, Star, CheckCircle,
  Clock, Loader2, ArrowRight
} from 'lucide-react';
import { useNotification } from '../../contexts/NotificationContext';
import { makeApiCall, API_ENDPOINTS } from '../../config/api';

interface BasicAuthProps {
  onSuccess: (data: { method: string; isVip?: boolean }) => void;
  onNext: () => void;
}

type AuthMethod = 'company-email' | 'dns-domain' | 'business-card' | 'personal-card';

interface AuthState {
  activeTab: AuthMethod;
  status: 'idle' | 'processing' | 'success' | 'error';
  completedMethods: AuthMethod[];
  isVip: boolean;
}

const BasicAuth: React.FC<BasicAuthProps> = ({ onSuccess, onNext }) => {
  const [state, setState] = useState<AuthState>({
    activeTab: 'company-email',
    status: 'idle',
    completedMethods: [],
    isVip: false,
  });

  const tabs = [
    {
      id: 'company-email' as AuthMethod,
      label: '회사 이메일 인증',
      icon: Mail,
      recommended: true,
      description: '가장 빠르고 간단한 방법',
    },
    {
      id: 'dns-domain' as AuthMethod,
      label: 'DNS 도메인 인증',
      icon: Globe,
      description: 'IT팀 협조 필요',
    },
    {
      id: 'business-card' as AuthMethod,
      label: '법인카드 인증',
      icon: CreditCard,
      vip: true,
      description: 'VIP 혜택 (25% 할인)',
    },
    {
      id: 'personal-card' as AuthMethod,
      label: '개인카드 인증',
      icon: User,
      description: '소속 확인 필요',
    },
  ];

  const handleTabChange = useCallback((tabId: AuthMethod) => {
    setState(prev => ({ ...prev, activeTab: tabId }));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            신뢰할 수 있는 조직인지 확인해주세요
          </h1>
          <p className="text-gray-600">
            경쟁사 정보 수집을 방지하고 정당한 고객님께만 서비스를 제공합니다
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = state.activeTab === tab.id;
                const isCompleted = state.completedMethods.includes(tab.id);

                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex-1 px-4 py-4 text-sm font-medium border-b-2 transition-colors relative ${
                      isActive
                        ? 'text-blue-600 border-blue-600 bg-blue-50'
                        : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden">{tab.label.split(' ')[0]}</span>

                      {/* Badges */}
                      {tab.recommended && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                          추천
                        </span>
                      )}
                      {tab.vip && (
                        <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full flex items-center">
                          <Star className="w-3 h-3 mr-1" />
                          VIP
                        </span>
                      )}
                      {isCompleted && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      {tab.description}
                    </p>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {state.activeTab === 'company-email' && <CompanyEmailTab state={state} setState={setState} onSuccess={onSuccess} />}
            {state.activeTab === 'dns-domain' && <DnsDomainTab state={state} setState={setState} onSuccess={onSuccess} />}
            {state.activeTab === 'business-card' && <BusinessCardTab state={state} setState={setState} onSuccess={onSuccess} />}
            {state.activeTab === 'personal-card' && <PersonalCardTab state={state} setState={setState} onSuccess={onSuccess} />}
          </div>
        </div>

        {/* Success Message */}
        {state.completedMethods.length > 0 && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                <div>
                  <h3 className="font-medium text-green-900">
                    인증 완료! {state.isVip && '🌟 VIP 고객 혜택 적용'}
                  </h3>
                  <p className="text-sm text-green-700 mt-1">
                    이제 최대 3명까지 실제 피싱 훈련을 진행할 수 있습니다
                  </p>
                </div>
              </div>
              <button
                onClick={onNext}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center"
              >
                템플릿 선택하기
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>

            <div className="mt-4 bg-white rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">이제 이용 가능한 기능:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  최대 3명 피싱 훈련
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  전문가 제작 템플릿 3개 중 선택
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  취약성 분석 리포트
                </li>
                {state.isVip && (
                  <li className="flex items-center">
                    <Star className="w-4 h-4 text-purple-500 mr-2" />
                    <span className="text-purple-700 font-medium">정식 구독 시 25% 할인 혜택</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Company Email Tab Component
const CompanyEmailTab: React.FC<{
  state: AuthState;
  setState: React.Dispatch<React.SetStateAction<AuthState>>;
  onSuccess: (data: { method: string; isVip?: boolean }) => void;
}> = ({ state, setState, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);
  const [domain, setDomain] = useState('');

  const { success, error } = useNotification();

  const extractDomain = useCallback((email: string) => {
    const match = email.match(/@(.+)$/);
    return match ? match[1] : '';
  }, []);

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    setDomain(extractDomain(newEmail));
  }, [extractDomain]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.includes('@') || domain.length < 3) {
      error('유효한 회사 이메일을 입력해주세요.');
      return;
    }

    // Check for common personal email domains
    const personalDomains = ['gmail.com', 'naver.com', 'daum.net', 'kakao.com', 'yahoo.com', 'hotmail.com'];
    if (personalDomains.includes(domain.toLowerCase())) {
      error('회사 이메일 주소를 사용해주세요. 개인 이메일은 개인카드 인증을 이용해주세요.');
      return;
    }

    try {
      setState(prev => ({ ...prev, status: 'processing' }));

      const response = await makeApiCall(API_ENDPOINTS.AUTH.COMPANY_EMAIL, {
        method: 'POST',
        body: {
          email,
          domain,
          timestamp: new Date().toISOString(),
        }
      });

      if (!response.success) {
        throw new Error(response.error || 'Company email auth failed');
      }

      setVerificationSent(true);
      success('인증 메일이 발송되었습니다. 메일함을 확인해주세요.');

      // Simulate verification completion after 10 seconds
      setTimeout(() => {
        setState(prev => ({
          ...prev,
          status: 'success',
          completedMethods: [...prev.completedMethods, 'company-email'],
        }));
        onSuccess({ method: 'company-email' });
        success('회사 이메일 인증이 완료되었습니다!');
      }, 10000);

    } catch (err: any) {
      setState(prev => ({ ...prev, status: 'error' }));
      error(err?.message || '인증 요청 중 오류가 발생했습니다.');
    }
  }, [email, domain, setState, onSuccess, success, error]);

  if (verificationSent) {
    return (
      <div className="text-center py-8">
        <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          인증 메일을 확인해주세요
        </h3>
        <p className="text-gray-600 mb-4">
          <strong>{email}</strong>로 인증 메일을 발송했습니다.<br />
          메일함을 확인하고 인증 링크를 클릭해주세요.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
          <p className="text-sm text-blue-800">
            💡 스팸함도 확인해보세요. 일반적으로 1-2분 내에 메일이 도착합니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-6">
      <div>
        <label htmlFor="company-email" className="block text-sm font-medium text-gray-700 mb-2">
          회사 이메일 주소
        </label>
        <input
          id="company-email"
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="name@company.com"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          required
        />
        {domain && (
          <p className="mt-2 text-sm text-gray-600">
            도메인: <span className="font-medium">{domain}</span>
          </p>
        )}
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-900 mb-2">✅ 추천하는 이유:</h4>
        <ul className="text-sm text-green-800 space-y-1">
          <li>• 가장 빠른 인증 방법 (1-2분)</li>
          <li>• 추가 비용 없음</li>
          <li>• 회사 도메인으로 신뢰성 확인</li>
        </ul>
      </div>

      <button
        type="submit"
        disabled={!email || !domain || state.status === 'processing'}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state.status === 'processing' ? (
          <span className="flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            인증 메일 발송 중...
          </span>
        ) : (
          '인증 메일 발송'
        )}
      </button>
    </form>
  );
};

// Placeholder components for other tabs
const DnsDomainTab: React.FC<{
  state: AuthState;
  setState: React.Dispatch<React.SetStateAction<AuthState>>;
  onSuccess: (data: { method: string; isVip?: boolean }) => void;
}> = () => (
  <div className="text-center py-8">
    <p className="text-gray-500">DNS 도메인 인증 기능은 준비 중입니다.</p>
  </div>
);

const BusinessCardTab: React.FC<{
  state: AuthState;
  setState: React.Dispatch<React.SetStateAction<AuthState>>;
  onSuccess: (data: { method: string; isVip?: boolean }) => void;
}> = () => (
  <div className="text-center py-8">
    <p className="text-gray-500">법인카드 인증 기능은 준비 중입니다.</p>
  </div>
);

const PersonalCardTab: React.FC<{
  state: AuthState;
  setState: React.Dispatch<React.SetStateAction<AuthState>>;
  onSuccess: (data: { method: string; isVip?: boolean }) => void;
}> = () => (
  <div className="text-center py-8">
    <p className="text-gray-500">개인카드 인증 기능은 준비 중입니다.</p>
  </div>
);

export default memo(BasicAuth);