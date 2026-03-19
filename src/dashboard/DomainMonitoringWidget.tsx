import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, AlertCircle } from 'lucide-react';

interface DomainThreat {
  domain: string;
  type: string;
  detected_at: string;
}

interface DomainMonitoringData {
  critical_threats: DomainThreat[];
  typosquatting_count: number;
  subdomain_issues_count: number;
  monitored_domains_count: number;
  new_threats_24h: number;
}

interface DomainMonitoringWidgetProps {
  data: DomainMonitoringData | null;
  loading: boolean;
}

const DomainMonitoringWidget: React.FC<DomainMonitoringWidgetProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow border p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
        <div className="space-y-4">
          <div className="h-24 bg-gray-100 rounded"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-20 bg-gray-100 rounded"></div>
            <div className="h-20 bg-gray-100 rounded"></div>
          </div>
          <div className="h-16 bg-gray-100 rounded"></div>
          <div className="h-10 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Globe className="h-5 w-5 text-purple-600" />
            도메인 모니터링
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
          <Globe className="h-5 w-5 text-purple-600" />
          도메인 모니터링
        </h3>
      </div>

      <div className="space-y-4">
        {/* Critical 위협 */}
        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-red-900 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              Critical
            </span>
            <span className="text-2xl font-bold text-red-600">{data.critical_threats.length}건</span>
          </div>
          {data.critical_threats.length > 0 ? (
            <div className="space-y-1 text-xs text-red-800">
              {data.critical_threats.slice(0, 2).map((threat, index) => (
                <div key={index} className="truncate">• {threat.domain}</div>
              ))}
              {data.critical_threats.length > 2 && (
                <div className="text-red-700 italic">외 {data.critical_threats.length - 2}건</div>
              )}
            </div>
          ) : (
            <div className="text-xs text-red-700">위협 없음</div>
          )}
        </div>

        {/* 통계 그리드 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-xs text-gray-600 mb-1">타이포스쿼팅</p>
            <p className="text-xl font-bold text-yellow-600">{data.typosquatting_count}건</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600 mb-1">서브도메인 이슈</p>
            <p className="text-xl font-bold text-blue-600">{data.subdomain_issues_count}건</p>
          </div>
        </div>

        {/* 모니터링 정보 */}
        <div className="pt-3 border-t border-gray-200 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">모니터링 중</span>
            <span className="font-semibold text-gray-900">{data.monitored_domains_count}개 도메인</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">24시간 새 위협</span>
            <span className="font-semibold text-red-600">{data.new_threats_24h}건</span>
          </div>
        </div>

        {/* 액션 버튼 */}
        <Link
          to="/domain-monitoring"
          className="block w-full px-4 py-2 text-sm font-medium text-center text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
        >
          상세보기
        </Link>
      </div>
    </div>
  );
};

export default DomainMonitoringWidget;
