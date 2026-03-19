import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Shield,
  Clock,
  AlertTriangle,
  TrendingUp,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { apiClient } from '../config/api';
import { csrfProtection } from '../utils/security';

interface ScanSummary {
  total_vulnerabilities: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  risk_score: number;
  risk_level: string;
}

interface Scan {
  id: string;
  domain: string;
  status: string;
  created_at: string;
  completed_at?: string;
  duration: number;
  summary: ScanSummary;
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface Stats {
  total_scans: number;
  high_risk_scans: number;
  recent_24h: number;
  unique_domains: number;
}

// MirageDefense 백엔드 사용 (CORS 문제 해결)
const CVE_API_URL = import.meta.env.VITE_API_URL || 'https://suy827hbb9.execute-api.ap-northeast-2.amazonaws.com/v1';

// Security: UUID v4 validation to prevent injection attacks
const validateScanId = (scanId: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(scanId);
};

// Security: Sanitize filenames to prevent XSS via malicious domain names
const sanitizeFilename = (name: string): string => {
  return name.replace(/[^a-zA-Z0-9.-]/g, '_');
};

const ScanHistory: React.FC = () => {
  const navigate = useNavigate();
  const [scans, setScans] = useState<Scan[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchScans();
  }, [domainFilter, statusFilter, sortBy, sortOrder, currentPage]);

  const fetchScans = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('miragedefense_auth_token');
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
        sort_by: sortBy,
        sort_order: sortOrder,
      });

      if (domainFilter) params.append('domain', domainFilter);
      if (statusFilter) params.append('status', statusFilter);
      if (searchTerm) params.append('domain', searchTerm);

      const response = await fetch(`${CVE_API_URL}/dashboard/cve/scans?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('스캔 이력을 불러오는데 실패했습니다.');
      }

      const data = await response.json();

      if (data.success) {
        setScans(data.data.scans || []);
        setPagination(data.data.pagination);
        setStats(data.data.stats);
      }
    } catch (err: any) {
      console.error('Failed to fetch scans:', err);
      setError(err.message || '알 수 없는 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    // Security: Validate UUID format to prevent injection attacks
    if (!validateScanId(scanId)) {
      alert('유효하지 않은 스캔 ID 형식입니다.');
      return;
    }

    if (!confirm('이 스캔 결과를 삭제하시겠습니까?')) {
      return;
    }

    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const csrfToken = csrfProtection.getToken();

      const response = await fetch(`${CVE_API_URL}/dashboard/cve/scans/${scanId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-CSRF-Token': csrfToken || '', // Security: CSRF protection
        },
      });

      if (response.ok) {
        fetchScans(); // Refresh list
      } else {
        alert('삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error('Failed to delete scan:', err);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  const handleDownloadPDF = async (scanId: string, domain: string) => {
    // Security: Validate UUID format to prevent injection attacks
    if (!validateScanId(scanId)) {
      alert('유효하지 않은 스캔 ID 형식입니다.');
      return;
    }

    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const response = await fetch(`${CVE_API_URL}/dashboard/cve/scans/${scanId}/report?format=pdf`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('PDF 생성에 실패했습니다.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Security: Sanitize filename to prevent XSS
      a.download = `scan-report-${sanitizeFilename(domain)}-${scanId.substring(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message || 'PDF 다운로드에 실패했습니다.');
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-red-600 bg-red-50';
    if (score >= 50) return 'text-orange-600 bg-orange-50';
    if (score >= 20) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const getRiskIcon = (score: number) => {
    if (score >= 80) return '🔥';
    if (score >= 50) return '⚠️';
    if (score >= 20) return '⚠️';
    return '✅';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}분 ${secs}초`;
  };

  if (loading && scans.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              스캔 이력
            </h1>
            <p className="text-gray-600 mt-2">
              과거 취약점 스캔 결과를 확인하세요
            </p>
          </div>
          <button
            onClick={() => navigate('/vuln-scan')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            새 스캔
          </button>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">총 스캔</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total_scans}</p>
                </div>
                <FileText className="w-10 h-10 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">고위험 스캔</p>
                  <p className="text-3xl font-bold text-red-600">{stats.high_risk_scans}</p>
                </div>
                <AlertTriangle className="w-10 h-10 text-red-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">최근 24시간</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.recent_24h}</p>
                </div>
                <Clock className="w-10 h-10 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">스캔한 도메인</p>
                  <p className="text-3xl font-bold text-green-600">{stats.unique_domains}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-500 opacity-20" />
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="도메인 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchScans()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="created_at">날짜순</option>
              <option value="risk_score">위험도순</option>
              <option value="domain">도메인순</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="desc">내림차순</option>
              <option value="asc">오름차순</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">모든 상태</option>
              <option value="completed">완료</option>
              <option value="failed">실패</option>
              <option value="running">진행중</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Scan List Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    도메인
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    스캔 시간
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    위험도
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    취약점
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    상태
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    액션
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {scans.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>스캔 이력이 없습니다.</p>
                      <button
                        onClick={() => navigate('/vuln-scan')}
                        className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        첫 스캔 시작하기 →
                      </button>
                    </td>
                  </tr>
                ) : (
                  scans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{scan.domain}</div>
                            <div className="text-xs text-gray-500">ID: {scan.id.substring(0, 8)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{formatDate(scan.created_at)}</div>
                        <div className="text-xs text-gray-500">{formatDuration(scan.duration)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${getRiskColor(scan.summary.risk_score)}`}>
                          <span>{getRiskIcon(scan.summary.risk_score)}</span>
                          <span className="font-semibold">{scan.summary.risk_score}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm">
                          {scan.summary.critical_count > 0 && (
                            <span className="text-red-600 font-medium">🔴 {scan.summary.critical_count}</span>
                          )}
                          {scan.summary.high_count > 0 && (
                            <span className="text-orange-600 font-medium">🟠 {scan.summary.high_count}</span>
                          )}
                          {scan.summary.medium_count > 0 && (
                            <span className="text-yellow-600 font-medium">🟡 {scan.summary.medium_count}</span>
                          )}
                          {scan.summary.total_vulnerabilities === 0 && (
                            <span className="text-green-600">✓ 취약점 없음</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          scan.status === 'completed' ? 'bg-green-100 text-green-800' :
                          scan.status === 'failed' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {scan.status === 'completed' ? '✓ 완료' :
                           scan.status === 'failed' ? '✗ 실패' :
                           '⏳ 진행중'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/vuln-scan?scan_id=${scan.id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="상세 보기"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(scan.id, scan.domain)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="PDF 다운로드"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteScan(scan.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.total_pages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                총 <span className="font-medium">{pagination.total}</span>개 중{' '}
                <span className="font-medium">{((pagination.page - 1) * pagination.limit) + 1}</span>-
                <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span>개 표시
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-gray-700">
                  페이지 {pagination.page} / {pagination.total_pages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(pagination.total_pages, currentPage + 1))}
                  disabled={currentPage === pagination.total_pages}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ScanHistory;
