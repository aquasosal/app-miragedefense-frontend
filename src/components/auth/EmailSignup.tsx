import React, { useState, useCallback, memo } from 'react';
import { Mail, Shield, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import { useLoading } from '../../contexts/LoadingContext';
import { makeApiCall, API_ENDPOINTS } from '../../config/api';

interface EmailSignupProps {
  onSuccess: (data: { email: string; sampleId: string }) => void;
  onNext: () => void;
}

interface SignupState {
  step: 'input' | 'sending' | 'sent' | 'completed';
  email: string;
  sampleId?: string;
  clickTracked?: boolean;
}

const EmailSignup: React.FC<EmailSignupProps> = ({ onSuccess, onNext }) => {
  const [state, setState] = useState<SignupState>({
    step: 'input',
    email: '',
  });
  const [errors, setErrors] = useState<{ email?: string; privacy?: string }>({});
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const { success, error } = useNotification();
  const { } = useLoading();

  // Email validation
  const validateEmail = useCallback((email: string): string | null => {
    if (!email) return '이메일을 입력해주세요.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return '유효한 이메일 주소를 입력해주세요.';

    if (email.length > 254) return '이메일 주소가 너무 깁니다.';

    return null;
  }, []);

  // Real-time email validation
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setState(prev => ({ ...prev, email }));

    // Clear previous errors
    if (errors.email) {
      const emailError = validateEmail(email);
      setErrors(prev => ({ ...prev, email: emailError || undefined }));
    }
  }, [errors.email, validateEmail]);

  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const emailError = validateEmail(state.email);
    const privacyError = !agreedToPrivacy ? '개인정보 처리방침에 동의해주세요.' : null;

    if (emailError || privacyError) {
      setErrors({ email: emailError || undefined, privacy: privacyError || undefined });
      return;
    }

    setErrors({});

    try {
        setState(prev => ({ ...prev, step: 'sending' }));

        // Send verification email
        const signupResponse = await makeApiCall(API_ENDPOINTS.AUTH.EMAIL_SIGNUP, {
          method: 'POST',
          body: {
            email: state.email,
            source: 'landing_page',
            timestamp: new Date().toISOString(),
          }
        });

        if (!signupResponse.success) {
          throw new Error(signupResponse.error || 'Signup failed');
        }

        // Show email verification message
        setState(prev => ({
          ...prev,
          step: 'sent',
        }));

        success('인증 이메일이 발송되었습니다! 이메일을 확인해주세요.');
        onSuccess({ email: state.email, sampleId: '' });

    } catch (err: any) {
      console.error('Email signup failed:', err);
      setState(prev => ({ ...prev, step: 'input' }));

      const errorMessage = err?.message || '가입 중 오류가 발생했습니다.';
      error(errorMessage);
    }
  }, [state.email, agreedToPrivacy, validateEmail, onSuccess, success, error]);

  // Track click activity
  const startClickTracking = useCallback(async (sampleId: string) => {
    let attempts = 0;
    const maxAttempts = 120; // 10 minutes (5 second intervals)

    const checkClick = async (): Promise<void> => {
      try {
        const response = await makeApiCall(`${API_ENDPOINTS.CAMPAIGNS.SAMPLE}/${sampleId}/status`, {
          method: 'GET'
        });

        if (response.success && response.data?.clicked) {
          setState(prev => ({
            ...prev,
            step: 'completed',
            clickTracked: true,
          }));
          success('피싱 메일 클릭이 감지되었습니다!');

          // Auto-advance to next step after 3 seconds
          setTimeout(() => onNext(), 3000);
          return;
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkClick, 5000); // Check every 5 seconds
        } else {
          // Timeout - allow manual progression
          setState(prev => ({
            ...prev,
            step: 'completed',
            clickTracked: false,
          }));
        }

      } catch (err) {
        console.error('Click tracking error:', err);
        // Continue tracking on error
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkClick, 5000);
        }
      }
    };

    // Start tracking after 10 seconds (allow time for email delivery)
    setTimeout(checkClick, 10000);
  }, [success, onNext]);

  const renderInputStep = () => (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          무료 피싱 보안 테스트
        </h1>
        <p className="text-gray-600">
          이메일 인증 후 실제 피싱 메일 샘플을 받아보세요
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            회사 이메일 주소
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="email"
              type="email"
              value={state.email}
              onChange={handleEmailChange}
              placeholder="work@company.com"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors ${
                errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              required
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex items-start">
          <input
            id="privacy"
            type="checkbox"
            checked={agreedToPrivacy}
            onChange={(e) => setAgreedToPrivacy(e.target.checked)}
            className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
          />
          <label htmlFor="privacy" className="ml-2 text-sm text-gray-600">
            <Link to="/privacy" className="text-red-600 hover:text-red-700 underline">
              개인정보 처리방침
            </Link>에 동의합니다
          </label>
        </div>
        {errors.privacy && (
          <p className="text-sm text-red-600 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.privacy}
          </p>
        )}

        <button
          type="submit"
          disabled={!state.email || !agreedToPrivacy}
          className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          인증 메일 받기
        </button>

        <div className="text-center text-sm text-gray-500">
          <p className="flex items-center justify-center">
            <Shield className="w-4 h-4 mr-1" />
            100% 안전한 교육용 시뮬레이션입니다
          </p>
        </div>
      </form>
    </div>
  );

  const renderSendingStep = () => (
    <div className="max-w-md mx-auto text-center">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        인증 이메일 발송 중...
      </h2>
      <p className="text-gray-600">
        {state.email}로 인증 이메일을 발송하고 있습니다
      </p>
    </div>
  );

  const renderSentStep = () => (
    <div className="max-w-lg mx-auto text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Mail className="w-8 h-8 text-green-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        인증 이메일이 발송되었습니다!
      </h2>
      <p className="text-gray-600 mb-6">
        <strong>{state.email}</strong>로 인증 이메일을 발송했습니다.<br />
        이메일을 확인하고 인증 링크를 클릭하면 자동으로 샘플 피싱 메일이 발송됩니다.
      </p>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <Clock className="w-5 h-5 text-amber-600 mt-0.5 mr-2 flex-shrink-0" />
          <div className="text-left">
            <p className="text-sm font-medium text-amber-800">
              결과 확인 대기 중...
            </p>
            <p className="text-sm text-amber-700 mt-1">
              메일 클릭 시 자동으로 다음 단계로 진행됩니다
            </p>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-500 space-y-2">
        <p>📧 메일이 오지 않았나요?</p>
        <p>스팸함도 확인해보세요. 2-3분 후에도 메일이 없다면 새로고침해주세요.</p>
      </div>
    </div>
  );

  const renderCompletedStep = () => (
    <div className="max-w-lg mx-auto text-center">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
        state.clickTracked ? 'bg-red-100' : 'bg-green-100'
      }`}>
        {state.clickTracked ? (
          <AlertCircle className="w-8 h-8 text-red-600" />
        ) : (
          <CheckCircle className="w-8 h-8 text-green-600" />
        )}
      </div>

      {state.clickTracked ? (
        <>
          <h2 className="text-xl font-bold text-red-600 mb-2">
            피싱 메일에 속으셨습니다!
          </h2>
          <p className="text-gray-600 mb-6">
            실제 상황이었다면 해커가 당신의 정보에 접근할 수 있었습니다.<br />
            더 정교한 훈련으로 보안 인식을 높여보세요.
          </p>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold text-green-600 mb-2">
            피싱 메일을 의심하셨군요!
          </h2>
          <p className="text-gray-600 mb-6">
            좋은 보안 인식을 가지고 계시지만,<br />
            더 정교한 피싱 기법들도 있습니다. 체계적인 훈련을 받아보세요.
          </p>
        </>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="font-medium text-blue-900 mb-2">다음 단계에서는...</h3>
        <ul className="text-sm text-blue-800 text-left space-y-1">
          <li>✅ 최대 3명까지 실제 피싱 훈련</li>
          <li>✅ 상세한 보안 취약성 분석</li>
          <li>✅ 전문가 피싱 템플릿 제공</li>
        </ul>
      </div>

      <button
        onClick={onNext}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
      >
        다음 단계로 진행하기
      </button>

      <p className="text-sm text-gray-500 mt-4">
        신뢰할 수 있는 조직인지 확인하는 단계입니다
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {state.step === 'input' && renderInputStep()}
        {state.step === 'sending' && renderSendingStep()}
        {state.step === 'sent' && renderSentStep()}
        {state.step === 'completed' && renderCompletedStep()}
      </div>
    </div>
  );
};

export default memo(EmailSignup);