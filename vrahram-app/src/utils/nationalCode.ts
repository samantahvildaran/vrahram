import { digits } from "@/utils/digits";

/**
 * اعتبارسنجی کد ملی ۱۰ رقمی ایران با کنترل رقم بررسی.
 * ورودی می‌تواند شامل ارقام فارسی، عربی یا انگلیسی باشد.
 */
export function isValidIranianNationalCode(value: string): boolean {
  const nationalCode = digits(value);

  if (!/^\d{10}$/.test(nationalCode)) {
    return false;
  }

  if (/^(\d)\1{9}$/.test(nationalCode)) {
    return false;
  }

  const checkDigit = Number(nationalCode[9]);

  const sum = nationalCode
    .slice(0, 9)
    .split("")
    .reduce((total, digit, index) => total + Number(digit) * (10 - index), 0);

  const remainder = sum % 11;
  const expectedCheckDigit = remainder < 2 ? remainder : 11 - remainder;

  return checkDigit === expectedCheckDigit;
}
