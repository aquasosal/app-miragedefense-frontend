// Dashboard data types and interfaces

export interface DashboardStats {
  totalEmployees: number;
  employeeChange: number; // percentage change from last month
  activeCampaigns: number;
  completedCampaigns: number;
  campaignChange: number; // percentage change from last month
  averageClickRate: number; // percentage
  clickRateChange: number; // percentage change from last month
  securityScore: number; // 0-100 score
  securityScoreChange: number; // percentage change from last month
  lastUpdated: string; // ISO date string
}

export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'active' | 'completed' | 'paused' | 'failed';
  templateId: string;
  templateName: string;
  totalTargets: number;
  emailsSent: number;
  emailsOpened: number;
  linksClicked: number;
  dataSubmitted: number;
  clickRate: number; // percentage
  openRate: number; // percentage
  submissionRate: number; // percentage
  createdAt: string; // ISO date string
  launchedAt?: string; // ISO date string
  completedAt?: string; // ISO date string
  estimatedCompletion?: string; // ISO date string
}

export interface ChartData {
  clickRateTrend: {
    date: string;
    clickRate: number;
    openRate: number;
    submissionRate: number;
  }[];
  departmentVulnerability: {
    department: string;
    score: number; // vulnerability score 0-100
    employeeCount: number;
    averageClickRate: number;
  }[];
  campaignPerformance: {
    campaignId: string;
    campaignName: string;
    totalTargets: number;
    clickRate: number;
    completionDate: string;
  }[];
}

export interface DashboardData {
  stats: DashboardStats;
  recentCampaigns: Campaign[];
  charts: ChartData;
}

// Loading and error states
export interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  lastRefresh: number | null;
}

// API response types
export interface DashboardStatsResponse {
  success: boolean;
  data?: DashboardStats;
  error?: string;
}

export interface RecentCampaignsResponse {
  success: boolean;
  data?: Campaign[];
  error?: string;
}

export interface DashboardChartsResponse {
  success: boolean;
  data?: ChartData;
  error?: string;
}

// Mock data generators for development
export const generateMockDashboardStats = (): DashboardStats => ({
  totalEmployees: Math.floor(Math.random() * 500) + 100,
  employeeChange: (Math.random() - 0.5) * 20, // -10% to +10%
  activeCampaigns: Math.floor(Math.random() * 5) + 1,
  completedCampaigns: Math.floor(Math.random() * 20) + 5,
  campaignChange: (Math.random() - 0.5) * 50, // -25% to +25%
  averageClickRate: Math.random() * 30 + 10, // 10% to 40%
  clickRateChange: (Math.random() - 0.5) * 20, // -10% to +10%
  securityScore: Math.random() * 40 + 60, // 60 to 100
  securityScoreChange: (Math.random() - 0.5) * 10, // -5% to +5%
  lastUpdated: new Date().toISOString(),
});

export const generateMockCampaigns = (count: number = 5): Campaign[] => {
  const statuses: Campaign['status'][] = ['active', 'completed', 'draft', 'paused'];
  const templates = [
    { id: 'template_delivery_cj', name: 'CJ대한통운 택배 알림' },
    { id: 'template_payroll_samsung', name: '급여 정보 확인' },
    { id: 'template_security_update', name: '보안 업데이트' },
    { id: 'template_meeting_invite', name: '회의 초대' },
  ];

  return Array.from({ length: count }, (_, i) => {
    const template = templates[Math.floor(Math.random() * templates.length)];
    const totalTargets = Math.floor(Math.random() * 200) + 50;
    const emailsSent = Math.floor(totalTargets * (0.8 + Math.random() * 0.2));
    const emailsOpened = Math.floor(emailsSent * (0.3 + Math.random() * 0.4));
    const linksClicked = Math.floor(emailsOpened * (0.1 + Math.random() * 0.3));
    const dataSubmitted = Math.floor(linksClicked * (0.2 + Math.random() * 0.3));

    return {
      id: `campaign_${i + 1}`,
      name: `피싱 훈련 ${i + 1} - ${template.name}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      templateId: template.id,
      templateName: template.name,
      totalTargets,
      emailsSent,
      emailsOpened,
      linksClicked,
      dataSubmitted,
      clickRate: emailsSent > 0 ? (linksClicked / emailsSent) * 100 : 0,
      openRate: emailsSent > 0 ? (emailsOpened / emailsSent) * 100 : 0,
      submissionRate: emailsSent > 0 ? (dataSubmitted / emailsSent) * 100 : 0,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      launchedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString() : undefined,
    };
  });
};

export const generateMockChartData = (): ChartData => {
  // Generate 30 days of trend data
  const clickRateTrend = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));

    return {
      date: date.toISOString().split('T')[0],
      clickRate: Math.random() * 25 + 10, // 10-35%
      openRate: Math.random() * 30 + 40, // 40-70%
      submissionRate: Math.random() * 10 + 2, // 2-12%
    };
  });

  const departments = ['IT개발팀', '마케팅팀', '영업팀', '인사팀', '재무팀', '운영팀'];
  const departmentVulnerability = departments.map(dept => ({
    department: dept,
    score: Math.random() * 40 + 30, // 30-70 vulnerability score
    employeeCount: Math.floor(Math.random() * 50) + 10,
    averageClickRate: Math.random() * 25 + 10,
  }));

  const campaignPerformance = Array.from({ length: 10 }, (_, i) => ({
    campaignId: `campaign_${i + 1}`,
    campaignName: `캠페인 ${i + 1}`,
    totalTargets: Math.floor(Math.random() * 200) + 50,
    clickRate: Math.random() * 30 + 5,
    completionDate: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
  }));

  return {
    clickRateTrend,
    departmentVulnerability,
    campaignPerformance,
  };
};