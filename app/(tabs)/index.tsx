import { CategorySection } from "@/components/discover/CategorySection";
import { GenerateButton } from "@/components/discover/GenerateButton";
import { MapSection } from "@/components/discover/MapSection";
import { SpotsSelector } from "@/components/discover/SpotsSelector";
import { StyleSection } from "@/components/discover/StyleSection";
import { categories, styles } from "@/constants/discover";
import { useAuth } from "@/contexts/AuthContext";
import { GeminiModel, generateVibeRecommendations } from "@/services/gemini";
import { getSavedItems } from "@/services/savedItems";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Discover() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [numberOfSpots, setNumberOfSpots] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customStyles, setCustomStyles] = useState<string[]>([]);
  const [customStyleInput, setCustomStyleInput] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [location, setLocation] = useState("");
  const [selectedModel, setSelectedModel] = useState<GeminiModel>("pro");

  // Check location permission every time screen is focused
  useFocusEffect(
    useCallback(() => {
      const checkLocationPermission = async () => {
        try {
          const { status } = await Location.getForegroundPermissionsAsync();
          if (status !== "granted") {
            // Request permission if not granted
            const { status: newStatus } =
              await Location.requestForegroundPermissionsAsync();
            if (newStatus !== "granted") {
              console.warn("Location permission denied");
            }
          }
        } catch (error) {
          console.error("Error checking location permission:", error);
        }
      };

      checkLocationPermission();
    }, [])
  );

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

  const addCustomCategory = () => {
    const trimmedInput = customCategoryInput.trim();
    if (
      trimmedInput &&
      !customCategories.includes(trimmedInput) &&
      !categories.includes(trimmedInput) &&
      customCategories.length < 5
    ) {
      setCustomCategories((prev) => [...prev, trimmedInput]);
      setCustomCategoryInput("");
    }
  };

  const removeCustomCategory = (categoryToRemove: string) => {
    setCustomCategories((prev) => prev.filter((c) => c !== categoryToRemove));
    setSelectedCategories((prev) => prev.filter((c) => c !== categoryToRemove));
  };

  const handleSpotSelect = (num: number) => {
    setNumberOfSpots(num);
  };

  // Auto-update spots when categories change - spots auto-set to category count
  // but user can increase it up to 5
  // Note: This is optional behavior - only numberOfSpots is required
  useEffect(() => {
    const categoryCount = selectedCategories.length;
    if (categoryCount > 0) {
      // Automatically set spots to match category count (capped at 5)
      // Only update if current spots is less than category count
      const minSpots = Math.min(categoryCount, 5);
      if (numberOfSpots < minSpots) {
        setNumberOfSpots(minSpots);
      }
    }
    // Removed auto-reset to 1 when no categories - only spots is required
  }, [selectedCategories]);

  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      // Get saved items to exclude from recommendations
      let excludedItems: Array<{ name: string; address: string }> = [];
      if (user) {
        try {
          const savedItems = await getSavedItems(user.id);
          excludedItems = savedItems
            .map((item) => ({
              name: item.recommendation.name,
              address: item.recommendation.address || "",
            }))
            .filter((item) => item.address); // Only include items with addresses
        } catch (error) {
          console.warn("Failed to fetch saved items for exclusion:", error);
          // Continue without exclusion if fetch fails
        }
      }

      // Call Gemini API to generate recommendations
      const recommendations = await generateVibeRecommendations(
        selectedCategories,
        selectedStyles,
        numberOfSpots,
        location,
        selectedModel,
        excludedItems.length > 0 ? excludedItems : undefined
      );
      //Return mock data instead of calling API
      // const recommendations = [
      //   {
      //     name: "Shibuya Sky",
      //     vibeSummary:
      //       "A stunning rooftop observation deck offering panoramic views of Tokyo's skyline, perfect for capturing Instagram-worthy moments with friends and family.",
      //     address: "1-1-2 Shibuya, Shibuya City, Tokyo 150-0002, Japan",
      //     tags: ["SNS Popular", "Family-Friendly", "Scenic Views", "Modern"],
      //     category: "Attraction",
      //     images: [
      //       "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
      //       "https://images.unsplash.com/photo-1493514789931-683cb2d8921b?w=800",
      //       "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
      //     ],
      //     website: "https://www.shibuya-scramble-square.com/sky/",
      //     openHours: "Daily: 10:00 AM - 10:30 PM",
      //     phoneNumber: "+81-3-4221-4000",
      //   },
      //   {
      //     name: "Tsukiji Outer Market",
      //     vibeSummary:
      //       "A vibrant food market experience where you can sample fresh sushi, street food, and local delicacies while immersing yourself in Tokyo's culinary culture.",
      //     address: "4 Chome-16-2 Tsukiji, Chuo City, Tokyo 104-0045, Japan",
      //     tags: ["Foodie", "Local Experience", "Authentic", "Street Food"],
      //     category: "Market",
      //     images: [
      //       "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800",
      //       "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800",
      //       "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800",
      //     ],
      //     website: "https://www.tsukiji.or.jp/english/",
      //     openHours: "Daily: 5:00 AM - 2:00 PM",
      //     phoneNumber: "+81-3-3542-1111",
      //   },
      // ];

      // Navigate to results modal with parameters and recommendations
      router.push({
        pathname: "/results",
        params: {
          categories: JSON.stringify(selectedCategories),
          styles: JSON.stringify(selectedStyles),
          spots: numberOfSpots.toString(),
          location: location,
          recommendations: JSON.stringify(recommendations),
        },
      });
    } catch (error: any) {
      console.error("Failed to generate recommendations:", error);
      const errorMessage =
        error?.message ||
        "Failed to generate recommendations. Please try again.";
      Alert.alert("Error", errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <MapSection location={location} onLocationChange={setLocation} />
      {isGenerating && (
        <View className="absolute inset-0 z-10 items-center justify-center bg-white/95">
          <ActivityIndicator size="large" color="#FFB347" className="mb-4" />
          <Text className="text-base font-semibold text-gray-900">
            Generating Your Vibe
          </Text>
          <Text className="text-sm text-gray-500 text-center">
            AI is exploring the best Vibe for you
          </Text>
          <Text className="text-xs text-gray-400 text-center mt-4">
            This may take a few moments...
          </Text>
        </View>
      )}

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="px-4 pt-6">
            <Text className="text-3xl font-bold text-black mb-8">
              What's your Vibe?
            </Text>

            <SpotsSelector
              numberOfSpots={numberOfSpots}
              minSpots={selectedCategories.length}
              onSpotSelect={handleSpotSelect}
            />

            <CategorySection
              selectedCategories={selectedCategories}
              customCategories={customCategories}
              customCategoryInput={customCategoryInput}
              onToggleCategory={toggleCategory}
              onAddCustomCategory={addCustomCategory}
              onRemoveCustomCategory={removeCustomCategory}
              onCustomCategoryInputChange={setCustomCategoryInput}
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
            {/* AI Model Selection */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                AI Model Selection
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setSelectedModel("flash")}
                  className={`flex-1 rounded-xl border-2 p-4 ${
                    selectedModel === "flash"
                      ? "border-primary-orange bg-primary-orange/5"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <View className="flex-row items-center mb-2">
                    <Ionicons
                      name="flash"
                      size={20}
                      color={selectedModel === "flash" ? "#FFB347" : "#9CA3AF"}
                    />
                    <Text
                      className={`ml-2 font-semibold ${
                        selectedModel === "flash"
                          ? "text-primary-orange"
                          : "text-gray-600"
                      }`}
                    >
                      Gemini Flash
                    </Text>
                  </View>
                  <Text className="text-xs text-gray-500 leading-4">
                    Fast speed, quick results. Images may not be included.
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedModel("pro")}
                  className={`flex-1 rounded-xl border-2 p-4 ${
                    selectedModel === "pro"
                      ? "border-primary-orange bg-primary-orange/5"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <View className="flex-row items-center mb-2">
                    <Ionicons
                      name="star"
                      size={20}
                      color={selectedModel === "pro" ? "#FFB347" : "#9CA3AF"}
                    />
                    <Text
                      className={`ml-2 font-semibold ${
                        selectedModel === "pro"
                          ? "text-primary-orange"
                          : "text-gray-600"
                      }`}
                    >
                      Gemini Pro
                    </Text>
                  </View>
                  <Text className="text-xs text-gray-500 leading-4">
                    Higher quality, personalized recommendations
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <GenerateButton isGenerating={isGenerating} onGenerate={handleGenerate} />
    </View>
  );
}
