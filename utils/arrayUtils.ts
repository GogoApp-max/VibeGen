/**
 * Splits an array into multiple rows
 * @param items - Array to split
 * @param rows - Number of rows to split into (default: 3)
 * @returns Array of arrays, each representing a row
 */
export const splitIntoRows = <T>(items: T[], rows: number = 3): T[][] => {
  const itemsPerRow = Math.ceil(items.length / rows);
  const result: T[][] = [];
  for (let i = 0; i < rows; i++) {
    result.push(items.slice(i * itemsPerRow, (i + 1) * itemsPerRow));
  }
  return result;
};
