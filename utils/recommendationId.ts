/**
 * Generate a unique ID for a recommendation based on its content
 * Uses name + address to create a consistent identifier
 */

/**
 * Simple hash function to convert string to numeric hash
 */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  // Convert to positive hex string
  return Math.abs(hash).toString(16);
}

/**
 * Generate a unique ID for a recommendation
 * Uses name and address to create a consistent identifier
 */
export function generateRecommendationId(
  name: string,
  address: string
): string {
  // Normalize inputs (trim, lowercase for consistency)
  const normalizedName = (name || "").trim().toLowerCase();
  const normalizedAddress = (address || "").trim().toLowerCase();

  // Combine name and address
  const combined = `${normalizedName}|${normalizedAddress}`;

  // Generate hash
  const hash = simpleHash(combined);

  // Return ID with prefix
  return `rec-${hash}`;
}
