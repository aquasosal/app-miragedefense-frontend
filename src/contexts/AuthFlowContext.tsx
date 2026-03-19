import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { useNotification } from './NotificationContext';

// Auth flow types
export type AuthStep = 'login' | 'email' | 'basic' | 'subscription' | 'completed';
export type UserTier = 'free' | 'basic' | 'premium';
export type AuthMethod = 'company_email' | 'dns' | 'corporate_card' | 'personal_card';

// User data interfaces
interface LoginData {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

interface EmailSignupData {
  email: string;
  sampleId: string;
  clickTracked?: boolean;
  timestamp: string;
}

interface BasicAuthData {
  method: AuthMethod;
  isVip: boolean;
  verificationData?: any;
  timestamp: string;
}

interface SubscriptionData {
  plan: string;
  subscriptionId: string;
  amount: number;
  isVip: boolean;
  timestamp: string;
}

interface CompletedAuthData {
  completedAt: string;
  finalTier: UserTier;
  subscriptionActive: boolean;
}

// Auth flow state interface
interface AuthFlowState {
  currentStep: AuthStep;
  userTier: UserTier;
  completedSteps: AuthStep[];

  // Step data
  loginData?: LoginData;
  emailData?: EmailSignupData;
  basicAuthData?: BasicAuthData;
  subscriptionData?: SubscriptionData;
  completedData?: CompletedAuthData;

  // Progress tracking
  startedAt?: string;
  lastUpdated?: string;

  // Features unlocked
  unlockedFeatures: string[];

  // Errors and status
  errors: Record<string, string>;
  isLoading: boolean;
}

// Context interface
interface AuthFlowContextType {
  // State
  state: AuthFlowState;

  // Step management
  goToStep: (step: AuthStep) => void;
  nextStep: () => void;
  previousStep: () => void;

  // Data management
  setLoginData: (data: LoginData) => void;
  setEmailData: (data: EmailSignupData) => void;
  setBasicAuthData: (data: BasicAuthData) => void;
  setSubscriptionData: (data: SubscriptionData) => void;
  completeFlow: () => void;

  // Utility functions
  canAccessStep: (step: AuthStep) => boolean;
  getStepProgress: () => number;
  isStepCompleted: (step: AuthStep) => boolean;
  hasFeature: (feature: string) => boolean;

  // Reset and persistence
  resetFlow: () => void;
  saveProgress: () => void;
  loadProgress: () => void;

  // Error handling
  setError: (step: string, error: string) => void;
  clearError: (step: string) => void;
  clearAllErrors: () => void;
}

// Initial state
const initialState: AuthFlowState = {
  currentStep: 'email',
  userTier: 'free',
  completedSteps: [],
  unlockedFeatures: [],
  errors: {},
  isLoading: false,
};

// Storage key
const STORAGE_KEY = 'miragedefense_auth_flow';

// Create context
const AuthFlowContext = createContext<AuthFlowContextType | undefined>(undefined);

// Provider component
export const AuthFlowProvider: React.FC<{ children: ReactNode; initialEmail?: string }> = ({ children, initialEmail }) => {
  const [state, setState] = useState<AuthFlowState>(initialState);
  const { info, success } = useNotification();

  // Load saved progress on mount, but skip if initialEmail is provided (coming from verification)
  useEffect(() => {
    if (!initialEmail) {
      loadProgress();
    }
  }, []);

  // Set initial email if provided (from email verification redirect)
  useEffect(() => {
    if (initialEmail) {
      console.log('🔧 Setting initial email:', initialEmail);
      setState(prev => ({
        ...prev,
        currentStep: 'basic', // Go directly to signup step
        emailData: {
          email: initialEmail,
          sampleId: 'from-verification',
          timestamp: new Date().toISOString(),
        },
        completedSteps: ['email'], // Mark email step as completed
      }));
    }
  }, [initialEmail]);

  // Save progress whenever state changes
  useEffect(() => {
    if (state.currentStep !== 'email' || state.completedSteps.length > 0) {
      saveProgress();
    }
  }, [state]);

  // Step navigation
  const goToStep = useCallback((step: AuthStep) => {
    // Login and email steps are always accessible
    if (step === 'login' || step === 'email') {
      setState(prev => ({
        ...prev,
        currentStep: step,
        lastUpdated: new Date().toISOString(),
      }));
      return;
    }

    // For other steps, check access based on current state
    setState(prev => {
      const steps: AuthStep[] = ['email', 'basic', 'subscription', 'completed'];
      const stepIndex = steps.indexOf(step);
      const currentIndex = steps.indexOf(prev.currentStep);

      // Can always go back to completed steps
      if (prev.completedSteps.includes(step)) {
        return {
          ...prev,
          currentStep: step,
          lastUpdated: new Date().toISOString(),
        };
      }

      // Can only access next step if current step is completed
      if (stepIndex === currentIndex + 1 && prev.completedSteps.includes(prev.currentStep)) {
        return {
          ...prev,
          currentStep: step,
          lastUpdated: new Date().toISOString(),
        };
      }

      // Can access current step
      if (stepIndex <= currentIndex) {
        return {
          ...prev,
          currentStep: step,
          lastUpdated: new Date().toISOString(),
        };
      }

      // Cannot access - show info message and don't change state
      info(`${getStepName(step)} 단계는 이전 단계를 완료한 후 접근할 수 있습니다.`);
      return prev;
    });
  }, [info]);

  const nextStep = useCallback(() => {
    const steps: AuthStep[] = ['email', 'basic', 'subscription', 'completed'];
    const currentIndex = steps.indexOf(state.currentStep);

    if (currentIndex < steps.length - 1) {
      const nextStepValue = steps[currentIndex + 1];
      goToStep(nextStepValue);
    }
  }, [state.currentStep, goToStep]);

  const previousStep = useCallback(() => {
    const steps: AuthStep[] = ['email', 'basic', 'subscription', 'completed'];
    const currentIndex = steps.indexOf(state.currentStep);

    if (currentIndex > 0) {
      const previousStepValue = steps[currentIndex - 1];
      goToStep(previousStepValue);
    }
  }, [state.currentStep, goToStep]);

  // Data setters
  const setLoginData = useCallback((data: LoginData) => {
    localStorage.setItem('auth_token', data.token);
    setState(prev => ({
      ...prev,
      loginData: data,
      userTier: 'basic', // Or determine from user data
      currentStep: 'completed',
      completedSteps: ['login', 'completed'],
      unlockedFeatures: ['dashboard_access'],
      startedAt: prev.startedAt || new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    }));
    success(`${data.user.name}님, 환영합니다!`);
  }, [success]);

  const setEmailData = useCallback((data: EmailSignupData) => {
    setState(prev => ({
      ...prev,
      emailData: data,
      completedSteps: [...new Set([...prev.completedSteps, 'email' as AuthStep])],
      unlockedFeatures: ['sample_phishing'],
      startedAt: prev.startedAt || new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    }));

    success('이메일 가입이 완료되었습니다!');
  }, [success]);

  const setBasicAuthData = useCallback((data: BasicAuthData) => {
    const newTier: UserTier = 'basic';
    const newFeatures = [
      'sample_phishing',
      'employee_training_3',
      'basic_templates',
      'basic_reports'
    ];

    if (data.isVip) {
      newFeatures.push('vip_discount', 'priority_support');
    }

    setState(prev => ({
      ...prev,
      basicAuthData: data,
      userTier: newTier,
      completedSteps: [...new Set([...prev.completedSteps, 'basic' as AuthStep])],
      unlockedFeatures: newFeatures,
      lastUpdated: new Date().toISOString(),
    }));

    success(`${getAuthMethodName(data.method)} 인증이 완료되었습니다!${data.isVip ? ' VIP 혜택이 적용됩니다.' : ''}`);
  }, [success]);

  const setSubscriptionData = useCallback((data: SubscriptionData) => {
    const newTier: UserTier = 'premium';
    const newFeatures = [
      'unlimited_employees',
      'all_templates',
      'advanced_reports',
      'real_time_alerts',
      'priority_support',
      'custom_training',
      'api_access'
    ];

    setState(prev => ({
      ...prev,
      subscriptionData: data,
      userTier: newTier,
      completedSteps: [...new Set([...prev.completedSteps, 'subscription' as AuthStep])],
      unlockedFeatures: newFeatures,
      lastUpdated: new Date().toISOString(),
    }));

    success(`${getPlanName(data.plan)} 플랜 구독이 완료되었습니다!`);
  }, [success]);

  const completeFlow = useCallback(() => {
    const completedData: CompletedAuthData = {
      completedAt: new Date().toISOString(),
      finalTier: state.userTier,
      subscriptionActive: !!state.subscriptionData,
    };

    setState(prev => ({
      ...prev,
      currentStep: 'completed',
      completedSteps: [...new Set([...prev.completedSteps, 'completed' as AuthStep])],
      completedData,
      lastUpdated: new Date().toISOString(),
    }));

    success('모든 인증 과정이 완료되었습니다! 대시보드를 이용해보세요.');
  }, [state.userTier, state.subscriptionData, success]);

  // Utility functions
  const canAccessStep = useCallback((step: AuthStep): boolean => {
    if (step === 'login' || step === 'email') return true;

    const steps: AuthStep[] = ['email', 'basic', 'subscription', 'completed'];
    const stepIndex = steps.indexOf(step);
    const currentIndex = steps.indexOf(state.currentStep);

    // Can always go back to completed steps
    if (state.completedSteps.includes(step)) {
      return true;
    }

    // Can only access next step if current step is completed
    if (stepIndex === currentIndex + 1) {
      return state.completedSteps.includes(state.currentStep);
    }

    // Can access current step
    return stepIndex <= currentIndex;
  }, [state.currentStep, state.completedSteps]);

  const getStepProgress = useCallback((): number => {
    if (state.completedSteps.includes('login')) return 100;
    const totalSteps = 4; // email, basic, subscription, completed
    const completedCount = state.completedSteps.length;
    return Math.round((completedCount / totalSteps) * 100);
  }, [state.completedSteps]);

  const isStepCompleted = useCallback((step: AuthStep): boolean => {
    return state.completedSteps.includes(step);
  }, [state.completedSteps]);

  const hasFeature = useCallback((feature: string): boolean => {
    return state.unlockedFeatures.includes(feature);
  }, [state.unlockedFeatures]);

  // Error handling
  const setError = useCallback((step: string, error: string) => {
    setState(prev => ({
      ...prev,
      errors: { ...prev.errors, [step]: error },
    }));
  }, []);

  const clearError = useCallback((step: string) => {
    setState(prev => {
      const { [step]: removed, ...remainingErrors } = prev.errors;
      return {
        ...prev,
        errors: remainingErrors,
      };
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setState(prev => ({
      ...prev,
      errors: {},
    }));
  }, []);

  // Persistence
  const saveProgress = useCallback(() => {
    try {
      const dataToSave = {
        ...state,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Failed to save auth flow progress:', error);
    }
  }, [state]);

  const loadProgress = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);

        // Validate data structure
        if (data.currentStep && data.userTier !== undefined) {
          setState(data);
          return;
        }
      }
    } catch (error) {
      console.error('Failed to load auth flow progress:', error);
    }

    // Reset to initial state if loading fails
    setState(initialState);
  }, []);

  const resetFlow = useCallback(() => {
    setState(initialState);
    localStorage.removeItem(STORAGE_KEY);
    info('인증 플로우가 초기화되었습니다.');
  }, [info]);

  // Context value
  const contextValue: AuthFlowContextType = {
    state,
    goToStep,
    nextStep,
    previousStep,
    setLoginData,
    setEmailData,
    setBasicAuthData,
    setSubscriptionData,
    completeFlow,
    canAccessStep,
    getStepProgress,
    isStepCompleted,
    hasFeature,
    resetFlow,
    saveProgress,
    loadProgress,
    setError,
    clearError,
    clearAllErrors,
  };

  return (
    <AuthFlowContext.Provider value={contextValue}>
      {children}
    </AuthFlowContext.Provider>
  );
};

// Custom hook
export const useAuthFlow = (): AuthFlowContextType => {
  const context = useContext(AuthFlowContext);

  if (!context) {
    throw new Error('useAuthFlow must be used within an AuthFlowProvider');
  }

  return context;
};

// Utility functions
function getStepName(step: AuthStep): string {
  const stepNames: Record<AuthStep, string> = {
    login: '로그인',
    email: '이메일 가입',
    basic: '기본 인증',
    subscription: '구독 가입',
    completed: '완료',
  };
  return stepNames[step];
}

function getAuthMethodName(method: AuthMethod): string {
  const methodNames: Record<AuthMethod, string> = {
    'company_email': '회사 이메일',
    'dns': 'DNS 도메인',
    'corporate_card': '법인카드',
    'personal_card': '개인카드',
  };
  return methodNames[method];
}

function getPlanName(plan: string): string {
  const planNames: Record<string, string> = {
    basic: '베이직',
    standard: '스탠다드',
    premium: '프리미엄',
  };
  return planNames[plan] || plan;
}

// Export types
export type {
  AuthFlowState,
  EmailSignupData,
  BasicAuthData,
  SubscriptionData,
  CompletedAuthData,
  AuthFlowContextType,
};