import { CategorySection } from "@/components/discover/CategorySection";
import { GenerateButton } from "@/components/discover/GenerateButton";
import { MapSection } from "@/components/discover/MapSection";
import { SpotsSelector } from "@/components/discover/SpotsSelector";
import { StyleSection } from "@/components/discover/StyleSection";
import { styles } from "@/constants/discover";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

export default function Discover() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Restaurant",
  ]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([
    "SNS Popular",
    "Family-Friendly",
  ]);
  const [numberOfSpots, setNumberOfSpots] = useState(3);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customStyles, setCustomStyles] = useState<string[]>([]);
  const [customStyleInput, setCustomStyleInput] = useState("");

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        return prev.filter((c) => c !== category);
      } else {
        // Limit to 5 categories
        if (prev.length >= 5) {
          return prev;
        }
        return [...prev, category];
      }
    });
  };

  const toggleStyle = (style: string) => {
    setSelectedStyles((prev) => {
      if (prev.includes(style)) {
        return prev.filter((s) => s !== style);
      } else {
        // Limit to 3 styles (including custom styles)
        if (prev.length >= 3) {
          return prev;
        }
        return [...prev, style];
      }
    });
  };

  const addCustomStyle = () => {
    const trimmedInput = customStyleInput.trim();
    if (
      trimmedInput &&
      !customStyles.includes(trimmedInput) &&
      !styles.includes(trimmedInput) &&
      customStyles.length < 10
    ) {
      setCustomStyles((prev) => [...prev, trimmedInput]);
      setCustomStyleInput("");
    }
  };

  const removeCustomStyle = (styleToRemove: string) => {
    setCustomStyles((prev) => prev.filter((s) => s !== styleToRemove));
    setSelectedStyles((prev) => prev.filter((s) => s !== styleToRemove));
  };

  const handleSpotSelect = (num: number) => {
    setNumberOfSpots(num);
  };

  // Auto-update spots when categories change - spots auto-set to category count
  // but user can increase it up to 5
  useEffect(() => {
    const categoryCount = selectedCategories.length;
    if (categoryCount > 0) {
      // Automatically set spots to match category count (capped at 5)
      // Only update if current spots is less than category count
      const minSpots = Math.min(categoryCount, 5);
      if (numberOfSpots < minSpots) {
        setNumberOfSpots(minSpots);
      }
    } else {
      // If no categories selected, reset to 1
      setNumberOfSpots(1);
    }
  }, [selectedCategories]);

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate API call
    setTimeout(() => {
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <View className="flex-1 bg-white">
      <MapSection />
      {isGenerating && (
        <View className="absolute inset-0 z-10 items-center justify-center bg-white/95">
          <ActivityIndicator size="large" color="#FFB347" className="mb-4" />
          <Text className="text-base font-semibold text-gray-900 mb-1">
            Generating Your Vibe
          </Text>
          <Text className="text-sm text-gray-500 text-center">
            AI is exploring the best Vibe for you
          </Text>
        </View>
      )}

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-6">
          <Text className="text-3xl font-bold text-black mb-8">
            What's your Vibe?
          </Text>

          <CategorySection
            selectedCategories={selectedCategories}
            onToggleCategory={toggleCategory}
          />

          <StyleSection
            selectedStyles={selectedStyles}
            customStyles={customStyles}
            customStyleInput={customStyleInput}
            onToggleStyle={toggleStyle}
            onAddCustomStyle={addCustomStyle}
            onRemoveCustomStyle={removeCustomStyle}
            onCustomStyleInputChange={setCustomStyleInput}
          />

          <SpotsSelector
            numberOfSpots={numberOfSpots}
            minSpots={selectedCategories.length}
            onSpotSelect={handleSpotSelect}
          />
        </View>
      </ScrollView>

      <GenerateButton isGenerating={isGenerating} onGenerate={handleGenerate} />
    </View>
  );
}
