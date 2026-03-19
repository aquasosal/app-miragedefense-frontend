import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

type VerificationStatus = 'verifying' | 'success' | 'error';

const DomainVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [message, setMessage] = useState('도메인 인증을 확인하고 있습니다...');
  const [domain, setDomain] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  useEffect(() => {
    const token = searchParams.get('token');
    const domainParam = searchParams.get('domain');

    if (!token || !domainParam) {
      setStatus('error');
      setMessage('인증 정보가 없습니다. 이메일 링크를 다시 확인해주세요.');
      return;
    }

    verifyDomain(token, domainParam);
  }, [searchParams]);

  const verifyDomain = async (token: string, domain: string) => {
    try {
      const response = await makeApiCall<{
        success: boolean;
        message: string;
        verified: boolean;
        domain: string;
        email: string;
      }>(
        `${API_ENDPOINTS.AUTH.VERIFY_DOMAIN}?token=${token}&domain=${domain}`,
        {
          method: 'GET',
          requireAuth: false,
        }
      );

      // Backend returns data directly at top level, not nested in response.data
      const responseData = response.data || response;

      if (response.success && (responseData as any).verified) {
        setStatus('success');
        setMessage((responseData as any).message || '도메인 인증이 완료되었습니다!');
        setDomain((responseData as any).domain);
        setEmail((responseData as any).email);

        // Redirect to account settings after 3 seconds
        setTimeout(() => {
          navigate('/account-settings');
        }, 3000);
      } else {
        setStatus('error');
        setMessage(response.error || '도메인 인증에 실패했습니다.');
      }
    } catch (error) {
      console.error('Domain verification error:', error);
      setStatus('error');
      setMessage('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    }
  };

  const handleContinue = () => {
    if (status === 'success') {
      navigate('/account-settings');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Status Icon */}
          <div className="flex justify-center mb-6">
            {status === 'verifying' && (
              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
                <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
              </div>
            )}
            {status === 'success' && (
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-bounce">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            )}
            {status === 'error' && (
              <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="h-10 w-10 text-red-600" />
              </div>
            )}
          </div>

          {/* Status Title */}
          <h1 className="text-2xl font-bold text-center mb-3 text-gray-900">
            {status === 'verifying' && '도메인 인증 중...'}
            {status === 'success' && '인증 완료!'}
            {status === 'error' && '인증 실패'}
          </h1>

          {/* Message */}
          <p className="text-center text-gray-600 mb-8">
            {message}
          </p>

          {/* Domain Info (for success) */}
          {status === 'success' && domain && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">인증된 도메인</p>
                <p className="text-sm font-semibold text-gray-900">
                  {domain}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">인증 이메일</p>
                <p className="text-sm text-gray-700">
                  {email}
                </p>
              </div>
            </div>
          )}

          {/* Success Info */}
          {status === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-semibold text-green-900 mb-2">
                인증 완료
              </h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>✓ 도메인 소유권 확인 완료</li>
                <li>✓ 이제 이 도메인으로 피싱 훈련을 발송할 수 있습니다</li>
                <li>→ 계정 설정 페이지로 이동합니다</li>
              </ul>
              <p className="text-xs text-green-600 mt-3">
                3초 후 자동으로 이동합니다...
              </p>
            </div>
          )}

          {/* Error Info */}
          {status === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-semibold text-red-900 mb-2">
                문제 해결 방법
              </h3>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• 이메일 링크를 다시 확인해주세요</li>
                <li>• 링크가 만료되었을 수 있습니다 (24시간 유효)</li>
                <li>• 계정 설정에서 새로운 인증 이메일을 요청해주세요</li>
              </ul>
            </div>
          )}

          {/* Action Button */}
          {status !== 'verifying' && (
            <button
              onClick={handleContinue}
              className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors ${
                status === 'success'
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <span>{status === 'success' ? '계정 설정으로 이동' : '홈으로 돌아가기'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {/* Support Link */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              문제가 계속되면{' '}
              <a href="mailto:support@miragedefense.com" className="text-blue-600 hover:underline">
                고객 지원팀
              </a>
              에 문의해주세요
            </p>
          </div>
        </div>

        {/* MirageDefense Branding */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            MirageDefense 피싱 훈련 플랫폼
          </p>
        </div>
      </div>
    </div>
  );
};

export default DomainVerification;
