export const whoOptions = [
  "Solo",
  "Date",
  "Friends",
];

export const budgetOptions = [
  "Budget",
  "Mid",
  "Treat Night",
];

export const distanceOptions = [
  "Walking Distance",
  "Short Drive",
  "Anywhere",
];

export type FilterType = "who" | "budget" | "distance";

export interface Filter {
  type: FilterType;
  value: string;
}

