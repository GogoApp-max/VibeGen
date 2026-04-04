export interface DateTemplate {
  id: string;
  title: string;
  mood: string;
  imageUri: string;
  stops: string[]; // stop type ids from stopTypes.ts
}

export const DATE_TEMPLATES: DateTemplate[] = [
  {
    id: "classic-night-out",
    title: "Classic Night Out",
    mood: "Timeless",
    imageUri:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=80",
    stops: ["cafe", "dinner", "bar"],
  },
  {
    id: "romantic-evening",
    title: "Romantic Evening",
    mood: "Dreamy",
    imageUri:
      "https://images.unsplash.com/photo-1474552226712-ac0f0961a954?w=800&q=80",
    stops: ["picnic", "dessert", "night-view"],
  },
  {
    id: "culture-day",
    title: "Culture Day",
    mood: "Thoughtful",
    imageUri:
      "https://images.unsplash.com/photo-1578321272176-b7bbc0679853?w=800&q=80",
    stops: ["brunch", "gallery", "cocktail-bar"],
  },
  {
    id: "fun-night",
    title: "Fun Night",
    mood: "Energetic",
    imageUri:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80",
    stops: ["arcade", "ramen", "karaoke"],
  },
  {
    id: "foodie-date",
    title: "Foodie Date",
    mood: "Adventurous",
    imageUri:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80",
    stops: ["market", "cooking-class", "wine-bar"],
  },
  {
    id: "easy-date",
    title: "Easy Date",
    mood: "Low-stress",
    imageUri:
      "https://images.unsplash.com/photo-1555529771-7888783a18d3?w=800&q=80",
    stops: ["shopping", "dinner", "cinema"],
  },
  {
    id: "indulgent-night",
    title: "Indulgent Night",
    mood: "Luxurious",
    imageUri:
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    stops: ["spa", "fine-dining", "rooftop-bar"],
  },
  {
    id: "daytime-chill",
    title: "Daytime Chill",
    mood: "Relaxed",
    imageUri:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80",
    stops: ["cafe", "park", "lunch"],
  },
];
