import React, { useState } from 'react';
import { Mail, CheckCircle, AlertCircle, Loader, ArrowRight, Shield } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import type {
  EmailSignupRequest,
  EmailSignupResponse
} from '../types/api';

type SignupStep = 'form' | 'sending' | 'success' | 'waiting';

interface EmailSignupProps {
  utmParams?: {
    source?: string;
    medium?: string;
    campaign?: string;
  };
}

const EmailSignup: React.FC<EmailSignupProps> = ({ utmParams }) => {
  const [step, setStep] = useState<SignupStep>('form');
  const [email, setEmail] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [error, setError] = useState('');
  const [isValidEmail, setIsValidEmail] = useState(false);

  // 이메일 유효성 검사 (실시간)
  const validateEmail = (emailValue: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(emailValue);

    // 테스트 계정 허용
    const testEmails = ['aquasosal@gmail.com', 'sosalhome2@gmail.com'];
    if (testEmails.includes(emailValue.toLowerCase())) {
      return true;
    }

    // 개인 이메일 도메인 필터링 (회사 이메일 우선)
    const personalDomains = ['gmail.com', 'naver.com', 'daum.net', 'hotmail.com', 'yahoo.com', 'outlook.com'];
    const domain = emailValue.split('@')[1]?.toLowerCase();
    const isCompanyEmail = domain && !personalDomains.includes(domain);

    return isValid && !!isCompanyEmail;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const emailValue = e.target.value;
    setEmail(emailValue);
    setIsValidEmail(validateEmail(emailValue));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !isValidEmail) {
      setError('유효한 회사 이메일을 입력해주세요.');
      return;
    }

    if (!privacyAgreed) {
      setError('개인정보 처리 방침에 동의해주세요.');
      return;
    }

    setStep('sending');
    setError('');

    try {
      // 인증 이메일 발송
      const signupRequest: EmailSignupRequest = {
        email,
        privacy_agreed: privacyAgreed,
        source: 'landing_page',
        utm_source: utmParams?.source,
        utm_medium: utmParams?.medium,
        utm_campaign: utmParams?.campaign,
      };

      const signupResponse = await makeApiCall<EmailSignupResponse>(
        API_ENDPOINTS.AUTH.EMAIL_SIGNUP,
        {
          method: 'POST',
          body: signupRequest,
          requireAuth: false,
        }
      );

      if (!signupResponse.success || !signupResponse.data) {
        throw new Error(signupResponse.error || '가입에 실패했습니다.');
      }

      // 인증 대기 화면으로 전환 (자동 전환 없음 - 사용자가 인증 링크 클릭해야 함)
      setStep('success');

    } catch (error) {
      console.error('Email signup failed:', error);

      let errorMessage = '오류가 발생했습니다. 다시 시도해주세요.';

      if (error && typeof error === 'object' && 'status' in error) {
        const apiError = error as { status: number; message?: string };
        switch (apiError.status) {
          case 409:
            errorMessage = '이미 등록된 이메일입니다.';
            break;
          case 400:
            errorMessage = '올바른 회사 이메일을 입력해주세요.';
            break;
          case 429:
            errorMessage = '너무 많은 요청입니다. 잠시 후 다시 시도해주세요.';
            break;
          default:
            errorMessage = apiError.message || errorMessage;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      setStep('form');
    }
  };

  const renderForm = () => (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="h-8 w-8 text-red-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          무료 피싱 보안 테스트
        </h1>
        <p className="text-lg text-gray-600">
          이메일 인증 후 실제 피싱 메일 샘플을 받아보세요
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            회사 이메일 주소
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="email"
              id="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="work@company.com"
              className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                email && !isValidEmail ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              required
            />
            {email && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {isValidEmail ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
              </div>
            )}
          </div>
          {email && !isValidEmail && (
            <p className="mt-1 text-sm text-red-600">
              회사 이메일을 입력해주세요. (개인 이메일 제외)
            </p>
          )}
        </div>

        <div className="flex items-start">
          <input
            type="checkbox"
            id="privacy"
            checked={privacyAgreed}
            onChange={(e) => setPrivacyAgreed(e.target.checked)}
            className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
            required
          />
          <label htmlFor="privacy" className="ml-2 text-sm text-gray-700">
            <span className="font-medium">개인정보 처리방침</span>에 동의합니다.
            테스트 목적으로만 이메일이 사용되며, 즉시 삭제됩니다.
          </label>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!email || !isValidEmail || !privacyAgreed}
          className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          인증 메일 받기
          <ArrowRight className="h-5 w-5" />
        </button>
      </form>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-900 mb-2">제공 서비스</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
            본인 이메일로 샘플 피싱 메일 1통
          </li>
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
            실제 피싱 메일 형태 확인
          </li>
          <li className="flex items-center text-gray-500">
            <AlertCircle className="h-4 w-4 text-gray-400 mr-2" />
            실제 훈련 및 결과 확인은 가입 후 제공
          </li>
        </ul>
      </div>
    </div>
  );

  const renderSending = () => (
    <div className="max-w-lg mx-auto text-center">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Loader className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">처리 중...</h2>
      <p className="text-gray-600">
        계정을 생성하고 샘플 피싱 메일을 발송하고 있습니다.
      </p>
    </div>
  );

  const renderSuccess = () => (
    <div className="max-w-lg mx-auto text-center">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Mail className="h-8 w-8 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">인증 이메일 발송 완료!</h2>
      <p className="text-gray-600 mb-6">
        <span className="font-medium text-gray-900">{email}</span>로<br />
        인증 이메일을 발송했습니다.
      </p>

      <div className="bg-blue-50 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-blue-900 mb-3">다음 단계</h3>
        <ol className="text-left text-sm text-blue-800 space-y-2">
          <li className="flex items-start">
            <span className="font-bold mr-2">1.</span>
            <span>이메일 받은편지함을 확인하세요</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">2.</span>
            <span>인증 링크를 클릭하세요</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">3.</span>
            <span>자동으로 샘플 피싱 메일이 발송됩니다</span>
          </li>
        </ol>
      </div>

      <p className="text-sm text-gray-500">
        💡 이메일이 오지 않았나요? 스팸 메일함을 확인해주세요.
      </p>
    </div>
  );

  const renderWaiting = () => (
    <div className="max-w-lg mx-auto text-center">
      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Mail className="h-8 w-8 text-yellow-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">샘플 메일을 확인해주세요</h2>
      <p className="text-gray-600 mb-6">
        <span className="font-medium text-gray-900">{email}</span>로<br />
        실제 피싱 메일 샘플이 발송되었습니다.
      </p>

      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-3">샘플 메일 확인</h3>
        <div className="space-y-3 text-left">
          <div className="flex items-start">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
              1
            </div>
            <div>
              <p className="font-medium text-gray-900">이메일 확인</p>
              <p className="text-sm text-gray-600">받은편지함에서 "CJ택배 고객센터" 메일 찾기</p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
              2
            </div>
            <div>
              <p className="font-medium text-gray-900">피싱 메일 형태 확인</p>
              <p className="text-sm text-gray-600">실제 피싱 공격이 어떻게 보이는지 학습</p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
              3
            </div>
            <div>
              <p className="font-medium text-gray-900">다음 단계로 진행</p>
              <p className="text-sm text-gray-600">가입하여 실제 훈련 및 결과 분석 받기</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-amber-800">
          ⚠️ 샘플 메일은 미리보기 전용입니다.<br />
          실제 훈련과 클릭 추적은 가입 후 이용 가능합니다.
        </p>
      </div>

      <div className="text-sm text-gray-500 border-t pt-4">
        <p>📧 스팸함도 확인해주세요</p>
        <p>🔄 1-2분 내 도착 예정</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {step === 'form' && renderForm()}
        {step === 'sending' && renderSending()}
        {step === 'success' && renderSuccess()}
        {step === 'waiting' && renderWaiting()}
      </div>
    </div>
  );
};

export default EmailSignup;