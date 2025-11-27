export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateName = (name: string): ValidationResult => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return { isValid: false, error: "Name is required" };
  }

  if (trimmedName.length < 2) {
    return { isValid: false, error: "Name must be at least 2 characters" };
  }

  if (trimmedName.length > 30) {
    return { isValid: false, error: "Name must be less than 30 characters" };
  }

  // Check for valid name characters (Unicode letters, numbers, spaces, hyphens, apostrophes)
  // This allows international characters like é, ñ, ü, etc., and numbers
  // const nameRegex = /^[\p{L}\p{N}\s'-]+$/u;
  // if (!nameRegex.test(trimmedName)) {
  //   return {
  //     isValid: false,
  //     error:
  //       "Name can only contain letters, numbers, spaces, hyphens, and apostrophes",
  //   };
  // }

  // Ensure name contains at least one letter or number character
  const hasLetterOrNumber = /[\p{L}\p{N}]/u.test(trimmedName);
  if (!hasLetterOrNumber) {
    return {
      isValid: false,
      error: "Name must contain at least one letter or number",
    };
  }

  // Prevent names that start or end with spaces, hyphens, or apostrophes
  if (/^[\s'-]|[\s'-]$/.test(trimmedName)) {
    return {
      isValid: false,
      error: "Name cannot start or end with spaces, hyphens, or apostrophes",
    };
  }

  // Prevent multiple consecutive spaces
  if (/\s{2,}/.test(trimmedName)) {
    return {
      isValid: false,
      error: "Name cannot contain multiple consecutive spaces",
    };
  }

  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  if (!email.trim()) {
    return { isValid: false, error: "Email is required" };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: "Please enter a valid email address" };
  }

  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password.trim()) {
    return { isValid: false, error: "Password is required" };
  }

  if (password.length < 6) {
    return { isValid: false, error: "Password must be at least 6 characters" };
  }

  if (password.length > 72) {
    return {
      isValid: false,
      error: "Password must be less than 72 characters",
    };
  }

  // Optional: Add more password strength requirements
  // const hasUpperCase = /[A-Z]/.test(password);
  // const hasLowerCase = /[a-z]/.test(password);
  // const hasNumber = /\d/.test(password);
  // const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return { isValid: true };
};

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (!confirmPassword.trim()) {
    return { isValid: false, error: "Please confirm your password" };
  }

  if (password !== confirmPassword) {
    return { isValid: false, error: "Passwords do not match" };
  }

  return { isValid: true };
};
