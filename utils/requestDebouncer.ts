/**
 * Request Debouncer Utility
 * Prevents rapid-fire API calls by debouncing requests
 */

interface DebounceEntry {
  timeoutId: ReturnType<typeof setTimeout> | null;
  lastCallTime: number;
}

const debounceMap = new Map<string, DebounceEntry>();

/**
 * Debounce a function call
 * @param key - Unique key for this debounce group
 * @param fn - Function to debounce
 * @param delayMs - Delay in milliseconds (default: 1000ms)
 * @returns Promise that resolves when the function is called
 */
export function debounceRequest<T>(
  key: string,
  fn: () => Promise<T>,
  delayMs: number = 1000
): Promise<T> {
  return new Promise((resolve, reject) => {
    const entry = debounceMap.get(key);

    // If there's an existing timeout, clear it
    if (entry?.timeoutId) {
      clearTimeout(entry.timeoutId);
    }

    // Check if last call was too recent (hard limit: 500ms minimum)
    const now = Date.now();
    const minDelay = 500;
    if (entry && now - entry.lastCallTime < minDelay) {
      // Too soon, reject immediately
      reject(
        new Error(
          `Request rate too high. Please wait ${Math.ceil((minDelay - (now - entry.lastCallTime)) / 1000)} second(s).`
        )
      );
      return;
    }

    // Set up new timeout
    const timeoutId = setTimeout(async () => {
      try {
        const result = await fn();
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        // Clean up
        debounceMap.delete(key);
      }
    }, delayMs);

    debounceMap.set(key, {
      timeoutId,
      lastCallTime: now,
    });
  });
}

/**
 * Cancel a debounced request
 */
export function cancelDebounce(key: string): void {
  const entry = debounceMap.get(key);
  if (entry?.timeoutId) {
    clearTimeout(entry.timeoutId);
    debounceMap.delete(key);
  }
}

/**
 * Clear all debounce entries (useful for cleanup)
 */
export function clearAllDebounces(): void {
  debounceMap.forEach((entry) => {
    if (entry.timeoutId) {
      clearTimeout(entry.timeoutId);
    }
  });
  debounceMap.clear();
}

