/** Matches employee ARG usernames (e.g. ARG100) or valid email addresses per newBackend. */
export const EMPLOYEE_USERNAME_REGEX = /^ARG\d{3,}$/i;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const OTP_CODE_REGEX = /^\d{6}$/;
export const PHONE_REGEX = /^[+]?[\d\s-]{10,15}$/;

export function isValidIdentifier(value: string): boolean {
  const trimmed = value.trim();
  return EMAIL_REGEX.test(trimmed) || EMPLOYEE_USERNAME_REGEX.test(trimmed);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone.trim());
}

export function isValidOtpCode(code: string): boolean {
  return OTP_CODE_REGEX.test(code.trim());
}
