import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Bug } from 'lucide-react';

interface RecommendedServicesProps {
  hasDomainMonitoring: boolean;
  hasVulnScan: boolean;
}

const RecommendedServices: React.FC<RecommendedServicesProps> = ({
  hasDomainMonitoring,
  hasVulnScan,
}) => {
  // 모든 서비스를 구독한 경우 섹션 숨김
  if (hasDomainMonitoring && hasVulnScan) {
    return null;
  }

  return (
    <div className="mt-8">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">추천 서비스</h3>
        <p className="text-sm text-gray-600 mt-1">
          조직의 보안을 더욱 강화하세요
        </p>
      </div>

      <div className="space-y-4">
        {/* 도메인 모니터링 (미구독 시) */}
        {!hasDomainMonitoring && (
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg border border-purple-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="h-6 w-6 text-purple-600" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    도메인 모니터링
                  </h4>
                  <span className="px-2 py-1 text-xs font-medium bg-purple-200 text-purple-800 rounded-full">
                    NEW
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  타이포스쿼팅 탐지, 브랜드 보호, 서브도메인 보안, 실시간 위협 알림
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-purple-200">
                    Certificate Transparency
                  </span>
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-purple-200">
                    VirusTotal
                  </span>
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-purple-200">
                    Shodan
                  </span>
                </div>
              </div>
              <div className="ml-4 flex flex-col gap-2">
                <Link
                  to="/products/domain-monitoring"
                  className="px-4 py-2 text-sm font-medium text-purple-600 bg-white hover:bg-purple-50 rounded-lg transition-colors border border-purple-300 text-center whitespace-nowrap"
                >
                  자세히
                </Link>
                <Link
                  to="/plan?service=domain-monitoring"
                  className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-center whitespace-nowrap"
                >
                  업그레이드
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 취약점 스캔 (미구독 시) */}
        {!hasVulnScan && (
          <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Bug className="h-6 w-6 text-red-600" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    취약점 스캔
                  </h4>
                  <span className="px-2 py-1 text-xs font-medium bg-red-200 text-red-800 rounded-full">
                    HOT
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  CVE 자동 탐지, EPSS 위험도 분석, 기술 스택 스캔, 우선순위 패치 권고
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-red-200">
                    NVD Database
                  </span>
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-red-200">
                    EPSS Score
                  </span>
                  <span className="px-2 py-1 text-xs bg-white text-gray-700 rounded-md border border-red-200">
                    Port Scan
                  </span>
                </div>
              </div>
              <div className="ml-4 flex flex-col gap-2">
                <Link
                  to="/products/vuln-scan"
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-white hover:bg-red-50 rounded-lg transition-colors border border-red-300 text-center whitespace-nowrap"
                >
                  자세히
                </Link>
                <Link
                  to="/plan?service=vuln-scan"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-center whitespace-nowrap"
                >
                  업그레이드
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendedServices;
