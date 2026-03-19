import { useEffect, useState } from 'react';
import { Send, Mail, User, Tag, BarChart3, TrendingUp, Shield, Sparkles, AlertTriangle } from 'lucide-react';
import { apiClient, makeApiCall } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';
import type { PhishingTemplate } from '../types/template';

interface TemplatePreviewModalProps {
  templateId: string;
  onClose: () => void;
}

const TemplatePreviewModal = ({ templateId, onClose }: TemplatePreviewModalProps) => {
  const { user } = useAuth();
  const [template, setTemplate] = useState<PhishingTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);

  useEffect(() => {
    const fetchTemplate = async () => {
      const response = await apiClient.getTemplate(templateId);
      if (response.success) {
        setTemplate(response.data);
      } else {
        setError(response.error || 'Failed to fetch template');
      }
      setLoading(false);
    };

    if (templateId) {
      fetchTemplate();
    }
  }, [templateId]);

  const sanitizedHtml = template ? DOMPurify.sanitize(template.content || template.html || '') : '';

  const handleSendTest = async () => {
    if (!user?.email) {
      toast.error('사용자 이메일 정보를 찾을 수 없습니다.');
      return;
    }

    if (!template) {
      toast.error('템플릿 정보를 찾을 수 없습니다.');
      return;
    }

    // 확인 다이얼로그
    const confirmed = window.confirm(
      `테스트 이메일을 발송하시겠습니까?\n\n` +
      `발송 대상: ${user.email}\n` +
      `템플릿: ${template.name || template.subject}\n\n` +
      `※ 등급별로 월간 테스트 발송 제한이 있습니다.`
    );

    if (!confirmed) {
      return;
    }

    setIsSendingTest(true);
    const toastId = toast.loading('테스트 이메일 발송 중...');

    try {
      const response = await makeApiCall('/campaigns/sample', {
        method: 'POST',
        body: {
          template_id: templateId,
          recipient_email: user.email,
          is_test: true,
        },
        requireAuth: true,
      });

      if (response.success) {
        toast.success(`테스트 이메일이 ${user.email}로 발송되었습니다!`, { id: toastId });
      } else {
        throw new Error(response.error || '테스트 이메일 발송에 실패했습니다.');
      }
    } catch (error) {
      console.error('Test email send failed:', error);
      const errorMessage = error instanceof Error ? error.message : '테스트 이메일 발송 중 오류가 발생했습니다.';

      // Check if it's a rate limit error
      if (errorMessage.includes('limit') || errorMessage.includes('reached')) {
        toast.error(errorMessage, { id: toastId, duration: 5000 });
      } else {
        toast.error(errorMessage, { id: toastId });
      }
    } finally {
      setIsSendingTest(false);
    }
  };

  // Template data with fallbacks
  const templateData: any = template || {};
  const category = template?.category || 'delivery';
  const difficulty = template?.difficulty || 'medium';
  const createdBy = templateData.created_by || 'system';
  const successRate = templateData.success_rate ?? 0;
  const usageCount = templateData.usage_count ?? 0;

  const categoryConfig: Record<string, { label: string; color: string }> = {
    authority: { label: '권위/긴급', color: 'bg-purple-100 text-purple-800' },
    delivery: { label: '택배/배송', color: 'bg-blue-100 text-blue-800' },
    payroll: { label: '급여/인사', color: 'bg-green-100 text-green-800' },
    yearend: { label: '연말정산', color: 'bg-orange-100 text-orange-800' },
    security: { label: '보안업데이트', color: 'bg-red-100 text-red-800' },
    health: { label: '건강검진', color: 'bg-teal-100 text-teal-800' },
    benefits: { label: '복리후생', color: 'bg-pink-100 text-pink-800' },
  };

  const difficultyConfig = {
    easy: { label: '쉬움', color: 'bg-green-100 text-green-800', icon: '🟢' },
    medium: { label: '보통', color: 'bg-yellow-100 text-yellow-800', icon: '🟡' },
    hard: { label: '어려움', color: 'bg-red-100 text-red-800', icon: '🔴' }
  };

  const creatorConfig = {
    system: { icon: Shield, label: '시스템 템플릿', color: 'text-blue-600' },
    ai: { icon: Sparkles, label: 'AI 생성', color: 'text-purple-600' },
    user: { icon: User, label: '사용자 생성', color: 'text-gray-600' }
  };

  const CreatorIcon = creatorConfig[createdBy]?.icon || Shield;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">템플릿 미리보기</h2>
              <p className="text-sm text-gray-600">실제 이메일과 동일하게 표시됩니다</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSendTest}
              disabled={isSendingTest || loading || !template}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md text-sm font-medium"
            >
              <Send className="h-4 w-4" />
              <span>{isSendingTest ? '발송 중...' : '발송테스트'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-2 transition-colors"
            >
              <span className="text-2xl leading-none">&times;</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-hidden flex">
          {loading && (
            <div className="flex justify-center items-center w-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">로딩 중...</p>
              </div>
            </div>
          )}
          {error && (
            <div className="flex justify-center items-center w-full">
              <div className="text-center">
                <p className="text-red-500 mb-2 font-semibold">오류 발생</p>
                <p className="text-gray-600">{error}</p>
              </div>
            </div>
          )}
          {template && !loading && !error && (
            <>
              {/* Left Panel - Template Info */}
              <div className="w-80 border-r border-gray-200 bg-gray-50 overflow-y-auto p-6 space-y-4">
                {/* Template Name */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <CreatorIcon className={`h-5 w-5 ${creatorConfig[createdBy]?.color || 'text-gray-600'}`} />
                    <span className="text-xs font-medium text-gray-500">{creatorConfig[createdBy]?.label || '템플릿'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 leading-tight">
                    {template.name || 'Untitled Template'}
                  </h3>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <BarChart3 className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-gray-500">성공률</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600">{successRate}%</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      <span className="text-xs text-gray-500">사용횟수</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{usageCount}</p>
                  </div>
                </div>

                {/* Category & Difficulty */}
                <div className="bg-white rounded-lg p-4 shadow-sm space-y-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">카테고리</p>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${categoryConfig[category]?.color || 'bg-gray-100 text-gray-800'}`}>
                      {categoryConfig[category]?.label || category}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">난이도</p>
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${difficultyConfig[difficulty]?.color || 'bg-gray-100 text-gray-800'}`}>
                      <span>{difficultyConfig[difficulty]?.icon || '⚪'}</span>
                      <span>{difficultyConfig[difficulty]?.label || difficulty}</span>
                    </span>
                  </div>
                </div>

                {/* Description */}
                {template.description && (
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500 mb-2">설명</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{template.description}</p>
                  </div>
                )}

                {/* Warning */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-amber-900 mb-1">주의사항</p>
                      <p className="text-xs text-amber-700">이 템플릿은 교육 목적으로만 사용해야 합니다.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel - Email Preview */}
              <div className="flex-1 overflow-hidden bg-gray-100 p-4 flex flex-col">
                <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
                  {/* Email Client UI */}
                  <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col h-full">
                    {/* Email Header - Compact */}
                    <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 space-y-2 flex-shrink-0">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500">발신자</p>
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {templateData.sender || 'sender@example.com'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">제목</p>
                        <p className="text-sm font-bold text-gray-900">
                          {template.subject || 'No Subject'}
                        </p>
                      </div>
                    </div>

                    {/* Email Body - Scaled Preview with Maximum Height */}
                    <div className="bg-white flex-1 overflow-hidden">
                      <div
                        className="origin-top-left overflow-auto h-full"
                        style={{
                          transform: 'scale(0.7)',
                          transformOrigin: 'top left',
                          width: '142.86%', // 100 / 0.7 to compensate for scale
                        }}
                      >
                        <div className="p-6 bg-white">
                          <iframe
                            srcDoc={sanitizedHtml}
                            title="Template Preview"
                            className="w-full border-none"
                            style={{ minHeight: '1200px', height: '100%' }}
                            sandbox="allow-same-origin"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplatePreviewModal;
