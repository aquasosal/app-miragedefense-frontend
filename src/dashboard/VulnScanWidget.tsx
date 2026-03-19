import React from 'react';
import { Link } from 'react-router-dom';
import { Bug, AlertTriangle } from 'lucide-react';

interface CriticalCVE {
  cve_id: string;
  description: string;
  cvss_score: number;
  epss_score: number;
}

interface VulnScanData {
  critical_cves: CriticalCVE[];
  high_count: number;
  medium_count: number;
}

interface VulnScanWidgetProps {
  data: VulnScanData | null;
  loading: boolean;
}

const VulnScanWidget: React.FC<VulnScanWidgetProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
        <div className="space-y-4">
          <div className="h-32 bg-gray-100 rounded"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-12 bg-gray-100 rounded"></div>
            <div className="h-12 bg-gray-100 rounded"></div>
          </div>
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
            <Bug className="h-5 w-5 text-red-600" />
            취약점 스캔
          </h3>
        </div>
        <p className="text-gray-500 text-center py-8">데이터를 불러올 수 없습니다</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Bug className="h-5 w-5 text-red-600" />
          취약점 스캔
        </h3>
      </div>

      <div className="space-y-4">
        {/* Critical CVE 리스트 */}
        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-red-900 flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              Critical CVE
            </span>
            <span className="text-2xl font-bold text-red-600">{data.critical_cves.length}건</span>
          </div>
          {data.critical_cves.length > 0 ? (
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {data.critical_cves.slice(0, 2).map((cve, index) => (
                <div key={index} className="text-xs">
                  <div className="font-mono font-semibold text-red-900">{cve.cve_id}</div>
                  <div className="text-red-800 truncate">{cve.description}</div>
                  <div className="text-red-700 mt-1">
                    CVSS: {cve.cvss_score.toFixed(1)} | EPSS: {cve.epss_score.toFixed(2)}
                  </div>
                </div>
              ))}
              {data.critical_cves.length > 2 && (
                <div className="text-xs text-red-700 italic">외 {data.critical_cves.length - 2}건</div>
              )}
            </div>
          ) : (
            <div className="text-xs text-red-700">Critical CVE 없음</div>
          )}
        </div>

        {/* 통계 */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">High</span>
            <span className="font-bold text-orange-600">{data.high_count}건</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Medium</span>
            <span className="font-bold text-yellow-600">{data.medium_count}건</span>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2 pt-2">
          <Link
            to="/vuln-scan"
            className="flex-1 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-center"
          >
            전체보기
          </Link>
          <button
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            onClick={() => {
              // TODO: 스캔 시작 API 호출
              console.log('Starting vulnerability scan...');
            }}
          >
            스캔시작
          </button>
        </div>
      </div>
    </div>
  );
};

export default VulnScanWidget;
