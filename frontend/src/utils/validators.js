export const isValidEmail = (value) => /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value);

export const isRequired = (value) => value !== undefined && value !== null && String(value).trim() !== '';

export const minLength = (value, len) => String(value || '').length >= len;

/**
 * Mirrors the backend's password policy exactly (validations/authValidation.js):
 * at least 8 characters, one lowercase, one uppercase, one number, one symbol.
 * Keeping these in sync avoids the confusing "works client-side, 400s on submit"
 * gap — the user sees the real requirement before they ever hit the API.
 */
export const isStrongPassword = (value) => {
  const v = String(value || '');
  return (
    v.length >= 8 && /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)
  );
};

export const passwordStrengthHint =
  'At least 8 characters, with an uppercase letter, a lowercase letter, a number, and a symbol.';

/**
 * Generic form validator. Pass a `rules` map of field -> array of
 * [validatorFn, errorMessage] tuples. Returns an errors object; empty = valid.
 *
 * Example:
 *   validateForm(values, {
 *     email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email']],
 *     password: [[isRequired, 'Password is required'], [(v) => minLength(v, 6), 'Min 6 characters']],
 *   })
 */
export const validateForm = (values, rules) => {
  const errors = {};
  Object.entries(rules).forEach(([field, validators]) => {
    for (const [validatorFn, message] of validators) {
      if (!validatorFn(values[field])) {
        errors[field] = message;
        break;
      }
    }
  });
  return errors;
};
