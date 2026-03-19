import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../config/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { ArrowLeft, Mail, Eye, ShieldCheck, StopCircle, Loader2, FileDown, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

interface Campaign {
  id: string;
  name: string;
  status: string;
  launched_at: string;
  duration_weeks: number;
  report_url?: string;
}

interface Stats {
  total_targets: number;
  emails_sent: number;
  emails_opened: number;
  links_clicked: number;
  total_clicks?: number;
  confirmed_clicks: number;
  forms_submitted: number;
  education_completed: number;
  open_rate: number;
  click_rate: number;
  confirmed_click_rate: number;
  education_rate: number;
}

interface Template {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  description: string;
}

interface Target {
  id: string;
  employee_name: string;
  employee_email: string;
  email_sent: boolean;
  email_opened: boolean;
  link_clicked: boolean;
}

const CampaignDetails = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [targets, setTargets] = useState<Target[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStopping, setIsStopping] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const fetchCampaignData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [detailsRes, targetsRes] = await Promise.all([
        apiClient.getCampaign(id),
        apiClient.getCampaignTargets(id),
      ]);

      if (detailsRes.success) {
        setCampaign(detailsRes.data.campaign);
        setStats(detailsRes.data.stats);
        setTemplate(detailsRes.data.template || null);
      } else {
        throw new Error(detailsRes.error || 'Failed to fetch campaign details');
      }

      if (targetsRes.success) {
        console.log('Targets response:', targetsRes);
        console.log('Targets data:', targetsRes.data);
        setTargets(targetsRes.data || []);
      } else {
        console.error('Failed to fetch targets:', targetsRes.error);
        throw new Error(targetsRes.error || 'Failed to fetch campaign targets');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaignData();
  }, [id]);

  const handleStopCampaign = async () => {
    if (!id) return;
    setIsStopping(true);
    const toastId = toast.loading('캠페인을 종료하고 보고서를 생성하는 중...');

    try {
      // Step 1: Stop the campaign
      const response = await apiClient.stopCampaign(id);

      if (!response.success) {
        throw new Error(response.error || '캠페인 종료에 실패했습니다.');
      }

      // Step 2: Generate both PDF and Excel reports automatically
      let pdfSuccess = false;
      let excelSuccess = false;

      try {
        // Generate PDF
        const pdfResponse = await apiClient.generateCampaignPDF(id);
        if (pdfResponse.success && pdfResponse.data?.reportUrl) {
          pdfSuccess = true;
          if (campaign) {
            setCampaign({ ...campaign, report_url: pdfResponse.data.reportUrl, status: 'completed' });
          }
        }
      } catch (pdfError) {
        console.error('PDF generation error:', pdfError);
      }

      // Note: Excel is generated on-demand via export endpoint, no need to pre-generate
      excelSuccess = true; // Excel is always available for completed campaigns

      // Show single consolidated message
      if (pdfSuccess && excelSuccess) {
        toast.success('캠페인이 종료되고 보고서가 생성되었습니다. 이제 엑셀과 PDF를 다운로드할 수 있습니다.', { id: toastId });
      } else if (pdfSuccess) {
        toast.success('캠페인이 종료되고 PDF가 생성되었습니다. 엑셀은 다운로드 버튼을 눌러주세요.', { id: toastId });
      } else {
        toast.success('캠페인이 종료되었습니다. 보고서는 다운로드 버튼을 눌러 생성할 수 있습니다.', { id: toastId });
      }

      // Refresh campaign data
      fetchCampaignData();

    } catch (error) {
      toast.error(error instanceof Error ? error.message : '캠페인 종료 중 오류가 발생했습니다.', { id: toastId });
    } finally {
      setIsStopping(false);
    }
  };

  const handleExport = async () => {
    if (!id) return;
    try {
      const token = localStorage.getItem('miragedefense_auth_token');
      const exportUrl = `${apiClient.getBaseUrl()}/campaigns/${id}/export`;

      const response = await fetch(exportUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Check if response is actually an Excel file
      const contentType = response.headers.get('content-type');

      if (!response.ok) {
        // Try to get error message from JSON response
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || '파일 다운로드에 실패했습니다.');
      }

      // Backend now returns Base64 encoded Excel data in JSON format
      if (!contentType || !contentType.includes('json')) {
        throw new Error('서버 응답 형식이 올바르지 않습니다.');
      }

      const jsonData = await response.json();

      if (!jsonData.success || !jsonData.data) {
        throw new Error('서버에서 파일 데이터를 받지 못했습니다.');
      }

      console.log('Excel file size:', jsonData.size, 'bytes, filename:', jsonData.filename);

      // Decode Base64 to binary
      const binaryString = atob(jsonData.data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Create blob from binary data
      const blob = new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      console.log('Decoded blob size:', blob.size, 'bytes');

      if (blob.size === 0) {
        throw new Error('디코딩된 파일이 비어있습니다.');
      }

      // Download the file
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = jsonData.filename || `campaign_results_${id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`엑셀 파일 다운로드가 완료되었습니다. (${(blob.size / 1024).toFixed(1)} KB)`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error(error instanceof Error ? error.message : '파일 다운로드에 실패했습니다.');
    }
  };
  const handleDownloadPDF = async () => {
    if (!campaign || !stats || !id) {
      toast.error('캠페인 데이터가 로드되지 않았습니다.');
      return;
    }

    setIsGeneratingPDF(true);

    try {
      // If report already exists, download it directly (skip validation)
      if (campaign.report_url) {
        const toastId = toast.loading('PDF 보고서를 다운로드하는 중...');

        // Get PDF data (base64) from backend
        const response = await apiClient.get(apiClient.downloadCampaignPDF(id));

        if (!response.success || !response.data) {
          throw new Error(response.error || 'PDF 다운로드에 실패했습니다.');
        }

        // Decode base64 to binary
        const binaryString = atob(response.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: 'application/pdf' });
        const filename = response.filename || 'report.pdf';

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast.success('PDF 보고서가 다운로드되었습니다.', { id: toastId });
      } else {
        // Validate that we have enough data for PDF generation
        if (!targets || targets.length === 0) {
          toast.error('PDF 생성을 위한 대상자 데이터가 없습니다. 캠페인을 먼저 시작해주세요.');
          setIsGeneratingPDF(false);
          return;
        }

        if (!stats.emails_sent || stats.emails_sent === 0) {
          toast.error('아직 이메일이 발송되지 않았습니다. 캠페인 진행 후 PDF를 생성해주세요.');
          setIsGeneratingPDF(false);
          return;
        }

        // Generate new PDF via backend (only generates, doesn't return URL)
        const toastId = toast.loading('PDF 보고서를 생성하는 중...');

        const response = await apiClient.generateCampaignPDF(id);

        if (!response.success) {
          throw new Error(response.error || 'PDF 생성에 실패했습니다.');
        }

        // PDF generated successfully - now download via backend API
        // Get PDF data (base64) from backend
        const downloadResponse = await apiClient.get(apiClient.downloadCampaignPDF(id));

        if (!downloadResponse.success || !downloadResponse.data) {
          throw new Error(downloadResponse.error || 'PDF 다운로드에 실패했습니다.');
        }

        // Decode base64 to binary
        const binaryString = atob(downloadResponse.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: 'application/pdf' });
        const filename = downloadResponse.filename || 'report.pdf';

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        // Update local state to show PDF button is available
        setCampaign({ ...campaign, report_url: 'generated' });

        toast.success('PDF 보고서가 생성되고 다운로드되었습니다.', { id: toastId });
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error(error instanceof Error ? error.message : 'PDF 처리 중 오류가 발생했습니다.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (loading) return <DashboardLayout><div>Loading...</div></DashboardLayout>;
  if (error) return <DashboardLayout><div>Error: {error}</div></DashboardLayout>;
  if (!campaign) return <DashboardLayout><div>Campaign not found</div></DashboardLayout>;

  const statCards = [
    { name: '이메일 발송', value: stats ? `${stats.emails_sent ?? 0} / ${stats.total_targets ?? 0}` : '0/0', icon: Mail },
    { name: '이메일 오픈율 (참고)', value: stats?.open_rate != null ? `${stats.open_rate.toFixed(1)}%` : '0%', icon: Eye, subtext: '프록시 포함' },
    {
      name: '클릭률',
      value: stats?.confirmed_click_rate != null ? `${stats.confirmed_click_rate.toFixed(1)}%` : '0%',
      icon: ShieldCheck,
      highlight: true,
      tooltip: stats ? `확인된 클릭: ${stats.confirmed_clicks || 0}명 | 봇 클릭: ${(stats.total_clicks || 0) - (stats.confirmed_clicks || 0)}명 | 전체: ${stats.total_clicks || 0}명` : ''
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <Link to="/phishing" className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              피싱 훈련으로 돌아가기
            </Link>
            <div className="flex items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${campaign.status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                    {campaign.status}
                </span>
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-gray-600">
                시작일: {new Date(campaign.launched_at).toLocaleDateString('ko-KR')}
              </p>
              <p className="text-gray-600">
                훈련 기간: <span className="font-semibold text-blue-600">
                  {campaign.duration_weeks <= 3 ? `${campaign.duration_weeks}주일` : campaign.duration_weeks === 4 ? '1개월' : campaign.duration_weeks === 8 ? '2개월' : '3개월'}
                </span>
              </p>
              {template && (
                <p className="text-gray-600">
                  템플릿: <span className="font-semibold text-purple-600">{template.name}</span>
                  <span className="ml-2 text-xs px-2 py-1 bg-gray-100 rounded">{template.category}</span>
                  <span className="ml-1 text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">{template.difficulty}</span>
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {campaign.status === 'active' && (
              <button
                onClick={handleStopCampaign}
                disabled={isStopping}
                className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                {isStopping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <StopCircle className="mr-2 h-4 w-4" />}
                훈련 종료
              </button>
            )}
            {campaign.status === 'completed' && (
              <>
                <button
                  onClick={handleExport}
                  disabled={!campaign.status || campaign.status !== 'completed'}
                  className={`flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white transition-all ${
                    campaign.status === 'completed'
                      ? 'bg-green-600 hover:bg-green-700 opacity-100'
                      : 'bg-green-400 opacity-50 cursor-not-allowed'
                  }`}
                  title={campaign.status === 'completed' ? '엑셀 보고서 다운로드' : '보고서 생성 중...'}
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  엑셀 다운로드
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF || !campaign.report_url}
                  className={`flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white transition-all ${
                    campaign.report_url
                      ? 'bg-blue-600 hover:bg-blue-700 opacity-100'
                      : 'bg-blue-400 opacity-50 cursor-not-allowed'
                  }`}
                  title={campaign.report_url ? 'PDF 보고서 다운로드' : 'PDF 보고서 생성 중...'}
                >
                  {isGeneratingPDF ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="mr-2 h-4 w-4" />
                  )}
                  PDF 다운로드
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <div
              key={stat.name}
              className={`bg-white rounded-lg shadow p-6 ${(stat as any).highlight ? 'ring-2 ring-green-500' : ''} ${(stat as any).tooltip ? 'cursor-help' : ''}`}
              title={(stat as any).tooltip || ''}
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${(stat as any).highlight ? 'bg-green-500' : 'bg-blue-500'} text-white`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {(stat as any).subtext && (
                    <p className="text-xs text-gray-500 mt-1">{(stat as any).subtext}</p>
                  )}
                  {(stat as any).tooltip && (
                    <p className="text-xs text-gray-400 mt-1">ⓘ 상세 정보 보기</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">대상자 목록 ({targets.length}명)</h2>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이름</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이메일</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {targets.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500">
                    대상자 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                targets.map((target) => (
                  <tr key={target.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{target.employee_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{target.employee_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        {target.email_sent ? <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">Sent</span> : null}
                        {target.email_opened ? <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Opened</span> : null}
                        {target.link_clicked ? <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Clicked</span> : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CampaignDetails;