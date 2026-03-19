import React, { useEffect } from 'react';
import { CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthFlow, type AuthStep } from '../contexts/AuthFlowContext';
import LoginPage from './LoginPage';
import EmailSignup from './EmailSignup';
import SignupForm from './SignupForm';
// import BasicAuth from './BasicAuth'; // 나중에 사용 여부 결정
import SubscriptionUpgrade from './SubscriptionUpgrade';

interface AuthFlowProps {
  initialStep?: AuthStep;
  onComplete?: () => void;
}

interface StepInfo {
  key: AuthStep;
  title: string;
  description: string;
  number: number;
}

const steps: StepInfo[] = [
  {
    key: 'email',
    title: '이메일 확인',
    description: '간편 가입으로 샘플 테스트',
    number: 1,
  },
  {
    key: 'basic',
    title: '회원가입',
    description: '기본 정보 입력',
    number: 2,
  },
  // 구독은 나중에 대시보드에서 업그레이드 가능
  // {
  //   key: 'subscription',
  //   title: '구독 업그레이드',
  //   description: '프리미엄 기능 이용',
  //   number: 3,
  // },
];

const AuthFlow: React.FC<AuthFlowProps> = ({ initialStep, onComplete }) => {
  const {
    state,
    goToStep,
    nextStep,
    previousStep,
    canAccessStep,
    isStepCompleted,
    getStepProgress,
    setLoginData,
    setEmailData,
    setBasicAuthData,
    completeFlow,
  } = useAuthFlow();

  useEffect(() => {
    console.log('🔍 AuthFlow useEffect:', { initialStep, currentStep: state.currentStep });
    if (initialStep && state.currentStep !== initialStep) {
        console.log('✅ Going to step:', initialStep);
        goToStep(initialStep);
    }
  }, [initialStep, state.currentStep, goToStep]);

  useEffect(() => {
    if (state.currentStep === 'completed' && onComplete) {
      onComplete();
    }
  }, [state.currentStep, onComplete]);

  const renderStepContent = () => {
    console.log('📄 renderStepContent - currentStep:', state.currentStep);
    switch (state.currentStep) {
      case 'login':
        console.log('✅ Rendering LoginPage');
        return (
          <LoginPage
            onComplete={(data) => {
              // Transform AuthResponse to LoginData format
              setLoginData({
                token: data.access_token,
                user: data.user
              });
            }}
            onSwitchToSignup={() => goToStep('email')}
          />
        );
      case 'email':
        console.log('✅ Rendering EmailSignup');
        return (
          <EmailSignup
            utmParams={{
              source: 'auth-flow',
              medium: 'web',
              campaign: 'main-signup',
            }}
          />
        );
      case 'basic':
        return (
          <SignupForm
            email={state.emailData?.email}
            onComplete={(data) => {
              // 회원가입 완료 후 바로 대시보드로 이동
              console.log('Signup completed:', data);
              window.location.href = '/dashboard';
            }}
          />
        );
      case 'subscription':
        return (
          <SubscriptionUpgrade
            onComplete={(_data) => {
              completeFlow();
            }}
            userTier={state.userTier}
            isVipEligible={state.basicAuthData?.isVip || false}
          />
        );
      case 'completed':
        return <CompletedStep />;
      default:
        return <div>알 수 없는 단계입니다.</div>;
    }
  };

  const ProgressBar = () => {
    const progress = getStepProgress();
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">인증 진행 상황</h2>
          <span className="text-sm text-gray-500">{progress}% 완료</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between">
          {steps.map((step) => {
            const isCompleted = isStepCompleted(step.key);
            const isCurrent = state.currentStep === step.key;
            const canAccess = canAccessStep(step.key);
            return (
              <div
                key={step.key}
                className={`flex flex-col items-center cursor-pointer transition-opacity ${
                  canAccess ? 'opacity-100' : 'opacity-50 cursor-not-allowed'
                }`}
                onClick={() => canAccess && goToStep(step.key)}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white'
                      : canAccess
                      ? 'bg-gray-300 text-gray-700'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle className="h-6 w-6" /> : step.number}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={`text-sm font-medium ${
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-400">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const NavigationButtons = () => {
    const currentStepIndex = steps.findIndex(step => step.key === state.currentStep);
    const canGoBack = currentStepIndex > 0;
    const canGoForward = currentStepIndex < steps.length - 1 && isStepCompleted(state.currentStep);
    if (state.currentStep === 'completed') return null;
    return (
      <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
        <button
          onClick={previousStep}
          disabled={!canGoBack}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            canGoBack
              ? 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
              : 'text-gray-400 bg-gray-100 border border-gray-200 cursor-not-allowed'
          }`}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          이전 단계
        </button>
        <button
          onClick={nextStep}
          disabled={!canGoForward}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            canGoForward
              ? 'text-white bg-blue-600 hover:bg-blue-700'
              : 'text-gray-400 bg-gray-100 border border-gray-200 cursor-not-allowed'
          }`}
        >
          다음 단계
          <ChevronRight className="h-4 w-4 ml-1" />
        </button>
      </div>
    );
  };

  // Check if we're on the login page or signup page (basic step) to hide auth flow UI
  const isLoginPage = state.currentStep === 'login';
  const isDirectSignup = state.currentStep === 'basic' && state.emailData?.email;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {!isLoginPage && !isDirectSignup && (
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              MirageDefense 인증 과정
            </h1>
            <p className="text-lg text-gray-600">
              단계별 인증으로 더 많은 기능을 이용해보세요
            </p>
          </div>
        )}
        {!isLoginPage && !isDirectSignup && <ProgressBar />}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {renderStepContent()}
          {!isLoginPage && !isDirectSignup && <NavigationButtons />}
        </div>
        {!isLoginPage && !isDirectSignup && (
          <div className="mt-8 bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-blue-900 mb-2">각 단계별 혜택</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-blue-900 mb-1">이메일 확인</h4>
                <ul className="text-blue-800 space-y-0.5">
                  <li>• 샘플 피싱 메일 체험</li>
                  <li>• 기본 보안 인식 확인</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-1">기본 인증</h4>
                <ul className="text-blue-800 space-y-0.5">
                  <li>• 실제 캠페인 생성</li>
                  <li>• 임직원 교육 시작</li>
                  <li>• 기본 리포트 제공</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-1">구독 업그레이드</h4>
                <ul className="text-blue-800 space-y-0.5">
                  <li>• 고급 템플릿 이용</li>
                  <li>• 상세 분석 리포트</li>
                  <li>• 우선 지원 서비스</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const CompletedStep: React.FC = () => {
  return (
    <div className="text-center py-12">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="h-12 w-12 text-green-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4">인증 완료!</h2>
      <p className="text-lg text-gray-600 mb-8">
        모든 인증 과정이 완료되었습니다.<br />
        이제 MirageDefense의 모든 기능을 이용하실 수 있습니다.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/dashboard"
          className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          대시보드로 이동
        </Link>
        <Link
          to="/phishing/new"
          className="inline-flex items-center px-6 py-3 text-base font-medium text-blue-600 bg-white border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
        >
          새 캠페인 시작
        </Link>
      </div>
    </div>
  );
};

export default AuthFlow;