import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, Plus, Search, Trash2, Calendar, Users, MousePointer, Send, Download } from 'lucide-react';
import { apiClient } from '../config/api';

interface Campaign {
  id: number;
  name: string;
  status: 'active' | 'completed' | 'scheduled' | 'draft';
  targets: number;
  clicked: number;
  startDate: string;
  template: string;
  duration_weeks: number;
  is_merged?: boolean;
}

const CampaignRow = ({
  campaign,
  isSelected,
  onToggleSelect
}: {
  campaign: Campaign;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}) => {
  const statusConfig = {
    running: { color: 'bg-green-100 text-green-800', text: '진행중' },
    active: { color: 'bg-green-100 text-green-800', text: '진행중' },
    completed: { color: 'bg-blue-100 text-blue-800', text: '완료' },
    scheduled: { color: 'bg-yellow-100 text-yellow-800', text: '예정' },
    draft: { color: 'bg-gray-100 text-gray-800', text: '임시저장' }
  };

  const clickRate = campaign.targets > 0 ? Math.round((campaign.clicked / campaign.targets) * 100) : 0;
  const navigate = useNavigate();

  const handleStopCampaign = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    if (!confirm('이 캠페인을 종료하시겠습니까? 엑셀 및 PDF 보고서가 자동으로 생성됩니다.')) return;

    try {
      // Step 1: Stop the campaign
      const response = await apiClient.stopCampaign(campaign.id.toString());
      if (!response.success) {
        alert('캠페인 종료에 실패했습니다: ' + (response.error || '알 수 없는 오류'));
        return;
      }

      // Step 2: Automatically generate PDF report
      let pdfSuccess = false;
      try {
        const pdfResponse = await apiClient.generateCampaignPDF(campaign.id.toString());
        if (pdfResponse.success && pdfResponse.data?.reportUrl) {
          pdfSuccess = true;
        }
      } catch (pdfError) {
        console.error('PDF generation error:', pdfError);
      }

      // Show single consolidated message
      if (pdfSuccess) {
        alert('캠페인이 종료되고 보고서가 생성되었습니다. 캠페인 상세 페이지에서 엑셀과 PDF를 다운로드할 수 있습니다.');
      } else {
        alert('캠페인이 종료되었습니다. PDF는 캠페인 상세 페이지에서 생성할 수 있습니다.');
      }

      // Refresh the page
      window.location.reload();
    } catch (error) {
      console.error('Campaign stop error:', error);
      alert('캠페인 종료 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteCampaign = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    if (!confirm('이 캠페인을 삭제하시겠습니까? 모든 관련 데이터가 영구적으로 삭제됩니다.')) return;

    try {
      const response = await apiClient.deleteCampaign(campaign.id.toString());
      if (response.success) {
        alert('캠페인이 삭제되었습니다.');
        window.location.reload();
      } else {
        alert('캠페인 삭제에 실패했습니다: ' + (response.error || '알 수 없는 오류'));
      }
    } catch (error) {
      alert('캠페인 삭제 중 오류가 발생했습니다.');
    }
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(campaign.id)}
          disabled={campaign.status !== 'completed'}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-30 disabled:cursor-not-allowed"
        />
      </td>
      <td
        className="px-6 py-4 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        <div className="flex items-center">
          <div>
            <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
          </div>
        </div>
      </td>
      <td
        className="px-6 py-4 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusConfig[campaign.status].color}`}>
          {statusConfig[campaign.status].text}
        </span>
      </td>
      <td
        className="px-6 py-4 text-sm text-gray-900 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        <span className="font-semibold text-blue-600">
          {campaign.duration_weeks <= 3 ? `${campaign.duration_weeks}주일` : campaign.duration_weeks === 4 ? '1개월' : campaign.duration_weeks === 8 ? '2개월' : '3개월'}
        </span>
      </td>
      <td
        className="px-6 py-4 text-sm text-gray-900 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        <div className="flex items-center space-x-2">
          <Users className="h-4 w-4 text-gray-400" />
          <span>{campaign.targets}명</span>
        </div>
      </td>
      <td
        className="px-6 py-4 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        <div className="flex items-center space-x-4">
          <div className="text-sm">
            <div className="font-medium text-gray-900">{clickRate}%</div>
            <div className="text-gray-500">{campaign.clicked}/{campaign.targets}</div>
          </div>
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${clickRate > 30 ? 'bg-red-500' : clickRate > 15 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${Math.min(clickRate, 100)}%` }}
            />
          </div>
        </div>
      </td>
      <td
        className="px-6 py-4 text-sm text-gray-500 cursor-pointer"
        onClick={() => navigate(`/phishing/campaigns/${campaign.id}`)}
      >
        {campaign.startDate}
      </td>
      <td className="px-6 py-4 text-right text-sm font-medium" onClick={(e) => e.stopPropagation()}>
        {campaign.status === 'active' && (
          <button
            onClick={handleStopCampaign}
            className="px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 transition-colors"
          >
            훈련 종료
          </button>
        )}
        {campaign.status === 'completed' && (
          <button
            onClick={handleDeleteCampaign}
            className="px-3 py-1.5 bg-gray-600 text-white text-sm font-medium rounded hover:bg-gray-700 transition-colors inline-flex items-center gap-1"
          >
            <Trash2 className="h-4 w-4" />
            삭제
          </button>
        )}
      </td>
    </tr>
  );
};

const CampaignsTab = ({ activeTab }: { activeTab: 'current' | 'merged' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaigns, setSelectedCampaigns] = useState<Set<number>>(new Set());
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingPDFZip, setIsDownloadingPDFZip] = useState(false);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [mergedName, setMergedName] = useState('');
  const [isMerging, setIsMerging] = useState(false);
  const navigate = useNavigate();

  // Fetch campaigns from API
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const response = await apiClient.getRecentCampaigns(undefined, 100); // Get up to 100 campaigns

        if (response.success && Array.isArray(response.data)) {
          // Transform API data to match Campaign interface
          const transformedCampaigns = response.data.map((camp: any) => ({
            id: camp.id,
            name: camp.name || 'Unnamed Campaign',
            status: camp.status || 'active',
            targets: camp.total_targets || camp.total_emails || 0,
            clicked: camp.links_clicked || camp.click_count || 0,
            startDate: camp.launched_at ? new Date(camp.launched_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            template: camp.template_name || camp.template_id || 'Unknown Template',
            duration_weeks: camp.duration_weeks || 4,
            is_merged: camp.is_merged || false
          }));

          // Filter campaigns based on active tab
          const filtered = activeTab === 'merged'
            ? transformedCampaigns.filter((c: Campaign) => c.is_merged)
            : transformedCampaigns.filter((c: Campaign) => !c.is_merged);

          setCampaigns(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch campaigns:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, [activeTab]);

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || campaign.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const completedCampaigns = filteredCampaigns.filter(c => c.status === 'completed');
  const allCompletedSelected = completedCampaigns.length > 0 && completedCampaigns.every(c => selectedCampaigns.has(c.id));

  const toggleCampaignSelect = (id: number) => {
    const newSelected = new Set(selectedCampaigns);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedCampaigns(newSelected);
  };

  const toggleSelectAll = () => {
    if (allCompletedSelected) {
      setSelectedCampaigns(new Set());
    } else {
      setSelectedCampaigns(new Set(completedCampaigns.map(c => c.id)));
    }
  };

  const handleDownloadBulkExcel = async () => {
    if (selectedCampaigns.size === 0) {
      alert('다운로드할 캠페인을 선택해주세요.');
      return;
    }

    try {
      setIsDownloading(true);
      const campaignIds = Array.from(selectedCampaigns).join(',');
      const response = await apiClient.exportBulkCampaigns(campaignIds);

      if (response.success && response.data) {
        // Decode base64 data
        const binaryString = window.atob(response.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        // Create blob and download
        const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = response.filename || `campaigns_export_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        alert(`${selectedCampaigns.size}개 캠페인의 결과가 다운로드되었습니다.`);
        setSelectedCampaigns(new Set()); // Clear selection
      } else {
        alert('엑셀 다운로드에 실패했습니다: ' + (response.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('엑셀 다운로드 중 오류:', error);
      alert('엑셀 다운로드 중 오류가 발생했습니다.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadBulkPDFZip = async () => {
    if (selectedCampaigns.size === 0) {
      alert('다운로드할 캠페인을 선택해주세요.');
      return;
    }

    try {
      setIsDownloadingPDFZip(true);
      const campaignIds = Array.from(selectedCampaigns).join(',');
      const response = await apiClient.exportBulkPDFsZip(campaignIds);

      if (response.success && response.data) {
        // Decode base64 data
        const binaryString = window.atob(response.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        // Create blob and download
        const blob = new Blob([bytes], { type: 'application/zip' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = response.filename || `campaigns_pdfs_${new Date().toISOString().split('T')[0]}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        alert(`${response.count || selectedCampaigns.size}개 캠페인의 PDF가 다운로드되었습니다.`);
        setSelectedCampaigns(new Set()); // Clear selection
      } else {
        alert('PDF 다운로드에 실패했습니다: ' + (response.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('PDF 다운로드 중 오류:', error);
      alert('PDF 다운로드 중 오류가 발생했습니다.');
    } finally {
      setIsDownloadingPDFZip(false);
    }
  };

  const handleMergeCampaigns = async () => {
    if (!mergedName.trim()) {
      alert('병합 훈련 이름을 입력해주세요.');
      return;
    }

    try {
      setIsMerging(true);
      const campaignIds = Array.from(selectedCampaigns).map(String);
      const response = await apiClient.mergeCampaigns(campaignIds, mergedName);

      if (response.success) {
        alert(`${selectedCampaigns.size}개 캠페인이 "${mergedName}"으로 병합되었습니다.`);
        setShowMergeModal(false);
        setMergedName('');
        setSelectedCampaigns(new Set());
        // Navigate to merged tab
        navigate('/phishing?tab=merged');
        window.location.reload();
      } else {
        alert('캠페인 병합에 실패했습니다: ' + (response.error || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('캠페인 병합 중 오류:', error);
      alert('캠페인 병합 중 오류가 발생했습니다.');
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 필터 및 검색 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="캠페인 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">모든 상태</option>
            <option value="active">진행중</option>
            <option value="completed">완료</option>
            <option value="scheduled">예정</option>
            <option value="draft">임시저장</option>
          </select>
        </div>
        {selectedCampaigns.size > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadBulkExcel}
              disabled={isDownloading}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="h-5 w-5 mr-2" />
              {isDownloading ? '다운로드 중...' : `엑셀 (${selectedCampaigns.size}개)`}
            </button>
            <button
              onClick={handleDownloadBulkPDFZip}
              disabled={isDownloadingPDFZip}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="h-5 w-5 mr-2" />
              {isDownloadingPDFZip ? '다운로드 중...' : `PDF ZIP (${selectedCampaigns.size}개)`}
            </button>
            <button
              onClick={() => setShowMergeModal(true)}
              disabled={selectedCampaigns.size < 2}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={selectedCampaigns.size < 2 ? '2개 이상의 캠페인을 선택해주세요' : ''}
            >
              <Plus className="h-5 w-5 mr-2" />
              훈련 병합하기 ({selectedCampaigns.size}개)
            </button>
          </div>
        )}
      </div>

      {/* 통계 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">전체 캠페인</p>
              <p className="text-lg font-bold text-gray-900">{campaigns.length}개</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">진행중</p>
              <p className="text-lg font-bold text-gray-900">{campaigns.filter(c => c.status === 'active').length}개</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <MousePointer className="h-5 w-5 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">평균 클릭률</p>
              <p className="text-lg font-bold text-gray-900">23%</p>
            </div>
          </div>
        </div>
      </div>

      {/* 캠페인 테이블 */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">로딩 중...</span>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">캠페인이 없습니다</h3>
            <p className="mt-1 text-sm text-gray-500">새 캠페인을 생성하여 피싱 훈련을 시작하세요.</p>
            <div className="mt-6">
              <Link to="/phishing/new" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-5 w-5 mr-2" />
                새 캠페인 만들기
              </Link>
            </div>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={allCompletedSelected}
                    onChange={toggleSelectAll}
                    disabled={completedCampaigns.length === 0}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-30"
                    title="완료된 캠페인 전체 선택"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  캠페인명
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  훈련 기간
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  대상자
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  클릭률
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  시작일
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCampaigns.map((campaign) => (
                <CampaignRow
                  key={campaign.id}
                  campaign={campaign}
                  isSelected={selectedCampaigns.has(campaign.id)}
                  onToggleSelect={toggleCampaignSelect}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 병합 모달 */}
      {showMergeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              훈련 병합하기
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              선택한 {selectedCampaigns.size}개의 캠페인을 하나로 병합합니다.
              병합된 훈련은 "병합 훈련" 탭에서 확인할 수 있습니다.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                병합 훈련 이름
              </label>
              <input
                type="text"
                value={mergedName}
                onChange={(e) => setMergedName(e.target.value)}
                placeholder="예: 2025년 1월 통합 훈련"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowMergeModal(false);
                  setMergedName('');
                }}
                disabled={isMerging}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                취소
              </button>
              <button
                onClick={handleMergeCampaigns}
                disabled={isMerging || !mergedName.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isMerging ? '병합 중...' : '병합하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PhishingTraining = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as 'current' | 'merged') || 'merged';

  const handleTabChange = (tab: 'current' | 'merged') => {
    setSearchParams({ tab });
  };

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="mt-4 sm:mt-0 flex items-center gap-3">
          <Link
            to="/templates"
            className="bg-green-50 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100 border border-green-200 flex items-center space-x-2 transition-colors"
          >
            <Send className="h-5 w-5" />
            <span>샘플 발송</span>
          </Link>
          <Link
            to="/phishing/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>새 캠페인</span>
          </Link>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => handleTabChange('merged')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'merged'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            병합 훈련
          </button>
          <button
            onClick={() => handleTabChange('current')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'current'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            개별 훈련
          </button>
        </nav>
      </div>

      {/* 캠페인 콘텐츠 */}
      <CampaignsTab activeTab={activeTab} />
    </div>
  );
};

export default PhishingTraining;