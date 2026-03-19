import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader, Shield } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS, AUTH_CONFIG } from '../config/api';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('이메일과 비밀번호를 모두 입력해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      console.log('🔐 로그인 요청 시작:', { email });

      // 실제 로그인 API 호출
      const response = await makeApiCall<any>(
        API_ENDPOINTS.AUTH.LOGIN,
        {
          method: 'POST',
          body: {
            email,
            password,
          },
          requireAuth: false,
        }
      );

      if (!response.success) {
        throw new Error(response.error || '로그인에 실패했습니다.');
      }

      console.log('✅ 로그인 성공:', response);

      // API 응답 데이터 구조 확인
      // Backend returns { success, access_token, refresh_token, user, ... } directly
      const authData = response.data || response;

      // JWT 토큰 저장
      if ((authData as any).access_token) {
        localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, (authData as any).access_token);
        console.log('✅ Access token 저장됨');
      }
      if ((authData as any).refresh_token) {
        localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, (authData as any).refresh_token);
        console.log('✅ Refresh token 저장됨');
      }

      // 토큰 만료 시간 저장
      if ((authData as any).expires_in) {
        const expiresAt = Date.now() + ((authData as any).expires_in * 1000);
        localStorage.setItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY, expiresAt.toString());
        console.log('✅ Token expiry 저장됨:', new Date(expiresAt).toISOString());
      }

      // 사용자 정보 저장
      if ((authData as any).user) {
        localStorage.setItem('miragedefense_user_info', JSON.stringify((authData as any).user));
        console.log('✅ User info 저장됨:', (authData as any).user);
      }

      console.log('🔄 대시보드로 리다이렉트 시작...');

      // 페이지 새로고침으로 AuthContext가 새로운 토큰을 감지하도록 함
      window.location.href = '/dashboard';

    } catch (err) {
      console.error('❌ 로그인 에러:', err);
      const errorMessage = err instanceof Error ? err.message : String(err);

      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        setError('이메일 또는 비밀번호가 올바르지 않습니다.');
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        setError('네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.');
      } else {
        setError(errorMessage || '로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            MirageDefense
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            로그인
          </p>
          <p className="text-sm text-gray-500">
            계정에 로그인하여 피싱 훈련을 관리하세요
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@company.com"
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  비밀번호
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  비밀번호를 잊으셨나요?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <>
                  <Loader className="h-6 w-6 animate-spin" />
                  <span>로그인 중...</span>
                </>
              ) : (
                <>
                  <span>로그인</span>
                  <ArrowRight className="h-6 w-6" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-medium">또는</span>
            </div>
          </div>

          {/* Signup Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-3">
              아직 계정이 없으신가요?
            </p>
            <button
              onClick={() => navigate('/auth')}
              className="w-full py-3 px-6 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all"
            >
              회원가입 하기
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            © 2025 MirageDefense. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
