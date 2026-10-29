const configuredApi =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const API = configuredApi.replace(/\/api\/v1\/?$/, "/api");

export const API_ORIGIN = new URL(API, window.location.origin).origin;

export const TOKEN = "vrahram_customer_token";

const persian = /[\u0600-\u06FF]/;

export const assetUrl = (value: string) => {
  try {
    const parsed = new URL(value, window.location.origin);

    return parsed.pathname.startsWith("/storage/") ||
      parsed.pathname.startsWith("/api/")
      ? `${API_ORIGIN}${parsed.pathname}${parsed.search}`
      : value;
  } catch {
    return value;
  }
};

export class ApiError extends Error {
  constructor(message: string, public readonly fields: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(localStorage.getItem(TOKEN)
          ? {
              Authorization: `Bearer ${localStorage.getItem(TOKEN)}`,
            }
          : {}),
        ...(init?.headers ?? {}),
      },
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        typeof payload?.message === "string" && persian.test(payload.message)
          ? payload.message
          : "درخواست قابل انجام نیست. لطفاً دوباره تلاش کنید.";

      throw new ApiError(message, payload?.errors || {});
    }

    return payload?.data as T;
  } catch (error) {
    if (error instanceof ApiError || (error instanceof Error && persian.test(error.message))) {
      throw error;
    }

    throw new Error("ارتباط با سرور برقرار نشد.");
  }
}
