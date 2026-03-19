import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Users,
  FileText,
  Activity,
  Mail,
  LifeBuoy,
  LogOut,
  Settings,
  BarChart3,
  AlertCircle,
  CheckCircle,
  XCircle,
  Inbox,
  Eye,
  Edit3,
  X,
} from 'lucide-react';
import { API_CONFIG } from '../config/api';

// Admin path from environment variable
const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/0627adm';

interface Stats {
  users: { total: number; active: number };
  campaigns: { total: number; active: number; completed: number };
  templates: { total: number };
  employees: { total: number };
  emails: { sent: number; clicks: number };
  support: { total: number; open: number };
}

interface User {
  id: string;
  email: string;
  company_name: string;
  status: string;
  created_at: string;
  subscription?: {
    plan_type: string;
    status: string;
  };
}

interface Campaign {
  id: string;
  name: string;
  company_id: string;
  status: string;
  total_emails: number;
  click_count: number;
  created_at: string;
}

interface Template {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: string;
  difficulty: string;
  usage_count: number;
  is_active: boolean;
  created_at: string;
}

interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  status: string;
  created_at: string;
}

interface CollectedTemplate {
  id: string;
  scenario: string;
  company: string;
  subject: string;
  from_email: string;
  from_name: string;
  content: string;
  cta_text: string;
  metadata: {
    [key: string]: string;
  };
  collected_at: string;
}

type TabType = 'stats' | 'users' | 'campaigns' | 'templates' | 'collected' | 'support';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabType>('stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [collectedTemplates, setCollectedTemplates] = useState<CollectedTemplate[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [previewTemplate, setPreviewTemplate] = useState<CollectedTemplate | null>(null);
  const [viewSourceTemplate, setViewSourceTemplate] = useState<Template | null>(null);
  const [editTemplate, setEditTemplate] = useState<Template | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const adminToken = localStorage.getItem('admin_token');
  const adminUsername = localStorage.getItem('admin_username');

  useEffect(() => {
    if (!adminToken) {
      navigate(`${ADMIN_PATH}/login`);
      return;
    }

    // Load initial data
    loadStats();
  }, [adminToken, navigate]);

  useEffect(() => {
    if (!adminToken) return;

    switch (activeTab) {
      case 'stats':
        loadStats();
        break;
      case 'users':
        loadUsers();
        break;
      case 'campaigns':
        loadCampaigns();
        break;
      case 'templates':
        loadTemplates();
        break;
      case 'collected':
        loadCollectedTemplates();
        break;
      case 'support':
        loadTickets();
        break;
    }
  }, [activeTab, adminToken]);

  useEffect(() => {
    if (activeTab === 'collected' && adminToken) {
      loadCollectedTemplates();
    }
  }, [selectedScenario]);

  const makeAdminRequest = async (endpoint: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_username');
      navigate(`${ADMIN_PATH}/login`);
      throw new Error('Unauthorized');
    }

    return data;
  };

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await makeAdminRequest('/admin/stats');
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await makeAdminRequest('/admin/users');
      if (data.success) {
        setUsers(data.data.users || []);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const data = await makeAdminRequest('/admin/campaigns');
      if (data.success) {
        setCampaigns(data.data.campaigns || []);
      }
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = await makeAdminRequest('/admin/templates');
      if (data.success) {
        setTemplates(data.data.templates || []);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await makeAdminRequest('/admin/support/tickets');
      if (data.success) {
        setTickets(data.data.tickets || []);
      }
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCollectedTemplates = async () => {
    setLoading(true);
    try {
      const url = selectedScenario
        ? `/admin/collected-templates?scenario=${selectedScenario}`
        : '/admin/collected-templates';
      const data = await makeAdminRequest(url);
      if (data.success) {
        setCollectedTemplates(data.data.templates || []);
      }
    } catch (error) {
      console.error('Failed to load collected templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveTemplate = async (template: CollectedTemplate) => {
    if (!confirm(`"${template.subject}" 템플릿을 승인하시겠습니까?`)) return;

    try {
      const data = await makeAdminRequest('/admin/approve-template', {
        method: 'POST',
        body: JSON.stringify({
          template_id: template.id,
          category: template.scenario,
          difficulty: 'medium',
        }),
      });

      if (data.success) {
        alert('템플릿이 승인되어 DB에 추가되었습니다.');
        loadCollectedTemplates();
      } else {
        alert('승인 실패: ' + (data.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('Failed to approve template:', error);
      alert('템플릿 승인 중 오류가 발생했습니다.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    navigate(`${ADMIN_PATH}/login`);
  };

  const updateUserStatus = async (userId: string, newStatus: string) => {
    try {
      const data = await makeAdminRequest(`/admin/users/${userId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });

      if (data.success) {
        alert('사용자 상태가 업데이트되었습니다.');
        loadUsers();
      } else {
        alert('업데이트 실패: ' + (data.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('Failed to update user status:', error);
      alert('사용자 상태 업데이트 중 오류가 발생했습니다.');
    }
  };

  const deleteTemplate = async (templateId: string) => {
    if (!confirm('이 템플릿을 삭제하시겠습니까?')) return;

    try {
      const data = await makeAdminRequest(`/admin/templates/${templateId}`, {
        method: 'DELETE',
      });

      if (data.success) {
        alert('템플릿이 삭제되었습니다.');
        loadTemplates();
      } else {
        alert('삭제 실패: ' + (data.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('Failed to delete template:', error);
      alert('템플릿 삭제 중 오류가 발생했습니다.');
    }
  };

  const updateTemplate = async (template: Template) => {
    try {
      const data = await makeAdminRequest(`/admin/templates/${template.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: template.name,
          subject: template.subject,
          content: template.content,
          category: template.category,
          difficulty: template.difficulty,
        }),
      });

      if (data.success) {
        alert('템플릿이 업데이트되었습니다.');
        setEditTemplate(null);
        loadTemplates();
      } else {
        alert('업데이트 실패: ' + (data.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('Failed to update template:', error);
      alert('템플릿 업데이트 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MirageDefense Admin</h1>
                <p className="text-sm text-gray-500">관리자 패널</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{adminUsername}</p>
                <p className="text-xs text-gray-500">관리자</p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('stats')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'stats'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>통계</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'users'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>사용자</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'campaigns'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>캠페인</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'templates'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>템플릿</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('collected')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'collected'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Inbox className="h-5 w-5" />
                <span>수집 템플릿</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('support')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'support'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <LifeBuoy className="h-5 w-5" />
                <span>지원 티켓</span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-600">로딩 중...</span>
          </div>
        ) : (
          <>
            {/* Stats Tab */}
            {activeTab === 'stats' && stats && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">시스템 통계</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Users Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">총 사용자</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.users.total}</p>
                        <p className="text-sm text-green-600 mt-1">활성: {stats.users.active}</p>
                      </div>
                      <div className="p-3 bg-blue-100 rounded-full">
                        <Users className="h-8 w-8 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  {/* Campaigns Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">총 캠페인</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.campaigns.total}</p>
                        <p className="text-sm text-green-600 mt-1">
                          진행중: {stats.campaigns.active} / 완료: {stats.campaigns.completed}
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-full">
                        <Mail className="h-8 w-8 text-green-600" />
                      </div>
                    </div>
                  </div>

                  {/* Templates Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">총 템플릿</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.templates.total}</p>
                      </div>
                      <div className="p-3 bg-purple-100 rounded-full">
                        <FileText className="h-8 w-8 text-purple-600" />
                      </div>
                    </div>
                  </div>

                  {/* Employees Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">총 직원</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.employees.total}</p>
                      </div>
                      <div className="p-3 bg-yellow-100 rounded-full">
                        <Users className="h-8 w-8 text-yellow-600" />
                      </div>
                    </div>
                  </div>

                  {/* Emails Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">발송 이메일</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.emails.sent}</p>
                        <p className="text-sm text-red-600 mt-1">클릭: {stats.emails.clicks}</p>
                      </div>
                      <div className="p-3 bg-red-100 rounded-full">
                        <Activity className="h-8 w-8 text-red-600" />
                      </div>
                    </div>
                  </div>

                  {/* Support Stats */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">지원 티켓</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.support.total}</p>
                        <p className="text-sm text-orange-600 mt-1">미해결: {stats.support.open}</p>
                      </div>
                      <div className="p-3 bg-orange-100 rounded-full">
                        <LifeBuoy className="h-8 w-8 text-orange-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">사용자 관리</h2>
                  <p className="text-sm text-gray-500">총 {users.length}명</p>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          이메일
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          회사명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          구독
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          상태
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          가입일
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          작업
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.company_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.subscription ? (
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                user.subscription.status === 'active'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {user.subscription.plan_type}
                              </span>
                            ) : (
                              <span className="text-gray-400">없음</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              user.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : user.status === 'blocked'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString('ko-KR')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <select
                              value={user.status}
                              onChange={(e) => updateUserStatus(user.id, e.target.value)}
                              className="text-sm border-gray-300 rounded-md"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                              <option value="blocked">Blocked</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Campaigns Tab */}
            {activeTab === 'campaigns' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">캠페인 관리</h2>
                  <p className="text-sm text-gray-500">총 {campaigns.length}개</p>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          캠페인명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          상태
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          발송
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          클릭
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          생성일
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {campaigns.map((campaign) => (
                        <tr key={campaign.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {campaign.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              campaign.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : campaign.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {campaign.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {campaign.total_emails}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {campaign.click_count}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(campaign.created_at).toLocaleDateString('ko-KR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Templates Tab */}
            {activeTab === 'templates' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">템플릿 관리</h2>
                  <p className="text-sm text-gray-500">총 {templates.length}개</p>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          템플릿명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          카테고리
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          난이도
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          사용횟수
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          전역
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          작업
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {templates.map((template) => (
                        <tr key={template.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {template.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {template.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              template.difficulty === 'easy'
                                ? 'bg-green-100 text-green-800'
                                : template.difficulty === 'medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {template.difficulty}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {template.usage_count}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {template.is_global ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-gray-300" />
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-3">
                              <button
                                onClick={() => setViewSourceTemplate(template)}
                                className="text-blue-600 hover:text-blue-900 flex items-center"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                소스 보기
                              </button>
                              <button
                                onClick={() => setEditTemplate(template)}
                                className="text-green-600 hover:text-green-900 flex items-center"
                              >
                                <Edit3 className="h-4 w-4 mr-1" />
                                편집
                              </button>
                              <button
                                onClick={() => deleteTemplate(template.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                삭제
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Collected Templates Tab */}
            {activeTab === 'collected' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">수집된 템플릿 검토</h2>
                  <div className="flex items-center space-x-4">
                    <select
                      value={selectedScenario}
                      onChange={(e) => setSelectedScenario(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">전체 시나리오</option>
                      <option value="delivery">배송/택배</option>
                      <option value="banking">금융/뱅킹</option>
                      <option value="ecommerce">쇼핑/이커머스</option>
                      <option value="portal">포털/SNS</option>
                    </select>
                    <p className="text-sm text-gray-500">총 {collectedTemplates.length}개</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {collectedTemplates.map((template) => (
                    <div key={template.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full mb-2 ${
                              template.scenario === 'delivery' ? 'bg-orange-100 text-orange-800' :
                              template.scenario === 'banking' ? 'bg-blue-100 text-blue-800' :
                              template.scenario === 'ecommerce' ? 'bg-green-100 text-green-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {template.scenario}
                            </span>
                            <h3 className="text-sm font-bold text-gray-900 line-clamp-2">{template.subject}</h3>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs text-gray-600 mb-4">
                          <p><span className="font-medium">회사:</span> {template.company}</p>
                          <p><span className="font-medium">발신:</span> {template.from_name}</p>
                          <p><span className="font-medium">수집:</span> {template.collected_at ? new Date(template.collected_at.replace(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6')).toLocaleDateString('ko-KR') : 'N/A'}</p>
                        </div>

                        <div className="bg-gray-50 p-3 rounded text-xs text-gray-700 mb-4" style={{maxHeight: '80px', overflow: 'hidden'}}>
                          <div className="line-clamp-4">
                            {template.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => setPreviewTemplate(template)}
                            className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            미리보기
                          </button>
                          <button
                            onClick={() => approveTemplate(template)}
                            className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            승인
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {collectedTemplates.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <Inbox className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">수집된 템플릿이 없습니다.</p>
                  </div>
                )}
              </div>
            )}

            {/* Support Tab */}
            {activeTab === 'support' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">지원 티켓</h2>
                  <p className="text-sm text-gray-500">총 {tickets.length}개</p>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          제목
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          사용자 ID
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          상태
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          생성일
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {ticket.subject}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {ticket.user_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              ticket.status === 'open'
                                ? 'bg-yellow-100 text-yellow-800'
                                : ticket.status === 'in_progress'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {ticket.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(ticket.created_at).toLocaleDateString('ko-KR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setPreviewTemplate(null)}>
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">템플릿 미리보기</h3>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${
                    previewTemplate.scenario === 'delivery' ? 'bg-orange-100 text-orange-800' :
                    previewTemplate.scenario === 'banking' ? 'bg-blue-100 text-blue-800' :
                    previewTemplate.scenario === 'ecommerce' ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {previewTemplate.scenario}
                  </span>
                  <span className="text-sm text-gray-500">{previewTemplate.company}</span>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-4">{previewTemplate.subject}</h2>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <p className="text-gray-600">발신자</p>
                    <p className="font-medium">{previewTemplate.from_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">이메일</p>
                    <p className="font-medium text-xs">{previewTemplate.from_email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">CTA 버튼</p>
                    <p className="font-medium">{previewTemplate.cta_text}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">수집일</p>
                    <p className="font-medium">
                      {previewTemplate.collected_at ? new Date(previewTemplate.collected_at.replace(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6')).toLocaleDateString('ko-KR') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">메일 내용 미리보기</h4>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div
                    dangerouslySetInnerHTML={{ __html: previewTemplate.content }}
                    style={{
                      maxWidth: '100%',
                      overflow: 'auto'
                    }}
                  />
                </div>
              </div>

              {previewTemplate.metadata && Object.keys(previewTemplate.metadata).length > 0 && (
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">메타데이터</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    {Object.entries(previewTemplate.metadata).map(([key, value]) => (
                      <div key={key} className="flex">
                        <span className="font-medium text-gray-600 w-32">{key}:</span>
                        <span className="text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  닫기
                </button>
                <button
                  onClick={() => {
                    approveTemplate(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 flex items-center"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  템플릿 승인
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Template Source View Modal */}
      {viewSourceTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setViewSourceTemplate(null)}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{viewSourceTemplate.name}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  카테고리: {viewSourceTemplate.category} | 난이도: {viewSourceTemplate.difficulty}
                </p>
              </div>
              <button
                onClick={() => setViewSourceTemplate(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-4">
              {/* Subject */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">제목 (Subject)</h4>
                <div className="bg-gray-50 p-3 rounded border border-gray-200">
                  <code className="text-sm text-gray-800">{viewSourceTemplate.subject}</code>
                </div>
              </div>

              {/* HTML Source */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">HTML 소스 코드</h4>
                <div className="bg-gray-900 p-4 rounded overflow-x-auto">
                  <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap break-words">
                    {viewSourceTemplate.content}
                  </pre>
                </div>
              </div>

              {/* Preview */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">미리보기</h4>
                <div className="border border-gray-200 rounded p-4 bg-white">
                  <iframe
                    srcDoc={viewSourceTemplate.content}
                    className="w-full"
                    style={{ minHeight: '400px', border: 'none' }}
                    sandbox="allow-same-origin"
                  />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(viewSourceTemplate.content);
                  alert('HTML 소스가 클립보드에 복사되었습니다!');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                소스 복사
              </button>
              <button
                onClick={() => setViewSourceTemplate(null)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Template Edit Modal */}
      {editTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setEditTemplate(null)}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-900">템플릿 편집</h3>
                <p className="text-sm text-gray-500 mt-1">템플릿 내용을 수정하고 저장하세요</p>
              </div>
              <button
                onClick={() => setEditTemplate(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-4">
              {/* Template Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">템플릿 이름</label>
                <input
                  type="text"
                  value={editTemplate.name}
                  onChange={(e) => setEditTemplate({ ...editTemplate, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">제목 (Subject)</label>
                <input
                  type="text"
                  value={editTemplate.subject}
                  onChange={(e) => setEditTemplate({ ...editTemplate, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">카테고리</label>
                <select
                  value={editTemplate.category}
                  onChange={(e) => setEditTemplate({ ...editTemplate, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="delivery">택배/배송</option>
                  <option value="delivery-lotte">롯데택배</option>
                  <option value="delivery-logen">로젠택배</option>
                  <option value="payroll">급여/인사</option>
                  <option value="security">보안</option>
                  <option value="yearend">연말정산</option>
                  <option value="promotion">프로모션</option>
                  <option value="event">이벤트</option>
                  <option value="shopping">쇼핑</option>
                  <option value="general">일반</option>
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">난이도</label>
                <select
                  value={editTemplate.difficulty}
                  onChange={(e) => setEditTemplate({ ...editTemplate, difficulty: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="easy">쉬움</option>
                  <option value="medium">보통</option>
                  <option value="hard">어려움</option>
                </select>
              </div>

              {/* HTML Content */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">HTML 소스 코드</label>
                <textarea
                  value={editTemplate.content}
                  onChange={(e) => setEditTemplate({ ...editTemplate, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  rows={20}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>

              {/* Preview */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">미리보기</h4>
                <div className="border border-gray-200 rounded p-4 bg-white">
                  <iframe
                    srcDoc={editTemplate.content}
                    className="w-full"
                    style={{ minHeight: '400px', border: 'none' }}
                    sandbox="allow-same-origin"
                  />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setEditTemplate(null)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
              >
                취소
              </button>
              <button
                onClick={() => updateTemplate(editTemplate)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
              >
                저장
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
