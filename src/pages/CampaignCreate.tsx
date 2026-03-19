import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Shield, FileText, Users, Send, ArrowLeft, Check, Mail, Eye, Code,
  ChevronRight, ChevronLeft, UploadCloud, Trash2, Info, Loader, FileCheck, AlertTriangle, Plus
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { CampaignCreationProvider, useCampaignCreation } from '../contexts/CampaignCreationContext';
import { makeApiCall, API_ENDPOINTS, apiClient } from '../config/api';
import { useDropzone } from 'react-dropzone';
import { getCompanyId } from '../utils/auth';
import toast from 'react-hot-toast';
import TemplatePreviewModal from '../components/TemplatePreviewModal';

const SINGLE_MODE_STEPS = [
  { id: 'setup', name: '캠페인 설정', icon: Shield },
  { id: 'template', name: '템플릿 선택', icon: FileText },
  { id: 'targets', name: '대상자 추가', icon: Users },
  { id: 'launch', name: '검토 및 시작', icon: Send },
];

const MULTI_GROUP_STEPS = [
  { id: 'setup', name: '캠페인 설정', icon: Shield },
  { id: 'groups', name: '그룹 추가', icon: Plus },
  { id: 'launch', name: '검토 및 시작', icon: Send },
];

const CampaignCreatePage = () => {
  return (
    <CampaignCreationProvider>
      <CampaignCreate />
    </CampaignCreationProvider>
  );
};

const CampaignCreate = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [searchParams] = useSearchParams();
  const { campaignState, setCampaignState } = useCampaignCreation();

  // Determine which steps to use based on multi-group mode
  const STEPS = campaignState.isMultiGroup ? MULTI_GROUP_STEPS : SINGLE_MODE_STEPS;

  useEffect(() => {
    const templateId = searchParams.get('template');
    if (templateId) {
      setCampaignState(prevState => ({ ...prevState, selectedTemplate: templateId }));
      setCurrentStep(2); // Move to Add Targets step
    }
  }, [searchParams, setCampaignState]);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const renderStepContent = () => {
    switch (STEPS[currentStep].id) {
      case 'setup':
        return <CampaignSetupStep />;
      case 'template':
        return <TemplateSelectStep />;
      case 'targets':
        return <TargetSelectStep />;
      case 'groups':
        return <MultiGroupStep />;
      case 'launch':
        return <ReviewAndLaunchStep />;
      default:
        return null;
    }
  };

  // Get next button ID based on current step
  const getNextButtonId = () => {
    switch (currentStep) {
      case 0:
        return 'tour-next-template';
      case 1:
        return 'tour-next-targets';
      case 2:
        return 'tour-next-review';
      default:
        return undefined;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <Link to="/phishing" className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            피싱 훈련으로 돌아가기
          </Link>
          <h1 id="tour-welcome" className="text-3xl font-bold text-gray-900">새 캠페인 시작하기</h1>
          <p className="text-gray-600 mt-2">AI 기반 피싱 시뮬레이션을 5분 안에 만들어 보세요.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <nav className="space-y-1">
              {STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center px-4 py-3 rounded-lg transition-colors ${ 
                    currentStep === index
                      ? 'bg-blue-100 text-blue-700 font-bold'
                      : currentStep > index
                      ? 'bg-green-50 text-green-700'
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {currentStep > index ? (
                    <Check className="h-5 w-5 mr-3 text-green-500" />
                  ) : (
                    <step.icon className="h-5 w-5 mr-3" />
                  )}
                  <span>{step.name}</span>
                </div>
              ))}
            </nav>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-white p-8 rounded-lg shadow-md min-h-[500px]">
              {renderStepContent()}
            </div>
            <div className="mt-6 flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <ChevronLeft className="h-5 w-5" />
                <span>이전</span>
              </button>
              <button
                id={getNextButtonId()}
                onClick={nextStep}
                disabled={currentStep === STEPS.length - 1}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span>다음</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </main>
        </div>
      </div>
    </DashboardLayout>
  );
};

const CampaignSetupStep = () => {
  const { campaignState, setCampaignState } = useCampaignCreation();

  const durationOptions = [
    { label: '1주일', weeks: 1 },
    { label: '2주일', weeks: 2 },
    { label: '3주일', weeks: 3 },
    { label: '1개월', weeks: 4 },
    { label: '2개월', weeks: 8 },
    { label: '3개월', weeks: 12 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">1. 캠페인 설정</h2>
        <p className="text-gray-500 mt-1">캠페인의 기본 정보를 입력하세요.</p>
      </div>
      <div className="space-y-4">
        <div>
          <label htmlFor="tour-campaign-name" className="block text-sm font-medium text-gray-700">
            캠페인 이름
          </label>
          <input
            type="text"
            id="tour-campaign-name"
            name="campaignName"
            value={campaignState.campaignName}
            onChange={(e) => setCampaignState({ ...campaignState, campaignName: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="예: 2024년 3분기 정기 훈련"
          />
        </div>
        <div>
          <label htmlFor="campaignDescription" className="block text-sm font-medium text-gray-700">
            캠페인 설명 (선택 사항)
          </label>
          <textarea
            id="campaignDescription"
            name="campaignDescription"
            rows={3}
            value={campaignState.campaignDescription}
            onChange={(e) => setCampaignState({ ...campaignState, campaignDescription: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="캠페인 목표, 대상 그룹 등 내부적으로 사용할 메모를 남겨보세요."
          />
        </div>
        <div id="tour-duration">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            훈련 기간 선택
          </label>
          <div className="grid grid-cols-3 gap-3">
            {durationOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setCampaignState({ ...campaignState, durationWeeks: option.weeks })}
                className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                  campaignState.durationWeeks === option.weeks
                    ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50 text-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            선택한 기간: <span className="font-semibold text-blue-600">
              {campaignState.durationWeeks <= 3 ? `${campaignState.durationWeeks}주일` : campaignState.durationWeeks === 4 ? '1개월' : campaignState.durationWeeks === 8 ? '2개월' : '3개월'}
            </span>
          </p>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start">
            <div className="flex-1">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignState.isMultiGroup}
                  onChange={(e) => setCampaignState({ ...campaignState, isMultiGroup: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-3 font-medium text-gray-900">
                  멀티 그룹 모드 (부서별로 다른 템플릿 사용)
                </span>
              </label>
              <p className="text-sm text-gray-600 mt-2 ml-7">
                활성화하면 부서나 팀별로 서로 다른 템플릿을 사용한 훈련을 한 번에 시작할 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TemplateSelectStep = () => {
  const { campaignState, setCampaignState } = useCampaignCreation();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewTemplateId, setPreviewTemplateId] = useState(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await makeApiCall(API_ENDPOINTS.TEMPLATES.LIST);
        if (response.success && Array.isArray(response.data)) {
          setTemplates(response.data);
        } else {
          setError(response.error || 'Failed to fetch templates');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  const handlePreview = (templateId) => {
    setPreviewTemplateId(templateId);
    setIsPreviewOpen(true);
  };

  const difficultyConfig = {
    easy: { color: 'bg-green-100 text-green-800', text: '쉬움' },
    medium: { color: 'bg-yellow-100 text-yellow-800', text: '보통' },
    hard: { color: 'bg-red-100 text-red-800', text: '어려움' }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">2. 템플릿 선택</h2>
        <p className="text-gray-500 mt-1">훈련에 사용할 피싱 템플릿을 선택하세요.</p>
      </div>
      <div id="tour-template-list" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            onClick={() => setCampaignState({ ...campaignState, selectedTemplate: template.id })}
            className={`p-4 border rounded-lg cursor-pointer transition-all ${ 
              campaignState.selectedTemplate === template.id
                ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400 hover:shadow-md'
            }`}
          >
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-gray-800">{template.name}</h3>
              <span
                className={`px-2 py-1 text-xs font-semibold rounded-full ${ 
                  difficultyConfig[template.difficulty]?.color || 'bg-gray-100 text-gray-800'
                }`}>
                {difficultyConfig[template.difficulty]?.text || template.difficulty}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">{template.description}</p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreview(template.id);
                }}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center space-x-1"
              >
                <Eye className="h-4 w-4" />
                <span>미리보기</span>
              </button>
            </div>
          </div>
        ))}
      </div>
      {isPreviewOpen && (
        <TemplatePreviewModal
          templateId={previewTemplateId}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
};

const TargetSelectStep = () => {
  const { campaignState, setCampaignState } = useCampaignCreation();
  const [activeTab, setActiveTab] = useState('select');
  const [manualInput, setManualInput] = useState('');
  const [manualFormData, setManualFormData] = useState({
    name: '',
    email: '',
    department: '',
    position: ''
  });
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, processing, success, error
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  // Employee selection state
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState(new Set());
  const [filterTag, setFilterTag] = useState('');
  const [allTags, setAllTags] = useState([]);

  // Fetch employees when component mounts or tab changes to 'select'
  useEffect(() => {
    if (activeTab === 'select') {
      fetchEmployees();
    }
  }, [activeTab]);

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const companyId = getCompanyId();
      if (!companyId) return;

      const response = await makeApiCall(`${API_ENDPOINTS.EMPLOYEES.LIST}?company_id=${companyId}`, {
        method: 'GET'
      });

      if (response.success) {
        const empList = Array.isArray(response.data) ? response.data : response.data?.data || [];
        setEmployees(empList);

        // Extract all unique tags
        const tagsSet = new Set();
        empList.forEach(emp => {
          if (emp.tags && Array.isArray(emp.tags)) {
            emp.tags.forEach(tag => tagsSet.add(tag));
          }
        });
        setAllTags(Array.from(tagsSet));
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      toast.error('직원 목록을 가져오는데 실패했습니다.');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadStatus('uploading');
    setUploadProgress(0);
    setUploadError(null);

    const companyId = getCompanyId();
    if (!companyId) {
      setUploadError('Company ID not found. Please log in again.');
      setUploadStatus('error');
      return;
    }

    try {
      // 1. Get pre-signed URL from our backend
      const linkResponse = await apiClient.getUploadLink({
        company_id: companyId,
        file_name: file.name,
        file_size: file.size,
      });

      if (!linkResponse.success || !linkResponse.data) {
        throw new Error(linkResponse.error || 'Could not get upload link.');
      }

      const { upload_url, s3_key, upload_id } = linkResponse.data;

      // 2. Upload file directly to S3
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', upload_url, true);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percentComplete);
        }
      };

      await new Promise((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response);
          } else {
            reject(new Error(`Upload failed with status: ${xhr.statusText}`));
          }
        };
        xhr.onerror = () => reject(new Error('Network error during upload.'));
        xhr.send(file);
      });
      
      setUploadProgress(100);
      setUploadStatus('processing');

      // 3. Notify backend to process the file
      const processResponse = await apiClient.processUploadedFile({
        s3_key: s3_key,
        company_id: companyId,
        upload_id: upload_id,
      });

      if (!processResponse.success || !processResponse.data) {
        throw new Error(processResponse.error || 'File processing failed.');
      }

      // Assuming the backend returns the list of imported employees
      const { success_count, failed_count, failed_rows, total_rows } = processResponse.data;
      toast.success(`${success_count} employees imported successfully.`);
      if(failed_count > 0) {
        toast.error(`${failed_count} rows failed to import.`);
        console.error("Failed rows:", failed_rows);
      }

      // Fetch the actual employee list from the backend
      const employeesResponse = await makeApiCall(`${API_ENDPOINTS.EMPLOYEES.LIST}?company_id=${companyId}`, {
        method: 'GET'
      });

      if (employeesResponse.success && Array.isArray(employeesResponse.data)) {
        // Add newly imported employees to targets
        setCampaignState(prevState => ({
          ...prevState,
          targets: [...prevState.targets, ...employeesResponse.data.map(emp => ({
            id: emp.id,
            name: emp.name,
            email: emp.email,
            department: emp.department,
            position: emp.position
          }))]
        }));
      }

      setUploadStatus('success');

    } catch (err) {
      console.error('Upload process failed:', err);
      setUploadError(err.message);
      setUploadStatus('error');
      toast.error(err.message || 'An unknown error occurred during upload.');
    }
  }, [setCampaignState]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false, accept: { 'text/csv': ['.csv'] } });

  const addTargets = (newTargets) => {
    const uniqueNewTargets = newTargets.filter(
      (newTarget) => !campaignState.targets.some((existingTarget) => existingTarget.email === newTarget.email)
    );
    setCampaignState({ ...campaignState, targets: [...campaignState.targets, ...uniqueNewTargets] });
  };

  const removeTarget = (email) => {
    setCampaignState({ ...campaignState, targets: campaignState.targets.filter(t => t.email !== email) });
  };

  const handleManualAdd = () => {
    const emails = manualInput.split(/[\n,;]+/).map(e => e.trim()).filter(e => e);
    const newTargets = emails.map(email => ({
      id: crypto.randomUUID(), // Generate unique ID for manually added emails
      name: email.split('@')[0],
      email,
      department: '',
      position: ''
    }));
    addTargets(newTargets);
    setManualInput('');
  };

  const handleFormAdd = () => {
    // Validation
    if (!manualFormData.email.trim()) {
      toast.error('이메일 주소를 입력해주세요.');
      return;
    }

    if (!manualFormData.name.trim()) {
      toast.error('이름을 입력해주세요.');
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(manualFormData.email)) {
      toast.error('올바른 이메일 형식이 아닙니다.');
      return;
    }

    const newTarget = {
      id: crypto.randomUUID(),
      name: manualFormData.name.trim(),
      email: manualFormData.email.trim(),
      department: manualFormData.department.trim(),
      position: manualFormData.position.trim()
    };

    addTargets([newTarget]);

    // Reset form
    setManualFormData({
      name: '',
      email: '',
      department: '',
      position: ''
    });

    toast.success('대상자가 추가되었습니다.');
  };

  const renderUploadState = () => {
    switch (uploadStatus) {
      case 'uploading':
        return (
          <div className="text-center">
            <p className="text-lg font-semibold text-blue-600">Uploading...</p>
            <div className="w-full bg-gray-200 rounded-full mt-2">
              <div className="bg-blue-600 text-xs font-medium text-blue-100 text-center p-0.5 leading-none rounded-full" style={{ width: `${uploadProgress}%` }}>
                {uploadProgress}%
              </div>
            </div>
          </div>
        );
      case 'processing':
        return (
          <div className="text-center flex flex-col items-center">
            <Loader className="animate-spin h-10 w-10 text-blue-600" />
            <p className="text-lg font-semibold text-blue-600 mt-2">Processing file...</p>
            <p className="text-sm text-gray-500">Please wait a moment.</p>
          </div>
        );
      case 'success':
        return (
          <div className="text-center flex flex-col items-center">
            <FileCheck className="h-12 w-12 text-green-500" />
            <p className="text-lg font-semibold text-green-600 mt-2">Upload Complete</p>
            <button onClick={() => setUploadStatus('idle')} className="mt-4 text-sm text-blue-600 hover:underline">Upload another file</button>
          </div>
        );
      case 'error':
        return (
          <div className="text-center flex flex-col items-center">
            <AlertTriangle className="h-12 w-12 text-red-500" />
            <p className="text-lg font-semibold text-red-600 mt-2">Upload Failed</p>
            <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto">{uploadError}</p>
            <button onClick={() => setUploadStatus('idle')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Try again</button>
          </div>
        );
      default:
        return (
          <div id="tour-target-upload" {...getRootProps()} className={`p-6 border-2 border-dashed border-gray-300 rounded-lg text-center cursor-pointer hover:border-blue-500 bg-gray-50 ${ 
            isDragActive ? 'border-blue-500 bg-blue-50' : ''
          }`}>
            <input {...getInputProps()} />
            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">CSV 파일을 드래그 앤 드롭하거나 클릭하여 업로드하세요.</p>
            <p className="mt-1 text-xs text-gray-500">.csv 파일만 지원됩니다.</p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">3. 대상자 추가</h2>
        <p className="text-gray-500 mt-1">훈련을 진행할 대상자를 추가하세요.</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('select')}
            className={`${activeTab === 'select' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            등록된 대상자 선택
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`${activeTab === 'upload' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            파일 업로드
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`${activeTab === 'manual' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            직접 입력
          </button>
        </nav>
      </div>

      {activeTab === 'upload' && renderUploadState()}

      {activeTab === 'manual' && (
        <div className="space-y-6">
          <div id="tour-manual-add" className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">대상자 정보 입력</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  이름 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={manualFormData.name}
                  onChange={(e) => setManualFormData({ ...manualFormData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="홍길동"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  이메일 <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  value={manualFormData.email}
                  onChange={(e) => setManualFormData({ ...manualFormData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="hong@company.com"
                />
              </div>

              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                  소속 (부서)
                </label>
                <input
                  type="text"
                  id="department"
                  value={manualFormData.department}
                  onChange={(e) => setManualFormData({ ...manualFormData, department: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="개발팀"
                />
              </div>

              <div>
                <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
                  직급
                </label>
                <input
                  type="text"
                  id="position"
                  value={manualFormData.position}
                  onChange={(e) => setManualFormData({ ...manualFormData, position: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="대리"
                />
              </div>
            </div>

            <button
              onClick={handleFormAdd}
              className="mt-4 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              추가하기
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-2 bg-white text-sm text-gray-500">또는</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="bulk-input" className="block text-sm font-medium text-gray-700 mb-1">
                이메일 일괄 입력
              </label>
              <textarea
                id="bulk-input"
                rows={4}
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="이메일 주소를 쉼표(,), 세미콜론(;), 또는 줄바꿈으로 구분하여 입력하세요.&#10;예: hong@company.com, kim@company.com"
              />
            </div>
            <button
              onClick={handleManualAdd}
              className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              이메일 일괄 추가
            </button>
          </div>
        </div>
      )}

      {activeTab === 'select' && (
        <div className="space-y-6">
          {/* Tag Filter */}
          {allTags.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                태그로 필터
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterTag('')}
                  className={`px-3 py-1 rounded-full text-sm ${
                    filterTag === ''
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  전체
                </button>
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm ${
                      filterTag === tag
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Employee List */}
          {loadingEmployees ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="animate-spin h-8 w-8 text-blue-600" />
              <p className="ml-3 text-gray-600">직원 목록을 불러오는 중...</p>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p>등록된 직원이 없습니다.</p>
              <p className="text-sm mt-2">"대상자 관리" 메뉴에서 직원을 먼저 등록해주세요.</p>
            </div>
          ) : (
            <>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <input
                            type="checkbox"
                            checked={selectedEmployees.size === employees.filter(e => !filterTag || e.tags?.includes(filterTag)).length && employees.length > 0}
                            onChange={(e) => {
                              const filtered = employees.filter(emp => !filterTag || emp.tags?.includes(filterTag));
                              if (e.target.checked) {
                                setSelectedEmployees(new Set(filtered.map(emp => emp.id)));
                              } else {
                                setSelectedEmployees(new Set());
                              }
                            }}
                            className="h-4 w-4 text-blue-600 rounded border-gray-300"
                          />
                        </th>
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
                          태그
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {employees
                        .filter(emp => !filterTag || emp.tags?.includes(filterTag))
                        .map(employee => (
                          <tr
                            key={employee.id}
                            className={`hover:bg-gray-50 cursor-pointer ${selectedEmployees.has(employee.id) ? 'bg-blue-50' : ''}`}
                            onClick={() => {
                              const newSelected = new Set(selectedEmployees);
                              if (newSelected.has(employee.id)) {
                                newSelected.delete(employee.id);
                              } else {
                                newSelected.add(employee.id);
                              }
                              setSelectedEmployees(newSelected);
                            }}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={selectedEmployees.has(employee.id)}
                                onChange={() => {}}
                                className="h-4 w-4 text-blue-600 rounded border-gray-300"
                              />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {employee.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {employee.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {employee.department || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {employee.tags && employee.tags.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {employee.tags.map(tag => (
                                    <span key={tag} className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  {selectedEmployees.size}명 선택됨
                </p>
                <button
                  onClick={() => {
                    const selected = employees.filter(emp => selectedEmployees.has(emp.id));
                    const newTargets = selected.map(emp => ({
                      id: emp.id,
                      name: emp.name,
                      email: emp.email,
                      department: emp.department || '',
                      position: emp.position || ''
                    }));

                    setCampaignState(prevState => ({
                      ...prevState,
                      targets: [...prevState.targets, ...newTargets.filter(t =>
                        !prevState.targets.some(existing => existing.email === t.email)
                      )]
                    }));

                    setSelectedEmployees(new Set());
                    toast.success(`${newTargets.length}명의 대상자가 추가되었습니다.`);
                  }}
                  disabled={selectedEmployees.size === 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  선택한 대상자 추가
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="space-y-2 mt-6">
        <h3 className="text-lg font-medium text-gray-800">대상자 목록 ({campaignState.targets.length}명)</h3>
        {campaignState.targets.length === 0 ? (
          <div className="border border-gray-200 rounded-md p-8 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">아직 추가된 대상자가 없습니다.</p>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-md overflow-hidden">
            <div className="max-h-80 overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이름</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이메일</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">소속</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">직급</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">삭제</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaignState.targets.map((target, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{target.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{target.email}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{target.department || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{target.position || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={() => removeTarget(target.email)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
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
          </div>
        )}
      </div>
    </div>
  );
};

const ReviewAndLaunchStep = () => {
  const { campaignState } = useCampaignCreation();
  const [isLaunching, setIsLaunching] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleLaunch = async () => {
    setIsLaunching(true);
    const companyId = getCompanyId();

    if (!companyId) {
      toast.error('Company ID not found. Please log in again.');
      setIsLaunching(false);
      return;
    }

    // Validation
    if (!campaignState.campaignName.trim()) {
      toast.error('캠페인 이름을 입력해주세요.');
      setIsLaunching(false);
      return;
    }

    // Multi-group mode validation
    if (campaignState.isMultiGroup) {
      if (campaignState.groups.length === 0) {
        toast.error('최소 1개 이상의 그룹을 추가해주세요.');
        setIsLaunching(false);
        return;
      }

      for (const group of campaignState.groups) {
        if (!group.templateId) {
          toast.error(`그룹 "${group.groupName}"에 템플릿을 선택해주세요.`);
          setIsLaunching(false);
          return;
        }
        if (group.employees.length === 0) {
          toast.error(`그룹 "${group.groupName}"에 최소 1명 이상의 대상자를 추가해주세요.`);
          setIsLaunching(false);
          return;
        }
      }

      // 최종 확인 알림 (Multi-group)
      const durationText = campaignState.durationWeeks <= 3
        ? `${campaignState.durationWeeks}주일`
        : campaignState.durationWeeks === 4
          ? '1개월'
          : campaignState.durationWeeks === 8
            ? '2개월'
            : '3개월';

      const totalTargets = campaignState.groups.reduce((sum, g) => sum + g.employees.length, 0);
      const confirmMessage = `다음 내용으로 멀티 그룹 피싱 훈련을 시작하시겠습니까?\n\n` +
        `📋 캠페인명: ${campaignState.campaignName}\n` +
        `📁 그룹 수: ${campaignState.groups.length}개\n` +
        `👥 총 대상자: ${totalTargets}명\n` +
        `⏰ 훈련 기간: ${durationText}\n\n` +
        `훈련이 시작되면 즉시 이메일이 발송됩니다.`;

      if (!window.confirm(confirmMessage)) {
        setIsLaunching(false);
        return;
      }

      const campaignData = {
        company_id: companyId,
        campaign_name: campaignState.campaignName,
        duration_weeks: campaignState.durationWeeks,
        groups: campaignState.groups.map(g => ({
          group_name: g.groupName,
          template_id: g.templateId,
          department: g.department,
          employees: g.employees,
        })),
      };

      try {
        console.log('Launching multi-group campaign with data:', campaignData);
        const response = await apiClient.launchMultiGroupCampaign(campaignData);
        console.log('Campaign launch response:', response);

        if (response.success) {
          toast.success('멀티 그룹 캠페인이 성공적으로 시작되었습니다!');
          setTimeout(() => {
            window.location.href = '/phishing';
          }, 1000);
        } else {
          const errorMsg = response.error || 'Failed to launch campaign';
          console.error('Campaign launch failed:', errorMsg);
          toast.error(errorMsg);
        }
      } catch (error) {
        console.error('Campaign launch error:', error);
        toast.error('캠페인 시작 중 오류가 발생했습니다: ' + (error instanceof Error ? error.message : String(error)));
      } finally {
        setIsLaunching(false);
      }
    } else {
      // Single-template mode validation
      if (!campaignState.selectedTemplate) {
        toast.error('템플릿을 선택해주세요.');
        setIsLaunching(false);
        return;
      }

      if (campaignState.targets.length === 0) {
        toast.error('최소 1명 이상의 대상자를 추가해주세요.');
        setIsLaunching(false);
        return;
      }

      // 최종 확인 알림 (Single-group)
      const durationText = campaignState.durationWeeks <= 3
        ? `${campaignState.durationWeeks}주일`
        : campaignState.durationWeeks === 4
          ? '1개월'
          : campaignState.durationWeeks === 8
            ? '2개월'
            : '3개월';

      const confirmMessage = `다음 내용으로 피싱 훈련을 시작하시겠습니까?\n\n` +
        `📋 캠페인명: ${campaignState.campaignName}\n` +
        `👥 대상자: ${campaignState.targets.length}명\n` +
        `⏰ 훈련 기간: ${durationText}\n\n` +
        `훈련이 시작되면 즉시 이메일이 발송됩니다.`;

      if (!window.confirm(confirmMessage)) {
        setIsLaunching(false);
        return;
      }

      const campaignData = {
        company_id: companyId,
        campaign_name: campaignState.campaignName,
        template_id: campaignState.selectedTemplate,
        duration_weeks: campaignState.durationWeeks,
        employees: campaignState.targets,
      };

      try {
        console.log('Launching campaign with data:', campaignData);
        const response = await apiClient.launchCampaign(campaignData);
        console.log('Campaign launch response:', response);

        if (response.success) {
          toast.success('캠페인이 성공적으로 시작되었습니다!');
          setTimeout(() => {
            window.location.href = '/phishing';
          }, 1000);
        } else {
          const errorMsg = response.error || 'Failed to launch campaign';
          console.error('Campaign launch failed:', errorMsg);
          toast.error(errorMsg);
        }
      } catch (error) {
        console.error('Campaign launch error:', error);
        toast.error('캠페인 시작 중 오류가 발생했습니다: ' + (error instanceof Error ? error.message : String(error)));
      } finally {
        setIsLaunching(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">{campaignState.isMultiGroup ? '3' : '4'}. 검토 및 시작</h2>
        <p className="text-gray-500 mt-1">캠페인 설정을 최종 확인하고 훈련을 시작하세요.</p>
      </div>

      <div id="tour-final-review" className="space-y-4 p-6 border border-gray-200 rounded-lg">
        <div>
          <h3 className="font-medium text-gray-800">캠페인 이름</h3>
          <p className="text-sm text-gray-600">{campaignState.campaignName}</p>
        </div>
        <div>
          <h3 className="font-medium text-gray-800">훈련 기간</h3>
          <p className="text-sm text-gray-600">
            {campaignState.durationWeeks === 0 ? '1일 (테스트)' : `${campaignState.durationWeeks}주`}
          </p>
        </div>

        {campaignState.isMultiGroup ? (
          /* Multi-Group Mode */
          <div>
            <h3 className="font-medium text-gray-800 mb-3">추가된 그룹 ({campaignState.groups.length}개)</h3>
            <div className="space-y-3">
              {campaignState.groups.map((group, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold text-gray-900">{group.groupName}</h4>
                        {group.department && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {group.department}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4" />
                          <span>템플릿 ID: {group.templateId}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4" />
                          <span>대상자: {group.employees.length}명</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                      그룹 {index + 1}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm text-gray-700">
                <span className="font-medium">총 {campaignState.groups.reduce((sum, g) => sum + g.employees.length, 0)}명</span>의 대상자에게{' '}
                <span className="font-medium">{campaignState.groups.length}개 그룹</span>으로 피싱 훈련이 진행됩니다.
              </div>
            </div>
          </div>
        ) : (
          /* Single-Template Mode */
          <>
            <div>
              <h3 className="font-medium text-gray-800">선택한 템플릿</h3>
              <p className="text-sm text-gray-600">{campaignState.selectedTemplate}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-800">대상자</h3>
              <p className="text-sm text-gray-600">총 {campaignState.targets.length}명</p>
            </div>
          </>
        )}
      </div>

      <div className="flex items-start">
        <input
          id="terms"
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="terms" className="ml-2 block text-sm text-gray-900">
          서비스 이용약관에 동의하며, 시뮬레이션 대상자에게 훈련 목적의 이메일 발송을 허용합니다.
        </label>
      </div>

      <div className="pt-6 border-t border-gray-200">
        <button
          onClick={handleLaunch}
          disabled={isLaunching || !agreedToTerms}
          className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-lg font-bold"
        >
          {isLaunching ? (
            <><Loader className="animate-spin h-5 w-5 mr-2" /> Launching...</>
          ) : (
            <><Send className="h-5 w-5" /><span>캠페인 시작하기</span></>
          )}
        </button>
      </div>
    </div>
  );
};

// Multi-Group Step: Combined template + target selection with group management
const MultiGroupStep = () => {
  const { campaignState, addGroup, removeGroup } = useCampaignCreation();
  const [currentGroup, setCurrentGroup] = useState({
    groupName: '',
    templateId: '',
    department: '',
    employees: []
  });
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState(new Set());
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [allTags, setAllTags] = useState([]);

  // Fetch templates on mount
  useEffect(() => {
    fetchTemplates();
    fetchEmployees();
  }, []);

  const fetchTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const response = await makeApiCall(API_ENDPOINTS.TEMPLATES.LIST, { method: 'GET' });
      if (response.success) {
        const templateList = Array.isArray(response.data) ? response.data : response.data?.data || [];
        setTemplates(templateList);
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      toast.error('템플릿 목록을 가져오는데 실패했습니다.');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const companyId = getCompanyId();
      if (!companyId) return;

      const response = await makeApiCall(`${API_ENDPOINTS.EMPLOYEES.LIST}?company_id=${companyId}`, {
        method: 'GET'
      });

      if (response.success) {
        const empList = Array.isArray(response.data) ? response.data : response.data?.data || [];
        setEmployees(empList);

        // Extract all unique tags
        const tagsSet = new Set();
        empList.forEach(emp => {
          if (emp.department) tagsSet.add(emp.department);
          if (emp.position) tagsSet.add(emp.position);
          if (emp.tags && Array.isArray(emp.tags)) {
            emp.tags.forEach(tag => tagsSet.add(tag));
          }
        });
        setAllTags(Array.from(tagsSet));
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      toast.error('직원 목록을 가져오는데 실패했습니다.');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const toggleEmployeeSelection = (empId) => {
    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      if (newSet.has(empId)) {
        newSet.delete(empId);
      } else {
        newSet.add(empId);
      }
      return newSet;
    });
  };

  const selectAllByTag = (tag) => {
    const matchingEmployees = employees.filter(emp =>
      emp.department === tag ||
      emp.position === tag ||
      (emp.tags && Array.isArray(emp.tags) && emp.tags.includes(tag))
    );

    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      matchingEmployees.forEach(emp => newSet.add(emp.id));
      return newSet;
    });

    toast.success(`"${tag}" 태그의 ${matchingEmployees.length}명이 선택되었습니다.`);
  };

  const selectAllEmployees = () => {
    setSelectedEmployees(new Set(employees.map(emp => emp.id)));
    toast.success(`전체 ${employees.length}명이 선택되었습니다.`);
  };

  const deselectAll = () => {
    setSelectedEmployees(new Set());
    toast.info('선택이 해제되었습니다.');
  };

  const handleAddGroup = () => {
    // Validation
    if (!currentGroup.groupName.trim()) {
      toast.error('그룹 이름을 입력해주세요.');
      return;
    }
    if (!currentGroup.templateId) {
      toast.error('템플릿을 선택해주세요.');
      return;
    }
    if (selectedEmployees.size === 0) {
      toast.error('최소 1명의 대상자를 선택해주세요.');
      return;
    }

    // Create group with selected employees
    const selectedEmps = employees.filter(emp => selectedEmployees.has(emp.id));
    const newGroup = {
      ...currentGroup,
      employees: selectedEmps
    };

    addGroup(newGroup);

    // Reset form
    setCurrentGroup({
      groupName: '',
      templateId: '',
      department: '',
      employees: []
    });
    setSelectedEmployees(new Set());

    toast.success(`그룹 "${newGroup.groupName}"이 추가되었습니다.`);
  };

  const selectedTemplate = templates.find(t => t.id === currentGroup.templateId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">2. 그룹 추가</h2>
        <p className="text-gray-500 mt-1">부서별로 다른 템플릿을 사용하는 그룹을 추가하세요.</p>
      </div>

      {/* Current Group Form */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">새 그룹 추가</h3>

        {/* Group Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            그룹 이름 *
          </label>
          <input
            type="text"
            value={currentGroup.groupName}
            onChange={(e) => setCurrentGroup({ ...currentGroup, groupName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="예: 영업팀, 개발팀, 마케팅팀"
          />
        </div>

        {/* Department (optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            부서명 (선택사항)
          </label>
          <input
            type="text"
            value={currentGroup.department}
            onChange={(e) => setCurrentGroup({ ...currentGroup, department: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="예: Sales, Development, Marketing"
          />
        </div>

        {/* Template + Employees Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              템플릿 선택 *
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-96 overflow-y-auto bg-white">
              {loadingTemplates ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="animate-spin h-6 w-6 text-blue-600" />
                </div>
              ) : templates.length === 0 ? (
                <p className="text-gray-500 text-center py-8">템플릿이 없습니다.</p>
              ) : (
                <div className="space-y-2">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => setCurrentGroup({ ...currentGroup, templateId: template.id })}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        currentGroup.templateId === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{template.name}</h4>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{template.description}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewTemplate(template);
                          }}
                          className="ml-2 text-blue-600 hover:text-blue-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Employee Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              대상자 선택 * ({selectedEmployees.size}명 선택됨)
            </label>

            {/* Quick Selection Buttons */}
            {!loadingEmployees && employees.length > 0 && (
              <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600">빠른 선택:</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={selectAllEmployees}
                      className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      전체 선택
                    </button>
                    <button
                      onClick={deselectAll}
                      className="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                    >
                      선택 해제
                    </button>
                  </div>
                </div>
                {allTags.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500 mb-1 block">태그별 선택:</span>
                    <div className="flex flex-wrap gap-2">
                      {allTags.map((tag) => {
                        const count = employees.filter(emp =>
                          emp.department === tag ||
                          emp.position === tag ||
                          (emp.tags && Array.isArray(emp.tags) && emp.tags.includes(tag))
                        ).length;
                        return (
                          <button
                            key={tag}
                            onClick={() => selectAllByTag(tag)}
                            className="text-xs px-2 py-1 bg-white border border-gray-300 text-gray-700 rounded hover:bg-green-50 hover:border-green-400 hover:text-green-700 transition-colors"
                          >
                            {tag} ({count}명)
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="border border-gray-300 rounded-lg p-4 max-h-96 overflow-y-auto bg-white">
              {loadingEmployees ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="animate-spin h-6 w-6 text-blue-600" />
                </div>
              ) : employees.length === 0 ? (
                <p className="text-gray-500 text-center py-8">직원이 없습니다.</p>
              ) : (
                <div className="space-y-2">
                  {employees.map((emp) => (
                    <label
                      key={emp.id}
                      className="flex items-center p-2 rounded hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEmployees.has(emp.id)}
                        onChange={() => toggleEmployeeSelection(emp.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.email}</p>
                        {emp.department && (
                          <span className="text-xs text-gray-400">{emp.department}</span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Summary */}
        {currentGroup.templateId && selectedEmployees.size > 0 && (
          <div className="mt-4 p-3 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className="font-medium text-gray-700">선택된 템플릿:</span>{' '}
                <span className="text-gray-900">{selectedTemplate?.name}</span>
                <span className="mx-2">•</span>
                <span className="font-medium text-gray-700">대상자:</span>{' '}
                <span className="text-gray-900">{selectedEmployees.size}명</span>
              </div>
              <button
                onClick={handleAddGroup}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>그룹 추가</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Added Groups List */}
      {campaignState.groups.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">추가된 그룹 ({campaignState.groups.length}개)</h3>
          <div className="space-y-3">
            {campaignState.groups.map((group, index) => {
              const template = templates.find(t => t.id === group.templateId);
              return (
                <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-semibold text-gray-900">{group.groupName}</h4>
                        {group.department && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {group.department}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4" />
                          <span>{template?.name || '템플릿 정보 없음'}</span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <Users className="h-4 w-4" />
                          <span>{group.employees.length}명의 대상자</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`"${group.groupName}" 그룹을 삭제하시겠습니까?`)) {
                          removeGroup(index);
                          toast.success('그룹이 삭제되었습니다.');
                        }
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {campaignState.groups.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">위 양식을 작성하여 첫 번째 그룹을 추가해주세요.</p>
        </div>
      )}

      {/* Template Preview Modal */}
      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
        />
      )}
    </div>
  );
};

export default CampaignCreatePage;