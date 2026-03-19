import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  FileText,
  AlertTriangle,
  Activity,
  Globe,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { apiClient } from '../config/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

// Chart colors
const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

// Date formatter for charts
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
};

// Severity badge color mapping
const getSeverityColor = (severity?: string) => {
  const colors = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200',
  };
  return colors[severity?.toLowerCase() as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
};

// Status badge color mapping
const getStatusColor = (status?: string) => {
  const colors = {
    critical: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800',
    good: 'bg-green-100 text-green-800',
  };
  return colors[status?.toLowerCase() as keyof typeof colors] || 'bg-gray-100 text-gray-800';
};

// Priority border color mapping
const getPriorityBorderColor = (priority?: string) => {
  const colors = {
    urgent: 'border-red-300 bg-red-50',
    attention: 'border-orange-300 bg-orange-50',
    normal: 'border-blue-300 bg-blue-50',
  };
  return colors[priority?.toLowerCase() as keyof typeof colors] || 'border-gray-300 bg-gray-50';
};

// Priority button color mapping
const getPriorityButtonColor = (priority?: string) => {
  const colors = {
    urgent: 'bg-red-600 hover:bg-red-700',
    attention: 'bg-orange-600 hover:bg-orange-700',
    normal: 'bg-blue-600 hover:bg-blue-700',
  };
  return colors[priority?.toLowerCase() as keyof typeof colors] || 'bg-gray-600 hover:bg-gray-700';
};

// Trend icon component
const TrendIcon = ({ change }: { change: number }) => {
  if (change > 0) return <TrendingUp className="w-4 h-4 text-red-500" />;
  if (change < 0) return <TrendingDown className="w-4 h-4 text-green-500" />;
  return <Minus className="w-4 h-4 text-gray-500" />;
};

const ThreatIntelligence = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [dailyData, setDailyData] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [daily, weekly] = await Promise.all([
        apiClient.get('/threat-intel/daily-trends'),
        apiClient.get('/threat-intel/weekly-insights'),
      ]);

      if (daily.success && daily.data) {
        setDailyData(daily.data);
      }

      if (weekly.success && weekly.data) {
        setWeeklyData(weekly.data);
      }

      if (!daily.success || !weekly.success) {
        setError('일부 데이터를 불러올 수 없습니다');
      }
    } catch (err) {
      setError('서버 연결에 실패했습니다');
      console.error('Failed to fetch threat intelligence:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !dailyData || !weeklyData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-600">{error || '데이터를 불러올 수 없습니다'}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = ['위협 동향', '시간 패턴', '통합 분석', 'AI 캠페인 추천'];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              위협 인텔리전스
            </h1>
            <p className="text-gray-600 mt-2">
              실시간 피싱 위협 동향 및 패턴 분석
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`pb-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === index
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab 0: 위협 동향 */}
        {activeTab === 0 && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">전체 위협</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {dailyData.summary.total_threats.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <Shield className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">신규 위협</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {dailyData.summary.new_threats.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendIcon change={dailyData.summary.trend_change} />
                      <span className="text-sm text-gray-500">
                        {Math.abs(dailyData.summary.trend_change)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <Activity className="w-8 h-8 text-orange-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">한국 특화</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {dailyData.summary.korean_threats.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {(dailyData.summary.korean_percentage ?? 0).toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <Globe className="w-8 h-8 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">템플릿 평균 품질</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {(weeklyData?.quality_insights?.average_score ?? 0).toFixed(1)}/100점
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendIcon change={weeklyData?.quality_insights?.improvement ?? 0} />
                      <span className="text-sm text-gray-500">
                        {Math.abs(weeklyData?.quality_insights?.improvement ?? 0).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <FileText className="w-8 h-8 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* 30-day Trend Chart */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">30일 위협 추이</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData?.daily_data ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={formatDate} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total_threats" stroke={COLORS[0]} name="전체" />
                  <Line type="monotone" dataKey="new_threats" stroke={COLORS[1]} name="신규" />
                  <Line type="monotone" dataKey="korean_threats" stroke={COLORS[2]} name="한국특화" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Top Keywords and Domain Extensions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">주요 키워드 TOP 5</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={dailyData?.trends?.top_keywords ?? []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="keyword" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill={COLORS[0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    이러한 키워드를 활용한 훈련 템플릿이 효과적입니다.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/templates')}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  템플릿 생성하기
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">도메인 확장자 분포</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={dailyData?.trends?.domain_extensions ?? []}
                      cx="50%"
                      cy="50%"
                      label={true}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="extension"
                    >
                      {(dailyData?.trends?.domain_extensions ?? []).map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    의심스러운 확장자(.xyz, .top)를 필터링하세요.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/settings')}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  필터 설정하기
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Brand Spoofing */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">브랜드 사칭 TOP 5</h3>
                <div className="space-y-3">
                  {(dailyData?.trends?.brand_spoofing ?? []).map((brand: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-semibold text-gray-900">{index + 1}</span>
                        <span className="font-medium text-gray-900">{brand.brand}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-600">{brand.count}건</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(brand.severity)}`}>
                          {brand.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    주요 브랜드 사칭 패턴을 교육에 활용하세요.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/campaigns/create')}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  캠페인 생성하기
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Language Ratio */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">언어 비율 분포</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={dailyData?.trends?.language_ratio ?? []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="percentage"
                      nameKey="language"
                      label={true}
                    >
                      {(dailyData?.trends?.language_ratio ?? []).map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    다국어 템플릿으로 글로벌 위협에 대비하세요.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/templates')}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  다국어 템플릿 보기
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: 시간 패턴 */}
        {activeTab === 1 && (
          <div className="space-y-6">
            {/* Day of Week Pattern */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                요일별 위협 패턴
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData?.time_patterns?.by_day_of_week ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill={COLORS[0]}>
                    {(weeklyData?.time_patterns?.by_day_of_week ?? []).map((entry: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry?.trend?.toLowerCase() === 'increasing'
                            ? COLORS[3]
                            : entry?.trend?.toLowerCase() === 'decreasing'
                            ? COLORS[1]
                            : COLORS[4]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Monthly Trend */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">월별 위협 추이</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={weeklyData?.time_patterns?.by_month ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Seasonal Patterns */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">시즌별 특징</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(weeklyData?.time_patterns?.seasonal ?? []).map((season: any, index: number) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">{season.season}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        season.badge === '높음' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {season.badge}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{season.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 통합 분석 */}
        {activeTab === 2 && (
          <div className="space-y-6">
            {/* Threat vs Training Comparison */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                위협 vs 훈련 결과 비교
              </h2>
              <div className="space-y-6">
                {(weeklyData?.threat_training?.comparison ?? []).map((item: any, index: number) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{item.category}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Gap: <span className={`font-semibold ${
                          item.gap > 20 ? 'text-red-600' : item.gap > 10 ? 'text-orange-600' : 'text-green-600'
                        }`}>{item.gap}%</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600 w-20">위협 수준</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-red-500 h-3 rounded-full"
                            style={{ width: `${item.threat_level}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.threat_level}%</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600 w-20">훈련 수준</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-blue-500 h-3 rounded-full"
                            style={{ width: `${item.training_level}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.training_level}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Overall Analysis */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">종합 분석</h3>
              <p className="text-gray-700 mb-4">{weeklyData?.threat_training?.overall?.action_text}</p>
              <button
                onClick={() => navigate('/campaigns/create')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                개선 캠페인 생성하기
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: AI 캠페인 추천 */}
        {activeTab === 3 && (
          <div className="space-y-6">
            <div className="grid gap-6">
              {(weeklyData?.ai_recommendations ?? []).map((recommendation: any, index: number) => (
                <div
                  key={index}
                  className={`rounded-lg border-2 p-6 ${getPriorityBorderColor(recommendation.priority)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{recommendation.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${
                          recommendation.priority === 'urgent'
                            ? 'bg-red-100 text-red-800'
                            : recommendation.priority === 'attention'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {recommendation.priority}
                        </span>
                      </div>
                      <p className="text-gray-700">{recommendation.reason}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">신뢰도</div>
                      <div className="text-2xl font-bold text-gray-900">{recommendation.confidence}%</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-sm font-medium text-gray-600 mb-2">태그</div>
                      <div className="flex flex-wrap gap-2">
                        {(recommendation?.tags ?? []).map((tag: string, tagIndex: number) => (
                          <span
                            key={tagIndex}
                            className="px-3 py-1 bg-white border border-gray-300 text-gray-700 rounded-full text-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-medium text-gray-600 mb-2">추천 템플릿</div>
                      <div className="flex flex-wrap gap-2">
                        {(recommendation?.templates ?? []).map((template: string, templateIndex: number) => (
                          <span
                            key={templateIndex}
                            className="px-3 py-1 bg-white border border-blue-300 text-blue-700 rounded-lg text-sm font-medium"
                          >
                            {template}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-300">
                      <div className="text-sm text-gray-600">
                        대상 그룹: <span className="font-medium text-gray-900">{recommendation.target_group}</span>
                      </div>
                      <button
                        onClick={() => navigate('/campaigns/create')}
                        className={`flex items-center gap-2 px-6 py-2 text-white rounded-lg ${getPriorityButtonColor(recommendation.priority)}`}
                      >
                        캠페인 생성하기
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: 보안 뉴스 */}
        {activeTab === 4 && (
          <div className="space-y-6">
            {/* Filter Tabs */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex gap-4 flex-wrap">
                <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium text-sm">
                  전체
                </button>
                <button className="px-4 py-2 hover:bg-gray-50 text-gray-600 rounded-lg font-medium text-sm">
                  글로벌 뉴스
                </button>
                <button className="px-4 py-2 hover:bg-gray-50 text-gray-600 rounded-lg font-medium text-sm">
                  국내 뉴스
                </button>
                <button className="px-4 py-2 hover:bg-gray-50 text-gray-600 rounded-lg font-medium text-sm">
                  취약점 정보
                </button>
                <button className="px-4 py-2 hover:bg-gray-50 text-gray-600 rounded-lg font-medium text-sm">
                  연구/분석
                </button>
              </div>
            </div>

            {/* News Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sample News Cards - Mock Data */}
              {[
                {
                  title: "새로운 랜섬웨어 변종 'LockBit 4.0' 발견, 기업 대상 공격 급증",
                  source: "The Hacker News",
                  category: "news",
                  language: "en",
                  date: "2024-02-03",
                  url: "https://thehackernews.com",
                  excerpt: "사이버 보안 연구원들이 LockBit 랜섬웨어의 새로운 변종을 발견했습니다. 이 버전은 더 강력한 암호화와 탐지 회피 기능을 포함하고 있습니다...",
                },
                {
                  title: "KISA, 2024년 상반기 주요 보안 위협 동향 발표",
                  source: "KISA 보도자료",
                  category: "gov",
                  language: "ko",
                  date: "2024-02-02",
                  url: "https://www.kisa.or.kr",
                  excerpt: "한국인터넷진흥원이 올해 상반기 주요 사이버 보안 위협 동향을 발표했습니다. AI 기반 피싱 공격이 전년 대비 300% 증가했습니다...",
                },
                {
                  title: "Chrome 제로데이 취약점 긴급 패치 발표 (CVE-2024-1234)",
                  source: "Google Security Blog",
                  category: "vendor",
                  language: "en",
                  date: "2024-02-01",
                  url: "https://security.googleblog.com",
                  excerpt: "구글이 Chrome 브라우저의 심각한 제로데이 취약점을 수정하는 긴급 보안 업데이트를 발표했습니다. 사용자들의 즉시 업데이트가 권장됩니다...",
                },
                {
                  title: "금융권 타겟 스미싱 공격 400% 증가, 보안 강화 시급",
                  source: "보안뉴스",
                  category: "news",
                  language: "ko",
                  date: "2024-01-31",
                  url: "https://www.boannews.com",
                  excerpt: "국내 금융기관을 겨냥한 스미싱 공격이 급증하고 있습니다. 특히 모바일 뱅킹 사용자를 노린 정교한 피싱 기법이 등장했습니다...",
                },
                {
                  title: "Microsoft Exchange Server 취약점 악용 공격 경보",
                  source: "Microsoft Security Blog",
                  category: "vendor",
                  language: "en",
                  date: "2024-01-30",
                  url: "https://www.microsoft.com/security",
                  excerpt: "Microsoft가 Exchange Server의 치명적인 취약점이 활발히 악용되고 있다고 경고했습니다. 관리자들의 즉각적인 조치가 필요합니다...",
                },
                {
                  title: "CISA, 2024년 주요 보안 위협 예측 보고서 발표",
                  source: "CISA",
                  category: "gov",
                  language: "en",
                  date: "2024-01-29",
                  url: "https://www.cisa.gov",
                  excerpt: "미국 사이버보안·인프라보안국이 올해 예상되는 주요 사이버 위협을 분석한 보고서를 발표했습니다. AI 기반 공격이 핵심 이슈로 지목됐습니다...",
                },
              ].map((news, index) => (
                <a
                  key={index}
                  href={news.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  {/* Category Badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      news.category === 'news' ? 'bg-blue-100 text-blue-800' :
                      news.category === 'gov' ? 'bg-green-100 text-green-800' :
                      news.category === 'vendor' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {news.category === 'news' ? '뉴스' :
                       news.category === 'gov' ? '정부기관' :
                       news.category === 'vendor' ? '기업' : '기타'}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      news.language === 'ko' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {news.language === 'ko' ? '🇰🇷 국내' : '🌐 글로벌'}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600">
                    {news.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {news.excerpt}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3 h-3" />
                      <span>{news.source}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(news.date).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-2">보안 뉴스 정보</p>
                  <p>
                    글로벌 및 국내 주요 보안 뉴스를 실시간으로 수집하여 제공합니다.
                    The Hacker News, KISA, 보안뉴스 등 22개 신뢰할 수 있는 소스에서
                    최신 보안 위협, 취약점 정보, 사이버 공격 동향을 확인하세요.
                    실제 보안 사건 사례를 바탕으로 피싱 훈련 시나리오를 개선할 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Card */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-600">
              <p className="font-medium text-gray-900 mb-2">위협 인텔리전스 정보</p>
              <p>
                이 데이터는 OpenPhish, URLhaus, PhishTank 등 글로벌 위협 데이터베이스에서
                매일 수집되며, AI 기반 패턴 분석을 통해 최신 피싱 트렌드를 제공합니다.
                수집된 정보는 귀사의 피싱 훈련 시나리오 개선에 활용될 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ThreatIntelligence;
