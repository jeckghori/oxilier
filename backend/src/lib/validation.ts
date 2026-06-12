export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

export const nameSchema = {
  min: 20,
  max: 60,
  message: 'Name must be between 20 and 60 characters',
};

export const addressSchema = {
  max: 400,
  message: 'Address must be at most 400 characters',
};

export const passwordSchema = {
  min: 8,
  max: 16,
  regex: PASSWORD_REGEX,
  message:
    'Password must be 8-16 characters and include at least one uppercase letter and one special character',
};

export const emailSchema = {
  message: 'Invalid email address',
};

export function validateName(name: string): string | null {
  if (name.length < nameSchema.min || name.length > nameSchema.max) {
    return nameSchema.message;
  }
  return null;
}

export function validateAddress(address: string): string | null {
  if (address.length > addressSchema.max) {
    return addressSchema.message;
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < passwordSchema.min || password.length > passwordSchema.max) {
    return passwordSchema.message;
  }
  if (!passwordSchema.regex.test(password)) {
    return passwordSchema.message;
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return emailSchema.message;
  }
  return null;
}

export function validateUserFields(data: {
  name: string;
  email: string;
  password: string;
  address: string;
}): string | null {
  return (
    validateName(data.name) ||
    validateEmail(data.email) ||
    validatePassword(data.password) ||
    validateAddress(data.address)
  );
}
