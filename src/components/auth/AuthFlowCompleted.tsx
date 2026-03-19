import React, { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, Crown, Users, Mail, Shield, BarChart3,
  ArrowRight, Star, Gift, Zap, Award
} from 'lucide-react';
import {
  type EmailSignupData,
  type BasicAuthData,
  type SubscriptionData,
  type UserTier
} from '../../contexts/AuthFlowContext';
import { useNotification } from '../../contexts/NotificationContext';

interface AuthFlowCompletedProps {
  emailData?: EmailSignupData;
  basicAuthData?: BasicAuthData;
  subscriptionData?: SubscriptionData;
  userTier: UserTier;
  unlockedFeatures: string[];
}

const AuthFlowCompleted: React.FC<AuthFlowCompletedProps> = ({
  emailData,
  basicAuthData,
  subscriptionData,
  userTier,
  unlockedFeatures,
}) => {
  const navigate = useNavigate();
  const { success } = useNotification();

  const handleGoToDashboard = useCallback(() => {
    success('환영합니다! 대시보드에서 모든 기능을 이용해보세요.');
    navigate('/dashboard');
  }, [navigate, success]);

  const getTierInfo = () => {
    switch (userTier) {
      case 'basic':
        return {
          title: 'Basic 회원',
          description: '3명까지 피싱 훈련 가능',
          color: 'blue',
          icon: Shield,
        };
      case 'premium':
        return {
          title: 'Premium 회원',
          description: '모든 기능 이용 가능',
          color: 'purple',
          icon: Crown,
        };
      default:
        return {
          title: 'Free 회원',
          description: '샘플 피싱 테스트 완료',
          color: 'gray',
          icon: Mail,
        };
    }
  };

  const getFeatureList = () => {
    const featureDescriptions: Record<string, { title: string; description: string; icon: any }> = {
      sample_phishing: {
        title: '샘플 피싱 테스트',
        description: '개인 이메일로 피싱 시뮬레이션 체험',
        icon: Mail,
      },
      employee_training_3: {
        title: '3명 직원 훈련',
        description: '실제 직원들에게 피싱 메일 발송',
        icon: Users,
      },
      basic_templates: {
        title: '기본 템플릿',
        description: '전문가가 제작한 피싱 템플릿 3개',
        icon: Shield,
      },
      basic_reports: {
        title: '기본 리포트',
        description: '클릭률 및 취약 직원 분석',
        icon: BarChart3,
      },
      vip_discount: {
        title: 'VIP 할인 혜택',
        description: '정식 구독 시 25% 할인',
        icon: Gift,
      },
      priority_support: {
        title: '우선 고객 지원',
        description: '빠른 응답 및 전담 지원',
        icon: Star,
      },
      unlimited_employees: {
        title: '무제한 직원 훈련',
        description: '조직 전체 보안 교육',
        icon: Users,
      },
      all_templates: {
        title: '전체 템플릿',
        description: '25개 전문 피싱 템플릿',
        icon: Shield,
      },
      advanced_reports: {
        title: '고급 분석 리포트',
        description: '상세한 취약성 분석 및 개선 방안',
        icon: BarChart3,
      },
      real_time_alerts: {
        title: '실시간 알림',
        description: '위험 상황 즉시 알림',
        icon: Zap,
      },
      custom_training: {
        title: '맞춤형 훈련',
        description: 'AI 기반 개인화 교육',
        icon: Award,
      },
      api_access: {
        title: 'API 연동',
        description: '기존 시스템과 연동',
        icon: Zap,
      },
    };

    return unlockedFeatures
      .map(feature => featureDescriptions[feature])
      .filter(Boolean);
  };

  const tierInfo = getTierInfo();
  const TierIcon = tierInfo.icon;
  const features = getFeatureList();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 인증이 완료되었습니다!
          </h1>
          <p className="text-lg text-gray-600">
            MirageDefense에 오신 것을 환영합니다. 이제 조직의 보안을 강화해보세요.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* User Status */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-6">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                tierInfo.color === 'purple' ? 'bg-purple-100' :
                tierInfo.color === 'blue' ? 'bg-blue-100' : 'bg-gray-100'
              }`}>
                <TierIcon className={`w-6 h-6 ${
                  tierInfo.color === 'purple' ? 'text-purple-600' :
                  tierInfo.color === 'blue' ? 'text-blue-600' : 'text-gray-600'
                }`} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {tierInfo.title}
                </h2>
                <p className="text-gray-600">
                  {tierInfo.description}
                </p>
              </div>
            </div>

            {/* Journey Summary */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">완료한 단계:</h3>

              {emailData && (
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      이메일 가입
                    </p>
                    <p className="text-xs text-gray-600">
                      {emailData.email}
                    </p>
                  </div>
                </div>
              )}

              {basicAuthData && (
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      신뢰성 인증
                    </p>
                    <p className="text-xs text-gray-600">
                      {basicAuthData.method === 'company_email' && '회사 이메일 인증'}
                      {basicAuthData.method === 'dns' && 'DNS 도메인 인증'}
                      {basicAuthData.method === 'corporate_card' && '법인카드 인증'}
                      {basicAuthData.method === 'personal_card' && '개인카드 인증'}
                      {basicAuthData.isVip && ' (VIP)'}
                    </p>
                  </div>
                </div>
              )}

              {subscriptionData && (
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      정식 구독
                    </p>
                    <p className="text-xs text-gray-600">
                      {subscriptionData.plan === 'basic' && '베이직 플랜'}
                      {subscriptionData.plan === 'standard' && '스탠다드 플랜'}
                      {subscriptionData.plan === 'premium' && '프리미엄 플랜'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* VIP Benefits */}
            {basicAuthData?.isVip && (
              <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                <div className="flex items-center mb-2">
                  <Star className="w-5 h-5 text-purple-600 mr-2" />
                  <h4 className="font-medium text-purple-900">VIP 고객 혜택</h4>
                </div>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• 정식 구독 시 25% 할인</li>
                  <li>• 우선 고객 지원</li>
                  <li>• 고급 분석 리포트</li>
                </ul>
              </div>
            )}
          </div>

          {/* Available Features */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              이용 가능한 기능
            </h2>

            <div className="space-y-3">
              {features.map((feature, index) => {
                const FeatureIcon = feature.icon;
                return (
                  <div key={index} className="flex items-start p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                      <FeatureIcon className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-green-900">
                        {feature.title}
                      </h4>
                      <p className="text-sm text-green-700">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {userTier === 'basic' && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">
                  더 많은 기능이 필요하세요?
                </h4>
                <p className="text-sm text-blue-800 mb-3">
                  프리미엄 플랜으로 업그레이드하여 무제한 직원 훈련과 고급 기능을 이용해보세요.
                </p>
                <button
                  onClick={() => navigate('/auth/subscription')}
                  className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  업그레이드 하기
                </button>
              </div>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-12 text-center">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              이제 시작해볼까요?
            </h2>
            <p className="text-gray-600 mb-6">
              대시보드에서 피싱 훈련을 설정하고 조직의 보안 수준을 확인해보세요.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleGoToDashboard}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center"
              >
                대시보드로 이동
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>

              <button
                onClick={() => window.open('/help', '_blank')}
                className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                사용법 보기
              </button>
            </div>

            {/* Quick Tips */}
            <div className="mt-8 bg-gray-50 rounded-lg p-6">
              <h3 className="font-medium text-gray-900 mb-4">💡 시작하기 전 팁</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
                <div className="text-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="font-medium">직원 목록 준비</p>
                  <p>훈련할 직원들의 이메일 주소를 미리 준비해주세요.</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Shield className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="font-medium">템플릿 선택</p>
                  <p>조직에 적합한 피싱 시나리오를 선택하세요.</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <BarChart3 className="w-4 h-4 text-purple-600" />
                  </div>
                  <p className="font-medium">결과 분석</p>
                  <p>훈련 후 상세한 보고서를 확인하세요.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(AuthFlowCompleted);