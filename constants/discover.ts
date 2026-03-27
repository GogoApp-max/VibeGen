export interface Scenario {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  image?: number;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "first-date",
    label: "First Date",
    subtitle: "Low pressure, high vibe",
    icon: "sparkles-outline",
    image: require("@/assets/images/scenario-first-date.png"),
  },
  {
    id: "late-night",
    label: "Late Night",
    subtitle: "Cocktails & conversation",
    icon: "moon-outline",
    image: require("@/assets/images/late-night.png"),
  },
  {
    id: "rainy-date",
    label: "Rainy Date",
    subtitle: "Cozy indoor hideouts",
    icon: "rainy-outline",
    image: require("@/assets/images/rainy-date.png"),
  },
  {
    id: "special-day",
    label: "Special Day",
    subtitle: "Impressive & memorable",
    icon: "gift-outline",
    image: require("@/assets/images/special-day.png"),
  },
  {
    id: "casual",
    label: "Casual Date",
    subtitle: "Easy & effortless",
    icon: "cafe-outline",
    image: require("@/assets/images/calsual-date.png"),
  },
  {
    id: "anniversary",
    label: "Anniversary",
    subtitle: "Celebrate your love",
    icon: "heart-outline",
    image: require("@/assets/images/anniversary.png"),
  },
  {
    id: "make-together",
    label: "Make Together",
    subtitle: "Craft, cook & create",
    icon: "color-palette-outline",
    image: require("@/assets/images/make-together.png"),
  },
];

export const NEIGHBORHOODS = [
  "Shibuya",
  "Shinjuku",
  "Ginza",
  "Roppongi",
  "Ebisu",
  "Omotesando",
];

export interface Budget {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  yen: string;
}

export const BUDGETS: Budget[] = [
  {
    id: "budget",
    label: "Budget",
    subtitle: "Cozy cafes & hidden gems",
    icon: "cafe-outline",
    yen: "¥",
  },
  {
    id: "mid-range",
    label: "Mid-Range",
    subtitle: "Nice dinner & trendy bars",
    icon: "restaurant-outline",
    yen: "¥¥",
  },
  {
    id: "treat-night",
    label: "Treat Night",
    subtitle: "Fine dining & cocktails",
    icon: "wine-outline",
    yen: "¥¥¥",
  },
];

export const categories = [
  "Dining",
  "Coffee",
  "Nightlife",
  "Local Shops",
  "Experiences",
  "Nature",
  "Culture",
  "Beaches",
  "Parks",
  "Stays",
  "Wellness",
  "Fitness",
];

export const styles = [
  "Chill & Cozy",
  "Lively",
  "Romantic",
  "Classy",
  "Hidden Gem",
  "Dreamy",
  "Vintage",
  "Energetic",
  "Serene",
  "Intimate",
  "Playful",
  "Mysterious",
  "Artsy",
];
