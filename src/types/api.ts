// API 요청/응답 TypeScript 인터페이스 정의

// ===== 공통 API 타입 =====
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginationResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// ===== Employee 관련 타입 =====
export interface Employee {
  id: string;
  email: string;
  name: string;
  department?: string;
  position?: string;
  phone?: string;
  manager_email?: string;
  hire_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmployeeCreateRequest {
  email: string;
  name: string;
  department?: string;
  position?: string;
  phone?: string;
  manager_email?: string;
  hire_date?: string;
}

export interface EmployeeUpdateRequest extends Partial<EmployeeCreateRequest> {
  is_active?: boolean;
}

export interface EmployeeBulkUploadRequest {
  company_id: string;
  file_name: string;
  file_size: number;
  file_url: string;
}

export interface EmployeeUploadLinkRequest {
  company_id: string;
  file_name: string;
  file_size: number;
}

export interface EmployeeUploadLinkResponse {
  upload_url: string;
  file_key: string;
  expires_at: string;
  // Legacy fields for backward compatibility
  upload_id?: string;
  s3_key?: string;
  expires_in?: number;
}

// ===== Campaign 관련 타입 =====
export interface Campaign {
  id: string;
  company_id: string;
  campaign_name: string;
  template_id: string;
  template_name: string;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled' | 'failed';
  total_targets: number;
  emails_sent: number;
  emails_opened: number;
  links_clicked: number;
  forms_submitted: number;
  scheduled_at?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CampaignCreateRequest {
  company_id: string;
  campaign_name: string;
  template_id: string;
  employee_ids: string[];
  scheduled_at?: string;
  email_settings?: {
    sender_name?: string;
    sender_email?: string;
    reply_to?: string;
  };
}

export interface CampaignLaunchRequest {
  campaign_id: string;
  company_id: string;
}

export interface CampaignStats {
  total_campaigns: number;
  active_campaigns: number;
  completed_campaigns: number;
  total_emails_sent: number;
  total_clicks: number;
  total_submissions: number;
  average_click_rate: number;
  average_submission_rate: number;
}

// ===== Dashboard 관련 타입 =====
export interface DashboardStats {
  campaigns: CampaignStats;
  employees: {
    total_employees: number;
    active_employees: number;
    vulnerable_employees: number;
    training_completion_rate: number;
  };
  recent_activity: DashboardActivity[];
  security_score: {
    overall_score: number;
    trend: 'up' | 'down' | 'stable';
    recommendations: string[];
  };
}

export interface DashboardActivity {
  id: string;
  type: 'campaign_launched' | 'employee_clicked' | 'employee_submitted' | 'campaign_completed';
  title: string;
  description: string;
  campaign_id?: string;
  employee_id?: string;
  timestamp: string;
}

export interface DashboardChartsData {
  click_rates: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string;
      borderColor?: string;
    }[];
  };
  submission_rates: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string;
      borderColor?: string;
    }[];
  };
  vulnerability_trends: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string;
      borderColor?: string;
    }[];
  };
}

// ===== Payment 관련 타입 =====
export interface PaymentCard {
  card_number: string;
  expiry_date: string; // MM/YY format
  cvv: string;
  holder_name: string;
}

export interface PaymentVerifyRequest {
  card_number: string;
  expiry_date: string;
  cvv: string;
  amount: number;
  company_id: string;
  billing_address?: {
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

export interface PaymentVerifyResponse {
  is_valid: boolean;
  transaction_id?: string;
  error_message?: string;
  card_type?: 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';
  last_four_digits?: string;
}

export interface PaymentHistory {
  id: string;
  company_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transaction_id: string;
  payment_method: 'card' | 'bank_transfer' | 'paypal';
  description: string;
  created_at: string;
  updated_at: string;
}

// ===== Authentication 관련 타입 =====
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: {
    id: string;
    email: string;
    name: string;
    company_id: string;
    company_name: string;
    role: 'admin' | 'user' | 'viewer';
    permissions: string[];
    subscription_type?: 'vip' | 'standard';
    subscription_expires_at?: string;
  };
}

// Auth response alias for compatibility
export type AuthResponse = LoginResponse;

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

// ===== Email Signup 관련 타입 =====
export interface EmailSignupRequest {
  email: string;
  privacy_agreed: boolean;
  source?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface EmailSignupResponse {
  success: boolean;
  user_id: string;
  sample_campaign_id: string;
  message: string;
  next_step: 'wait_for_click' | 'basic_auth';
}

export interface SampleCampaignRequest {
  email: string;
  template_id?: string;
}

export interface SampleCampaignResponse {
  campaign_id: string;
  email_sent: boolean;
  tracking_id: string;
  estimated_delivery: string;
}

// ===== Company Email 인증 관련 타입 =====
export interface CompanyEmailAuthRequest {
  email: string;
  company_domain: string;
}

export interface CompanyEmailAuthResponse {
  verification_code: string;
  expires_in: number;
  message: string;
}

export interface CompanyEmailVerifyRequest {
  verification_code: string;
  email: string;
}

// ===== DNS 인증 관련 타입 =====
export interface DNSVerifyRequest {
  domain: string;
}

export interface DNSVerifyResponse {
  dns_record: {
    type: 'TXT';
    name: string;
    value: string;
  };
  verification_url: string;
  expires_in: number;
}

export interface DNSVerifyCheckRequest {
  domain: string;
  verification_token: string;
}

// ===== Corporate/Personal Card 인증 관련 타입 =====
export interface CorporateCardAuthRequest {
  card_number: string;
  expiry_date: string;
  cvc: string;
  holder_name: string;
}

export interface CorporateCardAuthResponse {
  is_valid: boolean;
  is_vip: boolean;
  company_info?: {
    name: string;
    size: 'small' | 'medium' | 'large' | 'enterprise';
    industry?: string;
  };
  verification_id: string;
  message: string;
}

export interface PersonalCardAuthRequest {
  card_number: string;
  expiry_date: string;
  cvc: string;
  holder_name: string;
}

export interface PersonalCardAuthResponse {
  is_valid: boolean;
  is_vip: boolean;
  verification_id: string;
  message: string;
}

// ===== Auth Flow 상태 관련 타입 =====
export interface AuthFlowState {
  step: 'email' | 'basic' | 'subscription';
  userTier: 'free' | 'basic' | 'premium';
  completedSteps: string[];
  currentData: {
    email?: string;
    authMethod?: 'company_email' | 'dns' | 'corporate_card' | 'personal_card';
    verificationStatus?: 'pending' | 'verified' | 'failed';
  };
}

export interface AuthStepProgress {
  step: number;
  title: string;
  description: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

// ===== Template 관련 타입 =====
export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'phishing' | 'social_engineering' | 'malware' | 'custom';
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  subject_line: string;
  email_content: string;
  landing_page_content?: string;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplateCreateRequest {
  name: string;
  description: string;
  category: Template['category'];
  difficulty_level: Template['difficulty_level'];
  subject_line: string;
  email_content: string;
  landing_page_content?: string;
}

// ===== Company 관련 타입 =====
export interface Company {
  id: string;
  name: string;
  domain: string;
  industry?: string;
  size?: 'small' | 'medium' | 'large' | 'enterprise';
  subscription_type: 'standard' | 'vip';
  subscription_expires_at?: string;
  settings: {
    allow_employee_self_registration: boolean;
    require_manager_approval: boolean;
    default_template_id?: string;
    notification_email?: string;
  };
  created_at: string;
  updated_at: string;
}

// ===== Error 관련 타입 =====
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// ===== 필터 및 검색 관련 타입 =====
export interface EmployeeFilters {
  department?: string;
  position?: string;
  is_active?: boolean;
  manager_email?: string;
  search?: string;
}

export interface CampaignFilters {
  status?: Campaign['status'];
  template_id?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

// ===== 통계 및 분석 관련 타입 =====
export interface CampaignAnalytics {
  campaign_id: string;
  total_targets: number;
  emails_sent: number;
  emails_delivered: number;
  emails_opened: number;
  unique_opens: number;
  links_clicked: number;
  unique_clicks: number;
  forms_submitted: number;
  bounce_rate: number;
  click_rate: number;
  submission_rate: number;
  timeline: {
    timestamp: string;
    event_type: 'sent' | 'delivered' | 'opened' | 'clicked' | 'submitted';
    count: number;
  }[];
}

export interface SecurityMetrics {
  vulnerability_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  top_vulnerabilities: {
    category: string;
    count: number;
    percentage: number;
  }[];
  department_scores: {
    department: string;
    score: number;
    employee_count: number;
  }[];
  improvement_areas: string[];
}

// All types are already exported individually above with 'export interface' or 'export type'