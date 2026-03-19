import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Shield, TrendingDown, Award, ArrowUpRight, ArrowDownRight, RefreshCw, AlertCircle, TrendingUp, AlertTriangle, Activity, ChevronRight } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { apiClient } from '../config/api';
import { authState } from '../utils/auth';
import StatsCard from './StatsCard';

const getCompanyId = () => authState.getCompanyId();

// Type definitions matching backend models
interface Stats {
  employees: {
    total_employees: number;
    active_employees: number;
  };
  campaigns: {
    active_campaigns: number;
    completed_campaigns: number;
    average_click_rate: number;
    click_rate_change: number;
    change_percentage: number;
  };
  security_score: {
    overall_score: number;
    trend: string;
    score_change: number;
    change_percent: number;
  };
}

interface RecentCampaign {
  id: string;
  name: string;
  status: string;
  total_emails: number;
  sent_emails: number;
  click_count: number;
  created_at: string;
  launched_at: string | null;
  duration_weeks: number;
}

interface TemplatePerformance {
  template_id: string;
  template_name: string;
  category: string;
  usage_count: number;
  success_rate: number;
  open_rate: number;
  click_rate: number;
}

interface ChartData {
  email_trend: {
    sent: { date: string; value: number }[];
    opened: { date: string; value: number }[];
    clicked: { date: string; value: number }[];
  };
  department_vulnerability: {
    department: string;
    total_employees: number;
    vulnerability_score: number;
  }[];
  template_performance: TemplatePerformance[];
}

// UI Components (StatsCard, Charts, etc.) remain largely the same but will receive correct data

const LoadingSkeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

interface ChartProps {
  data?: any;
  loading: boolean;
}

const ClickRateChart: React.FC<ChartProps> = ({ data, loading }) => {
  if (loading) return <LoadingSkeleton className="w-full h-64" />;
  if (!data || !data.sent || data.sent.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">아직 훈련 데이터가 없습니다.</div>;
  }

  // Combine data for recharts
  const chartData = data.sent.map(s => {
    const openedData = data.opened?.find(o => o.date === s.date);
    const clickedData = data.clicked?.find(c => c.date === s.date);
    return {
      date: s.date,
      Sent: s.value,
      Opened: openedData ? openedData.value : 0,
      Clicked: clickedData ? clickedData.value : 0,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={256}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="Sent" stroke="#8884d8" />
        <Line type="monotone" dataKey="Opened" stroke="#82ca9d" />
        <Line type="monotone" dataKey="Clicked" stroke="#ffc658" />
      </LineChart>
    </ResponsiveContainer>
  );
};

const DepartmentVulnerabilityChart: React.FC<ChartProps> = ({ data, loading }) => {
  if (loading) return <LoadingSkeleton className="w-full h-40" />;
  if (!data || data.length === 0) return <div className="h-40 flex items-center justify-center text-gray-500">부서 데이터가 없습니다.</div>;

  return (
    <div className="space-y-4">
      {data.sort((a, b) => b.vulnerability_score - a.vulnerability_score).map((dept) => {
        const color = dept.vulnerability_score > 70 ? 'bg-red-500' : dept.vulnerability_score > 40 ? 'bg-yellow-500' : 'bg-green-500';
        return (
          <div key={dept.department} className="flex items-center">
            <div className="w-24 text-sm font-medium text-gray-600 truncate" title={dept.department}>{dept.department}</div>
            <div className="flex-1 mx-4">
              <div className="bg-gray-200 rounded-full h-4">
                <div className={`h-4 rounded-full ${color}`} style={{ width: `${dept.vulnerability_score}%` }} />
              </div>
            </div>
            <div className="w-16 text-sm font-medium text-gray-900">{dept.vulnerability_score.toFixed(0)}%</div>
          </div>
        );
      })}
    </div>
  );
};

const SecurityScoreTrendChart: React.FC<ChartProps> = ({ data, loading }) => {
  if (loading) return <LoadingSkeleton className="w-full h-64" />;
  if (!data || data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">보안 점수 데이터가 없습니다.</div>;
  }

  const chartData = data.map(item => ({
    date: new Date(item.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
    score: item.value,
  }));

  const latestScore = data[data.length - 1]?.value || 0;
  const previousScore = data[data.length - 2]?.value || latestScore;
  const scoreTrend = latestScore - previousScore;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-3xl font-bold text-gray-900">{latestScore.toFixed(0)}점</div>
          <div className="flex items-center mt-1">
            {scoreTrend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
            )}
            <span className={`text-sm font-medium ${scoreTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {scoreTrend >= 0 ? '+' : ''}{scoreTrend.toFixed(1)}점
            </span>
            <span className="text-sm text-gray-500 ml-2">전일 대비</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{fontSize: 12}} />
          <YAxis domain={[0, 100]} tick={{fontSize: 12}} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#10b981"
            fillOpacity={1}
            fill="url(#colorScore)"
            name="보안 점수"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

const TemplatePerformanceRanking: React.FC<ChartProps> = ({ data, loading }) => {
  if (loading) return <LoadingSkeleton className="w-full h-64" />;
  if (!data || data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">템플릿 성과 데이터가 없습니다.</div>;
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      delivery: 'bg-blue-100 text-blue-800',
      authority: 'bg-purple-100 text-purple-800',
      finance: 'bg-green-100 text-green-800',
      reward: 'bg-yellow-100 text-yellow-800',
      urgency: 'bg-red-100 text-red-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getRankBadge = (index: number) => {
    const badges = {
      0: { emoji: '🥇', class: 'bg-yellow-100 text-yellow-800' },
      1: { emoji: '🥈', class: 'bg-gray-100 text-gray-800' },
      2: { emoji: '🥉', class: 'bg-orange-100 text-orange-800' },
    };
    return badges[index] || { emoji: `${index + 1}위`, class: 'bg-gray-50 text-gray-600' };
  };

  return (
    <div className="space-y-3">
      {data.slice(0, 5).map((template, index) => {
        const rankBadge = getRankBadge(index);
        return (
          <div key={template.template_id} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm ${rankBadge.class} flex-shrink-0`}>
              {rankBadge.emoji}
            </div>
            <div className="flex-1 ml-4 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900 truncate">{template.template_name}</h4>
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getCategoryColor(template.category)}`}>
                  {template.category}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <span>사용 {template.usage_count}회</span>
                <span className="text-blue-600 font-medium">오픈률 {template.open_rate.toFixed(1)}%</span>
                <span className="text-red-600 font-medium">클릭률 {template.click_rate.toFixed(1)}%</span>
              </div>
            </div>
            <div className="flex-shrink-0 ml-4 text-right">
              <div className="text-2xl font-bold text-gray-900">{template.success_rate.toFixed(0)}%</div>
              <div className="text-xs text-gray-500">성공률</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface WidgetProps {
  loading: boolean;
}

const ThreatIntelWidget: React.FC<WidgetProps> = ({ loading }) => {
  const [threatData, setThreatData] = useState<any>(null);
  const [threatLoading, setThreatLoading] = useState(true);

  useEffect(() => {
    const fetchThreatData = async () => {
      try {
        const response = await apiClient.get('/threat-intel/daily-trends');
        if (response.success && response.data) {
          setThreatData(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch threat intelligence:', error);
      } finally {
        setThreatLoading(false);
      }
    };
    fetchThreatData();
  }, []);

  if (loading || threatLoading) {
    return <LoadingSkeleton className="w-full h-48" />;
  }

  if (!threatData) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500">
        위협 정보를 불러올 수 없습니다
      </div>
    );
  }

  const summary = threatData.summary || {};
  const trends = summary.trend_change || 0;
  const isTrendUp = trends > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">오늘 탐지된 위협</p>
            <p className="text-2xl font-bold text-gray-900">{summary.new_threats || 0}건</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`flex items-center text-sm font-medium ${isTrendUp ? 'text-red-600' : 'text-green-600'}`}>
            {isTrendUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            <span>{Math.abs(trends).toFixed(1)}%</span>
          </div>
          <p className="text-xs text-gray-500">전일 대비</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs font-medium text-gray-600 mb-1">전체 위협</p>
          <p className="text-xl font-bold text-gray-900">{summary.total_threats || 0}</p>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-xs font-medium text-gray-600 mb-1">한국 관련</p>
          <p className="text-xl font-bold text-gray-900">{(summary.korean_percentage || 0).toFixed(1)}%</p>
        </div>
      </div>

      <Link
        to="/threat-intelligence"
        className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
      >
        <Activity className="h-4 w-4 mr-2" />
        상세 위협 분석 보기
        <ChevronRight className="h-4 w-4 ml-1" />
      </Link>
    </div>
  );
};

interface CampaignsListProps {
  campaigns: RecentCampaign[];
  loading: boolean;
}

const RecentCampaignsList: React.FC<CampaignsListProps> = ({ campaigns, loading }) => {
  if (loading) return <LoadingSkeleton className="w-full h-48" />;
  if (!campaigns || campaigns.length === 0) return <div className="p-6 text-center text-gray-500">최근 캠페인이 없습니다.</div>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">훈련 기간</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Click Rate</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Launched</th>
            <th className="relative px-6 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {campaigns.map((campaign) => (
            <tr key={campaign.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm font-medium text-gray-900">{campaign.name}</td>
              <td className="px-6 py-4"><span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{campaign.status}</span></td>
              <td className="px-6 py-4 text-sm text-gray-900">
                <span className="font-semibold text-blue-600">
                  {campaign.duration_weeks <= 3 ? `${campaign.duration_weeks}주일` : campaign.duration_weeks === 4 ? '1개월' : campaign.duration_weeks === 8 ? '2개월' : '3개월'}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-900">{campaign.sent_emails > 0 ? ((campaign.click_count / campaign.sent_emails) * 100).toFixed(1) : 0}%</td>
              <td className="px-6 py-4 text-sm text-gray-500">{new Date(campaign.launched_at || campaign.created_at).toLocaleDateString('ko-KR')}</td>
              <td className="px-6 py-4 text-right text-sm font-medium">
                <Link to={`/phishing/campaigns/${campaign.id}`} className="text-blue-600 hover:text-blue-900">Details</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DashboardOverview = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentCampaigns, setRecentCampaigns] = useState<RecentCampaign[]>([]);
  const [chartsData, setChartsData] = useState<ChartData | null>(null);
  const [securityScoreTrend, setSecurityScoreTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartPeriod, setChartPeriod] = useState('30d');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const companyId = getCompanyId();
      if (!companyId) throw new Error("Company ID not found. Please log in.");

      const [statsRes, chartsRes, campaignsRes, scoreTrendRes] = await Promise.all([
        apiClient.getDashboardStats(companyId),
        apiClient.getDashboardCharts(companyId, chartPeriod),
        apiClient.getRecentCampaigns(companyId, 5),
        apiClient.getSecurityScoreTrend(companyId, 30),
      ]);

      if (!statsRes.success) throw new Error(statsRes.error || 'Failed to load stats');
      setStats(statsRes.data);

      if (!chartsRes.success) throw new Error(chartsRes.error || 'Failed to load charts');
      setChartsData(chartsRes.data);

      if (!campaignsRes.success) throw new Error(campaignsRes.error || 'Failed to load campaigns');
      setRecentCampaigns(campaignsRes.data);

      if (scoreTrendRes.success && scoreTrendRes.data) {
        setSecurityScoreTrend(scoreTrendRes.data);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [chartPeriod]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">대시보드 개요</h2>
        <button onClick={() => fetchDashboardData()} disabled={loading} className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </button>
      </div>

      {error && <div className="text-red-500 p-4 bg-red-50 rounded-md">Error: {error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="전체 직원"
          value={stats ? `${stats.employees.total_employees}명` : '-'}
          icon={Users}
          color="blue"
          loading={loading}
        />
        <StatsCard
          title="진행중 캠페인"
          value={stats ? `${stats.campaigns.active_campaigns}개` : '-'}
          icon={Shield}
          color="green"
          loading={loading}
        />
        <StatsCard
          title="평균 클릭률"
          value={stats ? `${stats.campaigns.average_click_rate.toFixed(1)}%` : '-'}
          icon={TrendingDown}
          color="red"
          loading={loading}
          trend={stats?.campaigns.click_rate_change !== undefined ? {
            value: Math.abs(stats.campaigns.click_rate_change),
            isPositive: stats.campaigns.click_rate_change < 0
          } : undefined}
        />
        <StatsCard
          title="보안 점수"
          value={stats ? `${stats.security_score.overall_score}점` : '-'}
          icon={Award}
          color="purple"
          loading={loading}
          trend={stats?.security_score.score_change !== undefined ? {
            value: Math.abs(stats.security_score.score_change),
            isPositive: stats.security_score.score_change > 0
          } : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white rounded-lg shadow border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">훈련 성과 추이</h3>
          <ClickRateChart data={chartsData?.email_trend} loading={loading} />
        </div>
        <div className="lg:col-span-2 bg-white rounded-lg shadow border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">부서별 클릭률</h3>
          <DepartmentVulnerabilityChart data={chartsData?.department_vulnerability} loading={loading} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">보안 점수 추이</h3>
          <SecurityScoreTrendChart data={securityScoreTrend} loading={loading} />
        </div>
        <div className="bg-white rounded-lg shadow border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-orange-500" />
            실시간 위협 정보
          </h3>
          <ThreatIntelWidget loading={loading} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">템플릿 성과 랭킹 TOP 5</h3>
        <TemplatePerformanceRanking data={chartsData?.template_performance} loading={loading} />
      </div>

      <div className="bg-white rounded-lg shadow border">
        <h3 className="text-lg font-semibold text-gray-900 p-6">최근 캠페인</h3>
        <RecentCampaignsList campaigns={recentCampaigns} loading={loading} />
      </div>
    </div>
  );
};

export default DashboardOverview;