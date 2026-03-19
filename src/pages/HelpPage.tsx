import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { HelpCircle, Send, MessageSquare, Clock, CheckCircle, BookOpen, Mail } from 'lucide-react';
import { apiClient } from '../config/api';
import { toast } from 'react-hot-toast';

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  category?: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  admin_note?: string;
}

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const HelpPage = () => {
  const [activeTab, setActiveTab] = useState<'faq' | 'support'>('faq');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    category: 'general',
  });

  const faqItems: FAQItem[] = [
    {
      category: '시작하기',
      question: '피싱 훈련은 어떻게 시작하나요?',
      answer: '1. 좌측 메뉴에서 "피싱 훈련"을 클릭합니다.\n2. "새 훈련 시작" 버튼을 클릭합니다.\n3. 템플릿을 선택하고 대상 직원을 선택합니다.\n4. "훈련 시작" 버튼을 클릭하면 자동으로 이메일이 발송됩니다.',
    },
    {
      category: '시작하기',
      question: '직원 명단은 어떻게 업로드하나요?',
      answer: '대시보드 상단의 "직원 관리" 섹션에서 CSV 파일을 업로드할 수 있습니다.\nCSV 파일 형식: 이름, 이메일, 부서, 직급 순서로 작성해주세요.',
    },
    {
      category: '템플릿',
      question: 'AI 템플릿 생성은 어떻게 사용하나요?',
      answer: '템플릿 라이브러리에서 "AI로 생성하기" 버튼을 클릭하면 됩니다.\n원하는 피싱 시나리오를 설명하면 AI가 자동으로 이메일 템플릿을 생성해줍니다.',
    },
    {
      category: '템플릿',
      question: '커스텀 템플릿을 만들 수 있나요?',
      answer: '네, 가능합니다. 템플릿 라이브러리에서 "새 템플릿" 버튼을 클릭하여 직접 HTML 이메일 템플릿을 작성할 수 있습니다.',
    },
    {
      category: '결과 분석',
      question: '훈련 결과는 어떻게 확인하나요?',
      answer: '피싱 훈련 목록에서 완료된 훈련을 클릭하면 상세 결과를 확인할 수 있습니다.\n- 이메일 오픈율\n- 링크 클릭률\n- 개인정보 입력률\n등의 지표를 확인할 수 있습니다.',
    },
    {
      category: '결과 분석',
      question: '결과를 엑셀로 다운로드할 수 있나요?',
      answer: '네, 완료된 훈련 상세 페이지에서 "엑셀 다운로드" 버튼을 클릭하면 전체 결과를 엑셀 파일로 받을 수 있습니다.',
    },
    {
      category: '요금제',
      question: '무료 플랜과 유료 플랜의 차이는 무엇인가요?',
      answer: '무료 플랜: 템플릿 라이브러리 열람만 가능\n유료 플랜: 피싱 훈련 실행, AI 템플릿 생성, 결과 분석, 직원 관리 등 모든 기능 이용 가능',
    },
    {
      category: '요금제',
      question: '요금제는 어떻게 업그레이드하나요?',
      answer: '유료 기능을 클릭하면 업그레이드 안내 팝업이 표시됩니다.\n결제 정보를 입력하면 즉시 업그레이드됩니다.',
    },
    {
      category: '기술 지원',
      question: '이메일이 발송되지 않아요',
      answer: '다음을 확인해주세요:\n1. 이메일 할당량이 남아있는지 확인\n2. 직원 이메일 주소가 올바른지 확인\n3. 스팸 폴더에 이메일이 있는지 확인\n문제가 계속되면 아래 "문의하기" 탭에서 문의해주세요.',
    },
    {
      category: '기술 지원',
      question: '훈련을 중단하고 싶어요',
      answer: '진행 중인 훈련 상세 페이지에서 "훈련 종료" 버튼을 클릭하면 즉시 훈련이 중단됩니다.',
    },
  ];

  const categories = [
    { value: 'general', label: '일반 문의' },
    { value: 'technical', label: '기술 지원' },
    { value: 'billing', label: '결제 문의' },
  ];

  const statusLabels: Record<string, { label: string; color: string; icon: any }> = {
    open: { label: '접수됨', color: 'bg-blue-100 text-blue-800', icon: MessageSquare },
    in_progress: { label: '처리중', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    resolved: { label: '해결됨', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    closed: { label: '종료됨', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getMySupportTickets();
      if (response.success) {
        setTickets(response.data || []);
      }
    } catch (error: any) {
      console.error('Failed to fetch tickets:', error);
      if (error.response?.status !== 401) {
        toast.error('티켓 목록을 불러오는데 실패했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.subject.trim() || !formData.message.trim()) {
      toast.error('제목과 내용을 모두 입력해주세요.');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await apiClient.createSupportTicket(formData);

      if (response.success) {
        toast.success('문의가 성공적으로 접수되었습니다. 빠른 시일 내에 답변드리겠습니다.');
        setFormData({ subject: '', message: '', category: 'general' });
        fetchTickets(); // Refresh ticket list
      }
    } catch (error: any) {
      console.error('Failed to submit ticket:', error);
      toast.error(error.response?.data?.error || '문의 접수에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Group FAQ items by category
  const groupedFAQ = faqItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, FAQItem[]>);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <HelpCircle className="mr-3 h-8 w-8" />
            도움말 및 지원
          </h1>
          <p className="text-gray-600 mt-2">자주 묻는 질문을 확인하거나 직접 문의하실 수 있습니다.</p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('faq')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'faq'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <BookOpen className="inline-block h-5 w-5 mr-2 -mt-1" />
              자주 묻는 질문 (FAQ)
            </button>
            <button
              onClick={() => setActiveTab('support')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'support'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Mail className="inline-block h-5 w-5 mr-2 -mt-1" />
              문의하기
            </button>
          </nav>
        </div>

        {/* FAQ Tab Content */}
        {activeTab === 'faq' && (
          <div className="space-y-6">
            {Object.entries(groupedFAQ).map(([category, items]) => (
              <div key={category} className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm mr-3">
                    {category}
                  </span>
                </h2>
                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Q. {item.question}
                      </h3>
                      <p className="text-gray-600 whitespace-pre-line pl-4">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Support Tab Content */}
        {activeTab === 'support' && (
          <>
            {/* Ticket Submission Form */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">새 문의 작성</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                문의 유형
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                제목 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="문의 제목을 입력해주세요"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                내용 <span className="text-red-500">*</span>
              </label>
              <textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="문의 내용을 자세히 입력해주세요"
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              <Send className="mr-2 h-5 w-5" />
              {isSubmitting ? '제출 중...' : '문의하기'}
            </button>
          </form>
            </div>

            {/* My Tickets */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">내 문의 내역</h2>

          {isLoading ? (
            <div className="text-center py-8 text-gray-500">
              <p>문의 내역을 불러오는 중...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="mx-auto h-12 w-12 mb-3 text-gray-400" />
              <p>아직 문의 내역이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => {
                const StatusIcon = statusLabels[ticket.status]?.icon || MessageSquare;
                const statusInfo = statusLabels[ticket.status] || statusLabels.open;

                return (
                  <div
                    key={ticket.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">{ticket.subject}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${statusInfo.color}`}>
                        <StatusIcon className="h-4 w-4 mr-1" />
                        {statusInfo.label}
                      </span>
                    </div>

                    <p className="text-gray-600 mb-3 whitespace-pre-wrap">{ticket.message}</p>

                    {ticket.admin_note && (
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-3">
                        <p className="text-sm font-semibold text-blue-900 mb-1">관리자 답변:</p>
                        <p className="text-sm text-blue-800 whitespace-pre-wrap">{ticket.admin_note}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>문의 일시: {formatDate(ticket.created_at)}</span>
                      {ticket.category && (
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                          {categories.find((c) => c.value === ticket.category)?.label || ticket.category}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HelpPage;
