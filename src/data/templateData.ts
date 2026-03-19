import type { PhishingTemplate } from '../types/template';

export const koreanTemplates: PhishingTemplate[] = [
  // 택배/배송 관련 템플릿
  {
    id: 'delivery-001',
    title: 'GJ대한통문 택배 배송 알림',
    description: '택배 배송 확인을 유도하는 가짜 GJ대한통문 배송 알림 이메일 (⚠️ 교육용 시뮬레이션)',
    category: 'delivery',
    difficulty: 'medium',
    successRate: 78,
    clickRate: 45,
    usageCount: 1247,
    createdBy: 'system',
    tags: ['택배', 'GJ대한통문', '배송확인', '개인정보'],
    preview: {
      subject: '[GJ대한통문] 택배 배송 완료 안내',
      sender: 'noreply@gj-logistics.com',
      snippet: '고객님께서 주문하신 상품이 배송 완료되었습니다. 수령 확인을 위해 아래 링크를 클릭해주세요...'
    },
    lastUpdated: '2024-09-15',
    isNew: false,
    isTrending: true,
    filters: ['trending', 'delivery', 'medium']
  },
  {
    id: 'delivery-002',
    title: '구팡 배송 지연 안내',
    description: '배송 지연으로 인한 고객 확인 요청 피싱 이메일 (⚠️ 교육용 시뮬레이션)',
    category: 'delivery',
    difficulty: 'easy',
    successRate: 65,
    clickRate: 38,
    usageCount: 892,
    createdBy: 'system',
    tags: ['구팡', '배송지연', '고객확인', '개인정보'],
    preview: {
      subject: '구팡 배송 지연 안내 및 배송지 재확인 요청',
      sender: 'service@goopang.com',
      snippet: '안녕하세요 구팡입니다. 주문하신 상품의 배송이 지연되어 배송지 정보 재확인이 필요합니다...'
    },
    lastUpdated: '2024-09-20',
    isNew: false,
    isTrending: false,
    filters: ['delivery', 'easy', 'popular']
  },

  // 급여/인사 관련 템플릿
  {
    id: 'payroll-001',
    title: '급여명세서 온라인 확인',
    description: '인사팀에서 발송하는 급여명세서 온라인 확인 요청',
    category: 'payroll',
    difficulty: 'hard',
    successRate: 85,
    clickRate: 67,
    usageCount: 2156,
    createdBy: 'system',
    tags: ['급여명세서', '인사팀', '온라인확인', '내부메일'],
    preview: {
      subject: '[인사팀] 9월 급여명세서 온라인 확인 안내',
      sender: 'hr@company.co.kr',
      snippet: '직원 여러분께 안내드립니다. 9월 급여명세서가 온라인 시스템에 업로드되었습니다. 확인 후 승인 버튼을 클릭해주세요...'
    },
    lastUpdated: '2024-09-25',
    isNew: true,
    isTrending: true,
    filters: ['new', 'trending', 'payroll', 'hard']
  },
  {
    id: 'payroll-002',
    title: '4대보험 정보 업데이트',
    description: '4대보험 정보 변경으로 인한 개인정보 재입력 요청',
    category: 'payroll',
    difficulty: 'medium',
    successRate: 72,
    clickRate: 54,
    usageCount: 743,
    createdBy: 'ai',
    tags: ['4대보험', '정보업데이트', '개인정보', '의무사항'],
    preview: {
      subject: '[필수] 4대보험 개인정보 업데이트 요청',
      sender: 'insurance@company.co.kr',
      snippet: '국민연금공단 시스템 개편에 따라 4대보험 가입자 정보를 업데이트해야 합니다. 반드시 9월 30일까지 완료해주세요...'
    },
    lastUpdated: '2024-09-22',
    isNew: true,
    isTrending: false,
    filters: ['new', 'payroll', 'medium']
  },

  // 연말정산 관련 템플릿
  {
    id: 'yearend-001',
    title: '연말정산 서류 제출 안내',
    description: '연말정산 서류 온라인 제출을 위한 시스템 접속 요청',
    category: 'yearend',
    difficulty: 'medium',
    successRate: 88,
    clickRate: 71,
    usageCount: 3421,
    createdBy: 'system',
    tags: ['연말정산', '서류제출', '온라인시스템', '세무'],
    preview: {
      subject: '2024년 연말정산 서류 제출 마감 임박 안내',
      sender: 'tax@company.co.kr',
      snippet: '연말정산 서류 제출 마감이 12월 15일로 임박했습니다. 아직 제출하지 않으신 분들은 온라인 시스템에서 제출해주세요...'
    },
    lastUpdated: '2024-09-01',
    isNew: false,
    isTrending: true,
    filters: ['trending', 'yearend', 'medium', 'popular']
  },

  // 보안 업데이트 관련 템플릿
  {
    id: 'security-001',
    title: '사내 보안 정책 업데이트',
    description: '회사 보안 정책 변경에 따른 비밀번호 재설정 요청',
    category: 'security',
    difficulty: 'hard',
    successRate: 69,
    clickRate: 42,
    usageCount: 567,
    createdBy: 'system',
    tags: ['보안정책', '비밀번호', '재설정', 'IT보안'],
    preview: {
      subject: '[긴급] 사내 보안 정책 변경 - 비밀번호 즉시 변경 요청',
      sender: 'security@company.co.kr',
      snippet: '최근 보안 위협 증가로 인해 사내 보안 정책이 강화되었습니다. 모든 직원은 48시간 내에 비밀번호를 변경해야 합니다...'
    },
    lastUpdated: '2024-09-18',
    isNew: false,
    isTrending: false,
    filters: ['security', 'hard']
  },
  {
    id: 'security-002',
    title: '은행 보안카드 재발급',
    description: '은행 보안카드 만료에 따른 재발급 신청 유도 (⚠️ 교육용 시뮬레이션)',
    category: 'security',
    difficulty: 'easy',
    successRate: 74,
    clickRate: 56,
    usageCount: 1089,
    createdBy: 'system',
    tags: ['은행', '보안카드', '재발급', '만료'],
    preview: {
      subject: 'KN국민금융 보안카드 만료 안내 및 재발급 신청',
      sender: 'noreply@kn-star.com',
      snippet: '고객님의 보안카드가 곧 만료됩니다. 온라인 뱅킹 서비스 이용을 위해 새로운 보안카드를 신청해주세요...'
    },
    lastUpdated: '2024-09-12',
    isNew: false,
    isTrending: false,
    filters: ['security', 'easy']
  },

  // 건강검진 관련 템플릿
  {
    id: 'health-001',
    title: '국가건강검진 온라인 예약',
    description: '국가건강검진 온라인 예약 시스템 접속 유도',
    category: 'health',
    difficulty: 'medium',
    successRate: 81,
    clickRate: 63,
    usageCount: 445,
    createdBy: 'ai',
    tags: ['건강검진', '국가검진', '온라인예약', '보건소'],
    preview: {
      subject: '2024년 국가건강검진 예약 안내 - 12월 31일 마감',
      sender: 'health@nhis.or.kr',
      snippet: '2024년 국가건강검진 대상자로 선정되셨습니다. 건강검진을 받지 않으실 경우 건강보험료 부과 등의 불이익이 있을 수 있습니다...'
    },
    lastUpdated: '2024-09-10',
    isNew: false,
    isTrending: false,
    filters: ['health', 'medium']
  },

  // 복리후생 관련 템플릿
  {
    id: 'benefits-001',
    title: '선택적 복리후생 신청',
    description: '회사 복리후생 제도 개편에 따른 선택형 복리후생 신청 유도',
    category: 'benefits',
    difficulty: 'medium',
    successRate: 76,
    clickRate: 58,
    usageCount: 234,
    createdBy: 'user',
    tags: ['복리후생', '선택형', '신청', '인사제도'],
    preview: {
      subject: '2025년 선택적 복리후생 제도 신청 안내',
      sender: 'welfare@company.co.kr',
      snippet: '2025년부터 시행되는 선택적 복리후생 제도 신청이 시작되었습니다. 개인별 맞춤 복리후생 혜택을 선택해주세요...'
    },
    lastUpdated: '2024-09-05',
    isNew: false,
    isTrending: false,
    filters: ['benefits', 'medium']
  },

  // IT업계 특화 템플릿
  {
    id: 'it-001',
    title: 'GitHab 보안 알림',
    description: 'GitHab 계정 보안 이슈로 인한 즉시 확인 요청 (⚠️ 교육용 시뮬레이션)',
    category: 'it',
    difficulty: 'hard',
    successRate: 71,
    clickRate: 48,
    usageCount: 789,
    createdBy: 'system',
    tags: ['GitHab', '보안알림', '계정보안', '개발자'],
    preview: {
      subject: '[GitHab] Suspicious activity detected on your account',
      sender: 'noreply@githab.com',
      snippet: 'We detected unusual sign-in activity on your GitHab account. Please review your account activity immediately...'
    },
    lastUpdated: '2024-09-14',
    isNew: false,
    isTrending: true,
    filters: ['trending', 'it', 'hard']
  },

  // 제조업 특화 템플릿
  {
    id: 'manufacturing-001',
    title: '안전교육 이수증 발급',
    description: '산업안전보건 교육 이수증 온라인 발급 시스템 접속 유도',
    category: 'manufacturing',
    difficulty: 'easy',
    successRate: 79,
    clickRate: 61,
    usageCount: 156,
    createdBy: 'ai',
    tags: ['안전교육', '이수증', '산업안전', '온라인발급'],
    preview: {
      subject: '산업안전보건교육 이수증 온라인 발급 안내',
      sender: 'safety@kosha.or.kr',
      snippet: '산업안전보건교육을 완료하셨습니다. 이수증 발급을 위해 온라인 시스템에 접속하여 개인정보를 확인해주세요...'
    },
    lastUpdated: '2024-09-08',
    isNew: false,
    isTrending: false,
    filters: ['manufacturing', 'easy']
  },

  // 서비스업 특화 템플릿
  {
    id: 'service-001',
    title: '고객만족도 조사 참여',
    description: '서비스 품질 향상을 위한 고객만족도 조사 참여 요청',
    category: 'service',
    difficulty: 'easy',
    successRate: 68,
    clickRate: 44,
    usageCount: 298,
    createdBy: 'user',
    tags: ['고객만족도', '설문조사', '서비스품질', '피드백'],
    preview: {
      subject: '서비스 품질 향상을 위한 고객만족도 조사 (5분 소요)',
      sender: 'survey@company.co.kr',
      snippet: '고객님의 소중한 의견을 듣고자 합니다. 간단한 설문조사에 참여해주시면 모바일 상품권을 드립니다...'
    },
    lastUpdated: '2024-09-02',
    isNew: false,
    isTrending: false,
    filters: ['service', 'easy']
  }
];

export const getTemplatesByFilter = (filters: string[]): PhishingTemplate[] => {
  if (filters.length === 0) return koreanTemplates;

  return koreanTemplates.filter(template =>
    filters.some(filter => template.filters.includes(filter))
  );
};

export const searchTemplates = (query: string): PhishingTemplate[] => {
  if (!query.trim()) return koreanTemplates;

  const searchLower = query.toLowerCase();
  return koreanTemplates.filter(template =>
    template.title.toLowerCase().includes(searchLower) ||
    template.description.toLowerCase().includes(searchLower) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
    template.preview.subject.toLowerCase().includes(searchLower)
  );
};