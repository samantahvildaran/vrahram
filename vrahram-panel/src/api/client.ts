import type { ApiResponse } from "@/types";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000/api";

export const TOKEN_KEY = "auth_token";
export const USER_KEY = "user";

export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getAuthToken(): string | null {
  if (!isBrowser()) return null;

  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function authHeaders(options?: {
  json?: boolean;
  acceptJson?: boolean;
}): Record<string, string> {
  const token = getAuthToken();

  const headers: Record<string, string> = {};

  if (options?.json !== false) {
    headers["Content-Type"] = "application/json";
  }

  if (options?.acceptJson !== false) {
    headers["Accept"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

export async function parseJsonResponse<T = unknown>(
  response: Response,
): Promise<T> {
  const text = await response.text();

  if (!text) {
    return {} as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    console.error("پاسخ غیر JSON از سرور:", text.slice(0, 500));
    throw new Error(`سرور پاسخ نامعتبر برگرداند (HTTP ${response.status})`);
  }
}

export async function requestJson<T = unknown>(
  endpoint: string,
  init?: RequestInit,
): Promise<{
  response: Response;
  data: T;
}> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, init);
  const data = await parseJsonResponse<T>(response);

  return {
    response,
    data,
  };
}

export async function requestText(
  endpoint: string,
  init?: RequestInit,
): Promise<string> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, init);

  if (!response.ok) {
    throw new Error(`خطای سرور: ${response.status}`);
  }

  return response.text();
}

export function normalizeApiResponse<T>(
  data: unknown,
  ok: boolean,
): ApiResponse<T> {
  const value = data as Partial<ApiResponse<T>>;

  if (typeof value?.success === "boolean") {
    return value as ApiResponse<T>;
  }

  return {
    success: ok,
    message: ok ? "عملیات موفق" : "خطای سرور",
    data: data as T,
  };
}

export async function apiRequestRaw<T = unknown>(
  endpoint: string,
  init?: RequestInit,
): Promise<ApiResponse<T>> {
  const { response, data } = await requestJson<unknown>(endpoint, init);
  const normalized = normalizeApiResponse<T>(data, response.ok);

  if (!response.ok) {
    throw new Error(normalized.message || `خطای سرور: ${response.status}`);
  }

  return normalized;
}

export async function apiRequestData<T = unknown>(
  endpoint: string,
  init?: RequestInit,
): Promise<T> {
  const result = await apiRequestRaw<T>(endpoint, init);

  if (result.success !== true) {
    throw new Error(result.message || "خطا در انجام عملیات");
  }

  return result.data as T;
}
