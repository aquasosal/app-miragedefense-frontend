import { env } from '../config/environment';
import DOMPurify from 'dompurify';

// Content Security Policy configuration
export const cspConfig = {
  // Base CSP directives
  directives: {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'", // Required for Vite in development
      "'unsafe-eval'", // Required for development
      'https://cdn.jsdelivr.net',
      'https://unpkg.com',
      ...(env.isDevelopment() ? ['http://localhost:*', 'ws://localhost:*'] : []),
    ],
    'style-src': [
      "'self'",
      "'unsafe-inline'", // Required for styled-components and CSS-in-JS
      'https://fonts.googleapis.com',
    ],
    'font-src': [
      "'self'",
      'https://fonts.gstatic.com',
      'data:',
    ],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https:',
      ...(env.isDevelopment() ? ['http://localhost:*'] : []),
    ],
    'connect-src': [
      "'self'",
      env.getApiBaseUrl(),
      'https://api.miragedefense.com',
      'wss://ws.pusherapp.com',
      ...(env.isDevelopment()
        ? ['http://localhost:*', 'ws://localhost:*', 'wss://localhost:*']
        : []
      ),
    ],
    'media-src': ["'self'", 'blob:', 'data:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'upgrade-insecure-requests': env.isProduction() ? [] : undefined,
  },

  // Generate CSP header string
  generateHeader(): string {
    return Object.entries(this.directives)
      .filter(([_, value]) => value !== undefined)
      .map(([directive, values]) => {
        if (Array.isArray(values) && values.length > 0) {
          return `${directive} ${values.join(' ')}`;
        } else if (!Array.isArray(values)) {
          return directive;
        }
        return '';
      })
      .filter(Boolean)
      .join('; ');
  },
};

// XSS Protection utilities
export const xssProtection = {
  // Sanitize HTML content
  sanitizeHtml: (html: string): string => {
    // Use DOMPurify for robust HTML sanitization
    return DOMPurify.sanitize(html);
  },

  // Escape HTML entities
  escapeHtml: (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // Validate and sanitize URL
  sanitizeUrl: (url: string): string => {
    try {
      const urlObj = new URL(url);

      // Allow only http and https protocols
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return '#';
      }

      return urlObj.toString();
    } catch {
      return '#';
    }
  },

  // Validate email format
  validateEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  },

  // Remove potentially dangerous characters from input
  sanitizeInput: (input: string): string => {
    return input
      .replace(/[<>'"]/g, '')
      .trim()
      .substring(0, 1000); // Limit input length
  },
};

// API Security utilities
export const apiSecurity = {
  // Rate limiting tracker
  rateLimitTracker: new Map<string, { count: number; resetTime: number }>(),

  // Check rate limit for API calls
  checkRateLimit: (endpoint: string, limit = 100, windowMs = 60000): boolean => {
    const now = Date.now();
    const key = endpoint;
    const tracker = apiSecurity.rateLimitTracker.get(key);

    if (!tracker || now > tracker.resetTime) {
      apiSecurity.rateLimitTracker.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }

    if (tracker.count >= limit) {
      return false;
    }

    tracker.count++;
    return true;
  },

  // Generate secure headers for API requests
  getSecureHeaders: (includeAuth = true): HeadersInit => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
    };

    if (includeAuth) {
      const token = sessionStorage.getItem('miragedefense_token') || localStorage.getItem('miragedefense_token');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  },

  // Validate API response
  validateApiResponse: (response: any): boolean => {
    // Check for common injection patterns in response
    const responseStr = JSON.stringify(response);
    const dangerousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
    ];

    return !dangerousPatterns.some(pattern => pattern.test(responseStr));
  },
};

// Token Security utilities
export const tokenSecurity = {
  // Validate JWT token format (basic validation)
  validateTokenFormat: (token: string): boolean => {
    if (!token || typeof token !== 'string') return false;

    const parts = token.split('.');
    if (parts.length !== 3) return false;

    try {
      // Validate that each part is valid base64
      parts.forEach(part => {
        atob(part.replace(/-/g, '+').replace(/_/g, '/'));
      });
      return true;
    } catch {
      return false;
    }
  },

  // Check if token is expired
  isTokenExpired: (token: string): boolean => {
    if (!tokenSecurity.validateTokenFormat(token)) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp < now;
    } catch {
      return true;
    }
  },

  // Secure token storage
  storeToken: (token: string, remember = false): void => {
    if (!tokenSecurity.validateTokenFormat(token)) {
      throw new Error('Invalid token format');
    }

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('miragedefense_token', token);

    // Clear from the other storage
    const otherStorage = remember ? sessionStorage : localStorage;
    otherStorage.removeItem('miragedefense_token');
  },

  // Secure token retrieval
  getToken: (): string | null => {
    const token = sessionStorage.getItem('miragedefense_token') || localStorage.getItem('miragedefense_token');

    if (!token) return null;

    if (tokenSecurity.isTokenExpired(token)) {
      tokenSecurity.clearToken();
      return null;
    }

    return token;
  },

  // Clear stored tokens
  clearToken: (): void => {
    sessionStorage.removeItem('miragedefense_token');
    localStorage.removeItem('miragedefense_token');
    localStorage.removeItem('miragedefense_user_info');
  },
};

// Environment Security checks
export const environmentSecurity = {
  // Check for sensitive data in environment variables
  validateEnvironment: (): string[] => {
    const warnings: string[] = [];

    // Check for common sensitive patterns in development
    if (env.isDevelopment()) {
      const envVars = Object.keys(import.meta.env);
      const sensitivePatterns = [
        /password/i,
        /secret/i,
        /private/i,
        /key/i,
      ];

      envVars.forEach(key => {
        if (sensitivePatterns.some(pattern => pattern.test(key))) {
          const value = import.meta.env[key];
          if (value && value.length > 0) {
            warnings.push(`Potentially sensitive environment variable exposed: ${key}`);
          }
        }
      });
    }

    return warnings;
  },

  // Check for development tools in production
  checkProductionSecurity: (): string[] => {
    const issues: string[] = [];

    if (env.isProduction()) {
      // Check if development tools are exposed
      if ((window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) {
        issues.push('React DevTools detected in production');
      }

      // Check for console access
      if (typeof console !== 'undefined' && typeof console.log === 'function') {
        issues.push('Console access available in production');
      }

      // Check for source maps
      const scripts = document.querySelectorAll('script[src]');
      scripts.forEach(script => {
        const src = (script as HTMLScriptElement).src;
        if (src.includes('.map')) {
          issues.push('Source maps exposed in production');
        }
      });
    }

    return issues;
  },
};

// CSRF Protection
export const csrfProtection = {
  // Generate CSRF token
  generateToken: (): string => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  },

  // Store CSRF token
  storeToken: (token: string): void => {
    sessionStorage.setItem('miragedefense_csrf_token', token);
  },

  // Get CSRF token
  getToken: (): string | null => {
    return sessionStorage.getItem('miragedefense_csrf_token');
  },

  // Validate CSRF token
  validateToken: (token: string): boolean => {
    const storedToken = csrfProtection.getToken();
    return storedToken === token && token.length === 64;
  },
};

// Initialize security measures
export const initializeSecurity = (): void => {
  // Generate CSRF token
  if (!csrfProtection.getToken()) {
    const csrfToken = csrfProtection.generateToken();
    csrfProtection.storeToken(csrfToken);
  }

  // Validate environment in development
  if (env.isDevelopment()) {
    const envWarnings = environmentSecurity.validateEnvironment();
    if (envWarnings.length > 0) {
      console.warn('Environment security warnings:', envWarnings);
    }
  }

  // Check production security
  if (env.isProduction()) {
    const securityIssues = environmentSecurity.checkProductionSecurity();
    if (securityIssues.length > 0) {
      console.error('Production security issues:', securityIssues);
    }
  }

  // Set up CSP meta tag if not already present
  if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
    const cspMeta = document.createElement('meta');
    cspMeta.httpEquiv = 'Content-Security-Policy';
    cspMeta.content = cspConfig.generateHeader();
    document.head.appendChild(cspMeta);
  }

  // Disable right-click and F12 in production (optional)
  if (env.isProduction()) {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
      }
    });
  }
};

// Export all security utilities
export const security = {
  csp: cspConfig,
  xss: xssProtection,
  api: apiSecurity,
  token: tokenSecurity,
  environment: environmentSecurity,
  csrf: csrfProtection,
  init: initializeSecurity,
};
