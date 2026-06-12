export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

export function validateName(name: string): string | null {
  if (name.length < 20) return 'Name must be at least 20 characters';
  if (name.length > 60) return 'Name must be at most 60 characters';
  return null;
}

export function validateAddress(address: string): string | null {
  if (address.length > 400) return 'Address must be at most 400 characters';
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8 || password.length > 16) {
    return 'Password must be 8-16 characters with one uppercase letter and one special character';
  }
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must be 8-16 characters with one uppercase letter and one special character';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Invalid email address';
  return null;
}

export function validateUserForm(data: {
  name: string;
  email: string;
  password: string;
  address: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const nameError = validateName(data.name);
  const emailError = validateEmail(data.email);
  const passwordError = validatePassword(data.password);
  const addressError = validateAddress(data.address);

  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  if (addressError) errors.address = addressError;

  return errors;
}
