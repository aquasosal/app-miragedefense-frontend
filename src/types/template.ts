export interface PhishingTemplate {
  id: string;
  title?: string;
  name?: string; // Backend uses 'name' instead of 'title'
  description: string;
  category: 'delivery' | 'payroll' | 'yearend' | 'security' | 'health' | 'benefits' | 'it' | 'manufacturing' | 'service' | 'authority' | string;
  difficulty: 'easy' | 'medium' | 'hard';
  successRate?: number; // 성공률 %
  success_rate?: number; // Backend field name
  clickRate?: number; // 클릭률 %
  click_rate?: number; // Backend field name
  usageCount?: number; // 사용 횟수
  usage_count?: number; // Backend field name
  createdBy?: 'system' | 'user' | 'ai';
  created_by?: string; // Backend field name
  tags?: string[];
  preview?: {
    subject: string;
    sender: string;
    snippet: string;
  };
  subject?: string; // Email subject from backend
  content?: string; // HTML content from backend
  html?: string; // Legacy HTML field
  lastUpdated?: string;
  updated_at?: string; // Backend field name
  isNew?: boolean;
  isTrending?: boolean;
  isFavorite?: boolean;
  filters?: string[]; // 필터 태그들
}

export interface TemplateFilter {
  id: string;
  name: string;
  icon: any;
  category: 'status' | 'scenario' | 'industry' | 'difficulty' | 'personal';
}

export interface AIGenerationRequest {
  industry: string;
  scenario: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetRole: string;
  customRequirements: string;
  model?: 'gemini' | 'claude'; // AI model selection
}