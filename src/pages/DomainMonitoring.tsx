import React, { useState, useEffect } from 'react';
import { Globe, Shield, Search, AlertTriangle, CheckCircle, Clock, Mail, Plus, RefreshCw, Trash2, Eye } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DomainVerificationDrawer from '../components/DomainVerificationDrawer';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

interface Scan {
  id: string;
  domain: string;
  scan_types: string[];
  status: 'queued' | 'running' | 'completed' | 'failed';
  created_at: string;
  completed_at?: string;
  error_message?: string;
}

interface ScanResults {
  subdomains?: {
    count: number;
    items: Array<{
      name: string;
      ips: string[];
      sources: string[];
    }>;
  };
  typosquats?: {
    count: number;
    items: Array<{
      domain: string;
      fuzzer: string;
      registered: boolean;
      risk_score: number;
    }>;
  };
  takeovers?: {
    count: number;
    items: Array<{
      subdomain: string;
      service: string;
      severity: string;
      vulnerable: boolean;
    }>;
  };
}

interface EmailScan {
  id: string;
  domain: string;
  status: string;
  spf_valid: boolean;
  spf_record?: string;
  spf_score: number;
  dkim_valid: boolean;
  dkim_selector?: string;
  dkim_score: number;
  dmarc_valid: boolean;
  dmarc_record?: string;
  dmarc_policy?: string;
  dmarc_score: number;
  overall_score: number;
  grade: string;
  issues_count: number;
  duration?: number;
  created_at: string;
}

const DomainMonitoring: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scans' | 'email'>('scans');
  const [scans, setScans] = useState<Scan[]>([]);
  const [emailScans, setEmailScans] = useState<EmailScan[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);
  const [scanResults, setScanResults] = useState<ScanResults | null>(null);
  const [selectedEmailScan, setSelectedEmailScan] = useState<EmailScan | null>(null);

  // New scan form
  const [newScanDomain, setNewScanDomain] = useState('');
  const [scanTypes, setScanTypes] = useState({
    subdomain: true,
    typosquat: false,
    takeover: false,
  });
  const [showNewScanForm, setShowNewScanForm] = useState(false);

  // Domain verification states
  const [verificationDrawerOpen, setVerificationDrawerOpen] = useState(false);
  const [pendingScanDomain, setPendingScanDomain] = useState('');
  const [pendingScanType, setPendingScanType] = useState<'scan' | 'email' | null>(null);

  const API_URL = import.meta.env.VITE_DOMAIN_MONITORING_API_URL || 'https://your-api.execute-api.region.amazonaws.com/prod';

  useEffect(() => {
    fetchScans();
    fetchEmailScans();
  }, []);

  // Auto-refresh when there are scans in progress
  useEffect(() => {
    const hasInProgressScans = scans.some(scan =>
      scan.status === 'queued' || scan.status === 'running'
    );

    if (hasInProgressScans) {
      const interval = setInterval(() => {
        console.log('Auto-refreshing scans due to in-progress scans...');
        fetchScans();
      }, 5000); // Refresh every 5 seconds

      return () => clearInterval(interval);
    }
  }, [scans]);

  const fetchScans = async () => {
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${API_URL}/api/domain-monitoring/scans`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Scans API response:', data);
        setScans(data.scans || []);
      }
    } catch (error) {
      console.error('Failed to fetch scans:', error);
    }
  };

  const fetchEmailScans = async () => {
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${API_URL}/api/domain-monitoring/email/scans`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Email scans API response:', data);
        setEmailScans(data.scans || []);
      }
    } catch (error) {
      console.error('Failed to fetch email scans:', error);
    }
  };

  const checkDomainVerification = async (domainToCheck: string): Promise<boolean> => {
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

  const handleCreateScan = async () => {
    if (!newScanDomain.trim()) {
      alert('도메인을 입력해주세요');
      return;
    }

    // Check domain verification
    const isVerified = await checkDomainVerification(newScanDomain.trim());
    if (!isVerified) {
      // Show verification drawer
      setPendingScanDomain(newScanDomain.trim());
      setPendingScanType('scan');
      setVerificationDrawerOpen(true);
      return;
    }

    const selectedTypes = Object.entries(scanTypes)
      .filter(([_, enabled]) => enabled)
      .map(([type, _]) => type);

    if (selectedTypes.length === 0) {
      alert('최소 하나의 스캔 타입을 선택해주세요');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${API_URL}/api/domain-monitoring/scans`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: newScanDomain.trim(),
          scan_types: selectedTypes,
        }),
      });

      if (response.ok) {
        alert('스캔이 시작되었습니다!');
        setNewScanDomain('');
        setShowNewScanForm(false);
        fetchScans();
      } else {
        const error = await response.json();
        alert(`스캔 생성 실패: ${error.message || '알 수 없는 오류'}`);
      }
    } catch (error) {
      console.error('Failed to create scan:', error);
      alert('스캔 생성 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmailScan = async () => {
    if (!newScanDomain.trim()) {
      alert('도메인을 입력해주세요');
      return;
    }

    // Check domain verification
    const isVerified = await checkDomainVerification(newScanDomain.trim());
    if (!isVerified) {
      // Show verification drawer
      setPendingScanDomain(newScanDomain.trim());
      setPendingScanType('email');
      setVerificationDrawerOpen(true);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${API_URL}/api/domain-monitoring/email/scan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: newScanDomain.trim(),
        }),
      });

      if (response.ok) {
        alert('이메일 보안 스캔이 완료되었습니다!');
        setNewScanDomain('');
        setShowNewScanForm(false);
        fetchEmailScans();
      } else {
        const error = await response.json();
        alert(`스캔 실패: ${error.message || '알 수 없는 오류'}`);
      }
    } catch (error) {
      console.error('Failed to create email scan:', error);
      alert('이메일 스캔 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const handleViewResults = async (scan: Scan) => {
    setSelectedScan(scan);

    if (scan.status === 'completed') {
      try {
        const token = localStorage.getItem('miragedefense_auth_token');
        console.log('Fetching results for scan:', scan.id);
        const response = await fetch(`${API_URL}/api/domain-monitoring/scans/${scan.id}/results`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        console.log('Response status:', response.status);
        if (response.ok) {
          const data = await response.json();
          console.log('Scan results received:', data);
          setScanResults(data);
        } else {
          const errorData = await response.json();
          console.error('API error:', response.status, errorData);
        }
      } catch (error) {
        console.error('Failed to fetch scan results:', error);
      }
    }
  };

  const handleViewEmailScanDetails = async (scan: EmailScan) => {
    setSelectedEmailScan(scan);
  };

  const handleDeleteScan = async (scanId: string) => {
    if (!confirm('이 스캔을 삭제하시겠습니까?')) return;

    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${API_URL}/api/domain-monitoring/scans/${scanId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert('스캔이 삭제되었습니다');
        fetchScans();
        if (selectedScan?.id === scanId) {
          setSelectedScan(null);
          setScanResults(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete scan:', error);
      alert('스캔 삭제 중 오류가 발생했습니다');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      queued: { color: 'bg-gray-100 text-gray-600', icon: Clock, label: '대기 중' },
      running: { color: 'bg-blue-100 text-blue-600', icon: RefreshCw, label: '진행 중' },
      completed: { color: 'bg-green-100 text-green-600', icon: CheckCircle, label: '완료' },
      failed: { color: 'bg-red-100 text-red-600', icon: AlertTriangle, label: '실패' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.queued;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const getGradeBadge = (grade: string) => {
    const gradeColors = {
      'A+': 'bg-green-500',
      'A': 'bg-green-400',
      'B': 'bg-yellow-400',
      'C': 'bg-orange-400',
      'D': 'bg-red-400',
      'F': 'bg-red-600',
    };

    return (
      <span className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-white font-bold ${gradeColors[grade as keyof typeof gradeColors] || 'bg-gray-400'}`}>
        {grade}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <Globe className="w-8 h-8 text-blue-600 mr-3" />
              도메인 모니터링
            </h1>
            <p className="mt-2 text-gray-600">
              브랜드 보호 및 타이포스쿼팅 탐지
            </p>
          </div>
          <button
            onClick={() => setShowNewScanForm(!showNewScanForm)}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            새 스캔 시작
          </button>
        </div>

        {/* New Scan Form */}
        {showNewScanForm && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">새 스캔 생성</h3>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-4">
              <div className="flex space-x-4">
                <button
                  onClick={() => setActiveTab('scans')}
                  className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'scans'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Shield className="w-4 h-4 inline mr-1" />
                  도메인 스캔
                </button>
                <button
                  onClick={() => setActiveTab('email')}
                  className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'email'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Mail className="w-4 h-4 inline mr-1" />
                  이메일 보안
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  도메인
                </label>
                <input
                  type="text"
                  value={newScanDomain}
                  onChange={(e) => setNewScanDomain(e.target.value)}
                  placeholder="example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {activeTab === 'scans' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    스캔 타입
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={scanTypes.subdomain}
                        onChange={(e) => setScanTypes({ ...scanTypes, subdomain: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">서브도메인 탐지</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={scanTypes.typosquat}
                        onChange={(e) => setScanTypes({ ...scanTypes, typosquat: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">타이포스쿼팅 탐지</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={scanTypes.takeover}
                        onChange={(e) => setScanTypes({ ...scanTypes, takeover: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">서브도메인 탈취 취약점</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={activeTab === 'scans' ? handleCreateScan : handleCreateEmailScan}
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                >
                  {loading ? '스캔 중...' : '스캔 시작'}
                </button>
                <button
                  onClick={() => setShowNewScanForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs for viewing results */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-4">
            <button
              onClick={() => { setActiveTab('scans'); setSelectedScan(null); setScanResults(null); }}
              className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'scans'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              도메인 스캔 ({scans.length})
            </button>
            <button
              onClick={() => { setActiveTab('email'); setSelectedScan(null); setScanResults(null); }}
              className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'email'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              이메일 보안 ({emailScans.length})
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'scans' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scans List */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">스캔 목록</h3>
                <button
                  onClick={fetchScans}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="새로고침"
                >
                  <RefreshCw className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              {scans.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">아직 스캔이 없습니다</p>
                  <p className="text-sm text-gray-400 mt-1">새 스캔을 시작해보세요</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scans.map((scan) => (
                    <div
                      key={scan.id}
                      className={`border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                        selectedScan?.id === scan.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                      onClick={() => handleViewResults(scan)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="font-medium text-gray-900 truncate">{scan.domain}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <span>{new Date(scan.created_at).toLocaleString('ko-KR')}</span>
                            <span>•</span>
                            <span>{scan.scan_types.join(', ')}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          {getStatusBadge(scan.status)}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteScan(scan.id);
                            }}
                            className="p-1 hover:bg-red-100 rounded transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                      {scan.error_message && (
                        <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                          {scan.error_message}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Scan Results */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">스캔 결과</h3>

              {!selectedScan ? (
                <div className="text-center py-12">
                  <Eye className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">스캔을 선택하여 결과를 확인하세요</p>
                </div>
              ) : selectedScan.status !== 'completed' ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-12 h-12 text-blue-500 mx-auto mb-3 animate-spin" />
                  <p className="text-gray-700 font-medium">스캔 진행 중...</p>
                  <p className="text-sm text-gray-500 mt-1">잠시만 기다려주세요</p>
                </div>
              ) : scanResults ? (
                <div className="space-y-4">
                  {scanResults.subdomains && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        서브도메인 ({scanResults.subdomains.count}개)
                      </h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {scanResults.subdomains.items.map((sub, idx) => (
                          <div key={idx} className="text-sm p-2 bg-gray-50 rounded">
                            <div className="font-medium text-gray-900">{sub.name}</div>
                            {sub.ips && sub.ips.length > 0 && (
                              <div className="text-xs text-gray-500 mt-1">
                                IP: {sub.ips.join(', ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResults.typosquats && scanResults.typosquats.count > 0 && (
                    <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                      <h4 className="font-semibold text-orange-900 mb-2 flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        타이포스쿼팅 ({scanResults.typosquats.count}개)
                      </h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {scanResults.typosquats.items.map((typo, idx) => (
                          <div key={idx} className="text-sm p-2 bg-white rounded">
                            <div className="font-medium text-gray-900">{typo.domain}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              위험도: {typo.risk_score}/100 • {typo.registered ? '등록됨' : '미등록'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResults.takeovers && scanResults.takeovers.count > 0 && (
                    <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                      <h4 className="font-semibold text-red-900 mb-2 flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        탈취 취약점 ({scanResults.takeovers.count}개)
                      </h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {scanResults.takeovers.items.map((takeover, idx) => (
                          <div key={idx} className="text-sm p-2 bg-white rounded">
                            <div className="font-medium text-gray-900">{takeover.subdomain}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              서비스: {takeover.service} • 심각도: {takeover.severity}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">결과를 불러오는 중...</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          // Email Scans Tab
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">이메일 보안 스캔</h3>
              <button
                onClick={fetchEmailScans}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="새로고침"
              >
                <RefreshCw className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {emailScans.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">아직 이메일 스캔이 없습니다</p>
                <p className="text-sm text-gray-400 mt-1">새 스캔을 시작해보세요</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {emailScans.map((scan) => (
                  <div key={scan.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="font-medium text-gray-900 truncate">{scan.domain}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(scan.created_at).toLocaleString('ko-KR')}
                        </span>
                      </div>
                      {getGradeBadge(scan.grade)}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">SPF</span>
                        {scan.spf_valid ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">DKIM</span>
                        {scan.dkim_valid ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">DMARC</span>
                        {scan.dmarc_valid ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">전체 점수</span>
                        <span className="font-semibold text-gray-900">{scan.overall_score}/100</span>
                      </div>
                      <button
                        onClick={() => handleViewEmailScanDetails(scan)}
                        className="w-full mt-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span>상세 보기</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Email Scan Details Modal */}
        {selectedEmailScan && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">이메일 보안 스캔 결과</h2>
                  <p className="text-sm text-gray-500 mt-1">{selectedEmailScan.domain}</p>
                </div>
                <button
                  onClick={() => setSelectedEmailScan(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Overall Score */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">전체 평가</h3>
                    {getGradeBadge(selectedEmailScan.grade)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">종합 점수</span>
                    <span className="text-3xl font-bold text-gray-900">{selectedEmailScan.overall_score}/100</span>
                  </div>
                  {selectedEmailScan.issues_count > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center text-amber-600">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        <span className="text-sm">{selectedEmailScan.issues_count}개의 보안 이슈 발견</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* SPF Details */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">SPF (Sender Policy Framework)</h3>
                      {selectedEmailScan.spf_valid ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <span className="text-lg font-semibold text-gray-900">{selectedEmailScan.spf_score}/33</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-600">상태:</span>
                      <span className={`text-sm ${selectedEmailScan.spf_valid ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedEmailScan.spf_valid ? '유효함' : '유효하지 않음'}
                      </span>
                    </div>
                    {selectedEmailScan.spf_record && (
                      <div>
                        <span className="text-sm font-medium text-gray-600 block mb-1">SPF 레코드:</span>
                        <div className="bg-gray-50 rounded p-3 text-xs font-mono text-gray-700 break-all">
                          {selectedEmailScan.spf_record}
                        </div>
                      </div>
                    )}
                    {!selectedEmailScan.spf_record && !selectedEmailScan.spf_valid && (
                      <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
                        SPF 레코드가 설정되어 있지 않습니다. 이메일 스푸핑 공격에 취약할 수 있습니다.
                      </div>
                    )}
                  </div>
                </div>

                {/* DKIM Details */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">DKIM (DomainKeys Identified Mail)</h3>
                      {selectedEmailScan.dkim_valid ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <span className="text-lg font-semibold text-gray-900">{selectedEmailScan.dkim_score}/33</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-600">상태:</span>
                      <span className={`text-sm ${selectedEmailScan.dkim_valid ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedEmailScan.dkim_valid ? '유효함' : '유효하지 않음'}
                      </span>
                    </div>
                    {selectedEmailScan.dkim_selector && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-600">DKIM 셀렉터:</span>
                        <span className="text-sm text-gray-700 font-mono bg-gray-50 px-2 py-1 rounded">
                          {selectedEmailScan.dkim_selector}
                        </span>
                      </div>
                    )}
                    {!selectedEmailScan.dkim_valid && (
                      <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
                        DKIM이 올바르게 설정되어 있지 않습니다. 이메일 무결성 검증이 불가능합니다.
                      </div>
                    )}
                  </div>
                </div>

                {/* DMARC Details */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">DMARC (Domain-based Message Authentication)</h3>
                      {selectedEmailScan.dmarc_valid ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <span className="text-lg font-semibold text-gray-900">{selectedEmailScan.dmarc_score}/34</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-600">상태:</span>
                      <span className={`text-sm ${selectedEmailScan.dmarc_valid ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedEmailScan.dmarc_valid ? '유효함' : '유효하지 않음'}
                      </span>
                    </div>
                    {selectedEmailScan.dmarc_policy && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-600">DMARC 정책:</span>
                        <span className="text-sm text-gray-700 font-semibold uppercase bg-blue-50 px-2 py-1 rounded">
                          {selectedEmailScan.dmarc_policy}
                        </span>
                      </div>
                    )}
                    {selectedEmailScan.dmarc_record && (
                      <div>
                        <span className="text-sm font-medium text-gray-600 block mb-1">DMARC 레코드:</span>
                        <div className="bg-gray-50 rounded p-3 text-xs font-mono text-gray-700 break-all">
                          {selectedEmailScan.dmarc_record}
                        </div>
                      </div>
                    )}
                    {!selectedEmailScan.dmarc_record && !selectedEmailScan.dmarc_valid && (
                      <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
                        DMARC 레코드가 설정되어 있지 않습니다. 이메일 인증 실패 시 처리 방법이 정의되지 않았습니다.
                      </div>
                    )}
                  </div>
                </div>

                {/* Scan Info */}
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                  <div className="flex items-center justify-between">
                    <span>스캔 시간:</span>
                    <span className="font-medium">{new Date(selectedEmailScan.created_at).toLocaleString('ko-KR')}</span>
                  </div>
                  {selectedEmailScan.duration && (
                    <div className="flex items-center justify-between mt-2">
                      <span>소요 시간:</span>
                      <span className="font-medium">{selectedEmailScan.duration.toFixed(2)}초</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
                <button
                  onClick={() => setSelectedEmailScan(null)}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Domain Verification Drawer */}
      <DomainVerificationDrawer
        isOpen={verificationDrawerOpen}
        onClose={() => {
          setVerificationDrawerOpen(false);
          setPendingScanDomain('');
          setPendingScanType(null);
        }}
        domain={pendingScanDomain}
        onVerified={() => {
          setVerificationDrawerOpen(false);
          // Restart scan after verification
          if (pendingScanType === 'scan') {
            handleCreateScan();
          } else if (pendingScanType === 'email') {
            handleCreateEmailScan();
          }
          setPendingScanDomain('');
          setPendingScanType(null);
        }}
      />
    </DashboardLayout>
  );
};

export default DomainMonitoring;
