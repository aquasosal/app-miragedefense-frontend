import React, { useState, useCallback, useEffect } from 'react';
import { UploadCloud, File, Loader, CheckCircle2, AlertTriangle, X, RefreshCw, Play } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { makeApiCall, API_ENDPOINTS } from '../config/api';
import { authState } from '../utils/auth';
import { parseCSVEmployees, validateCSVFormat, type EmployeeRecord } from '../utils/csvParser';
import type {
  EmployeeUploadLinkRequest,
  EmployeeUploadLinkResponse,
  CampaignCreateRequest,
  Campaign
} from '../types/api';

type UploadStatus = 'idle' | 'uploading' | 'validating' | 'success' | 'error' | 'launching';
type CampaignStatus = 'idle' | 'preparing' | 'queuing' | 'sending' | 'completed' | 'failed';

interface EmployeeUploadProps {
  onUploadComplete?: (employeeCount: number, employees: EmployeeRecord[]) => void;
  onCampaignLaunch?: (campaignId: string) => void;
}

interface ValidationResult {
  isValid: boolean;
  employeeCount: number;
  employees: EmployeeRecord[];
  errors: string[];
}

interface CampaignResult {
  campaign_id: string;
  status: string;
  queued_emails: number;
  estimated_completion: string;
}

const EmployeeUpload: React.FC<EmployeeUploadProps> = ({ onUploadComplete, onCampaignLaunch }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [campaignStatus, setCampaignStatus] = useState<CampaignStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [campaignResult, setCampaignResult] = useState<CampaignResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [showCsvGuide, setShowCsvGuide] = useState(false);
  const [realTimeProgress, setRealTimeProgress] = useState<{
    sent: number;
    opened: number;
    clicked: number;
  } | null>(null);

  // 실시간 캠페인 진행률 체크
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (campaignResult && (campaignStatus === 'sending' || campaignStatus === 'completed')) {
      interval = setInterval(async () => {
        try {
          const response = await makeApiCall<Campaign>(
            `${API_ENDPOINTS.CAMPAIGNS.DETAIL}/${campaignResult.campaign_id}`,
            { method: 'GET', requireAuth: true }
          );

          if (response.success && response.data) {
            const campaign = response.data;
            setRealTimeProgress({
              sent: campaign.emails_sent,
              opened: campaign.emails_opened,
              clicked: campaign.links_clicked,
            });

            // 캠페인이 완료되면 상태 업데이트
            if (campaign.status === 'completed' && campaignStatus !== 'completed') {
              setCampaignStatus('completed');
            }
          }
        } catch (error) {
          console.error('Failed to fetch campaign progress:', error);
        }
      }, 5000); // 5초마다 체크
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [campaignResult, campaignStatus]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];

      // Reset states
      setErrorMessage('');
      setValidationResult(null);
      setCampaignResult(null);
      setUploadProgress(0);
      setShowCsvGuide(false);

      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        setErrorMessage('CSV 파일만 업로드할 수 있습니다.');
        setStatus('error');
        setFile(null);
        setShowCsvGuide(true);
        return;
      }

      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setErrorMessage('파일 크기가 10MB를 초과할 수 없습니다.');
        setStatus('error');
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setStatus('validating');

      // Immediate CSV validation
      try {
        const validation = await validateCSVFormat(selectedFile);
        if (!validation.isValid) {
          setErrorMessage(validation.error || '잘못된 CSV 형식입니다.');
          setStatus('error');
          setShowCsvGuide(true);
          return;
        }

        const employees = await parseCSVEmployees(selectedFile);
        const employeeCount = employees.length;

        setValidationResult({
          isValid: true,
          employeeCount,
          employees,
          errors: []
        });
        setStatus('idle');
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'CSV 검증 중 오류가 발생했습니다.');
        setStatus('error');
        setShowCsvGuide(true);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file || !validationResult) return;

    setStatus('uploading');
    setErrorMessage('');
    setUploadProgress(0);
    setRetryCount(0);

    try {
      // Get company ID from auth state
      const companyId = authState.getCompanyId();
      if (!companyId) {
        throw new Error('회사 정보를 찾을 수 없습니다. 다시 로그인해주세요.');
      }

      // Check if using mock API
      const useMockApi = import.meta.env.VITE_ENABLE_MOCK_API === 'true';

      if (useMockApi) {
        // Mock upload for development
        console.log('🔧 Using mock API for file upload');

        // Simulate progress
        for (let i = 0; i <= 100; i += 10) {
          setUploadProgress(i);
          await new Promise(resolve => setTimeout(resolve, 200));
        }

        // 20% chance of error for testing
        if (Math.random() < 0.2) {
          throw new Error('파일 형식이 올바르지 않습니다. CSV 형식을 확인해주세요.');
        }

        setStatus('success');
        if (onUploadComplete) {
          onUploadComplete(validationResult.employeeCount, validationResult.employees);
        }
        return;
      }

      // Real API call
      console.log('🌐 Getting upload URL from API...');
      setUploadProgress(10);

      // Step 1: Get pre-signed upload URL
      const uploadRequest: EmployeeUploadLinkRequest = {
        company_id: companyId,
        file_name: file.name,
        file_size: file.size,
      };

      const uploadResponse = await makeApiCall<EmployeeUploadLinkResponse>(
        API_ENDPOINTS.EMPLOYEES.UPLOAD_LINK,
        {
          method: 'POST',
          body: uploadRequest,
          requireAuth: true,
        }
      );

      if (!uploadResponse.success || !uploadResponse.data) {
        throw new Error(uploadResponse.error || '업로드 URL 생성에 실패했습니다.');
      }

      const uploadData = uploadResponse.data;
      console.log('✅ Upload URL received:', {
        uploadId: uploadData.upload_id || uploadData.file_key,
        s3Key: uploadData.s3_key || uploadData.file_key,
        expiresIn: uploadData.expires_in || 'N/A'
      });
      setUploadProgress(30);

      // Step 2: Upload file to S3 using pre-signed URL with progress tracking
      console.log('📤 Uploading file to S3...');

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 60) + 30; // 30-90%
          setUploadProgress(progress);
        }
      });

      // Upload file
      await new Promise<void>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`S3 업로드 실패: ${xhr.statusText}`));
          }
        };
        xhr.onerror = () => reject(new Error('네트워크 오류: 업로드 실패'));

        xhr.open('PUT', uploadData.upload_url);
        xhr.setRequestHeader('Content-Type', 'text/csv');
        xhr.send(file);
      });

      console.log('✅ File uploaded successfully to S3');
      setUploadProgress(100);
      setStatus('success');

      if (onUploadComplete) {
        onUploadComplete(validationResult.employeeCount, validationResult.employees);
      }

    } catch (error) {
      console.error('❌ Upload failed:', error);

      let errorMessage = '알 수 없는 오류가 발생했습니다.';

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      // Handle specific API errors
      if (error && typeof error === 'object' && 'status' in error) {
        switch ((error as any).status) {
          case 400:
            errorMessage = '잘못된 요청입니다. 파일 형식이나 크기를 확인해주세요.';
            break;
          case 401:
            errorMessage = '인증이 필요합니다. 다시 로그인해주세요.';
            break;
          case 403:
            errorMessage = '파일 업로드 권한이 없습니다.';
            break;
          case 413:
            errorMessage = '파일 크기가 너무 큽니다. 10MB 이하의 파일을 업로드해주세요.';
            break;
          case 500:
            errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
            break;
          default:
            errorMessage = (error as any).message || errorMessage;
        }
      }

      setErrorMessage(errorMessage);
      setStatus('error');
      setUploadProgress(0);
    }
  };

  const handleCampaignLaunch = async () => {
    if (!validationResult || !validationResult.employees.length) return;

    setCampaignStatus('preparing');
    setErrorMessage('');

    try {
      const companyId = authState.getCompanyId();
      if (!companyId) {
        throw new Error('회사 정보를 찾을 수 없습니다.');
      }

      const useMockApi = import.meta.env.VITE_ENABLE_MOCK_API === 'true';

      if (useMockApi) {
        // Mock campaign launch
        setCampaignStatus('queuing');
        await new Promise(resolve => setTimeout(resolve, 1500));

        setCampaignStatus('sending');
        await new Promise(resolve => setTimeout(resolve, 2000));

        const mockResult: CampaignResult = {
          campaign_id: 'mock_campaign_' + Date.now(),
          status: 'queued',
          queued_emails: validationResult.employees.length,
          estimated_completion: new Date(Date.now() + 30 * 60 * 1000).toISOString()
        };

        setCampaignResult(mockResult);
        setCampaignStatus('completed');

        if (onCampaignLaunch) {
          onCampaignLaunch(mockResult.campaign_id);
        }
        return;
      }

      // Real API call
      setCampaignStatus('queuing');

      // Convert EmployeeRecord to API format
      const employeeIds = validationResult.employees.map((emp, index) => ({
        id: emp.id || `temp_${index}`,
        email: emp.email,
        name: emp.name,
        department: emp.department,
        position: emp.position,
      }));

      const campaignRequest: CampaignCreateRequest = {
        company_id: companyId,
        campaign_name: `피싱 훈련 - ${new Date().toLocaleDateString('ko-KR')}`,
        template_id: import.meta.env.VITE_DEFAULT_TEMPLATE || 'template_delivery_cj',
        employee_ids: employeeIds.map(emp => emp.id),
        email_settings: {
          sender_name: '보안팀',
          sender_email: 'security@company.com',
        },
      };

      const campaignResponse = await makeApiCall<Campaign>(
        API_ENDPOINTS.CAMPAIGNS.LAUNCH,
        {
          method: 'POST',
          body: campaignRequest,
          requireAuth: true,
        }
      );

      if (!campaignResponse.success || !campaignResponse.data) {
        throw new Error(campaignResponse.error || '캐페인 실행에 실패했습니다.');
      }

      const campaign = campaignResponse.data;
      const campaignResult: CampaignResult = {
        campaign_id: campaign.id,
        status: campaign.status,
        queued_emails: campaign.total_targets,
        estimated_completion: new Date(Date.now() + 30 * 60 * 1000).toISOString()
      };

      setCampaignResult(campaignResult);
      setCampaignStatus('completed');

      if (onCampaignLaunch) {
        onCampaignLaunch(campaign.id);
      }

    } catch (error) {
      console.error('❌ Campaign launch failed:', error);

      let errorMessage = '캐페인 실행 중 오류가 발생했습니다.';

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      // Handle specific API errors for campaign launch
      if (error && typeof error === 'object' && 'status' in error) {
        switch ((error as any).status) {
          case 400:
            errorMessage = '캐페인 설정이 올바르지 않습니다. 직원 목록과 템플릿을 확인해주세요.';
            break;
          case 401:
            errorMessage = '인증이 필요합니다. 다시 로그인해주세요.';
            break;
          case 403:
            errorMessage = '캐페인 실행 권한이 없습니다.';
            break;
          case 429:
            errorMessage = '캐페인 실행 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.';
            break;
          case 500:
            errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
            break;
          default:
            errorMessage = (error as any).message || errorMessage;
        }
      }

      setErrorMessage(errorMessage);
      setCampaignStatus('failed');
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    setErrorMessage('');
    if (status === 'error') {
      if (retryCount < 3) {
        handleUpload();
      } else {
        setErrorMessage('최대 재시도 횟수를 초과했습니다. 파일을 다시 선택해주세요.');
      }
    } else if (campaignStatus === 'failed') {
      handleCampaignLaunch();
    }
  };

  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setCampaignStatus('idle');
    setErrorMessage('');
    setUploadProgress(0);
    setValidationResult(null);
    setCampaignResult(null);
    setRetryCount(0);
    setShowCsvGuide(false);
  };

  const renderContent = () => {
    switch (status) {
      case 'validating':
        return (
          <div className="text-center py-10">
            <Loader className="mx-auto h-12 w-12 text-blue-600 animate-spin" />
            <p className="mt-4 text-lg font-medium text-gray-700">CSV 파일을 검증하는 중입니다...</p>
            <p className="text-sm text-gray-500">잠시만 기다려주세요.</p>
          </div>
        );

      case 'uploading':
        return (
          <div className="text-center py-10">
            <Loader className="mx-auto h-12 w-12 text-blue-600 animate-spin" />
            <p className="mt-4 text-lg font-medium text-gray-700">직원 목록을 업로드하는 중입니다...</p>

            {/* Progress bar */}
            <div className="mt-4 w-full max-w-md mx-auto">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>진행률</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>

            <p className="mt-2 text-sm text-gray-500">잠시만 기다려주세요.</p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" />
            <p className="mt-4 text-lg font-medium text-gray-900">
              직원 {validationResult?.employeeCount || 0}명 목록 업로드 완료!
            </p>
            <p className="mt-2 text-sm text-gray-600">이제 피싱 캐페인을 시작할 수 있습니다.</p>

            {/* Campaign Launch Section */}
            {campaignStatus === 'idle' && (
              <div className="mt-6 space-y-3">
                <button
                  onClick={handleCampaignLaunch}
                  className="w-full py-3 px-4 text-base font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="h-5 w-5" />
                  피싱 캐페인 시작
                </button>
                <button
                  onClick={handleReset}
                  className="w-full py-2 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  새로 업로드
                </button>
              </div>
            )}

            {/* Campaign Status */}
            {campaignStatus !== 'idle' && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {campaignStatus === 'preparing' || campaignStatus === 'queuing' || campaignStatus === 'sending' ? (
                    <Loader className="h-5 w-5 text-blue-600 animate-spin" />
                  ) : campaignStatus === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  )}
                  <span className="font-medium text-gray-900">
                    {campaignStatus === 'preparing' && '캐페인 준비 중...'}
                    {campaignStatus === 'queuing' && '이메일 대기열 등록 중...'}
                    {campaignStatus === 'sending' && '이메일 전송 중...'}
                    {campaignStatus === 'completed' && '캐페인 시작 완료!'}
                    {campaignStatus === 'failed' && '캐페인 시작 실패'}
                  </span>
                </div>

                {campaignResult && (
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>캐페인 ID: {campaignResult.campaign_id}</p>
                    <p>대상 직원: {campaignResult.queued_emails}명</p>

                    {/* 실시간 진행률 표시 */}
                    {realTimeProgress && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>이메일 발송: {realTimeProgress.sent}명</span>
                          <span>읽음: {realTimeProgress.opened}명</span>
                          <span>클릭: {realTimeProgress.clicked}명</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                            style={{
                              width: `${(realTimeProgress.sent / campaignResult.queued_emails) * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {campaignResult.estimated_completion && (
                      <p>예상 완료: {new Date(campaignResult.estimated_completion).toLocaleString('ko-KR')}</p>
                    )}
                  </div>
                )}

                {campaignStatus === 'failed' && (
                  <button
                    onClick={handleRetry}
                    className="mt-3 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                  >
                    다시 시도
                  </button>
                )}
              </div>
            )}
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-10">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
            <p className="mt-4 text-lg font-medium text-gray-900">업로드 실패</p>
            <p className="mt-2 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-md">
              {errorMessage}
            </p>

            {/* CSV Guide */}
            {showCsvGuide && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg text-left">
                <h4 className="font-medium text-blue-900 mb-2">CSV 파일 가이드</h4>
                <div className="text-sm text-blue-800 space-y-2">
                  <p><strong>필수 열:</strong></p>
                  <ul className="list-disc list-inside ml-4 space-y-1">
                    <li>email (이메일 주소)</li>
                    <li>name (이름)</li>
                  </ul>
                  <p><strong>선택 열:</strong></p>
                  <ul className="list-disc list-inside ml-4 space-y-1">
                    <li>department (부서)</li>
                    <li>position (직책)</li>
                  </ul>
                  <p><strong>예시:</strong></p>
                  <pre className="text-xs bg-white p-2 rounded border mt-2">
email,name,department,position
john@company.com,김철수,IT개발팀,선임개발자
mary@company.com,이영희,마케팅팀,팀장</pre>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-center gap-3">
              {retryCount < 3 && (
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  다시 시도 ({retryCount}/3)
                </button>
              )}
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                새로 선택
              </button>
            </div>
          </div>
        );

      case 'idle':
      default:
        return (
          <>
            <div
              {...getRootProps()}
              className={`p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                ${isDragActive ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-blue-500'}`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center justify-center text-center">
                <UploadCloud className="h-12 w-12 text-gray-400" />
                <p className="mt-4 font-medium text-gray-700">
                  CSV 파일을 드래그 앤 드롭하거나, 클릭하여 선택하세요.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  직원 목록이 담긴 CSV 파일을 업로드해주세요. (최대 10MB)
                </p>
              </div>
            </div>

            {/* File Preview */}
            {file && validationResult && (
              <div className="mt-4 space-y-3">
                <div className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center min-w-0">
                    <File className="h-6 w-6 text-green-500 flex-shrink-0" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {validationResult.employeeCount}명 직원 데이터 확인
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Employee Preview */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-green-800 mb-2">직원 데이터 미리보기</h4>
                  <div className="text-xs text-green-700 space-y-1 max-h-32 overflow-y-auto">
                    {validationResult.employees.slice(0, 5).map((emp, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{emp.name}</span>
                        <span className="text-green-600">{emp.email}</span>
                      </div>
                    ))}
                    {validationResult.employees.length > 5 && (
                      <p className="text-center text-green-600">
                        ... 및 {validationResult.employees.length - 5}명 더
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <button
                onClick={handleUpload}
                disabled={!file || !validationResult}
                className="w-full py-3 px-4 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {validationResult ? `${validationResult.employeeCount}명 직원 데이터 업로드` : '업로드 및 분석 시작'}
              </button>
            </div>

            {/* CSV Format Guide Toggle */}
            <div className="mt-4 text-center">
              <button
                onClick={() => setShowCsvGuide(!showCsvGuide)}
                className="text-sm text-blue-600 hover:text-blue-700 underline"
              >
                CSV 파일 형식 가이드 {showCsvGuide ? '숨기기' : '보기'}
              </button>
            </div>

            {showCsvGuide && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg text-left">
                <h4 className="font-medium text-blue-900 mb-2">CSV 파일 형식 가이드</h4>
                <div className="text-sm text-blue-800 space-y-2">
                  <p><strong>필수 열:</strong> email, name</p>
                  <p><strong>선택 열:</strong> department, position</p>
                  <p><strong>예시 파일:</strong></p>
                  <pre className="text-xs bg-white p-2 rounded border mt-2">
email,name,department,position
john@company.com,김철수,IT개발팀,선임개발자
mary@company.com,이영희,마케팅팀,팀장</pre>
                </div>
              </div>
            )}
          </>
        );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-gray-200">
      <div className="p-8">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900">직원 목록 업로드</h2>
          <p className="mt-2 text-gray-600">
            피싱 훈련을 진행할 직원 목록을 업로드하고 캐페인을 시작해주세요.
          </p>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default EmployeeUpload;
