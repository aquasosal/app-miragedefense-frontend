import { useState } from 'react';
import { User, Lock, Bell, CreditCard, Save, Eye, EyeOff, Globe, Copy, CheckCircle, Loader } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { apiClient, makeApiCall, API_ENDPOINTS } from '../config/api';

type TabType = 'profile' | 'security' | 'subscription' | 'notifications' | 'domain';

const AccountSettings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Profile state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    company: user?.company || '',
  });

  // Password state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Notification state
  const [notifications, setNotifications] = useState({
    campaignComplete: true,
    weeklyReport: true,
    securityAlerts: true,
  });

  // Domain verification state
  const [verificationMethod, setVerificationMethod] = useState<'dns' | 'email'>('dns');
  const [domainData, setDomainData] = useState({
    domain: '',
  });
  const [emailData, setEmailData] = useState({
    email: '',
    domain: '',
  });
  const [dnsRecord, setDnsRecord] = useState<{
    type: string;
    name: string;
    value: string;
  } | null>(null);
  const [dnsVerifying, setDnsVerifying] = useState(false);
  const [dnsVerified, setDnsVerified] = useState(false);
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const tabs = [
    { id: 'profile' as TabType, label: '프로필', icon: User },
    { id: 'security' as TabType, label: '보안', icon: Lock },
    { id: 'subscription' as TabType, label: '구독 관리', icon: CreditCard },
    { id: 'notifications' as TabType, label: '알림 설정', icon: Bell },
    { id: 'domain' as TabType, label: '도메인 인증', icon: Globe },
  ];

  const handleProfileUpdate = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await apiClient.updateProfile(profileData);
      if (response.success) {
        setMessage({ type: 'success', text: '프로필이 성공적으로 업데이트되었습니다.' });
      } else {
        setMessage({ type: 'error', text: response.error || '프로필 업데이트에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '프로필 업데이트 중 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: '새 비밀번호가 일치하지 않습니다.' });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage({ type: 'error', text: '비밀번호는 최소 8자 이상이어야 합니다.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await apiClient.changePassword({
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      if (response.success) {
        setMessage({ type: 'success', text: '비밀번호가 성공적으로 변경되었습니다.' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setMessage({ type: 'error', text: response.error || '비밀번호 변경에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '비밀번호 변경 중 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationUpdate = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await apiClient.updateNotifications(notifications);
      if (response.success) {
        setMessage({ type: 'success', text: '알림 설정이 저장되었습니다.' });
      } else {
        setMessage({ type: 'error', text: response.error || '알림 설정 저장에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '알림 설정 저장 중 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDNSRecord = async () => {
    if (!domainData.domain) {
      setMessage({ type: 'error', text: '도메인을 입력해주세요.' });
      return;
    }

    setDnsVerifying(true);
    setMessage(null);

    try {
      const response = await makeApiCall(API_ENDPOINTS.AUTH.DNS_VERIFY, {
        method: 'POST',
        body: { domain: domainData.domain },
        requireAuth: false,
      });

      if (response.success && response.data && response.data.dns_record) {
        setDnsRecord(response.data.dns_record);
        setMessage({ type: 'success', text: 'DNS 레코드가 생성되었습니다. 도메인 설정에 추가해주세요.' });
      } else {
        setMessage({ type: 'error', text: response.error || 'DNS 레코드 생성에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'DNS 레코드 생성 중 오류가 발생했습니다.' });
    } finally {
      setDnsVerifying(false);
    }
  };

  const handleVerifyDNSRecord = async () => {
    if (!domainData.domain) {
      setMessage({ type: 'error', text: '도메인을 입력해주세요.' });
      return;
    }

    setDnsVerifying(true);
    setMessage(null);

    try {
      const response = await makeApiCall(API_ENDPOINTS.AUTH.DNS_VERIFY_STATUS, {
        method: 'POST',
        body: { domain: domainData.domain },
        requireAuth: true,
      });

      if (response.success && response.data && response.data.verified) {
        setDnsVerified(true);
        setMessage({ type: 'success', text: '도메인 인증이 성공적으로 완료되었습니다!' });
      } else {
        setMessage({ type: 'error', text: 'DNS 레코드를 찾을 수 없습니다. 설정 후 최대 24시간이 소요될 수 있습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'DNS 검증 중 오류가 발생했습니다.' });
    } finally {
      setDnsVerifying(false);
    }
  };

  const handleEmailVerification = async () => {
    if (!emailData.email || !emailData.domain) {
      setMessage({ type: 'error', text: '이메일과 도메인을 모두 입력해주세요.' });
      return;
    }

    setEmailVerifying(true);
    setMessage(null);

    try {
      const response = await makeApiCall(API_ENDPOINTS.AUTH.COMPANY_EMAIL, {
        method: 'POST',
        body: {
          email: emailData.email,
          company_domain: emailData.domain,
        },
        requireAuth: false,
      });

      if (response.success) {
        setEmailSent(true);
        setMessage({ type: 'success', text: '인증 이메일이 발송되었습니다. 이메일을 확인해주세요.' });
      } else {
        setMessage({ type: 'error', text: response.error || '이메일 발송에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '이메일 인증 요청 중 오류가 발생했습니다.' });
    } finally {
      setEmailVerifying(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage({ type: 'success', text: '클립보드에 복사되었습니다.' });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">프로필 정보</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이메일
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <p className="mt-1 text-sm text-gray-500">이메일은 변경할 수 없습니다.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이름
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="이름을 입력하세요"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    회사명
                  </label>
                  <input
                    type="text"
                    value={profileData.company}
                    onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="회사명을 입력하세요"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    user?.emailVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user?.emailVerified ? '✓ 이메일 인증 완료' : '⚠ 이메일 미인증'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleProfileUpdate}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? '저장 중...' : '변경사항 저장'}</span>
              </button>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">비밀번호 변경</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    현재 비밀번호
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                      placeholder="현재 비밀번호"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    새 비밀번호
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                      placeholder="새 비밀번호 (최소 8자)"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    새 비밀번호 확인
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                      placeholder="새 비밀번호 확인"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handlePasswordChange}
                disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Lock className="h-4 w-4" />
                <span>{loading ? '변경 중...' : '비밀번호 변경'}</span>
              </button>
            </div>
          </div>
        );

      case 'subscription':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">구독 정보</h3>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">
                      {user?.subscriptionTier === 'enterprise' ? '엔터프라이즈' :
                       user?.subscriptionTier === 'professional' ? '프로페셔널' :
                       user?.subscriptionTier === 'basic' ? '베이직' : '무료'}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">현재 플랜</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      {user?.subscriptionTier === 'enterprise' ? '무제한' : `${user?.emailQuota || 0}건`}
                    </p>
                    <p className="text-sm text-gray-600">월 이메일 발송</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>사용량</span>
                    <span>{user?.emailUsed || 0} / {user?.emailQuota === 999999 ? '무제한' : user?.emailQuota || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{
                        width: user?.emailQuota === 999999
                          ? '0%'
                          : `${Math.min(((user?.emailUsed || 0) / (user?.emailQuota || 1)) * 100, 100)}%`
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-yellow-800">
                  💡 더 많은 이메일 발송이 필요하신가요? 플랜을 업그레이드하세요.
                </p>
              </div>

              <button
                onClick={() => window.location.href = '/upgrade'}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 font-medium"
              >
                플랜 업그레이드
              </button>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">알림 설정</h3>
              <p className="text-sm text-gray-600 mb-6">
                받고 싶은 알림을 선택하세요.
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">캠페인 완료 알림</h4>
                    <p className="text-sm text-gray-600">피싱 훈련 캠페인이 완료되면 이메일로 알림을 받습니다.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.campaignComplete}
                      onChange={(e) => setNotifications({ ...notifications, campaignComplete: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">주간 리포트</h4>
                    <p className="text-sm text-gray-600">매주 월요일 보안 인식 현황 리포트를 받습니다.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.weeklyReport}
                      onChange={(e) => setNotifications({ ...notifications, weeklyReport: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">보안 경고</h4>
                    <p className="text-sm text-gray-600">중요한 보안 이벤트나 이상 활동 감지 시 즉시 알림을 받습니다.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.securityAlerts}
                      onChange={(e) => setNotifications({ ...notifications, securityAlerts: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNotificationUpdate}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? '저장 중...' : '설정 저장'}</span>
              </button>
            </div>
          </div>
        );

      case 'domain':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">도메인 인증</h3>
              <p className="text-sm text-gray-600 mb-6">
                DNS 레코드 또는 회사 이메일을 통해 도메인 소유권을 인증하세요.
              </p>

              {/* 인증 방식 선택 */}
              <div className="mb-6">
                <div className="flex space-x-4 border-b border-gray-200">
                  <button
                    onClick={() => setVerificationMethod('dns')}
                    className={`pb-3 px-4 font-medium text-sm transition-colors border-b-2 ${
                      verificationMethod === 'dns'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4" />
                      <span>DNS 인증</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setVerificationMethod('email')}
                    className={`pb-3 px-4 font-medium text-sm transition-colors border-b-2 ${
                      verificationMethod === 'email'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>이메일 인증</span>
                    </div>
                  </button>
                </div>
              </div>

              {verificationMethod === 'dns' ? (
                dnsVerified ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-green-900 mb-2">도메인 인증 완료!</h4>
                  <p className="text-green-700">
                    <strong>{domainData.domain}</strong> 도메인이 성공적으로 인증되었습니다.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      도메인
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={domainData.domain}
                        onChange={(e) => setDomainData({ domain: e.target.value })}
                        placeholder="example.com"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={handleGenerateDNSRecord}
                        disabled={!domainData.domain || dnsVerifying}
                        className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {dnsVerifying ? (
                          <>
                            <Loader className="h-4 w-4 animate-spin" />
                            <span>생성 중...</span>
                          </>
                        ) : (
                          <>
                            <Globe className="h-4 w-4" />
                            <span>DNS 레코드 생성</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                      도메인 예시: company.com (www 제외)
                    </p>
                  </div>

                  {dnsRecord && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                      <h4 className="text-sm font-semibold text-yellow-900 mb-4 flex items-center">
                        <Globe className="h-5 w-5 mr-2" />
                        DNS 레코드를 도메인 설정에 추가하세요
                      </h4>

                      <div className="space-y-3 bg-white rounded-lg p-4">
                        <div className="grid grid-cols-3 gap-4 items-center">
                          <span className="text-sm font-medium text-gray-700">타입:</span>
                          <code className="col-span-2 bg-gray-100 px-3 py-2 rounded text-sm font-mono">
                            {dnsRecord.type}
                          </code>
                          <button
                            onClick={() => copyToClipboard(dnsRecord.type)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-4 items-center">
                          <span className="text-sm font-medium text-gray-700">이름:</span>
                          <code className="col-span-2 bg-gray-100 px-3 py-2 rounded text-sm font-mono break-all">
                            {dnsRecord.name}
                          </code>
                          <button
                            onClick={() => copyToClipboard(dnsRecord.name)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-4 items-center">
                          <span className="text-sm font-medium text-gray-700">값:</span>
                          <code className="col-span-2 bg-gray-100 px-3 py-2 rounded text-sm font-mono break-all">
                            {dnsRecord.value}
                          </code>
                          <button
                            onClick={() => copyToClipboard(dnsRecord.value)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <p className="text-xs text-yellow-700">
                          ⚠️ DNS 설정 전파까지 최대 24시간이 소요될 수 있습니다.
                        </p>
                        <p className="text-xs text-yellow-700">
                          💡 도메인 관리 페이지(예: GoDaddy, Cloudflare, Gabia)에서 위 DNS 레코드를 추가하세요.
                        </p>
                      </div>

                      <div className="mt-6 flex justify-center">
                        <button
                          onClick={handleVerifyDNSRecord}
                          disabled={dnsVerifying}
                          className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          {dnsVerifying ? (
                            <>
                              <Loader className="h-4 w-4 animate-spin" />
                              <span>검증 중...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-4 w-4" />
                              <span>도메인 인증 확인</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )
              ) : (
                // 이메일 인증 UI
                emailSent ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                    <CheckCircle className="h-16 w-16 text-blue-500 mx-auto mb-4" />
                    <h4 className="text-xl font-semibold text-blue-900 mb-2">인증 이메일 발송 완료!</h4>
                    <p className="text-blue-700 mb-2">
                      <strong>{emailData.email}</strong>로 인증 이메일이 발송되었습니다.
                    </p>
                    <p className="text-sm text-blue-600">
                      이메일을 확인하고 인증 링크를 클릭해주세요.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                      <h4 className="text-sm font-semibold text-blue-900 mb-2">이메일 인증이란?</h4>
                      <p className="text-sm text-blue-700">
                        회사 도메인 이메일로 인증 메일을 받아 도메인 소유권을 간편하게 확인할 수 있습니다.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          회사 이메일
                        </label>
                        <input
                          type="email"
                          value={emailData.email}
                          onChange={(e) => setEmailData({ ...emailData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <p className="mt-1 text-sm text-gray-500">
                          회사 도메인의 이메일 주소를 입력하세요.
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          회사 도메인
                        </label>
                        <input
                          type="text"
                          value={emailData.domain}
                          onChange={(e) => setEmailData({ ...emailData, domain: e.target.value })}
                          placeholder="company.com"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <p className="mt-1 text-sm text-gray-500">
                          인증하려는 도메인을 입력하세요 (예: company.com)
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-center">
                      <button
                        onClick={handleEmailVerification}
                        disabled={!emailData.email || !emailData.domain || emailVerifying}
                        className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {emailVerifying ? (
                          <>
                            <Loader className="h-4 w-4 animate-spin" />
                            <span>발송 중...</span>
                          </>
                        ) : (
                          <>
                            <User className="h-4 w-4" />
                            <span>인증 이메일 발송</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">계정 설정</h1>
          <p className="text-gray-600 mt-2">프로필, 보안 및 알림 설정을 관리하세요.</p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage(null);
                  }}
                  className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AccountSettings;
