import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { apiClient } from '../config/api';
import { authState } from '../utils/auth';
import { useAuth } from '../contexts/AuthContext';
import HeroSection from './HeroSection';
import PhishingTrainingWidget from './PhishingTrainingWidget';
import DomainMonitoringWidget from './DomainMonitoringWidget';
import VulnScanWidget from './VulnScanWidget';
import RecommendedServices from './RecommendedServices';

const getCompanyId = () => authState.getCompanyId();

// Type definitions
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

interface PhishingTrainingData {
  brs_score: number;
  high_risk_employees: number;
  medium_risk_employees: number;
  active_campaigns: number;
}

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

const MainDashboard = () => {
  const { user } = useAuth();
  const [overviewData, setOverviewData] = useState<ServiceStatus | null>(null);
  const [phishingData, setPhishingData] = useState<PhishingTrainingData | null>(null);
  const [domainData, setDomainData] = useState<DomainMonitoringData | null>(null);
  const [vulnData, setVulnData] = useState<VulnScanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 구독 상태 확인
  const hasSubscription = (serviceId: string) => {
    // TODO: 실제 구독 상태 확인 로직
    // 현재는 user.subscription_tier로 간단히 체크
    return user?.subscription_tier && user.subscription_tier !== 'free';
  };

  const hasDomainMonitoring = hasSubscription('domain-monitoring');
  const hasVulnScan = hasSubscription('vuln-scan');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const companyId = getCompanyId();
    if (!companyId) {
      setError("Company ID not found. Please log in.");
      setLoading(false);
      return;
    }

    try {
      // Overview 데이터 (Hero Section용) - 404 무시
      try {
        const overviewRes = await apiClient.get(`/dashboard/overview?company_id=${companyId}`);
        if (overviewRes.success && overviewRes.data) {
          setOverviewData(overviewRes.data);
        }
      } catch (err) {
        // 404 에러 무시 (백엔드 미구현)
      }

      // 스팸메일훈련 데이터 (항상 로드) - 404 무시
      try {
        const phishingRes = await apiClient.get(`/dashboard/phishing-training?company_id=${companyId}`);
        if (phishingRes.success && phishingRes.data) {
          setPhishingData(phishingRes.data);
        }
      } catch (err) {
        // 404 에러 무시 (백엔드 미구현)
      }

      // 도메인 모니터링 데이터 (구독 시만) - 404 무시
      if (hasDomainMonitoring) {
        try {
          const domainRes = await apiClient.get(`/dashboard/domain-monitoring?company_id=${companyId}`);
          if (domainRes.success && domainRes.data) {
            setDomainData(domainRes.data);
          }
        } catch (err) {
          // 404 에러 무시 (백엔드 미구현)
        }
      }

      // 취약점 스캔 데이터 (구독 시만) - 404 무시
      if (hasVulnScan) {
        try {
          const vulnRes = await apiClient.get(`/dashboard/vuln-scan?company_id=${companyId}`);
          if (vulnRes.success && vulnRes.data) {
            setVulnData(vulnRes.data);
          }
        } catch (err) {
          // 404 에러 무시 (백엔드 미구현)
        }
      }
    } catch (err: any) {
      // 예상치 못한 에러만 로깅
      console.error('Unexpected error in fetchDashboardData:', err);

      // 개발 환경에서는 목 데이터 사용
      if (import.meta.env.DEV) {
        console.log('Using mock data for development');
        setOverviewData({
          phishing_training: {
            brs_score: 67,
            high_risk_count: 12
          },
          domain_monitoring: hasDomainMonitoring ? {
            critical_count: 2,
            high_count: 3
          } : undefined,
          vuln_scan: hasVulnScan ? {
            critical_count: 2,
            high_count: 5
          } : undefined,
          last_updated: new Date().toISOString()
        });

        setPhishingData({
          brs_score: 67,
          high_risk_employees: 12,
          medium_risk_employees: 34,
          active_campaigns: 3
        });

        if (hasDomainMonitoring) {
          setDomainData({
            critical_threats: [
              { domain: 'miragedef.com', type: 'typosquatting', detected_at: new Date().toISOString() },
              { domain: 'mirage-def.com', type: 'typosquatting', detected_at: new Date().toISOString() }
            ],
            typosquatting_count: 5,
            subdomain_issues_count: 3,
            monitored_domains_count: 12,
            new_threats_24h: 2
          });
        }

        if (hasVulnScan) {
          setVulnData({
            critical_cves: [
              {
                cve_id: 'CVE-2024-1234',
                description: 'RCE in Apache Log4j',
                cvss_score: 9.8,
                epss_score: 0.95
              },
              {
                cve_id: 'CVE-2024-5678',
                description: 'SQL Injection',
                cvss_score: 8.5,
                epss_score: 0.72
              }
            ],
            high_count: 5,
            medium_count: 12
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }, [hasDomainMonitoring, hasVulnScan]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">대시보드</h2>
          <p className="text-gray-600 mt-1">전체 보안 현황을 확인하세요</p>
        </div>
        <button
          onClick={() => fetchDashboardData()}
          disabled={loading}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </button>
      </div>

      {error && !overviewData && (
        <div className="text-red-500 p-4 bg-red-50 rounded-md">
          Error: {error}
        </div>
      )}

      {/* Hero Section */}
      <HeroSection data={overviewData} loading={loading} />

      {/* 구독 서비스 위젯 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 스팸메일훈련 위젯 - 항상 표시 */}
        <PhishingTrainingWidget data={phishingData} loading={loading} />

        {/* 도메인 모니터링 위젯 - 구독 시만 */}
        {hasDomainMonitoring && (
          <DomainMonitoringWidget data={domainData} loading={loading} />
        )}

        {/* 취약점 스캔 위젯 - 구독 시만 */}
        {hasVulnScan && (
          <VulnScanWidget data={vulnData} loading={loading} />
        )}
      </div>

      {/* 추천 서비스 섹션 */}
      <RecommendedServices
        hasDomainMonitoring={hasDomainMonitoring}
        hasVulnScan={hasVulnScan}
      />
    </div>
  );
};

export default MainDashboard;
