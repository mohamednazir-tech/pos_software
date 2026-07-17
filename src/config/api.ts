// Centralized API configuration
export const API_CONFIG = {
  BASE_URL: 'http://10.119.58.68:5000/api',
  TIMEOUT: 30000,
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH: '/auth/refresh',
      ME: '/auth/me',
    },
    MENU: '/menu',
    ORDERS: '/orders',
    STAFF: '/staff',
    KOT: {
      ORDERS: '/kot/orders',
      DASHBOARD: '/kot/dashboard',
    },
    REPORTS: {
      DAILY: '/reports/daily',
      WEEKLY: '/reports/weekly',
      MONTHLY: '/reports/monthly',
      CUSTOM: '/reports/custom',
      DAILY_SALES: '/reports/daily-sales',
    },
  },
} as const;

// Helper function to build full URLs
export const buildUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};
