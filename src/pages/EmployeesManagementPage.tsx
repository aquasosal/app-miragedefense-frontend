import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Users, Search, Tag, Edit2, Trash2, Plus, X, Filter, History, CheckCircle, XCircle, Clock } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import { useAuth } from '../contexts/AuthContext';

interface Employee {
  id: string;
  company_id: string;
  email: string;
  name: string;
  department?: string;
  position?: string;
  tags?: string[];
}

interface TrainingHistory {
  campaign_id: string;
  campaign_name: string;
  email_sent: boolean;
  email_opened: boolean;
  link_clicked: boolean;
  form_submitted: boolean;
  sent_at: string;
  opened_at: string;
  clicked_at: string;
  submitted_at: string;
  status: 'passed' | 'failed' | 'pending';
}

interface TrainingHistoryData {
  employee: Employee;
  statistics: {
    total_campaigns: number;
    passed: number;
    failed: number;
    pending: number;
    success_rate: number;
  };
  history: TrainingHistory[];
}

const EmployeesManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [allTags, setAllTags] = useState<string[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTab, setUploadTab] = useState<'manual' | 'csv'>('manual');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [trainingHistoryData, setTrainingHistoryData] = useState<TrainingHistoryData | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [newTags, setNewTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Manual input form
  const [manualForm, setManualForm] = useState({
    name: '',
    email: '',
    department: '',
    position: '',
  });
  const [manualTags, setManualTags] = useState<string[]>([]);
  const [manualTagInput, setManualTagInput] = useState('');

  // CSV upload form
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvTags, setCsvTags] = useState<string[]>([]);
  const [csvTagInput, setCsvTagInput] = useState('');
  const [uploading, setUploading] = useState(false);

  // Fetch employees
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Filter employees when search or tag filter changes
  useEffect(() => {
    filterEmployees();
  }, [searchQuery, selectedTag, employees]);

  // Extract all unique tags
  useEffect(() => {
    const tags = new Set<string>();
    employees.forEach(emp => {
      emp.tags?.forEach(tag => tags.add(tag));
    });
    setAllTags(Array.from(tags).sort());
  }, [employees]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await makeApiCall<{ data: Employee[]; count: number }>(
        API_ENDPOINTS.EMPLOYEES.LIST,
        { method: 'GET' }
      );
      if (Array.isArray(response)) {
        setEmployees(response);
      } else if (response && 'data' in response) {
        setEmployees(response.data || []);
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEmployees = () => {
    let filtered = [...employees];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(emp =>
        (emp.name || '').toLowerCase().includes(query) ||
        (emp.email || '').toLowerCase().includes(query) ||
        (emp.department || '').toLowerCase().includes(query) ||
        (emp.position || '').toLowerCase().includes(query)
      );
    }

    // Tag filter
    if (selectedTag) {
      filtered = filtered.filter(emp =>
        emp.tags?.includes(selectedTag)
      );
    }

    setFilteredEmployees(filtered);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setNewTags(employee.tags || []);
    setShowEditModal(true);
  };

  const handleSaveEmployee = async () => {
    if (!editingEmployee) return;

    try {
      const response = await makeApiCall(
        API_ENDPOINTS.EMPLOYEES.UPDATE(editingEmployee.id),
        {
          method: 'PUT',
          body: {
            name: editingEmployee.name,
            department: editingEmployee.department,
            position: editingEmployee.position,
            tags: newTags
          }
        }
      );

      if (response.success) {
        setShowEditModal(false);
        await fetchEmployees();
        alert('직원 정보가 업데이트되었습니다.');
      } else {
        alert(response.error || '직원 정보 업데이트에 실패했습니다.');
      }
    } catch (error) {
      console.error('Failed to update employee:', error);
      alert('직원 정보 업데이트에 실패했습니다.');
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm('이 직원을 삭제하시겠습니까?')) return;

    try {
      await makeApiCall(
        API_ENDPOINTS.EMPLOYEES.DELETE(id),
        { method: 'DELETE' }
      );
      fetchEmployees();
    } catch (error) {
      console.error('Failed to delete employee:', error);
      alert('직원 삭제에 실패했습니다.');
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !newTags.includes(tag)) {
      setNewTags([...newTags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setNewTags(newTags.filter(t => t !== tag));
  };

  const handleViewHistory = async (employee: Employee) => {
    setShowHistoryModal(true);
    setLoadingHistory(true);
    setTrainingHistoryData(null);

    try {
      const response = await makeApiCall<TrainingHistoryData>(
        `/employees/${employee.id}/training-history`,
        { method: 'GET' }
      );
      setTrainingHistoryData(response as TrainingHistoryData);
    } catch (error) {
      console.error('Failed to fetch training history:', error);
      alert('훈련 이력을 가져오는데 실패했습니다.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!manualForm.name || !manualForm.email) {
      alert('이름과 이메일은 필수입니다.');
      return;
    }

    if (!user?.company_id) {
      alert('회사 ID를 찾을 수 없습니다.');
      return;
    }

    try {
      setUploading(true);
      const response = await makeApiCall(
        API_ENDPOINTS.EMPLOYEES.CREATE,
        {
          method: 'POST',
          body: {
            company_id: user.company_id,
            name: manualForm.name,
            email: manualForm.email,
            department: manualForm.department,
            position: manualForm.position,
            tags: manualTags,
          }
        }
      );

      if (response.success) {
        // Reset form
        setManualForm({ name: '', email: '', department: '', position: '' });
        setManualTags([]);
        setManualTagInput('');
        setShowUploadModal(false);
        await fetchEmployees();
        alert('대상자가 추가되었습니다.');
      } else {
        alert(response.error || '대상자 추가에 실패했습니다.');
      }
    } catch (error) {
      console.error('Failed to create employee:', error);
      alert('대상자 추가에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) {
      alert('CSV 파일을 선택해주세요.');
      return;
    }

    if (!user?.company_id) {
      alert('회사 ID를 찾을 수 없습니다.');
      return;
    }

    try {
      setUploading(true);

      // CSV 파일을 읽어서 파싱
      const text = await csvFile.text();
      const lines = text.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim());

      // 각 행을 직원으로 변환하고 생성
      let successCount = 0;
      let failCount = 0;

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const employee: any = {
          company_id: user.company_id,
          email: '',
          name: '',
          department: '',
          position: '',
          tags: csvTags, // CSV 업로드 시 공통 태그 적용
        };

        headers.forEach((header, idx) => {
          const key = header.toLowerCase();
          if (key === 'email') employee.email = values[idx];
          else if (key === 'name') employee.name = values[idx];
          else if (key === 'department') employee.department = values[idx];
          else if (key === 'position') employee.position = values[idx];
        });

        if (employee.email && employee.name) {
          try {
            await makeApiCall(
              API_ENDPOINTS.EMPLOYEES.CREATE,
              {
                method: 'POST',
                body: JSON.stringify(employee)
              }
            );
            successCount++;
          } catch (error) {
            console.error(`Failed to create employee: ${employee.email}`, error);
            failCount++;
          }
        }
      }

      // Reset form
      setCsvFile(null);
      setCsvTags([]);
      setShowUploadModal(false);
      fetchEmployees();
      alert(`업로드 완료!\n성공: ${successCount}명, 실패: ${failCount}명`);
    } catch (error) {
      console.error('Failed to upload CSV:', error);
      alert('CSV 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddManualTag = () => {
    const tag = manualTagInput.trim();
    if (tag && !manualTags.includes(tag)) {
      setManualTags([...manualTags, tag]);
      setManualTagInput('');
    }
  };

  const handleRemoveManualTag = (tag: string) => {
    setManualTags(manualTags.filter(t => t !== tag));
  };

  const handleAddCsvTag = () => {
    const tag = csvTagInput.trim();
    if (tag && !csvTags.includes(tag)) {
      setCsvTags([...csvTags, tag]);
      setCsvTagInput('');
    }
  };

  const handleRemoveCsvTag = (tag: string) => {
    setCsvTags(csvTags.filter(t => t !== tag));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
            <CheckCircle className="h-3 w-3" />
            통과
          </span>
        );
      case 'failed':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
            <XCircle className="h-3 w-3" />
            실패
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
            <Clock className="h-3 w-3" />
            대기중
          </span>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">대상자 관리</h1>
            <p className="text-gray-600 mt-2">
              훈련 대상자를 관리하고 태그로 분류하세요
            </p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            대상자 입력
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">전체 대상자</p>
                <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Tag className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">등록된 태그</p>
                <p className="text-2xl font-bold text-gray-900">{allTags.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Filter className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">필터링 결과</p>
                <p className="text-2xl font-bold text-gray-900">{filteredEmployees.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="이름, 이메일, 부서, 직급 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Tag Filter */}
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="">모든 태그</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>

          {(searchQuery || selectedTag) && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-gray-600">필터 적용 중:</span>
              {searchQuery && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                  검색: {searchQuery}
                </span>
              )}
              {selectedTag && (
                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                  태그: {selectedTag}
                </span>
              )}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag('');
                }}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                초기화
              </button>
            </div>
          )}
        </div>

        {/* Employee Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">로딩 중...</p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p>등록된 대상자가 없습니다.</p>
              <p className="mt-2 text-sm">상단의 "대상자 입력" 버튼을 클릭하여 직원을 추가하세요.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      이름
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      이메일
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      부서
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      직급
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      태그
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      작업
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{employee.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{employee.department || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{employee.position || '-'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {employee.tags && employee.tags.length > 0 ? (
                            employee.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">태그 없음</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleViewHistory(employee)}
                          className="text-purple-600 hover:text-purple-900 mr-3"
                          title="훈련 이력"
                        >
                          <History className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEditEmployee(employee)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          title="편집"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(employee.id)}
                          className="text-red-600 hover:text-red-900"
                          title="삭제"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Modal */}
        {showEditModal && editingEmployee && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">대상자 편집</h2>
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이름
                  </label>
                  <input
                    type="text"
                    value={editingEmployee.name}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이메일
                  </label>
                  <input
                    type="email"
                    value={editingEmployee.email}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      부서
                    </label>
                    <input
                      type="text"
                      value={editingEmployee.department || ''}
                      onChange={(e) => setEditingEmployee({ ...editingEmployee, department: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      직급
                    </label>
                    <input
                      type="text"
                      value={editingEmployee.position || ''}
                      onChange={(e) => setEditingEmployee({ ...editingEmployee, position: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    태그
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                      placeholder="태그 입력 후 Enter"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={handleAddTag}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {newTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-1"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-blue-900"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleSaveEmployee}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Upload Modal - Two Tabs (Manual Input / CSV Upload) */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">대상자 입력</h2>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Tab Switcher */}
                <div className="flex space-x-4 mt-4">
                  <button
                    onClick={() => setUploadTab('manual')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      uploadTab === 'manual'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    수동 입력
                  </button>
                  <button
                    onClick={() => setUploadTab('csv')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      uploadTab === 'csv'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    파일 업로드
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* Manual Input Tab */}
                {uploadTab === 'manual' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        이름 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={manualForm.name}
                        onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="홍길동"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        이메일 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={manualForm.email}
                        onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="hong@company.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        부서
                      </label>
                      <input
                        type="text"
                        value={manualForm.department}
                        onChange={(e) => setManualForm({ ...manualForm, department: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="개발팀"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        직급
                      </label>
                      <input
                        type="text"
                        value={manualForm.position}
                        onChange={(e) => setManualForm({ ...manualForm, position: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="대리"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        태그
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={manualTagInput}
                          onChange={(e) => setManualTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddManualTag();
                            }
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="태그 입력 후 Enter"
                        />
                        <button
                          onClick={handleAddManualTag}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          추가
                        </button>
                      </div>
                      {manualTags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {manualTags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                            >
                              {tag}
                              <button
                                onClick={() => handleRemoveManualTag(tag)}
                                className="ml-2 text-blue-600 hover:text-blue-800"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        onClick={() => setShowUploadModal(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        취소
                      </button>
                      <button
                        onClick={handleManualSubmit}
                        disabled={uploading || !manualForm.name || !manualForm.email}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {uploading ? '등록 중...' : '등록'}
                      </button>
                    </div>
                  </div>
                )}

                {/* CSV Upload Tab */}
                {uploadTab === 'csv' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CSV 파일 <span className="text-red-500">*</span>
                      </label>
                      <p className="text-sm text-gray-500 mb-2">
                        형식: name, email, department, position (헤더 포함)
                      </p>
                      <input
                        type="file"
                        accept=".csv"
                        onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {csvFile && (
                        <p className="text-sm text-green-600 mt-2">
                          선택된 파일: {csvFile.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        공통 태그 (선택)
                      </label>
                      <p className="text-sm text-gray-500 mb-2">
                        업로드되는 모든 대상자에게 적용될 태그
                      </p>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={csvTagInput}
                          onChange={(e) => setCsvTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCsvTag();
                            }
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="태그 입력 후 Enter"
                        />
                        <button
                          onClick={handleAddCsvTag}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          추가
                        </button>
                      </div>
                      {csvTags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {csvTags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                            >
                              {tag}
                              <button
                                onClick={() => handleRemoveCsvTag(tag)}
                                className="ml-2 text-blue-600 hover:text-blue-800"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        onClick={() => setShowUploadModal(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        취소
                      </button>
                      <button
                        onClick={handleCsvUpload}
                        disabled={uploading || !csvFile}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {uploading ? '업로드 중...' : '업로드'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Training History Modal */}
        {showHistoryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">훈련 이력</h2>
                  <button
                    onClick={() => setShowHistoryModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {loadingHistory ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                    <p className="ml-4 text-gray-600">로딩 중...</p>
                  </div>
                ) : trainingHistoryData ? (
                  <div className="space-y-6">
                    {/* Employee Info */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-lg mb-2">{trainingHistoryData.employee.name}</h3>
                      <p className="text-sm text-gray-600">{trainingHistoryData.employee.email}</p>
                      {trainingHistoryData.employee.department && (
                        <p className="text-sm text-gray-600">{trainingHistoryData.employee.department} / {trainingHistoryData.employee.position}</p>
                      )}
                    </div>

                    {/* Statistics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{trainingHistoryData.statistics.total_campaigns}</div>
                        <div className="text-sm text-gray-600">총 훈련</div>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{trainingHistoryData.statistics.passed}</div>
                        <div className="text-sm text-gray-600">통과</div>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">{trainingHistoryData.statistics.failed}</div>
                        <div className="text-sm text-gray-600">실패</div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">{trainingHistoryData.statistics.success_rate.toFixed(1)}%</div>
                        <div className="text-sm text-gray-600">성공률</div>
                      </div>
                    </div>

                    {/* History Table */}
                    {trainingHistoryData.history.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        아직 훈련 이력이 없습니다.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">캠페인</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">이메일</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">열람</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">클릭</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">제출</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">결과</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {trainingHistoryData.history.map((item, idx) => (
                              <tr key={idx} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm">{item.campaign_name || '-'}</td>
                                <td className="px-4 py-3 text-sm">
                                  {item.email_sent ? (
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-gray-300" />
                                  )}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  {item.email_opened ? (
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-gray-300" />
                                  )}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  {item.link_clicked ? (
                                    <XCircle className="h-4 w-4 text-red-600" />
                                  ) : (
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  )}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  {item.form_submitted ? (
                                    <XCircle className="h-4 w-4 text-red-600" />
                                  ) : (
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  )}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  {getStatusBadge(item.status)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    데이터를 불러올 수 없습니다.
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200">
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EmployeesManagementPage;
