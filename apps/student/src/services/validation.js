/** Each rule returns the error's translation key, or null. The backend must repeat these checks. */
export const PASSWORD_MIN = 8;

export const checkEmail = (value) => {
  if (!value.trim()) return 'emailMissing';
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? null : 'emailInvalid';
};
export const required = (error) => (value) => (value.trim() ? null : error);
export const checkName = required('nameMissing');
export const checkPassword = (value) => (value ? null : 'passwordMissing');
export const checkNewPassword = (value) => checkPassword(value) ?? (value.length >= PASSWORD_MIN ? null : 'passwordShort');
