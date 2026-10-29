const SERVER_ERROR_MAP: Record<string, string> = {
  "Unauthorized": "دسترسی غیرمجاز. لطفاً دوباره وارد شوید.",
  "Forbidden": "شما اجازه دسترسی به این بخش را ندارید.",
  "Not Found": "اطلاعات مورد نظر یافت نشد.",
  "Validation failed": "اطلاعات وارد شده صحیح نیست.",
  "Internal server error": "خطای داخلی سرور. لطفاً بعداً تلاش کنید.",
  "Service unavailable": "سرویس موقتاً در دسترس نیست.",
  "Network Error": "خطای شبکه. اتصال اینترنت را بررسی کنید.",
  "Request failed": "ارتباط با سرور برقرار نشد.",
};

export function toFarsiError(
  error: any,
  fallback = "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
): string {
  const serverMsg: string =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "";

  if (!serverMsg) return fallback;
  if (/[؀-ۿ]/.test(serverMsg)) return serverMsg;

  for (const [en, fa] of Object.entries(SERVER_ERROR_MAP)) {
    if (serverMsg.toLowerCase().includes(en.toLowerCase())) return fa;
  }

  return fallback;
}
