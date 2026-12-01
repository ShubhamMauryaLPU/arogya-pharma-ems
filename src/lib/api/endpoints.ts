export const BACKEND_ENDPOINTS = {
  EMPLOYEE_AUTH_CONTINUE: "/api/v1/auth/emp/continue",
  EMPLOYEE_AUTH_LOGIN: "/api/v1/auth/emp/login",
  AUTH_VERIFY_OTP: "/api/v1/auth/login/verify-otp",
  AUTH_REFRESH: "/api/v1/auth/refresh",
  AUTH_LOGOUT: "/api/v1/auth/logout",
  AUTH_ME: "/api/v1/auth/me",
  EMPLOYEES: "/api/v1/emp",
  MENUS: "/api/v1/menu",
  MENUS_PUBLIC: "/api/v1/menu/public",
  MENUS_PRIVATE: "/api/v1/menu/private",
  MENUS_CREATE: "/api/v1/menu",
} as const;
