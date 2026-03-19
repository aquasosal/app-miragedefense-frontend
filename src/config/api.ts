// API Configuration for MirageDefense Backend

// Environment configuration
// Use direct API Gateway URL (CloudFront Origin has typo: suy82zhbb9 vs suy827hbb9)
const API_BASE_URL = import.meta.env.VITE_APP_API_URL || 'https://suy827hbb9.execute-api.ap-northeast-2.amazonaws.com/v1';
const ENVIRONMENT = import.meta.env.VITE_ENV || 'development';

// API Endpoints
export const API_ENDPOINTS = {
  // Health check
  HEALTH: '/health',

  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    SIGNUP: '/auth/signup',
    EMAIL_SIGNUP: '/auth/email-signup',
    EMAIL_VERIFY: '/auth/verify',
    VERIFY_DOMAIN: '/auth/verify-domain',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    COMPANY_EMAIL: '/auth/company-email',
    DNS_VERIFY: '/auth/dns-verify',
    DNS_VERIFY_STATUS: '/auth/dns-verify/status',
    CORPORATE_CARD: '/auth/corporate-card',
    PERSONAL_CARD: '/auth/personal-card',
    PROFILE: '/auth/profile',
  },

  // Payments
  PAYMENTS: {
    VERIFY_CARD: '/payments/verify-card',
    CREATE_CHECKOUT_SESSION: '/payments/create-checkout-session',
    CUSTOMER_PORTAL: '/payments/customer-portal',
    CONFIRM: '/payments/toss/confirm', // 토스페이먼츠 일회성 결제 승인
    BILLING_CONFIRM: '/payments/toss/billing-confirm', // 토스페이먼츠 빌링키 등록 및 첫 결제
  },

  // Employee Management
  EMPLOYEES: {
    UPLOAD_LINK: '/employees/upload-link',
    PROCESS_UPLOAD: '/employees/process-upload',
    LIST: '/employees',
    IMPORT: '/employees/import',
    CREATE: '/employees',
    GET: (id: string) => `/employees/${id}`,
    UPDATE: (id: string) => `/employees/${id}`,
    DELETE: (id: string) => `/employees/${id}`,
  },

  // Campaign Management
  CAMPAIGNS: {
    LAUNCH: '/campaigns/launch',
    LAUNCH_MULTI_GROUP: '/campaigns/launch-multi-group',
    LIST: '/campaigns',
    RECENT: '/campaigns/recent',
    DETAIL: '/campaigns',
    SAMPLE: '/campaigns/sample',
    MERGE: '/campaigns/merge',
    GET: (id: string) => `/campaigns/${id}`,
    STOP: (id: string) => `/campaigns/${id}/stop`,
    DELETE: (id: string) => `/campaigns/${id}`,
    STATUS: (id: string) => `/campaigns/${id}/status`,
    EXPORT_BULK: '/campaigns/export-bulk',
    EXPORT_PDFS_ZIP: '/campaigns/export-pdfs-zip',
    EXPORT_PDFS_COMBINED: '/campaigns/export-pdfs-combined',
    GENERATE_PDF: (id: string) => `/campaigns/${id}/generate-pdf`,
    DOWNLOAD_PDF: (id: string) => `/campaigns/${id}/download-pdf`,
  },

  // Dashboard
  DASHBOARD: {
    STATS: '/dashboard/stats',
    CHARTS: '/dashboard/charts',
    TRENDS: '/dashboard/trends',
    OVERVIEW: '/dashboard/overview',
    PHISHING_TRAINING: '/dashboard/phishing-training',
    DOMAIN_MONITORING: '/dashboard/domain-monitoring',
    VULN_SCAN: '/dashboard/vuln-scan',
  },

  // Reports
  REPORTS: {
    TRENDS: '/reports/trends',
    SUMMARY: '/reports/summary',
    CAMPAIGN_PDF: (id: string) => `/campaigns/${id}/report/pdf`,
  },

  // Subscriptions
  SUBSCRIPTIONS: {
    CREATE: '/subscriptions/create',
  },

  // AI
  AI: {
    GENERATE_TEMPLATE: '/ai/generate-template',
  },

  // Templates
  TEMPLATES: {
    LIST: '/templates',
    CREATE: '/templates',
    GET: (id: string) => `/templates/${id}`,
    UPDATE: (id: string) => `/templates/${id}`,
    DELETE: (id: string) => `/templates/${id}`,
    INCREMENT_USAGE: (id: string) => `/templates/${id}/usage`,
  },

  // Tracking
  TRACKING: {
    CAMPAIGN_STATS: (id: string) => `/tracking/campaigns/${id}/stats`,
    PIXEL: '/tracking/pixel',
    CLICK: '/tracking/click',
    SUBMIT: '/tracking/submit',
  },

  // Campaigns (additional endpoints)
  CAMPAIGNS_DETAIL: {
    GET: (id: string) => `/campaigns/${id}`,
    TARGETS: (id: string) => `/campaigns/${id}/targets`,
  },

  // Dashboard (additional endpoints)
  DASHBOARD_EXTENDED: {
    SECURITY_SCORE_TREND: '/dashboard/security-score-trend',
  },

  // Phishing Result
  PHISHING_RESULT: {
    GET_DETAILS: (token: string) => `/phishing-result/${token}`,
  },

  // Support Tickets
  SUPPORT: {
    CREATE_TICKET: '/support/tickets',
    GET_MY_TICKETS: '/support/tickets',
    GET_TICKET: (id: string) => `/support/tickets/${id}`,
  },

  // Account Settings
  SETTINGS: {
    UPDATE_PROFILE: '/settings/profile',
    CHANGE_PASSWORD: '/settings/password',
    UPDATE_NOTIFICATIONS: '/settings/notifications',
    GET_NOTIFICATIONS: '/settings/notifications',
  },
} as const;

// Request configuration
export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: 3600000, // 1 hour (3600 seconds)
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// Auth token management
export const AUTH_CONFIG = {
  TOKEN_KEY: 'miragedefense_auth_token',
  REFRESH_TOKEN_KEY: 'miragedefense_refresh_token',
  TOKEN_EXPIRY_KEY: 'miragedefense_token_expiry',
};

// Build full URL
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Build headers with authentication
export const buildAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const headers: Record<string, string> = { ...API_CONFIG.HEADERS };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// HTTP Methods
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// Request options
export interface RequestOptions {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  requireAuth?: boolean;
}

// Generic API call function with automatic token refresh
export const makeApiCall = async <T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> => {
  const {
    method = 'GET',
    headers = {},
    body,
    timeout = API_CONFIG.TIMEOUT,
    requireAuth = true,
  } = options;

  try {
    // Ensure token is valid before making the call (auto-refresh if needed)
    if (requireAuth) {
      const { ensureValidToken } = await import('../utils/authRefresh');
      const validToken = await ensureValidToken();

      if (!validToken) {
        return {
          success: false,
          error: 'Authentication required. Please login.',
        };
      }
    }

    const url = buildApiUrl(endpoint);
    const requestHeaders = requireAuth ? buildAuthHeaders() : API_CONFIG.HEADERS;

    const fetchOptions: RequestInit = {
      method,
      headers: { ...requestHeaders, ...headers },
      signal: AbortSignal.timeout(timeout),
    };

    if (body && method !== 'GET') {
      fetchOptions.body = JSON.stringify(body);
    }

    const response = await fetch(url, fetchOptions);

    // Handle 401 Unauthorized - try to refresh token once
    if (response.status === 401 && requireAuth) {
      console.warn('[API] 401 Unauthorized - attempting token refresh...');
      const { refreshAccessToken } = await import('../utils/authRefresh');
      const newToken = await refreshAccessToken();

      if (newToken) {
        console.log('[API] Token refreshed successfully, retrying request...');
        // Retry the request with the new token
        const retryHeaders = { ...requestHeaders, Authorization: `Bearer ${newToken}` };
        const retryOptions: RequestInit = {
          ...fetchOptions,
          headers: { ...retryHeaders, ...headers },
        };

        const retryResponse = await fetch(url, retryOptions);

        if (!retryResponse.ok) {
          const errorData = await retryResponse.json().catch(() => ({}));
          throw new Error(errorData.message || `HTTP ${retryResponse.status}: ${retryResponse.statusText}`);
        }

        const retryData = await retryResponse.json();

        if (retryData && typeof retryData === 'object' && 'success' in retryData) {
          return retryData as ApiResponse<T>;
        }

        return {
          success: true,
          data: retryData,
        };
      } else {
        // Token refresh failed - user will be redirected to login by refreshAccessToken()
        console.error('[API] Token refresh failed - user being logged out');
        return {
          success: false,
          error: '세션이 만료되었습니다. 다시 로그인해주세요.',
        };
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // If backend already returns { success, data, ... }, use it directly
    // Otherwise, wrap it in our standard format
    if (data && typeof data === 'object' && 'success' in data) {
      return data as ApiResponse<T>;
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('API Call Error:', error);

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// Specific API functions
export const apiClient = {
  getBaseUrl: () => API_BASE_URL,
  // Health check
  health: () => makeApiCall(API_ENDPOINTS.HEALTH, { requireAuth: false }),

  // Authentication
  login: (credentials: { email: string; password: string }) =>
    makeApiCall(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: credentials,
      requireAuth: false,
    }),

  refreshToken: (refreshToken: string) =>
    makeApiCall(API_ENDPOINTS.AUTH.REFRESH, {
      method: 'POST',
      body: { refresh_token: refreshToken },
      requireAuth: false,
    }),

  logout: (refreshToken: string) =>
    makeApiCall(API_ENDPOINTS.AUTH.LOGOUT, {
      method: 'POST',
      body: { refresh_token: refreshToken },
      requireAuth: false,
    }),

  // Payments
  verifyCard: (cardData: {
    card_number: string;
    expiry_date: string;
    cvv: string;
    amount: number;
    company_id: string;
  }) => makeApiCall(API_ENDPOINTS.PAYMENTS.VERIFY_CARD, {
    method: 'POST',
    body: cardData,
  }),

  // Stripe Payments
  createCheckoutSession: (checkoutData: {
    price_id: string;
    plan_name: string;
    mode: 'subscription' | 'payment';
  }) => makeApiCall(API_ENDPOINTS.PAYMENTS.CREATE_CHECKOUT_SESSION, {
    method: 'POST',
    body: checkoutData,
  }),

  getCustomerPortal: () => makeApiCall(API_ENDPOINTS.PAYMENTS.CUSTOMER_PORTAL, {
    method: 'POST',
  }),

  // Employee upload
  getUploadLink: (uploadData: {
    company_id: string;
    file_name: string;
    file_size: number;
  }) => makeApiCall(API_ENDPOINTS.EMPLOYEES.UPLOAD_LINK, {
    method: 'POST',
    body: uploadData,
  }),

  processUploadedFile: (processData: {
    s3_key: string;
    company_id: string;
    upload_id: string;
  }) => makeApiCall(API_ENDPOINTS.EMPLOYEES.PROCESS_UPLOAD, {
    method: 'POST',
    body: processData,
  }),

  // Campaign launch
  launchCampaign: (campaignData: {
    company_id: string;
    campaign_name: string;
    template_id: string;
    duration_weeks?: number;
    employees: Array<{
      id?: string;
      email: string;
      name: string;
      department?: string;
      position?: string;
    }>;
  }) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.LAUNCH, {
    method: 'POST',
    body: campaignData,
  }),

  // Multi-group campaign launch
  launchMultiGroupCampaign: (campaignData: {
    company_id: string;
    campaign_name: string;
    duration_weeks: number;
    groups: Array<{
      group_name: string;
      template_id: string;
      department?: string;
      employees: Array<{
        id?: string;
        email: string;
        name: string;
        department?: string;
        position?: string;
      }>;
    }>;
  }) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.LAUNCH_MULTI_GROUP, {
    method: 'POST',
    body: campaignData,
  }),

  // Get campaign status
  getCampaignStatus: (campaignId: string) =>
    makeApiCall(API_ENDPOINTS.CAMPAIGNS.STATUS(campaignId)),

  stopCampaign: (campaignId: string) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.STOP(campaignId), { method: 'POST' }),
  generateCampaignPDF: (campaignId: string) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.GENERATE_PDF(campaignId), { method: 'POST' }),
  downloadCampaignPDF: (campaignId: string) => API_ENDPOINTS.CAMPAIGNS.DOWNLOAD_PDF(campaignId),

  deleteCampaign: (campaignId: string) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.DELETE(campaignId), { method: 'DELETE' }),

  exportBulkCampaigns: (campaignIds: string) =>
    makeApiCall(`${API_ENDPOINTS.CAMPAIGNS.EXPORT_BULK}?campaign_ids=${campaignIds}`, {
      responseType: 'blob'
    }),

  exportBulkPDFsZip: (campaignIds: string) =>
    makeApiCall(`${API_ENDPOINTS.CAMPAIGNS.EXPORT_PDFS_ZIP}?ids=${campaignIds}`),

  exportBulkPDFsCombined: (campaignIds: string) =>
    makeApiCall(`${API_ENDPOINTS.CAMPAIGNS.EXPORT_PDFS_COMBINED}?ids=${campaignIds}`),

  mergeCampaigns: (campaignIds: string[], mergedName: string) =>
    makeApiCall(API_ENDPOINTS.CAMPAIGNS.MERGE, {
      method: 'POST',
      body: { campaign_ids: campaignIds, merged_name: mergedName },
    }),

  getCampaignTargets: (campaignId: string) => makeApiCall(API_ENDPOINTS.CAMPAIGNS_DETAIL.TARGETS(campaignId)),

  getCampaign: (campaignId: string) => makeApiCall(API_ENDPOINTS.CAMPAIGNS.GET(campaignId)),

  getDashboardStats: (companyId: string) =>
    makeApiCall(`${API_ENDPOINTS.DASHBOARD.STATS}?company_id=${companyId}`),

  getRecentCampaigns: (companyId?: string, limit = 10) => {
    const params = new URLSearchParams();
    if (companyId) params.append('company_id', companyId);
    params.append('limit', limit.toString());
    return makeApiCall(API_ENDPOINTS.CAMPAIGNS.RECENT + '?' + params.toString());
  },

  getDashboardCharts: (companyId?: string, period = '30d') => {
    const params = new URLSearchParams();
    if (companyId) params.append('company_id', companyId);
    params.append('period', period);
    return makeApiCall(API_ENDPOINTS.DASHBOARD.CHARTS + '?' + params.toString());
  },

  getSecurityScoreTrend: (companyId?: string, days = 30) => {
    const params = new URLSearchParams();
    if (companyId) params.append('company_id', companyId);
    params.append('days', days.toString());
    return makeApiCall(API_ENDPOINTS.DASHBOARD_EXTENDED.SECURITY_SCORE_TREND + '?' + params.toString());
  },

  getTemplate: (templateId: string) => makeApiCall(API_ENDPOINTS.TEMPLATES.GET(templateId)),

  listTemplates: () => makeApiCall(API_ENDPOINTS.TEMPLATES.LIST),

  generateTemplate: (promptData: any) => makeApiCall(API_ENDPOINTS.AI.GENERATE_TEMPLATE, {
    method: 'POST',
    body: promptData,
  }),

  getPhishingResultDetails: (token: string) => makeApiCall(API_ENDPOINTS.PHISHING_RESULT.GET_DETAILS(token), { requireAuth: false }),

  // Support Tickets
  createSupportTicket: (ticketData: { subject: string; message: string; category?: string }) =>
    makeApiCall(API_ENDPOINTS.SUPPORT.CREATE_TICKET, {
      method: 'POST',
      body: ticketData,
    }),

  getMySupportTickets: () => makeApiCall(API_ENDPOINTS.SUPPORT.GET_MY_TICKETS),

  getSupportTicket: (ticketId: string) => makeApiCall(API_ENDPOINTS.SUPPORT.GET_TICKET(ticketId)),

  // Account Settings
  updateProfile: (profileData: { name: string; company: string }) =>
    makeApiCall(API_ENDPOINTS.SETTINGS.UPDATE_PROFILE, {
      method: 'PUT',
      body: profileData,
    }),

  changePassword: (passwordData: { current_password: string; new_password: string }) =>
    makeApiCall(API_ENDPOINTS.SETTINGS.CHANGE_PASSWORD, {
      method: 'POST',
      body: passwordData,
    }),

  updateNotifications: (notifications: { campaignComplete: boolean; weeklyReport: boolean; securityAlerts: boolean }) =>
    makeApiCall(API_ENDPOINTS.SETTINGS.UPDATE_NOTIFICATIONS, {
      method: 'PUT',
      body: notifications,
    }),

  getNotifications: () => makeApiCall(API_ENDPOINTS.SETTINGS.GET_NOTIFICATIONS),

  get: (endpoint: string) => makeApiCall(endpoint),
  post: (endpoint: string, body: any) => makeApiCall(endpoint, { method: 'POST', body }),
};

// Environment-specific configurations
export const ENV_CONFIG = {
  development: {
    DEBUG: true,
    LOG_LEVEL: 'debug',
  },
  staging: {
    DEBUG: true,
    LOG_LEVEL: 'info',
  },
  production: {
    DEBUG: false,
    LOG_LEVEL: 'error',
  },
};

// Get current environment config
export const getCurrentEnvConfig = () => {
  return ENV_CONFIG[ENVIRONMENT as keyof typeof ENV_CONFIG] || ENV_CONFIG.development;
};

// API debugging utility
export const logApiCall = (endpoint: string, options: RequestOptions, response: any) => {
  const envConfig = getCurrentEnvConfig();

  if (envConfig.DEBUG) {
    console.group(`?�� API Call: ${options.method || 'GET'} ${endpoint}`);
    console.log('Request Options:', options);
    console.log('Response:', response);
    console.groupEnd();
  }
};
