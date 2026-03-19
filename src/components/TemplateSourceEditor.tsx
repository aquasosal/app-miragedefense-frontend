import { useEffect, useState } from 'react';
import { Eye, Code, Save, X } from 'lucide-react';
import { makeApiCall } from '../config/api';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';

interface TemplateSourceEditorProps {
  templateId: string;
  onClose: () => void;
  onSave?: () => void;
}

interface TemplateData {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  subject: string;
  content: string;
  is_active: boolean;
  usage_count: number;
  is_global: boolean;
  created_at?: string;
  updated_at?: string;
}

const TemplateSourceEditor = ({ templateId, onClose, onSave }: TemplateSourceEditorProps) => {
  const [template, setTemplate] = useState<TemplateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // Editable fields
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [content, setContent] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      setLoading(true);
      try {
        const response = await makeApiCall(`/templates/${templateId}`, {
          method: 'GET',
          requireAuth: false,
        });

        if (response.success && response.data) {
          const templateData = response.data as TemplateData;
          setTemplate(templateData);
          setName(templateData.name || '');
          setSubject(templateData.subject || '');
          setDescription(templateData.description || '');
          setCategory(templateData.category || '');
          setDifficulty(templateData.difficulty || '');
          setContent(templateData.content || '');
          setIsActive(templateData.is_active ?? true);
        } else {
          setError(response.error || 'Failed to fetch template');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch template');
      } finally {
        setLoading(false);
      }
    };

    if (templateId) {
      fetchTemplate();
    }
  }, [templateId]);

  const handleSave = async () => {
    if (!template) return;

    setSaving(true);
    const toastId = toast.loading('템플릿 저장 중...');

    try {
      const response = await makeApiCall(`/admin/templates/${templateId}`, {
        method: 'PUT',
        body: {
          name,
          subject,
          description,
          category,
          difficulty,
          content,
          is_active: isActive,
        },
        requireAuth: true,
      });

      if (response.success) {
        toast.success('템플릿이 성공적으로 저장되었습니다!', { id: toastId });
        if (onSave) {
          onSave();
        }
        onClose();
      } else {
        throw new Error(response.error || '템플릿 저장에 실패했습니다.');
      }
    } catch (error) {
      console.error('Template save failed:', error);
      const errorMessage = error instanceof Error ? error.message : '템플릿 저장 중 오류가 발생했습니다.';
      toast.error(errorMessage, { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  const sanitizedHtml = DOMPurify.sanitize(content || '');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-full max-h-[95vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-800">템플릿 편집</h2>
            {template && (
              <p className="text-sm text-gray-600 mt-1">ID: {template.id}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? '저장 중...' : '저장'}</span>
            </button>
            {/* Close Button */}
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none w-8 h-8 flex items-center justify-center"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('edit')}
            className={`px-6 py-3 font-medium flex items-center gap-2 transition-colors ${
              activeTab === 'edit'
                ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Code className="h-4 w-4" />
            소스 편집
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-6 py-3 font-medium flex items-center gap-2 transition-colors ${
              activeTab === 'preview'
                ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Eye className="h-4 w-4" />
            미리보기
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-6">
          {loading && (
            <div className="flex justify-center items-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">로딩 중...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex justify-center items-center h-full">
              <div className="text-center">
                <p className="text-red-500 mb-2 font-semibold">오류 발생</p>
                <p className="text-gray-600">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && template && (
            <>
              {activeTab === 'edit' && (
                <div className="space-y-4">
                  {/* Template Metadata */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        템플릿명
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        이메일 제목
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        카테고리
                      </label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        난이도
                      </label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        활성 상태
                      </label>
                      <select
                        value={isActive ? 'true' : 'false'}
                        onChange={(e) => setIsActive(e.target.value === 'true')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="true">활성</option>
                        <option value="false">비활성</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      설명
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    />
                  </div>

                  {/* HTML Content */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HTML 소스 코드
                    </label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      rows={20}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                      spellCheck={false}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      HTML 코드를 직접 편집할 수 있습니다. 저장하기 전에 미리보기 탭에서 확인하세요.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="bg-white rounded shadow-sm border">
                  <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-semibold text-gray-800">미리보기</h3>
                    <p className="text-sm text-gray-600 mt-1">제목: {subject}</p>
                  </div>
                  <div className="p-6">
                    <iframe
                      srcDoc={sanitizedHtml}
                      title="Template Preview"
                      className="w-full border-none"
                      style={{ minHeight: '600px', height: '100%' }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateSourceEditor;
