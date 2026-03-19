import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';

interface PhishingTrainingData {
  brs_score: number;
  high_risk_employees: number;
  medium_risk_employees: number;
  active_campaigns: number;
}

interface PhishingTrainingWidgetProps {
  data: PhishingTrainingData | null;
  loading: boolean;
}

const PhishingTrainingWidget: React.FC<PhishingTrainingWidgetProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
        <div className="space-y-4">
          <div className="h-20 bg-gray-100 rounded"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-20 bg-gray-100 rounded"></div>
            <div className="h-20 bg-gray-100 rounded"></div>
          </div>
          <div className="h-10 bg-gray-100 rounded"></div>
          <div className="flex gap-2">
            <div className="flex-1 h-10 bg-gray-100 rounded"></div>
            <div className="flex-1 h-10 bg-gray-100 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-600" />
            스팸메일훈련
          </h3>
        </div>
        <p className="text-gray-500 text-center py-8">데이터를 불러올 수 없습니다</p>
      </div>
    );
  }

  // BRS 점수에 따른 색상 결정
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-lg shadow border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Mail className="h-5 w-5 text-blue-600" />
          스팸메일훈련
        </h3>
      </div>

      <div className="space-y-4">
        {/* BRS 점수 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">BRS 점수</span>
            <span className="text-2xl font-bold text-gray-900">{data.brs_score}점</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`${getScoreColor(data.brs_score)} h-2 rounded-full transition-all`}
              style={{ width: `${data.brs_score}%` }}
            />
          </div>
        </div>

        {/* 위험도별 직원 수 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-red-50 rounded-lg border border-red-200">
            <p className="text-xs text-gray-600 mb-1">고위험</p>
            <p className="text-xl font-bold text-red-600">{data.high_risk_employees}명</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-xs text-gray-600 mb-1">중위험</p>
            <p className="text-xl font-bold text-yellow-600">{data.medium_risk_employees}명</p>
          </div>
        </div>

        {/* 진행 중인 캠페인 */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">진행 중인 캠페인</span>
            <span className="font-semibold text-gray-900">{data.active_campaigns}개</span>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2 pt-2">
          <Link
            to="/phishing"
            className="flex-1 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
          >
            상세보기
          </Link>
          <Link
            to="/phishing/new"
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-center"
          >
            캠페인 시작
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PhishingTrainingWidget;
