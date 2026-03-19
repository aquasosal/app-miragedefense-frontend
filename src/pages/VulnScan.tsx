import React, { useState } from 'react';
import {
  Shield,
  Search,
  Server,
  Lock,
  AlertTriangle,
  CheckCircle,
  Globe,
  Cpu,
  Activity,
  Bug,
  AlertOctagon,
  Info,
  ArrowRight,
  Download,
  Copy,
  Check,
  TrendingUp,
  PieChart
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DomainVerificationDrawer from '../components/DomainVerificationDrawer';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

interface ScanSummary {
  total_technologies: number;
  total_vulnerabilities: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  risk_score: number;
  risk_level: 'critical' | 'high' | 'medium' | 'low' | 'safe';
}

interface ServerInfo {
  ip: string;
  server_banner?: string;
  powered_by?: string;
}

interface TlsInfo {
  version: string;
  is_valid: boolean;
  days_until_expiry: number;
}

interface Technology {
  name: string;
  version?: string;
  category: string;
  confidence: number;
  detected_by?: string[];
}

interface PortResult {
  port: number;
  status: 'open' | 'closed' | 'filtered';
  service: string;
  version?: string;
  banner?: string;
  confidence: number;
}

interface PortScanSummary {
  total_ports: number;
  open_ports: number;
  closed_ports: number;
  filtered_ports: number;
  results: PortResult[];
  duration: string;
}

interface Vulnerability {
  cve_id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  affected_product: string;
  affected_version: string;
  detected_version: string;
  cvss?: {
    base_score: number;
    vector: string;
  };
  remediation: string;
  references?: string[];
  published_date?: string;
}

interface ScanResult {
  scan_id: string;
  domain: string;
  status: 'completed' | 'failed';
  duration: string;
  summary: ScanSummary;
  server?: ServerInfo | null;
  tls?: TlsInfo | null;
  technologies?: Technology[] | null;
  vulnerabilities?: Vulnerability[] | null;
  port_scan_summary?: PortScanSummary | null;
}

interface CVEDetails {
  id: string;
  summary: string;
  cvss: number;
  references: string[];
  published: string;
}

const RiskGauge: React.FC<{ score: number }> = ({ score }) => {
  const normalizedScore = Math.max(0, Math.min(100, score));
  const size = 180;
  const radius = size / 2 - 15;
  const centerX = size / 2;
  const centerY = size / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalizedScore / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return '#ef4444';
    if (s >= 50) return '#f97316';
    if (s >= 20) return '#eab308';
    return '#22c55e';
  };

  const color = getColor(normalizedScore);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full">
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            stroke="#f3f4f6"
            strokeWidth="12"
            fill="transparent"
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            stroke={color}
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-gray-900">{Math.round(normalizedScore)}</span>
          <span className="text-sm font-medium text-gray-500 mt-1">위험도</span>
        </div>
      </div>
    </div>
  );
};

const SeverityBadge: React.FC<{ severity: string }> = ({ severity }) => {
  const styles = {
    critical: 'bg-red-100 text-red-700 border-red-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
    safe: 'bg-green-100 text-green-700 border-green-200',
  };
  const key = severity.toLowerCase() as keyof typeof styles;
  const style = styles[key] || styles.low;

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} uppercase tracking-wide`}>
      {severity}
    </span>
  );
};

import { apiClient } from '../config/api';

const VulnScan: React.FC = () => {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'vulns' | 'tech' | 'ports'>('overview');
  const [selectedCVE, setSelectedCVE] = useState<CVEDetails | null>(null);
  const [cveLoading, setCveLoading] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  // Progress tracking states
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStartTime, setScanStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [scanStatus, setScanStatus] = useState<string>('스캔 준비 중...');
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);

  // Domain verification states
  const [verificationDrawerOpen, setVerificationDrawerOpen] = useState(false);
  const [pendingScanType, setPendingScanType] = useState<'scan' | 'fingerprint' | null>(null);

  // Sort vulnerabilities by severity
  const sortedVulnerabilities = result?.vulnerabilities ? [...result.vulnerabilities].sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  }) : [];

  // Use domain-monitoring API for CVE scanning (port scanning feature)
  // MirageDefense 백엔드 사용 (CORS 문제 해결)
  const CVE_API_URL = import.meta.env.VITE_API_URL || 'https://suy827hbb9.execute-api.ap-northeast-2.amazonaws.com/v1';
  // JWT 토큰에서 사용자 이메일 추출 (admin 우회용)
  const getUserEmailFromToken = (): string | null => {
    const token = localStorage.getItem('miragedefense_auth_token');
    if (!token) return null;
    
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.email || null;
    } catch {
      return null;
    }
  };

  const checkDomainVerification = async (domainToCheck: string): Promise<boolean> => {
    // Admin email bypass - 인증 없이 스캔 가능
    const userEmail = getUserEmailFromToken();
    const adminEmails = ['aquasosal@gmail.com', 'contact@miragedefense.com'];
    if (userEmail && adminEmails.includes(userEmail)) {
      return true;
    }

    try {
      const response = await makeApiCall(API_ENDPOINTS.AUTH.DNS_VERIFY_STATUS, {
        method: 'POST',
        body: { domain: domainToCheck },
      });

      return response.success && response.data?.verified;
    } catch (err) {
      // If endpoint doesn't exist or error, allow scan for now
      // TODO: Once backend is ready, return false here
      return true;
    }
  };


  const handleScan = async (type: 'scan' | 'fingerprint') => {
    if (!domain.trim()) {
      alert('도메인을 입력해주세요');
      return;
    }

    // Check domain verification
    const isVerified = await checkDomainVerification(domain.trim());
    if (!isVerified) {
      // Show verification drawer
      setPendingScanType(type);
      setVerificationDrawerOpen(true);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab('overview');
    setScanProgress(0);
    setScanStartTime(Date.now());
    setElapsedTime(0);
    setScanStatus('스캔 준비 중...');

    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      let response;
      if (type === 'scan') {
        // Full CVE scan (async)
        response = await fetch(`${CVE_API_URL}/dashboard/cve/scan`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ domain: domain.trim() }),
        });

        if (!response.ok) {
          throw new Error('스캔 시작에 실패했습니다. 다시 시도해주세요.');
        }

        const scanData = await response.json();
        const scanId = scanData.scan_id;

        if (!scanId) {
          throw new Error('스캔 ID를 받지 못했습니다.');
        }

        // Store scan ID for reference
        setCurrentScanId(scanId);

        // Poll for scan results
        await pollScanStatus(scanId, token);
      } else {
        // Quick fingerprint (sync)
        response = await fetch(`${CVE_API_URL}/dashboard/cve/fingerprint?domain=${domain.trim()}`, {
          headers,
        });

        if (!response.ok) {
          throw new Error('스캔에 실패했습니다. 다시 시도해주세요.');
        }

        const data = await response.json();
        setResult(data);
        setLoading(false);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || '알 수 없는 오류가 발생했습니다.');
      setLoading(false);
    }
  };

  const pollScanStatus = async (scanId: string, token: string | null) => {
    if (!token) {
      setError('인증 토큰이 없습니다.');
      setLoading(false);
      return;
    }
    const maxAttempts = 120; // 10 minutes max (120 * 5 seconds)
    let attempts = 0;

    // Timer to update elapsed time every second
    const timerInterval = setInterval(() => {
      if (scanStartTime) {
        const elapsed = Math.floor((Date.now() - scanStartTime) / 1000);
        setElapsedTime(elapsed);
      }
    }, 1000);

    const poll = async () => {
      try {
        const response = await fetch(`${CVE_API_URL}/dashboard/cve/scans/${scanId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error('스캔 상태 조회 실패');
        }

        const data = await response.json();
        console.log('Scan status:', data.status);

        // Update progress and status message
        attempts++;
        const progress = Math.min((attempts / maxAttempts) * 100, 95); // Cap at 95% until completed
        setScanProgress(progress);

        // Update status message based on attempts
        if (attempts < 5) {
          setScanStatus('도메인 정보 수집 중...');
        } else if (attempts < 15) {
          setScanStatus('기술 스택 탐지 중...');
        } else if (attempts < 30) {
          setScanStatus('CVE 데이터베이스 검색 중...');
        } else if (attempts < 45) {
          setScanStatus('취약점 매칭 중...');
        } else {
          setScanStatus('분석 완료 중...');
        }

        if (data.status === 'completed') {
          clearInterval(timerInterval);
          setScanProgress(100);
          setScanStatus('스캔 완료!');

          // Show completion status for 1 second before showing results
          setTimeout(() => {
            setResult(data);
            setLoading(false);
          }, 1000);
          return;
        } else if (data.status === 'failed') {
          clearInterval(timerInterval);
          throw new Error(data.error_message || '스캔이 실패했습니다.');
        } else if (attempts >= maxAttempts) {
          clearInterval(timerInterval);
          throw new Error(
            `스캔이 예상보다 오래 걸리고 있습니다. 백그라운드에서 계속 진행되며, 완료되면 이 페이지를 새로고침하여 결과를 확인할 수 있습니다.\n\n스캔 ID: ${scanId}`
          );
        }

        // Continue polling
        setTimeout(poll, 5000); // Poll every 5 seconds
      } catch (err: any) {
        clearInterval(timerInterval);
        setError(err.message || '스캔 상태 확인 중 오류가 발생했습니다.');
        setLoading(false);
      }
    };

    poll();
  };

  const handleCVELookup = async (cveId: string) => {
    setCveLoading(true);
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${CVE_API_URL}/api/cve/${cveId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedCVE(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCveLoading(false);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommand(id);
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadReport = (format: 'txt' | 'pdf' = 'txt') => {
    if (!result) return;

    const content = `Mirage Defense CVE 취약점 리포트
======================================
도메인: ${result.domain}
스캔 ID: ${result.scan_id}
스캔 일시: ${new Date().toLocaleString('ko-KR')}
스캔 시간: ${result.duration}

위험도 요약
--------------------------------------
위험 등급: ${result.summary.risk_level.toUpperCase()}
위험 점수: ${result.summary.risk_score}
총 취약점: ${result.summary.total_vulnerabilities}개
  - Critical: ${result.summary.critical_count}개
  - High: ${result.summary.high_count}개
  - Medium: ${result.summary.medium_count}개
  - Low: ${result.summary.low_count}개

취약점 상세 정보
======================================
${sortedVulnerabilities.map((vuln, idx) => {
  return `
${idx + 1}. ${vuln.cve_id} [${vuln.severity.toUpperCase()}]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 영향받는 제품
   제품명: ${vuln.affected_product}
   취약 버전: ${vuln.affected_version}
   탐지된 버전: ${vuln.detected_version}
   CVSS 점수: ${vuln.cvss?.base_score || 'N/A'} ${vuln.cvss?.vector ? `(${vuln.cvss.vector})` : ''}

📝 취약점 설명
   ${vuln.description}

🔧 대응 방안
   ${vuln.remediation}

📚 참고 자료
   ${vuln.references?.slice(0, 3).join('\n   ') || 'N/A'}

`;
}).join('\n')}

기술 스택
======================================
${(result.technologies || []).map((tech, idx) => `
${idx + 1}. ${tech.name} ${tech.version || '(버전 미확인)'}
   카테고리: ${tech.category}
   신뢰도: ${Math.round(tech.confidence * 100)}%
`).join('\n')}

생성 일시: ${new Date().toLocaleString('ko-KR')}
`;

    if (format === 'pdf') {
      // Create PDF using simple HTML rendering
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Mirage Defense CVE 취약점 리포트</title>
            <style>
              @page { size: A4; margin: 2cm; }
              body { font-family: 'Malgun Gothic', sans-serif; line-height: 1.6; }
              h1 { color: #1e40af; border-bottom: 3px solid #1e40af; padding-bottom: 10px; }
              h2 { color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-top: 30px; }
              .vuln-item { margin: 20px 0; padding: 15px; border: 1px solid #e5e7eb; border-radius: 8px; }
              .vuln-header { font-weight: bold; color: #dc2626; font-size: 1.1em; }
              .severity-critical { color: #7f1d1d; background: #fee2e2; padding: 3px 8px; border-radius: 4px; }
              .severity-high { color: #991b1b; background: #fecaca; padding: 3px 8px; border-radius: 4px; }
              .severity-medium { color: #92400e; background: #fed7aa; padding: 3px 8px; border-radius: 4px; }
              .severity-low { color: #365314; background: #d9f99d; padding: 3px 8px; border-radius: 4px; }
              pre { white-space: pre-wrap; background: #f3f4f6; padding: 10px; border-radius: 4px; }
            </style>
          </head>
          <body>
            <h1>Mirage Defense CVE 취약점 리포트</h1>
            <p><strong>도메인:</strong> ${result.domain}</p>
            <p><strong>스캔 ID:</strong> ${result.scan_id}</p>
            <p><strong>스캔 일시:</strong> ${new Date().toLocaleString('ko-KR')}</p>

            <h2>위험도 요약</h2>
            <p><strong>위험 등급:</strong> ${result.summary.risk_level.toUpperCase()}</p>
            <p><strong>위험 점수:</strong> ${result.summary.risk_score}</p>
            <p><strong>총 취약점:</strong> ${result.summary.total_vulnerabilities}개</p>
            <ul>
              <li>Critical: ${result.summary.critical_count}개</li>
              <li>High: ${result.summary.high_count}개</li>
              <li>Medium: ${result.summary.medium_count}개</li>
              <li>Low: ${result.summary.low_count}개</li>
            </ul>

            <h2>취약점 상세 정보</h2>
            ${sortedVulnerabilities.map((vuln, idx) => {
              return `
              <div class="vuln-item">
                <div class="vuln-header">${idx + 1}. ${vuln.cve_id} <span class="severity-${vuln.severity}">${vuln.severity.toUpperCase()}</span></div>

                <div style="background: #f9fafb; padding: 12px; border-left: 3px solid #3b82f6; margin: 10px 0;">
                  <p style="margin: 5px 0;"><strong>📦 영향받는 제품:</strong> ${vuln.affected_product}</p>
                  <p style="margin: 5px 0;"><strong>⚠️ 취약 버전:</strong> ${vuln.affected_version}</p>
                  <p style="margin: 5px 0;"><strong>🔍 탐지된 버전:</strong> ${vuln.detected_version}</p>
                  <p style="margin: 5px 0;"><strong>📊 CVSS 점수:</strong> ${vuln.cvss?.base_score || 'N/A'}</p>
                </div>

                <p><strong>📝 취약점 설명:</strong></p>
                <p style="line-height: 1.8;">${vuln.description}</p>

                <p><strong>🔧 대응 방안:</strong></p>
                <pre style="white-space: pre-wrap; line-height: 1.6;">${vuln.remediation}</pre>

                ${vuln.references && vuln.references.length > 0 ? `
                <p style="margin-top: 15px;"><strong>📚 참고 자료:</strong></p>
                <ul style="font-size: 0.9em;">
                  ${vuln.references.slice(0, 3).map(ref => `<li><a href="${ref}" target="_blank">${ref}</a></li>`).join('')}
                </ul>
                ` : ''}
              </div>
              `;
            }).join('')}

            <h2>기술 스택</h2>
            <ul>
              ${(result.technologies || []).map(tech => `
                <li>${tech.name} ${tech.version || '(버전 미확인)'} - ${tech.category} (신뢰도: ${Math.round(tech.confidence * 100)}%)</li>
              `).join('')}
            </ul>

            <p style="margin-top: 40px; color: #6b7280; font-size: 0.9em;">생성 일시: ${new Date().toLocaleString('ko-KR')}</p>
          </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
    } else {
      // TXT download
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Mirage_Defense_CVE_Scan_${result.domain}_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              취약점 정밀 진단
            </h1>
            <p className="mt-2 text-gray-600">
              서버, 기술 스택, CVE 취약점을 심층 분석하여 보안 위협을 식별합니다.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            대상 도메인
          </label>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Globe className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="example.com"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                onKeyDown={(e) => e.key === 'Enter' && handleScan('scan')}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleScan('fingerprint')}
                disabled={loading}
                className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                빠른 진단
              </button>
              <button
                onClick={() => handleScan('scan')}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-50 shadow-md transition-all flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? (
                  <Activity className="w-4 h-4 animate-spin" />
                ) : (
                  <Shield className="w-4 h-4" />
                )}
                {loading ? '분석 중...' : '스캔 시작'}
              </button>
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500 flex items-center gap-1">
            <Info className="w-3 h-3" />
            빠른 진단은 CVE 조회를 건너뛰어 결과를 더 빠르게 제공합니다.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg animate-fade-in">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-red-700 whitespace-pre-line">{error}</p>
              </div>
            </div>
          </div>
        )}

        {loading && !result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="max-w-2xl mx-auto">
              {/* Progress Circle */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative w-24 h-24">
                  <svg className="transform -rotate-90 w-24 h-24">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#3b82f6"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * scanProgress) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Shield className="w-8 h-8 text-blue-600 animate-pulse" />
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <h3 className="text-xl font-semibold text-gray-900">{scanStatus}</h3>
                  <p className="text-sm text-gray-500 mt-1">진행률: {Math.round(scanProgress)}%</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${scanProgress}%` }}
                  ></div>
                </div>
              </div>

              {/* Time Info */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-sm text-gray-500 mb-1">경과 시간</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {Math.floor(elapsedTime / 60)}:{String(elapsedTime % 60).padStart(2, '0')}
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-sm text-blue-600 mb-1">예상 남은 시간</div>
                  <div className="text-2xl font-bold text-blue-900">
                    {scanProgress > 0
                      ? `${Math.max(0, Math.ceil(((180 - elapsedTime) * (100 - scanProgress)) / 100 / 60))}:${String(Math.max(0, Math.ceil(((180 - elapsedTime) * (100 - scanProgress)) / 100) % 60)).padStart(2, '0')}`
                      : '2-3분'}
                  </div>
                </div>
              </div>

              {/* Status Steps */}
              <div className="space-y-2">
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  scanProgress >= 10 ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'
                }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    scanProgress >= 10 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {scanProgress >= 10 ? '✓' : '1'}
                  </div>
                  <span className="text-sm font-medium">도메인 정보 수집</span>
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  scanProgress >= 25 ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'
                }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    scanProgress >= 25 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {scanProgress >= 25 ? '✓' : '2'}
                  </div>
                  <span className="text-sm font-medium">기술 스택 탐지</span>
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  scanProgress >= 50 ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'
                }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    scanProgress >= 50 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {scanProgress >= 50 ? '✓' : '3'}
                  </div>
                  <span className="text-sm font-medium">CVE 데이터베이스 검색</span>
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  scanProgress >= 75 ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'
                }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    scanProgress >= 75 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {scanProgress >= 75 ? '✓' : '4'}
                  </div>
                  <span className="text-sm font-medium">취약점 매칭 및 분석</span>
                </div>
              </div>

              {/* Info Message */}
              <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">스캔이 진행 중입니다</p>
                  <p className="text-blue-700">
                    평균 2-3분이 소요되며, 도메인의 복잡도에 따라 시간이 달라질 수 있습니다.
                    페이지를 닫아도 백그라운드에서 계속 진행됩니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {result && result.summary && (
          <div className="animate-fade-in space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center">
                <RiskGauge score={result.summary.risk_score || 0} />
                <div className="mt-4 text-center">
                  <span className="text-gray-500 text-sm">분석 소요 시간: {result.duration || 'N/A'}</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 md:col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">발견된 요약</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <div className="text-red-600 text-sm font-medium mb-1">Critical</div>
                    <div className="text-3xl font-bold text-gray-900">{result.summary.critical_count || 0}</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                    <div className="text-orange-600 text-sm font-medium mb-1">High</div>
                    <div className="text-3xl font-bold text-gray-900">{result.summary.high_count || 0}</div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                    <div className="text-yellow-600 text-sm font-medium mb-1">Medium</div>
                    <div className="text-3xl font-bold text-gray-900">{result.summary.medium_count || 0}</div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="text-blue-600 text-sm font-medium mb-1">Technologies</div>
                    <div className="text-3xl font-bold text-gray-900">{result.summary.total_technologies || 0}</div>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex items-start gap-3">
                    <Server className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <div className="text-sm text-gray-500">서버 정보</div>
                      <div className="font-medium text-gray-900">{result.server?.ip || 'N/A'}</div>
                      <div className="text-sm text-gray-600">{result.server?.server_banner || 'Unknown Server'}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <div className="text-sm text-gray-500">TLS/SSL</div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{result.tls?.version || 'N/A'}</span>
                        {result.tls?.is_valid ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                      <div className="text-sm text-gray-600">만료: {result.tls?.days_until_expiry ?? 'N/A'}일 남음</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'overview'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    취약점 목록 ({(result.vulnerabilities || []).length})
                  </button>
                  <button
                    onClick={() => setActiveTab('tech')}
                    className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'tech'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    기술 스택 ({(result.technologies || []).length})
                  </button>
                  {result.port_scan_summary && (
                    <button
                      onClick={() => setActiveTab('ports')}
                      className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                        activeTab === 'ports'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      포트 스캔 ({result.port_scan_summary.open_ports})
                    </button>
                  )}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {(result.vulnerabilities || []).length === 0 ? (
                      <div className="space-y-6">
                        <div className="text-center py-8 bg-green-50 border border-green-200 rounded-lg">
                          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
                          <h3 className="text-lg font-semibold text-green-900 mb-2">
                            알려진 CVE 취약점이 없습니다
                          </h3>
                          <p className="text-sm text-green-700">
                            현재 탐지된 기술 스택에서 공개된 CVE 취약점을 발견하지 못했습니다.
                          </p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                          <div className="flex items-start gap-3 mb-4">
                            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-blue-900 mb-2">스캔된 기술 스택</h4>
                              <p className="text-sm text-blue-800 mb-4">
                                다음 기술들의 버전을 확인하여 안전한 버전을 사용하고 있는지 검토하세요.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {(result.technologies || []).map((tech, idx) => (
                              <div key={idx} className="bg-white rounded-lg p-4 border border-blue-100">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="bg-blue-100 p-2 rounded">
                                      <Cpu className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div>
                                      <div className="font-semibold text-gray-900">{tech.name}</div>
                                      {tech.version ? (
                                        <div className="flex items-center gap-2 mt-1">
                                          <span className="text-sm font-mono bg-green-100 text-green-800 px-2 py-0.5 rounded">
                                            v{tech.version}
                                          </span>
                                          <span className="text-xs text-gray-500">
                                            • {Math.round(tech.confidence * 100)}% 신뢰도
                                          </span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2 mt-1">
                                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded flex items-center gap-1">
                                            <AlertTriangle className="w-3 h-3" />
                                            버전 미확인 - 수동 검토 필요
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-xs text-gray-500 mb-1">{tech.category}</div>
                                    {tech.version ? (
                                      <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                                    ) : (
                                      <AlertTriangle className="w-5 h-5 text-yellow-500 ml-auto" />
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mt-4 pt-4 border-t border-blue-200">
                            <div className="text-sm text-blue-800">
                              <strong>권장 사항:</strong>
                              <ul className="list-disc list-inside mt-2 space-y-1 text-blue-700">
                                <li>버전이 확인된 기술은 최신 보안 패치가 적용된 버전인지 확인하세요</li>
                                <li>버전이 미확인된 기술은 수동으로 버전을 확인하고 업데이트하세요</li>
                                <li>정기적으로 재스캔하여 새로운 CVE가 발견되는지 모니터링하세요</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* 통계 요약 카드 */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                          <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-xs font-medium text-red-600 mb-1">CRITICAL</div>
                                <div className="text-2xl font-bold text-red-700">{result.summary.critical_count}</div>
                              </div>
                              <AlertOctagon className="w-8 h-8 text-red-500" />
                            </div>
                          </div>
                          <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-xs font-medium text-orange-600 mb-1">HIGH</div>
                                <div className="text-2xl font-bold text-orange-700">{result.summary.high_count}</div>
                              </div>
                              <AlertTriangle className="w-8 h-8 text-orange-500" />
                            </div>
                          </div>
                          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-xs font-medium text-yellow-600 mb-1">MEDIUM</div>
                                <div className="text-2xl font-bold text-yellow-700">{result.summary.medium_count}</div>
                              </div>
                              <Info className="w-8 h-8 text-yellow-500" />
                            </div>
                          </div>
                          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-xs font-medium text-blue-600 mb-1">LOW</div>
                                <div className="text-2xl font-bold text-blue-700">{result.summary.low_count}</div>
                              </div>
                              <Info className="w-8 h-8 text-blue-500" />
                            </div>
                          </div>
                        </div>

                        {/* 리포트 다운로드 버튼 */}
                        <div className="flex justify-end gap-3 mb-4">
                          <button
                            onClick={() => downloadReport('txt')}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            TXT 다운로드
                          </button>
                          <button
                            onClick={() => downloadReport('pdf')}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            PDF 다운로드
                          </button>
                        </div>

                        {/* 취약점 목록 */}
                        {sortedVulnerabilities.map((vuln, idx) => {
                          // Extract fix command from remediation text
                          const fixCommandMatch = vuln.remediation.match(/npm install [^\n]+|yarn add [^\n]+/);
                          const fixCommand = fixCommandMatch
                            ? fixCommandMatch[0]
                            : vuln.affected_product.toLowerCase().includes('next')
                            ? `npm install next@14.2.35`
                            : vuln.affected_product.toLowerCase().includes('react')
                            ? `npm install react@latest react-dom@latest`
                            : `npm update ${vuln.affected_product.toLowerCase()}`;

                          return (
                            <div key={idx} className="border-2 border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all">
                              <div className="flex flex-col gap-4">
                                {/* Header */}
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <SeverityBadge severity={vuln.severity} />
                                    <span className="font-mono text-lg font-bold text-gray-800 bg-gray-100 px-3 py-1 rounded">
                                      {vuln.cve_id}
                                    </span>
                                    {vuln.cvss && (
                                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded">
                                        <TrendingUp className="w-4 h-4 text-gray-600" />
                                        <span className={`text-sm font-bold ${
                                          vuln.cvss.base_score >= 9 ? 'text-red-600' :
                                          vuln.cvss.base_score >= 7 ? 'text-orange-600' :
                                          vuln.cvss.base_score >= 5 ? 'text-yellow-600' :
                                          'text-blue-600'
                                        }`}>
                                          CVSS {vuln.cvss.base_score}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  <button
                                    onClick={() => handleCVELookup(vuln.cve_id)}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1 shrink-0"
                                  >
                                    상세 <ArrowRight className="w-4 h-4" />
                                  </button>
                                </div>

                                {/* Product Info */}
                                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                                  <div className="text-sm text-blue-600 font-medium mb-1">영향받는 제품</div>
                                  <div className="text-lg font-semibold text-blue-900 mb-2">
                                    {vuln.affected_product}
                                  </div>
                                  <div className="grid grid-cols-2 gap-3 text-sm mt-2">
                                    <div>
                                      <span className="text-gray-600">취약 버전:</span>
                                      <span className="ml-2 font-mono font-semibold text-orange-700">{vuln.affected_version}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-600">탐지된 버전:</span>
                                      <span className="ml-2 font-mono font-semibold text-red-600">v{vuln.detected_version}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Description */}
                                <div>
                                  <div className="text-sm font-semibold text-gray-700 mb-2">취약점 설명</div>
                                  <p className="text-gray-800 leading-relaxed">{vuln.description}</p>
                                </div>

                                {/* CVSS Details */}
                                {vuln.cvss && (
                                  <div className="bg-gray-50 rounded-lg p-3">
                                    <div className="text-sm font-semibold text-gray-700 mb-2">CVSS v3.1 벡터</div>
                                    <code className="text-xs text-gray-600 font-mono break-all">{vuln.cvss.vector}</code>
                                  </div>
                                )}

                                {/* Remediation */}
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                  <div className="text-sm font-semibold text-green-800 mb-3 flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" />
                                    해결 방안
                                  </div>
                                  <div className="text-green-900 mb-3 whitespace-pre-wrap leading-relaxed">
                                    {vuln.remediation}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </div>
                )}

                {activeTab === 'tech' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(result.technologies || []).map((tech, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="bg-blue-50 p-2 rounded-lg">
                            <Cpu className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-gray-900 text-lg">{tech.name}</div>
                            <div className="mt-1">
                              {tech.version ? (
                                <div className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2.5 py-1 rounded-md font-medium text-sm">
                                  <span className="font-mono">v{tech.version}</span>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md text-xs">
                                  <AlertTriangle className="w-3 h-3" />
                                  버전 미확인
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">카테고리</span>
                            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs font-medium">
                              {tech.category}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">탐지 신뢰도</span>
                            <div className="flex items-center gap-1">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    tech.confidence >= 0.9 ? 'bg-green-500' :
                                    tech.confidence >= 0.7 ? 'bg-yellow-500' :
                                    'bg-orange-500'
                                  }`}
                                  style={{ width: `${tech.confidence * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-medium text-gray-700">
                                {Math.round(tech.confidence * 100)}%
                              </span>
                            </div>
                          </div>

                          {tech.detected_by && tech.detected_by.length > 0 && (
                            <div className="pt-2 border-t border-gray-100">
                              <div className="text-xs text-gray-400 mb-1">탐지 방법</div>
                              <div className="flex flex-wrap gap-1">
                                {tech.detected_by.map((method, i) => (
                                  <span key={i} className="text-xs bg-gray-50 text-gray-600 px-2 py-0.5 rounded border border-gray-200">
                                    {method}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'ports' && result.port_scan_summary && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                        <div className="text-green-600 text-sm font-medium mb-1">Open</div>
                        <div className="text-3xl font-bold text-gray-900">{result.port_scan_summary.open_ports}</div>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                        <div className="text-red-600 text-sm font-medium mb-1">Closed</div>
                        <div className="text-3xl font-bold text-gray-900">{result.port_scan_summary.closed_ports}</div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <div className="text-gray-600 text-sm font-medium mb-1">Filtered</div>
                        <div className="text-3xl font-bold text-gray-900">{result.port_scan_summary.filtered_ports}</div>
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <div className="text-blue-600 text-sm font-medium mb-1">Total</div>
                        <div className="text-3xl font-bold text-gray-900">{result.port_scan_summary.total_ports}</div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
                      <div className="flex items-center justify-between">
                        <span>스캔 시간:</span>
                        <span className="font-medium text-gray-900">{result.port_scan_summary.duration}</span>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                        <h4 className="font-semibold text-gray-900">포트별 상세 정보</h4>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">포트</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">서비스</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">상태</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">버전</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">배너</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.port_scan_summary.results.map((port, idx) => (
                              <tr key={idx} className="border-t border-gray-200 hover:bg-gray-50">
                                <td className="px-4 py-3 font-medium text-gray-900">{port.port}</td>
                                <td className="px-4 py-3 text-gray-700">{port.service}</td>
                                <td className="px-4 py-3">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                    port.status === 'open' ? 'bg-green-100 text-green-700 border-green-200' :
                                    port.status === 'closed' ? 'bg-red-100 text-red-700 border-red-200' :
                                    'bg-gray-100 text-gray-700 border-gray-200'
                                  }`}>
                                    {port.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-gray-700">{port.version || '-'}</td>
                                <td className="px-4 py-3 text-gray-700 font-mono text-xs max-w-xs truncate">{port.banner || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedCVE && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <AlertOctagon className="w-6 h-6 text-red-500" />
                  {selectedCVE.id}
                </h3>
                <p className="text-sm text-gray-500 mt-1">게시일: {selectedCVE.published}</p>
              </div>
              <button 
                onClick={() => setSelectedCVE(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">요약</h4>
                <p className="text-gray-700 leading-relaxed">{selectedCVE.summary}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">CVSS 점수</span>
                  <span className={`text-2xl font-bold ${
                    selectedCVE.cvss >= 9 ? 'text-red-600' :
                    selectedCVE.cvss >= 7 ? 'text-orange-600' :
                    'text-yellow-600'
                  }`}>{selectedCVE.cvss}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${
                      selectedCVE.cvss >= 9 ? 'bg-red-600' :
                      selectedCVE.cvss >= 7 ? 'bg-orange-500' :
                      'bg-yellow-500'
                    }`} 
                    style={{ width: `${selectedCVE.cvss * 10}%` }}
                  ></div>
                </div>
              </div>

              {selectedCVE.references && selectedCVE.references.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">참고 자료</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {selectedCVE.references.map((ref, idx) => (
                      <li key={idx} className="text-sm truncate text-blue-600 hover:underline cursor-pointer">
                        <a href={ref} target="_blank" rel="noopener noreferrer">{ref}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setSelectedCVE(null)}
                className="w-full py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Domain Verification Drawer */}
      <DomainVerificationDrawer
        isOpen={verificationDrawerOpen}
        onClose={() => {
          setVerificationDrawerOpen(false);
          setPendingScanType(null);
        }}
        domain={domain.trim()}
        onVerified={() => {
          setVerificationDrawerOpen(false);
          // Restart scan after verification
          if (pendingScanType) {
            handleScan(pendingScanType);
          }
          setPendingScanType(null);
        }}
      />
    </DashboardLayout>
  );
};

export default VulnScan;
