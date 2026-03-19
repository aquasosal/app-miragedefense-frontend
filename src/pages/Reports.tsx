import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Target, Download, Calendar, Filter } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import { apiClient } from '../config/api';
import { authState } from '../utils/auth';

interface ReportSummary {
  total_campaigns: number;
  total_employees: number;
  overall_click_rate: number;
  training_completion: number;
  security_score: number;
  most_vulnerable_dept: string;
  improvement_rate: number;
}

interface TrendDataPoint {
  period: string;
  date: string;
  campaign_count: number;
  total_emails: number;
  click_count: number;
  click_rate: number;
  security_score: number;
}

interface DepartmentTrend {
  department: string;
  trend_data: TrendDataPoint[];
}

const Reports = () => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [deptData, setDeptData] = useState<DepartmentTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [deptLoading, setDeptLoading] = useState(true);
  const [period, setPeriod] = useState('monthly');
  const [groupBy, setGroupBy] = useState('month');

  useEffect(() => {
    fetchReportSummary();
    fetchTrendData();
    fetchDepartmentData();
  }, []);

  useEffect(() => {
    fetchTrendData();
  }, [period]);

  const fetchReportSummary = async () => {
    try {
      const companyId = authState.getCompanyId();
      if (!companyId) return;

      const response = await apiClient.get(`/reports/summary?company_id=${companyId}`);
      if (response.success && response.data) {
        setSummary(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch report summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendData = async () => {
    setTrendsLoading(true);
    try {
      const companyId = authState.getCompanyId();
      if (!companyId) return;

      const response = await apiClient.get(`/reports/trends?company_id=${companyId}&period=${period}&group_by=month`);
      if (response.success && response.data) {
        const formattedData = (response.data as TrendDataPoint[]).map(item => ({
          ...item,
          period: formatPeriod(item.period),
          click_rate: Number(item.click_rate?.toFixed(1) || 0),
          security_score: item.security_score || 100
        }));
        setTrendData(formattedData);
      }
    } catch (error) {
      console.error('Failed to fetch trend data:', error);
    } finally {
      setTrendsLoading(false);
    }
  };

  const fetchDepartmentData = async () => {
    setDeptLoading(true);
    try {
      const companyId = authState.getCompanyId();
      if (!companyId) return;

      const response = await apiClient.get(`/reports/trends?company_id=${companyId}&period=${period}&group_by=department`);
      if (response.success && response.data) {
        setDeptData(response.data as DepartmentTrend[]);
      }
    } catch (error) {
      console.error('Failed to fetch department data:', error);
    } finally {
      setDeptLoading(false);
    }
  };

  const formatPeriod = (period: string) => {
    if (!period) return '';
    const [year, month] = period.split('-');
    return `${year}.${month}`;
  };

  const getDeptChartData = () => {
    return deptData.map(dept => {
      const totalEmails = dept.trend_data.reduce((sum, d) => sum + (d.total_emails || 0), 0);
      const totalClicks = dept.trend_data.reduce((sum, d) => sum + (d.click_count || 0), 0);
      const clickRate = totalEmails > 0 ? (totalClicks / totalEmails) * 100 : 0;
      return {
        department: dept.department || '미지정',
        click_rate: Number(clickRate.toFixed(1)),
        total_emails: totalEmails,
        click_count: totalClicks
      };
    }).sort((a, b) => b.click_rate - a.click_rate);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">통합 리포팅 센터</h1>
            <p className="text-gray-600 mt-2">데이터 기반 인사이트와 경영진 보고 자료</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="h-5 w-5" />
            <span>전체 리포트 다운로드</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">총 캠페인</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{summary?.total_campaigns || 0}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">총 직원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{summary?.total_employees || 0}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">전체 클릭률</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {summary?.overall_click_rate ? `${summary.overall_click_rate.toFixed(1)}%` : '0%'}
                </p>
                {summary?.improvement_rate !== undefined && summary.improvement_rate !== 0 && (
                  <div className="flex items-center mt-2">
                    <TrendingUp className={`h-4 w-4 ${summary.improvement_rate > 0 ? 'text-green-600' : 'text-red-600'}`} />
                    <span className={`text-sm font-medium ml-1 ${summary.improvement_rate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {summary.improvement_rate > 0 ? '+' : ''}{summary.improvement_rate.toFixed(1)}%
                    </span>
                    <span className="text-xs text-gray-500 ml-2">전월 대비</span>
                  </div>
                )}
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <BarChart3 className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">보안 점수</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{summary?.security_score || 0}</p>
                <p className="text-xs text-gray-500 mt-2">100점 만점</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">기간</span>
              </div>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="monthly">월간 (최근 6개월)</option>
                <option value="quarterly">분기별 (최근 1년)</option>
                <option value="yearly">연간 (최근 3년)</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">그룹</span>
              </div>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="month">월별</option>
                <option value="department">부서별</option>
              </select>
            </div>
          </div>
        </div>

        {/* Most Vulnerable Department Alert */}
        {summary?.most_vulnerable_dept && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Target className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-900">집중 관리 필요 부서</h3>
                <p className="text-sm text-amber-700 mt-1">
                  <span className="font-bold">{summary.most_vulnerable_dept}</span> 부서의 클릭률이 가장 높습니다. 추가 교육을 권장합니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trend Chart */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">기간별 성과 추이</h3>
            {trendsLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : trendData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p>데이터가 없습니다</p>
                  <p className="text-sm text-gray-400">캠페인을 진행하면 데이터가 표시됩니다</p>
                </div>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <YAxis yAxisId="left" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: number, name: string) => {
                        if (name === 'click_rate') return [`${value}%`, '클릭률'];
                        if (name === 'security_score') return [value, '보안점수'];
                        return [value, name];
                      }}
                    />
                    <Legend formatter={(value) => value === 'click_rate' ? '클릭률' : value === 'security_score' ? '보안점수' : value} />
                    <Line yAxisId="left" type="monotone" dataKey="click_rate" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                    <Line yAxisId="right" type="monotone" dataKey="security_score" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Department Chart */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">부서별 취약점 분석</h3>
            {deptLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : deptData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p>데이터가 없습니다</p>
                  <p className="text-sm text-gray-400">직원 정보에 부서를 등록해주세요</p>
                </div>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getDeptChartData()} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <YAxis type="category" dataKey="department" tick={{ fontSize: 12 }} stroke="#9ca3af" width={80} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: number) => [`${value}%`, '클릭률']}
                    />
                    <Bar dataKey="click_rate" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-700">
            <strong>💡 Tip:</strong> 경영진 보고서가 필요하신가요? 캠페인 상세 페이지에서 PDF 보고서를 생성하실 수 있습니다.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
