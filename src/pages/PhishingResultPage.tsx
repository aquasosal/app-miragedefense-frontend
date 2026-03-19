import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, Mail, User, AlertTriangle, Loader2, CheckCircle2, PlayCircle } from 'lucide-react';
import { apiClient } from '../config/api';

// 교육 영상 URL - Remotion 영상 완성 후 교체
// S3/CloudFront: https://d21juntb50mz0t.cloudfront.net/education/phishing-awareness.mp4
const EDUCATION_VIDEO_URL = import.meta.env.VITE_EDUCATION_VIDEO_URL || '';

interface AdminDetails {
  admin_name: string;
  admin_email: string;
}

const PhishingResultPage = () => {
  const [searchParams] = useSearchParams();
  const [details, setDetails] = useState<AdminDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [educationCompleted, setEducationCompleted] = useState(false);
  const [videoWatched, setVideoWatched] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setError('유효하지 않은 접근입니다. 토큰이 필요합니다.');
      setLoading(false);
      return;
    }

    const trackConfirmedClick = async () => {
      try {
        const viewport = `${window.innerWidth}x${window.innerHeight}`;
        const screenResolution = `${window.screen.width}x${window.screen.height}`;
        await apiClient.post('/tracking/confirmed', {
          token,
          viewport,
          screen_resolution: screenResolution
        });
      } catch (error) {
        console.error('Failed to track confirmed click:', error);
      }
    };

    const fetchDetails = async () => {
      setLoading(true);
      const response = await apiClient.getPhishingResultDetails(token);
      if (response.success && response.data) {
        setDetails(response.data);
      } else {
        setError(response.error || '담당자 정보를 불러오는데 실패했습니다.');
      }
      setLoading(false);
    };

    trackConfirmedClick();
    fetchDetails();
  }, [token]);

  // 영상 종료 시 교육 완료 처리
  const handleVideoEnded = async () => {
    setVideoWatched(true);
  };

  // 교육 완료 버튼 클릭 시 API 호출
  const handleEducationComplete = async () => {
    if (!token || educationCompleted) return;
    try {
      await apiClient.post('/tracking/education', { token });
      setEducationCompleted(true);
    } catch (error) {
      console.error('Failed to track education completion:', error);
      // 실패해도 완료 상태로 표시 (UX 우선)
      setEducationCompleted(true);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center text-center py-8">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-lg font-medium text-gray-700">정보를 확인하는 중입니다...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-600 bg-red-50 p-8 rounded-lg">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
          <h2 className="text-2xl font-bold">오류</h2>
          <p className="mt-2">{error}</p>
        </div>
      );
    }

    return (
      <>
        {/* 헤더 */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900">이것은 피싱(Phishing) 훈련입니다.</h1>
          <p className="mt-4 text-lg text-gray-600">
            방금 클릭하신 이메일은 실제 악성 이메일이 아닌, 내부 보안 인식 강화를 위해 발송된 모의 훈련 이메일입니다.
          </p>
        </div>

        {/* 안심 메시지 */}
        <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-lg p-6">
          <div className="flex items-center">
            <ShieldCheck className="h-10 w-10 text-green-600 flex-shrink-0" />
            <div className="ml-4">
              <h2 className="text-xl font-bold text-green-800">안심하세요.</h2>
              <p className="text-md text-green-700">회사의 어떤 정보도 외부에 유출되지 않았으며, 사용자의 PC는 안전합니다.</p>
            </div>
          </div>
        </div>

        {/* 교육 영상 섹션 */}
        <div className="mt-8">
          <h3 className="text-2xl font-bold text-gray-800 text-center mb-4">
            📚 피싱 보안 교육 영상
          </h3>
          <p className="text-center text-gray-500 mb-6">
            아래 영상을 시청하시면 피싱 공격을 예방하는 방법을 배울 수 있습니다.
          </p>

          {EDUCATION_VIDEO_URL ? (
            <div className="rounded-xl overflow-hidden bg-black shadow-lg">
              <video
                ref={videoRef}
                src={EDUCATION_VIDEO_URL}
                controls
                className="w-full"
                onEnded={handleVideoEnded}
                controlsList="nodownload"
              >
                브라우저가 비디오를 지원하지 않습니다.
              </video>
            </div>
          ) : (
            // 영상 미등록 시 플레이스홀더
            <div className="rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center py-16">
              <PlayCircle className="h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-500 font-medium">교육 영상 준비 중입니다.</p>
              <p className="text-gray-400 text-sm mt-1">곧 업로드될 예정입니다.</p>
            </div>
          )}
        </div>

        {/* 교육 완료 버튼 */}
        <div className="mt-6 text-center">
          {educationCompleted ? (
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2 text-green-600 bg-green-50 px-6 py-3 rounded-full">
                <CheckCircle2 className="h-6 w-6" />
                <span className="font-semibold text-lg">교육 이수 완료</span>
              </div>
              <p className="text-gray-500 text-sm">수고하셨습니다. 교육 이수가 기록되었습니다.</p>
            </div>
          ) : (
            <button
              onClick={handleEducationComplete}
              disabled={!videoWatched && !!EDUCATION_VIDEO_URL}
              className={`px-8 py-3 rounded-full font-semibold text-lg transition-all duration-200
                ${(!videoWatched && !!EDUCATION_VIDEO_URL)
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                }`}
            >
              {(!videoWatched && !!EDUCATION_VIDEO_URL)
                ? '영상 시청 후 완료 처리'
                : '교육 이수 완료하기'}
            </button>
          )}
        </div>

        {/* 훈련 목적 */}
        <div className="mt-8 pt-8 border-t text-center">
          <h3 className="text-xl font-bold text-gray-800">훈련 목적</h3>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            최근 고도화되는 피싱 공격으로부터 회사의 정보 자산을 보호하기 위해, 실제와 유사한 이메일을 통해 직원들의 보안 인식을 제고하고 대응 능력을 향상시키기 위함입니다.
          </p>
        </div>

        {/* 담당자 정보 */}
        {details && (
          <div className="mt-8 border-t pt-8">
            <h3 className="text-xl font-semibold text-center text-gray-800">궁금한 점이 있으신가요?</h3>
            <p className="text-center text-gray-500 mt-2">본 훈련에 대해 궁금한 점이 있다면 아래 담당자에게 문의해주세요.</p>
            <div className="mt-6 max-w-sm mx-auto bg-white border border-gray-200 rounded-lg p-6 flex flex-col items-center">
              <User className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-xl font-bold text-gray-900">{details.admin_name}</p>
              <div className="flex items-center text-gray-600 mt-2">
                <Mail className="h-4 w-4 mr-2" />
                <a href={`mailto:${details.admin_email}`} className="hover:underline">{details.admin_email}</a>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full bg-white shadow-xl rounded-2xl p-8 md:p-12 space-y-4">
        {renderContent()}
      </div>
    </div>
  );
};

export default PhishingResultPage;
