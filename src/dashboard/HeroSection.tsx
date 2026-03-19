import React from 'react';
import { Mail, Globe, Bug } from 'lucide-react';

interface ServiceStatus {
  phishing_training: {
    brs_score: number;
    high_risk_count: number;
  };
  domain_monitoring?: {
    critical_count: number;
    high_count: number;
  };
  vuln_scan?: {
    critical_count: number;
    high_count: number;
  };
  last_updated: string;
}

interface HeroSectionProps {
  data: ServiceStatus | null;
  loading: boolean;
}

const HeroSection: React.FC<HeroSectionProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border p-6 mb-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
        <div className="space-y-3">
          <div className="h-16 bg-gray-100 rounded-lg"></div>
          <div className="h-16 bg-gray-100 rounded-lg"></div>
          <div className="h-16 bg-gray-100 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow border p-6 mb-6">
        <p className="text-gray-500 text-center">데이터를 불러올 수 없습니다</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow border p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        전체 보안 현황
      </h2>

      <div className="space-y-3">
        {/* 스팸메일훈련 - 항상 표시 */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-gray-900">스팸메일훈련</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <span className="text-gray-600">
              BRS <span className="font-bold text-gray-900">{data.phishing_training.brs_score}점</span>
            </span>
            <span className="text-gray-600">
              고위험 <span className="font-bold text-red-600">{data.phishing_training.high_risk_count}명</span>
            </span>
          </div>
        </div>

        {/* 도메인 모니터링 - 구독 시만 표시 */}
        {data.domain_monitoring && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-gray-900">도메인모니터</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <span className="text-gray-600">
                Critical <span className="font-bold text-red-600">{data.domain_monitoring.critical_count}건</span>
              </span>
              <span className="text-gray-600">
                High <span className="font-bold text-orange-600">{data.domain_monitoring.high_count}건</span>
              </span>
            </div>
          </div>
        )}

        {/* 취약점 스캔 - 구독 시만 표시 */}
        {data.vuln_scan && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bug className="h-5 w-5 text-red-600" />
              <span className="font-medium text-gray-900">취약점스캔</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <span className="text-gray-600">
                Critical <span className="font-bold text-red-600">{data.vuln_scan.critical_count}건</span>
              </span>
              <span className="text-gray-600">
                High <span className="font-bold text-orange-600">{data.vuln_scan.high_count}건</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 text-xs text-gray-500">
        최종 업데이트: {new Date(data.last_updated).toLocaleString('ko-KR')}
      </div>
    </div>
  );
};

export default HeroSection;
