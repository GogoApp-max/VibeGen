import { CategorySection } from "@/components/discover/CategorySection";
import { GenerateButton } from "@/components/discover/GenerateButton";
import { MapSection } from "@/components/discover/MapSection";
import { SpotsSelector } from "@/components/discover/SpotsSelector";
import { StyleSection } from "@/components/discover/StyleSection";
import { categories, styles } from "@/constants/discover";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import {
  removeCustomCategory as deleteCustomCategory,
  removeCustomStyle as deleteCustomStyle,
  getCustomCategories,
  getCustomStyles,
  addCustomCategory as saveCustomCategory,
  addCustomStyle as saveCustomStyle,
} from "@/services/customPreferences";
import { generateVibeRecommendations } from "@/services/gemini";
import { getSavedItems } from "@/services/savedItems";
import {
  getExcludedPlacesFromHistory,
  saveSearchHistory,
} from "@/services/searchHistory";
import {
  checkMonthlyRequestLimit,
  incrementMonthlyRequestCount,
} from "@/utils/monthlyRequestTracker";
import { checkRateLimit } from "@/utils/rateLimiter";
import { debounceRequest } from "@/utils/requestDebouncer";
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
  View,
} from "react-native";

export default function Discover() {
  const router = useRouter();
  const { user } = useAuth();
  const { isPro, subscriptionTier } = useRevenueCat();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [numberOfSpots, setNumberOfSpots] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customStyles, setCustomStyles] = useState<string[]>([]);
  const [customStyleInput, setCustomStyleInput] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [location, setLocation] = useState("");
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  // Load custom categories and styles when user is available
  useEffect(() => {
    const loadCustomPreferences = async () => {
      if (!user) {
        // Clear custom preferences if user logs out
        setCustomCategories([]);
        setCustomStyles([]);
        return;
      }
      try {
        // Load custom categories
        const categories = await getCustomCategories(user.id);
        setCustomCategories(categories);

        // Load custom styles
        const styles = await getCustomStyles(user.id);
        setCustomStyles(styles);
      } catch (error) {
        console.error("Failed to load custom preferences:", error);
      } finally {
      }
    };

    loadCustomPreferences();
  }, [user]);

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

  const addCustomStyle = async () => {
    const trimmedInput = customStyleInput.trim();
    if (
      trimmedInput &&
      !customStyles.includes(trimmedInput) &&
      !styles.includes(trimmedInput) &&
      customStyles.length < 10
    ) {
      // Update local state immediately for better UX
      setCustomStyles((prev) => [...prev, trimmedInput]);
      setCustomStyleInput("");

      // Save to database (only if user is logged in)
      if (user) {
        try {
          await saveCustomStyle(user.id, trimmedInput);
        } catch (error) {
          console.error("Failed to save custom style:", error);
          // Revert local state if save fails
          setCustomStyles((prev) => prev.filter((s) => s !== trimmedInput));
          Alert.alert(
            "Error",
            "Failed to save custom style. Please try again."
          );
        }
      }
    }
  };

  const removeCustomStyle = async (styleToRemove: string) => {
    // Update local state immediately
    setCustomStyles((prev) => prev.filter((s) => s !== styleToRemove));
    setSelectedStyles((prev) => prev.filter((s) => s !== styleToRemove));

    // Delete from database (only if user is logged in)
    if (user) {
      try {
        await deleteCustomStyle(user.id, styleToRemove);
      } catch (error) {
        console.error("Failed to delete custom style:", error);
        // Could reload from database here if needed
      }
    }
  };

  const addCustomCategory = async () => {
    const trimmedInput = customCategoryInput.trim();
    if (
      trimmedInput &&
      !customCategories.includes(trimmedInput) &&
      !categories.includes(trimmedInput) &&
      customCategories.length < 5
    ) {
      // Update local state immediately for better UX
      setCustomCategories((prev) => [...prev, trimmedInput]);
      setCustomCategoryInput("");

      // Save to database (only if user is logged in)
      if (user) {
        try {
          await saveCustomCategory(user.id, trimmedInput);
        } catch (error) {
          console.error("Failed to save custom category:", error);
          // Revert local state if save fails
          setCustomCategories((prev) => prev.filter((c) => c !== trimmedInput));
          Alert.alert(
            "Error",
            "Failed to save custom category. Please try again."
          );
        }
      }
    }
  };

  const removeCustomCategory = async (categoryToRemove: string) => {
    // Update local state immediately
    setCustomCategories((prev) => prev.filter((c) => c !== categoryToRemove));
    setSelectedCategories((prev) => prev.filter((c) => c !== categoryToRemove));

    // Delete from database (only if user is logged in)
    if (user) {
      try {
        await deleteCustomCategory(user.id, categoryToRemove);
      } catch (error) {
        console.error("Failed to delete custom category:", error);
        // Could reload from database here if needed
      }
    }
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
  }, [selectedCategories, numberOfSpots]);

  const handleGenerate = async () => {
    // Clear any previous rate limit errors
    setRateLimitError(null);

    // Check monthly request limit first
    const monthlyLimitCheck = await checkMonthlyRequestLimit(
      user?.id || null,
      subscriptionTier || "FREE"
    );
    if (!monthlyLimitCheck.allowed) {
      const resetDate = new Date(monthlyLimitCheck.resetAt);
      const resetDateStr = resetDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const resetTimeStr = resetDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });

      Alert.alert(
        "Monthly Request Limit Reached",
        `You've used all ${monthlyLimitCheck.limit} requests for this month. Your requests will reset on ${resetDateStr} at ${resetTimeStr}. Please upgrade your plan for more requests.`,
        [
          { text: "OK", style: "default" },
          {
            text: "View Plans",
            style: "default",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    // Check rate limit before proceeding
    const rateLimitCheck = await checkRateLimit(user?.id || null, isPro);
    if (!rateLimitCheck.allowed) {
      const resetDate = new Date(rateLimitCheck.resetAt);
      const timeUntilReset = Math.ceil(
        (rateLimitCheck.resetAt - Date.now()) / 1000 / 60
      );
      const limitType =
        rateLimitCheck.limitType === "minute" ? "minute" : "day";

      setRateLimitError(
        `Rate limit exceeded. You've reached your ${limitType}ly limit. Please try again in ${timeUntilReset} minute(s).`
      );
      Alert.alert(
        "Rate Limit Exceeded",
        `You've reached your ${limitType}ly API call limit (${rateLimitCheck.remaining} remaining). Please try again later.`
      );
      return;
    }

    // Debounce the request to prevent rapid-fire calls
    try {
      await debounceRequest(
        `generate_${user?.id || "anonymous"}`,
        async () => {
          await executeGenerate();
        },
        1000
      );
    } catch (error: any) {
      // Handle debounce errors (rate too high)
      if (error.message?.includes("rate too high")) {
        Alert.alert("Too Fast", error.message);
        return;
      }
      // Re-throw other errors
      throw error;
    }
  };

  const executeGenerate = async () => {
    setIsGenerating(true);

    try {
      // Get excluded items from multiple sources
      let excludedItems: { name: string; address: string }[] = [];

      if (user) {
        try {
          // 1. Get saved items to exclude
          const savedItems = await getSavedItems(user.id);
          const savedExclusions = savedItems
            .map((item) => ({
              name: item.recommendation.name,
              address: item.recommendation.address || "",
            }))
            .filter((item) => item.address); // Only include items with addresses

          // 2. Get places from search history to exclude (prevents repetitive results)
          const historyExclusions = await getExcludedPlacesFromHistory(
            user.id,
            7
          ); // Last 7 days

          // Combine both exclusion lists
          excludedItems = [...savedExclusions, ...historyExclusions];

          // Remove duplicates (same name and address)
          const uniqueExclusions = new Map<
            string,
            { name: string; address: string }
          >();
          excludedItems.forEach((item) => {
            const key = `${item.name.toLowerCase()}|${item.address.toLowerCase()}`;
            if (!uniqueExclusions.has(key)) {
              uniqueExclusions.set(key, item);
            }
          });
          excludedItems = Array.from(uniqueExclusions.values());
        } catch (error) {
          console.warn("Failed to fetch excluded items:", error);
          // Continue without exclusion if fetch fails
        }
      }

      // Call Gemini API to generate recommendations
      const recommendations = await generateVibeRecommendations(
        selectedCategories,
        selectedStyles,
        numberOfSpots,
        location,
        excludedItems.length > 0 ? excludedItems : undefined
      );

      // Increment monthly request count after successful generation
      try {
        await incrementMonthlyRequestCount(user?.id || null);
      } catch (error) {
        console.warn("Failed to increment monthly request count:", error);
        // Don't block the user if increment fails
      }

      // Save search to history (for future exclusion)
      if (user && recommendations.length > 0) {
        try {
          const shownPlaces = recommendations.map((rec) => ({
            name: rec.name,
            address: rec.address || "",
          }));

          await saveSearchHistory(
            user.id,
            selectedCategories,
            selectedStyles,
            location,
            numberOfSpots,
            shownPlaces
          );
        } catch (error) {
          console.warn("Failed to save search history:", error);
          // Don't block the user if history save fails
        }
      }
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
      // Error messages are already sanitized in the service layer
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
      {rateLimitError && (
        <View className="absolute top-4 left-4 right-4 z-20 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <Text className="text-yellow-800 text-sm">{rateLimitError}</Text>
        </View>
      )}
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
          contentContainerStyle={{ paddingBottom: 50 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="px-4 pt-6">
            <Text className="text-3xl font-bold text-black mb-8">
              What&apos;s your Vibe?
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <GenerateButton isGenerating={isGenerating} onGenerate={handleGenerate} />
    </View>
  );
}
