import React, { memo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuthFlow, type AuthStep } from '../../contexts/AuthFlowContext';
import EmailSignup from './EmailSignup';
import BasicAuth from './BasicAuth';
import SubscriptionUpgrade from './SubscriptionUpgrade';
import AuthFlowCompleted from './AuthFlowCompleted';

interface AuthFlowProps {
  initialStep?: AuthStep;
}

const AuthFlow: React.FC<AuthFlowProps> = ({ initialStep }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    state,
    goToStep,
    nextStep,
    setEmailData,
    setBasicAuthData,
    setSubscriptionData,
    completeFlow,
    getStepProgress,
    isStepCompleted,
    canAccessStep,
  } = useAuthFlow();

  // Sync with URL
  React.useEffect(() => {
    if (initialStep && canAccessStep(initialStep)) {
      goToStep(initialStep);
    }
  }, [initialStep, goToStep, canAccessStep]);

  // Update URL when step changes
  React.useEffect(() => {
    const stepRoutes: Record<AuthStep, string> = {
      login: '/login',
      email: '/auth/email',
      basic: '/auth/basic',
      subscription: '/auth/subscription',
      completed: '/auth/completed',
    };

    const targetRoute = stepRoutes[state.currentStep];
    if (location.pathname !== targetRoute) {
      navigate(targetRoute, { replace: true });
    }
  }, [state.currentStep, navigate, location.pathname]);

  // Step configurations
  const steps = [
    {
      id: 'email' as AuthStep,
      title: '이메일 가입',
      description: '30초만에 피싱 테스트',
      number: 1,
    },
    {
      id: 'basic' as AuthStep,
      title: '신뢰성 인증',
      description: '조직 확인',
      number: 2,
    },
    {
      id: 'subscription' as AuthStep,
      title: '정식 구독',
      description: '모든 기능 활성화',
      number: 3,
    },
  ];

  // Event handlers
  const handleEmailSuccess = useCallback((data: { email: string; sampleId: string }) => {
    setEmailData({
      email: data.email,
      sampleId: data.sampleId,
      timestamp: new Date().toISOString(),
    });
  }, [setEmailData]);

  const handleEmailNext = useCallback(() => {
    nextStep();
  }, [nextStep]);

  const handleBasicAuthSuccess = useCallback((data: { method: string; isVip?: boolean }) => {
    setBasicAuthData({
      method: data.method as any,
      isVip: data.isVip || false,
      timestamp: new Date().toISOString(),
    });
  }, [setBasicAuthData]);

  const handleBasicAuthNext = useCallback(() => {
    nextStep();
  }, [nextStep]);

  const handleSubscriptionSuccess = useCallback((data: { plan: string; subscriptionId: string }) => {
    setSubscriptionData({
      plan: data.plan,
      subscriptionId: data.subscriptionId,
      amount: 0, // Will be filled by API
      isVip: state.basicAuthData?.isVip || false,
      timestamp: new Date().toISOString(),
    });
    completeFlow();
  }, [setSubscriptionData, completeFlow, state.basicAuthData]);

  // Back navigation
  const handleBack = useCallback(() => {
    if (state.currentStep === 'email') {
      navigate('/');
    } else if (state.currentStep === 'basic') {
      goToStep('email');
    } else if (state.currentStep === 'subscription') {
      goToStep('basic');
    }
  }, [state.currentStep, navigate, goToStep]);

  // Render progress bar
  const renderProgressBar = () => {
    if (state.currentStep === 'completed') {
      return null; // Hide progress bar on completion
    }

    return (
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Back Button */}
          <button
            onClick={handleBack}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            이전
          </button>

          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const isActive = state.currentStep === step.id;
              const isCompleted = isStepCompleted(step.id);
              const isAccessible = canAccessStep(step.id);

              return (
                <div key={step.id} className="flex items-center flex-1">
                  {/* Step Circle */}
                  <div
                    className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                      isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : isActive
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : isAccessible
                        ? 'border-gray-300 text-gray-500 hover:border-blue-300 cursor-pointer'
                        : 'border-gray-200 text-gray-300'
                    }`}
                    onClick={() => isAccessible && goToStep(step.id)}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <span className="text-sm font-medium">{step.number}</span>
                    )}
                  </div>

                  {/* Step Info */}
                  <div className="ml-4 flex-1">
                    <h3
                      className={`text-sm font-medium transition-colors ${
                        isActive
                          ? 'text-blue-600'
                          : isCompleted
                          ? 'text-green-600'
                          : isAccessible
                          ? 'text-gray-900'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`text-xs transition-colors ${
                        isActive || isCompleted
                          ? 'text-gray-600'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>

                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-4 transition-colors ${
                        isStepCompleted(steps[index + 1].id)
                          ? 'bg-green-500'
                          : isCompleted
                          ? 'bg-blue-500'
                          : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Overall Progress */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>전체 진행률</span>
              <span>{getStepProgress()}% 완료</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${getStepProgress()}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render current step
  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 'email':
        return (
          <EmailSignup
            onSuccess={handleEmailSuccess}
            onNext={handleEmailNext}
          />
        );

      case 'basic':
        return (
          <BasicAuth
            onSuccess={handleBasicAuthSuccess}
            onNext={handleBasicAuthNext}
          />
        );

      case 'subscription':
        return (
          <SubscriptionUpgrade
            isVip={state.basicAuthData?.isVip}
            onSuccess={handleSubscriptionSuccess}
          />
        );

      case 'completed':
        return (
          <AuthFlowCompleted
            emailData={state.emailData}
            basicAuthData={state.basicAuthData}
            subscriptionData={state.subscriptionData}
            userTier={state.userTier}
            unlockedFeatures={state.unlockedFeatures}
          />
        );

      default:
        return (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                알 수 없는 단계입니다
              </h2>
              <p className="text-gray-600 mb-4">
                문제가 발생했습니다. 처음부터 다시 시작해주세요.
              </p>
              <button
                onClick={() => goToStep('email')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                처음으로 돌아가기
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderProgressBar()}
      {renderCurrentStep()}
    </div>
  );
};

export default memo(AuthFlow);