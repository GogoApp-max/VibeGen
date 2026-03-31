export interface StopType {
  id: string;
  label: string;
  icon: string;
  category: "food" | "drinks" | "activity" | "outdoor";
}

export const STOP_TYPES: StopType[] = [
  // Food
  { id: "cafe", label: "Cafe", icon: "cafe-outline", category: "food" },
  { id: "brunch", label: "Brunch", icon: "sunny-outline", category: "food" },
  { id: "lunch", label: "Lunch", icon: "restaurant-outline", category: "food" },
  { id: "dinner", label: "Dinner", icon: "restaurant-outline", category: "food" },
  { id: "fine-dining", label: "Fine Dining", icon: "star-outline", category: "food" },
  { id: "ramen", label: "Ramen", icon: "flame-outline", category: "food" },
  { id: "dessert", label: "Dessert", icon: "ice-cream-outline", category: "food" },
  { id: "market", label: "Market", icon: "storefront-outline", category: "food" },
  // Drinks
  { id: "bar", label: "Bar", icon: "beer-outline", category: "drinks" },
  { id: "cocktail-bar", label: "Cocktail Bar", icon: "color-wand-outline", category: "drinks" },
  { id: "wine-bar", label: "Wine Bar", icon: "wine-outline", category: "drinks" },
  { id: "rooftop-bar", label: "Rooftop Bar", icon: "telescope-outline", category: "drinks" },
  // Activity
  { id: "arcade", label: "Arcade", icon: "game-controller-outline", category: "activity" },
  { id: "karaoke", label: "Karaoke", icon: "musical-notes-outline", category: "activity" },
  { id: "cinema", label: "Cinema", icon: "film-outline", category: "activity" },
  { id: "gallery", label: "Gallery", icon: "image-outline", category: "activity" },
  { id: "cooking-class", label: "Cooking Class", icon: "flame-outline", category: "activity" },
  { id: "spa", label: "Spa", icon: "flower-outline", category: "activity" },
  { id: "shopping", label: "Shopping", icon: "bag-outline", category: "activity" },
  { id: "bowling", label: "Bowling", icon: "ellipse-outline", category: "activity" },
  // Outdoor
  { id: "park", label: "Park", icon: "leaf-outline", category: "outdoor" },
  { id: "picnic", label: "Picnic", icon: "basket-outline", category: "outdoor" },
  { id: "night-view", label: "Night View", icon: "moon-outline", category: "outdoor" },
  { id: "river-walk", label: "River Walk", icon: "water-outline", category: "outdoor" },
];

export const STOP_CATEGORIES: { id: StopType["category"]; label: string }[] = [
  { id: "food", label: "Food" },
  { id: "drinks", label: "Drinks" },
  { id: "activity", label: "Activity" },
  { id: "outdoor", label: "Outdoor" },
];

export function getStopType(id: string): StopType | undefined {
  return STOP_TYPES.find((s) => s.id === id);
}
