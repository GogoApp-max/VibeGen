/**
 * Input Validation Utilities
 * Validates and sanitizes user inputs to prevent abuse
 */

// Maximum lengths for inputs
export const INPUT_LIMITS = {
  LOCATION: 200, // Max location string length
  CATEGORY: 50, // Max category name length
  STYLE: 50, // Max style name length
  MAX_CATEGORIES: 5, // Max number of categories
  MAX_STYLES: 3, // Max number of styles
  MAX_SPOTS: 5, // Max number of spots
  MIN_SPOTS: 1, // Min number of spots
} as const;

/**
 * Validate location input
 */
export function validateLocation(location: string): {
  isValid: boolean;
  error?: string;
  sanitized?: string;
} {
  if (!location || typeof location !== "string") {
    return { isValid: false, error: "Location is required" };
  }

  const trimmed = location.trim();
  if (trimmed.length === 0) {
    return { isValid: false, error: "Location cannot be empty" };
  }

  if (trimmed.length > INPUT_LIMITS.LOCATION) {
    return {
      isValid: false,
      error: `Location must be less than ${INPUT_LIMITS.LOCATION} characters`,
    };
  }

  // Basic sanitization: remove potentially dangerous characters
  const sanitized = trimmed.replace(/[<>]/g, "");

  return { isValid: true, sanitized };
}

/**
 * Validate category input
 */
export function validateCategory(category: string): {
  isValid: boolean;
  error?: string;
  sanitized?: string;
} {
  if (!category || typeof category !== "string") {
    return { isValid: false, error: "Category is required" };
  }

  const trimmed = category.trim();
  if (trimmed.length === 0) {
    return { isValid: false, error: "Category cannot be empty" };
  }

  if (trimmed.length > INPUT_LIMITS.CATEGORY) {
    return {
      isValid: false,
      error: `Category must be less than ${INPUT_LIMITS.CATEGORY} characters`,
    };
  }

  // Sanitize: remove potentially dangerous characters
  const sanitized = trimmed.replace(/[<>{}[\]\\|`]/g, "");

  return { isValid: true, sanitized };
}

/**
 * Validate style input
 */
export function validateStyle(style: string): {
  isValid: boolean;
  error?: string;
  sanitized?: string;
} {
  if (!style || typeof style !== "string") {
    return { isValid: false, error: "Style is required" };
  }

  const trimmed = style.trim();
  if (trimmed.length === 0) {
    return { isValid: false, error: "Style cannot be empty" };
  }

  if (trimmed.length > INPUT_LIMITS.STYLE) {
    return {
      isValid: false,
      error: `Style must be less than ${INPUT_LIMITS.STYLE} characters`,
    };
  }

  // Sanitize: remove potentially dangerous characters
  const sanitized = trimmed.replace(/[<>{}[\]\\|`]/g, "");

  return { isValid: true, sanitized };
}

/**
 * Validate number of spots
 */
export function validateSpots(spots: number): {
  isValid: boolean;
  error?: string;
} {
  if (typeof spots !== "number" || isNaN(spots)) {
    return { isValid: false, error: "Number of spots must be a valid number" };
  }

  if (spots < INPUT_LIMITS.MIN_SPOTS) {
    return {
      isValid: false,
      error: `Minimum ${INPUT_LIMITS.MIN_SPOTS} spot required`,
    };
  }

  if (spots > INPUT_LIMITS.MAX_SPOTS) {
    return {
      isValid: false,
      error: `Maximum ${INPUT_LIMITS.MAX_SPOTS} spots allowed`,
    };
  }

  return { isValid: true };
}

/**
 * Validate categories array
 */
export function validateCategories(categories: string[]): {
  isValid: boolean;
  error?: string;
} {
  if (!Array.isArray(categories)) {
    return { isValid: false, error: "Categories must be an array" };
  }

  if (categories.length > INPUT_LIMITS.MAX_CATEGORIES) {
    return {
      isValid: false,
      error: `Maximum ${INPUT_LIMITS.MAX_CATEGORIES} categories allowed`,
    };
  }

  // Validate each category
  for (const category of categories) {
    const validation = validateCategory(category);
    if (!validation.isValid) {
      return validation;
    }
  }

  return { isValid: true };
}

/**
 * Validate styles array
 */
export function validateStyles(styles: string[]): {
  isValid: boolean;
  error?: string;
} {
  if (!Array.isArray(styles)) {
    return { isValid: false, error: "Styles must be an array" };
  }

  if (styles.length > INPUT_LIMITS.MAX_STYLES) {
    return {
      isValid: false,
      error: `Maximum ${INPUT_LIMITS.MAX_STYLES} styles allowed`,
    };
  }

  // Validate each style
  for (const style of styles) {
    const validation = validateStyle(style);
    if (!validation.isValid) {
      return validation;
    }
  }

  return { isValid: true };
}

/**
 * Sanitize error message for user display
 * Removes sensitive information and technical details
 */
export function sanitizeErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message;

    // Don't expose API keys or internal errors
    if (
      message.includes("API key") ||
      message.includes("401") ||
      message.includes("403") ||
      message.includes("429")
    ) {
      return "Service temporarily unavailable. Please try again later.";
    }

    // Don't expose network errors details
    if (message.includes("fetch") || message.includes("network")) {
      return "Network error. Please check your connection and try again.";
    }

    // Return sanitized message (limit length)
    return message.length > 200 ? message.substring(0, 200) + "..." : message;
  }

  return "An unexpected error occurred. Please try again.";
}

