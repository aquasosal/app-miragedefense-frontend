// Environment types
export type Environment = 'development' | 'staging' | 'production';

// Environment configuration interface
interface EnvironmentConfig {
  NODE_ENV: Environment;
  API_BASE_URL: string;
  API_TIMEOUT: number;
  ENABLE_ANALYTICS: boolean;
  ENABLE_ERROR_REPORTING: boolean;
  ENABLE_DEBUG_LOGS: boolean;
  ENABLE_PERFORMANCE_MONITORING: boolean;
  VERCEL_URL?: string;
  VERCEL_ENV?: string;
  AWS_REGION: string;
  PUSHER_APP_KEY?: string;
  PUSHER_CLUSTER?: string;
}

// Default configuration for each environment
const environmentConfigs: Record<Environment, Partial<EnvironmentConfig>> = {
  development: {
    API_BASE_URL: 'http://localhost:8080/api',
    API_TIMEOUT: 10000,
    ENABLE_ANALYTICS: false,
    ENABLE_ERROR_REPORTING: false,
    ENABLE_DEBUG_LOGS: true,
    ENABLE_PERFORMANCE_MONITORING: true,
    AWS_REGION: 'ap-northeast-2',
  },

  staging: {
    API_BASE_URL: 'https://api-staging.miragedefense.com',
    API_TIMEOUT: 15000,
    ENABLE_ANALYTICS: true,
    ENABLE_ERROR_REPORTING: true,
    ENABLE_DEBUG_LOGS: true,
    ENABLE_PERFORMANCE_MONITORING: true,
    AWS_REGION: 'ap-northeast-2',
  },

  production: {
    API_BASE_URL: 'https://api.miragedefense.com',
    API_TIMEOUT: 20000,
    ENABLE_ANALYTICS: true,
    ENABLE_ERROR_REPORTING: true,
    ENABLE_DEBUG_LOGS: false,
    ENABLE_PERFORMANCE_MONITORING: true,
    AWS_REGION: 'ap-northeast-2',
  },
};

// Environment variable validation schema
const envSchema = {
  VITE_NODE_ENV: {
    required: false,
    default: 'development',
    validate: (value: string) => ['development', 'staging', 'production'].includes(value),
  },
  VITE_API_BASE_URL: {
    required: false,
    validate: (value: string) => value.startsWith('http'),
  },
  VITE_API_TIMEOUT: {
    required: false,
    validate: (value: string) => !isNaN(Number(value)) && Number(value) > 0,
  },
  VITE_AWS_REGION: {
    required: false,
    default: 'ap-northeast-2',
  },
  VITE_PUSHER_APP_KEY: {
    required: false,
  },
  VITE_PUSHER_CLUSTER: {
    required: false,
    default: 'ap3',
  },
  VITE_ENABLE_ANALYTICS: {
    required: false,
    validate: (value: string) => ['true', 'false'].includes(value.toLowerCase()),
  },
  VITE_ENABLE_ERROR_REPORTING: {
    required: false,
    validate: (value: string) => ['true', 'false'].includes(value.toLowerCase()),
  },
};

// Environment variable validation function
function validateEnvironmentVariables(): Record<string, string> {
  const errors: string[] = [];
  const validatedEnv: Record<string, string> = {};

  Object.entries(envSchema).forEach(([key, config]) => {
    const value = import.meta.env[key] || ('default' in config ? config.default : '') || '';

    if (config.required && !value) {
      errors.push(`Missing required environment variable: ${key}`);
      return;
    }

    if (value && 'validate' in config && config.validate && !config.validate(value)) {
      errors.push(`Invalid value for environment variable ${key}: ${value}`);
      return;
    }

    validatedEnv[key] = value;
  });

  if (errors.length > 0) {
    console.error('Environment validation errors:', errors);
    if (getCurrentEnvironment() === 'production') {
      throw new Error(`Environment validation failed: ${errors.join(', ')}`);
    }
  }

  return validatedEnv;
}

// Get current environment
export function getCurrentEnvironment(): Environment {
  // Check Vercel environment first
  if (import.meta.env.VERCEL_ENV) {
    switch (import.meta.env.VERCEL_ENV) {
      case 'production':
        return 'production';
      case 'preview':
        return 'staging';
      default:
        return 'development';
    }
  }

  // Check NODE_ENV
  const nodeEnv = import.meta.env.VITE_NODE_ENV || import.meta.env.NODE_ENV || 'development';

  if (['development', 'staging', 'production'].includes(nodeEnv)) {
    return nodeEnv as Environment;
  }

  return 'development';
}

// Get environment configuration
export function getEnvironmentConfig(): EnvironmentConfig {
  const currentEnv = getCurrentEnvironment();
  const validatedEnv = validateEnvironmentVariables();
  const baseConfig = environmentConfigs[currentEnv];

  const config: EnvironmentConfig = {
    NODE_ENV: currentEnv,
    API_BASE_URL: validatedEnv.VITE_API_BASE_URL || baseConfig.API_BASE_URL!,
    API_TIMEOUT: Number(validatedEnv.VITE_API_TIMEOUT) || baseConfig.API_TIMEOUT!,
    ENABLE_ANALYTICS: validatedEnv.VITE_ENABLE_ANALYTICS
      ? validatedEnv.VITE_ENABLE_ANALYTICS.toLowerCase() === 'true'
      : baseConfig.ENABLE_ANALYTICS!,
    ENABLE_ERROR_REPORTING: validatedEnv.VITE_ENABLE_ERROR_REPORTING
      ? validatedEnv.VITE_ENABLE_ERROR_REPORTING.toLowerCase() === 'true'
      : baseConfig.ENABLE_ERROR_REPORTING!,
    ENABLE_DEBUG_LOGS: baseConfig.ENABLE_DEBUG_LOGS!,
    ENABLE_PERFORMANCE_MONITORING: baseConfig.ENABLE_PERFORMANCE_MONITORING!,
    VERCEL_URL: import.meta.env.VERCEL_URL,
    VERCEL_ENV: import.meta.env.VERCEL_ENV,
    AWS_REGION: validatedEnv.VITE_AWS_REGION || baseConfig.AWS_REGION!,
    PUSHER_APP_KEY: validatedEnv.VITE_PUSHER_APP_KEY,
    PUSHER_CLUSTER: validatedEnv.VITE_PUSHER_CLUSTER,
  };

  return config;
}

// Environment utilities
export const env = {
  // Check if running in development
  isDevelopment: () => getCurrentEnvironment() === 'development',

  // Check if running in staging
  isStaging: () => getCurrentEnvironment() === 'staging',

  // Check if running in production
  isProduction: () => getCurrentEnvironment() === 'production',

  // Check if running on Vercel
  isVercel: () => !!import.meta.env.VERCEL_URL,

  // Get base URL for API calls
  getApiBaseUrl: () => getEnvironmentConfig().API_BASE_URL,

  // Get app URL
  getAppUrl: () => {
    if (import.meta.env.VERCEL_URL) {
      return `https://${import.meta.env.VERCEL_URL}`;
    }

    if (getCurrentEnvironment() === 'development') {
      return 'http://localhost:5173';
    }

    return 'https://miragedefense.com';
  },

  // Check if feature is enabled
  isFeatureEnabled: (feature: keyof EnvironmentConfig) => {
    const config = getEnvironmentConfig();
    return config[feature] as boolean;
  },

  // Get environment info for debugging
  getEnvironmentInfo: () => {
    const config = getEnvironmentConfig();
    return {
      environment: config.NODE_ENV,
      apiBaseUrl: config.API_BASE_URL,
      isVercel: env.isVercel(),
      vercelEnv: config.VERCEL_ENV,
      enableAnalytics: config.ENABLE_ANALYTICS,
      enableErrorReporting: config.ENABLE_ERROR_REPORTING,
      enableDebugLogs: config.ENABLE_DEBUG_LOGS,
    };
  },
};

// Initialize environment configuration
const config = getEnvironmentConfig();

// Log environment info in development
if (config.ENABLE_DEBUG_LOGS) {
  console.log('Environment Configuration:', env.getEnvironmentInfo());
}

// Export configuration
export default config;

// Type exports
export type { EnvironmentConfig };