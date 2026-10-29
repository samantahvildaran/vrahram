import {
  API_BASE_URL,
  USER_KEY,
  TOKEN_KEY,
  authHeaders,
  getAuthToken,
  isBrowser,
} from "@/api/client";
import type { ApiResponse, AuthUser, LoginResponse } from "@/types";

export function isAgencyContext(user: AuthUser | null | undefined): boolean {
  const roles = user?.roles ?? (user?.role ? [user.role] : []);
  return (
    roles.includes("agency") &&
    !roles.some((role) => ["super_admin", "admin", "support"].includes(role))
  );
}

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  let data: any = null;

  try {
    data = await res.json();
  } catch {
    return {
      success: false,
      message: "پاسخ نامعتبر از سرور دریافت شد.",
    };
  }

  if (typeof data?.success === "boolean") {
    return data;
  }

  if (!res.ok) {
    return {
      success: false,
      message: data?.message || "خطای سرور.",
      data: data?.data,
    };
  }

  return {
    success: true,
    message: data?.message || "عملیات موفق",
    data: data?.data || data,
  };
}

export const authApi = {
  login: async (
    username: string,
    password: string,
    rememberMe = false,
  ): Promise<ApiResponse<LoginResponse>> => {
    const res = await fetch(`${API_BASE_URL}/login/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        mobile: username,
        credential: password,
        rememberMe,
      }),
    });

    return parseResponse<LoginResponse>(res);
  },

  forgotPassword: async (
    mobile: string,
  ): Promise<
    ApiResponse<{
      test_code?: string;
      retry_after?: number;
      resend_at?: number;
      server_time?: number;
    }>
  > => {
    const res = await fetch(`${API_BASE_URL}/login/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ mobile }),
    });
    return parseResponse<{
      test_code?: string;
      retry_after?: number;
      resend_at?: number;
      server_time?: number;
    }>(res);
  },
  verifyResetOtp: async (
    mobile: string,
    otp: string,
  ): Promise<ApiResponse<{ reset_token: string }>> => {
    const res = await fetch(`${API_BASE_URL}/login/verify-reset-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ mobile, otp }),
    });
    return parseResponse<{ reset_token: string }>(res);
  },
  resetPassword: async (
    mobile: string,
    resetToken: string,
    password: string,
  ): Promise<ApiResponse<unknown>> => {
    const res = await fetch(`${API_BASE_URL}/login/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        mobile,
        reset_token: resetToken,
        password,
        password_confirmation: password,
      }),
    });
    return parseResponse<unknown>(res);
  },

  getMe: async (): Promise<ApiResponse<{ user: AuthUser }>> => {
    const token = getAuthToken();

    if (!token) {
      return {
        success: false,
        message: "احراز هویت نشده",
      };
    }

    const user = authApi.getUser();
    const context = isAgencyContext(user) ? "agency" : "admin";
    const res = await fetch(`${API_BASE_URL}/${context}/profile`, {
      method: "GET",
      headers: authHeaders(),
    });

    return parseResponse<{ user: AuthUser }>(res);
  },

  saveAuthToken: (token: string, rememberMe: boolean): void => {
    if (!isBrowser()) return;

    const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;

    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
    }

    const secure = window.location.protocol === "https:" ? "; Secure" : "";

    document.cookie = `auth_token=${encodeURIComponent(
      token,
    )}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
  },

  saveUser: (user: AuthUser, rememberMe: boolean): void => {
    if (!isBrowser()) return;

    const userData: AuthUser = {
      id: user.id,
      username: user.username,
      full_name: user.full_name || user.username,
      mobile: user.mobile || null,
      avatar_url: user.avatar_url || null,
      role: user.role || "user",
      is_super_admin: user.is_super_admin ?? false,
      roles: user.roles ?? [user.role],
      permissions: user.permissions ?? [],
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    const raw = JSON.stringify(userData);

    if (rememberMe) {
      localStorage.setItem(USER_KEY, raw);
      sessionStorage.removeItem(USER_KEY);
    } else {
      sessionStorage.setItem(USER_KEY, raw);
      localStorage.removeItem(USER_KEY);
    }
  },

  getUser: (): AuthUser | null => {
    if (!isBrowser()) return null;

    const raw =
      localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);

    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  logout: async (redirectTo: string = "/auth/login"): Promise<void> => {
    if (!isBrowser()) return;

    try {
      await fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        headers: authHeaders(),
      });
    } catch {
      // Local credentials must still be cleared when the server is unreachable.
    }

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    document.cookie = "auth_token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "auth-token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "user_name=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "user_mobile=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "is_admin=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "user=; path=/; max-age=0; SameSite=Lax";

    if (redirectTo) {
      window.location.href = redirectTo;
    }
  },

  handleLoginSuccess: (
    data: LoginResponse,
    rememberMe: boolean,
    redirectTo?: string,
  ): void => {
    if (!data?.token || !data?.user) {
      console.error("Invalid login data:", data);
      return;
    }

    authApi.saveAuthToken(data.token, rememberMe);
    authApi.saveUser(data.user, rememberMe);

    const isAgency = isAgencyContext(data.user);
    window.location.href =
      redirectTo || (isAgency ? "/agency/dashboard" : "/admin/dashboard");
  },
};

export const login = authApi.login;
export const forgotPassword = authApi.forgotPassword;
export const verifyResetOtp = authApi.verifyResetOtp;
export const resetPassword = authApi.resetPassword;
export const getAuthMe = authApi.getMe;
export const saveAuthToken = authApi.saveAuthToken;
export const saveUser = authApi.saveUser;
export const getUser = authApi.getUser;
export const logout = authApi.logout;
export const handleLoginSuccess = authApi.handleLoginSuccess;
export { authHeaders, getAuthToken };
