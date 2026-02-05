import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { GeminiRecommendation } from "@/services/gemini";
import {
  isItemSaved,
  saveRecommendation,
  unsaveRecommendation,
} from "@/services/savedItems";
import { generateRecommendationId } from "@/utils/recommendationId";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Recommendation {
  id: string;
  name: string;
  description: string;
  distance: string;
  imageUrl: string;
  images: string[];
  isSaved: boolean;
  address?: string;
  tags?: string[];
  category?: string;
  website?: string;
  openHours?: string;
  phoneNumber?: string;
  // Vibe-specific fields
  perfectFor?: string[];
  bestTime?: string;
  atmosphere?: string;
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  moodBoosters?: string[];
  photoSpots?: string[];
  distanceFromLocation?: string;
  estimatedCost?: string;
}

export default function Results() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set()
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [selectedImageList, setSelectedImageList] = useState<string[]>([]);
  const [showBackConfirmation, setShowBackConfirmation] = useState(false);
  const [savingItems, setSavingItems] = useState<Set<string>>(new Set());
  const { user } = useAuth();
  const { subscriptionTier } = useRevenueCat();
  const imageScrollViewRef = useRef<ScrollView>(null);

  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  const scrollToImage = (index: number) => {
    if (imageScrollViewRef.current) {
      imageScrollViewRef.current.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    }
  };

  // Parse parameters
  const categories = params.categories
    ? JSON.parse(params.categories as string)
    : [];
  const styles = params.styles ? JSON.parse(params.styles as string) : [];
  const location = (params.location as string) || "All over the world";
  const activeFilters = params.filters
    ? JSON.parse(params.filters as string)
    : [];

  // Parse AI-generated recommendations from params
  const parseRecommendations = (): Recommendation[] => {
    if (params.recommendations) {
      try {
        const geminiRecs: GeminiRecommendation[] = JSON.parse(
          params.recommendations as string
        );

        // Convert Gemini format to app format
        return geminiRecs.map((rec, index) => {
          // Filter out blank, invalid, or placeholder URLs
          const validImages =
            rec.images && Array.isArray(rec.images)
              ? rec.images
                  .filter((url) => {
                    if (!url || typeof url !== "string") return false;
                    const trimmedUrl = url.trim();
                    // Filter out empty strings, placeholder text, and common invalid patterns
                    return (
                      trimmedUrl !== "" &&
                      !trimmedUrl.toLowerCase().includes("placeholder") &&
                      !trimmedUrl.toLowerCase().includes("blank") &&
                      !trimmedUrl.toLowerCase().includes("null") &&
                      !trimmedUrl.toLowerCase().includes("undefined") &&
                      (trimmedUrl.startsWith("http://") ||
                        trimmedUrl.startsWith("https://"))
                    );
                  })
                  .slice(0, 10) // Limit to max 10 images, but don't require 3
              : [];

          return {
            id: generateRecommendationId(rec.name, rec.address),
            name: rec.name,
            description: rec.vibeSummary,
            distance: rec.distanceFromLocation || "Nearby",
            imageUrl: validImages[0] || "",
            images: validImages,
            isSaved: false,
            address: rec.address,
            tags: rec.tags,
            category: rec.category,
            website: rec.website,
            openHours: rec.openHours,
            phoneNumber: rec.phoneNumber,
            // Vibe-specific fields
            perfectFor: rec.perfectFor,
            bestTime: rec.bestTime,
            atmosphere: rec.atmosphere,
            vibeMatch: rec.vibeMatch,
            whyThisVibe: rec.whyThisVibe,
            crowdLevel: rec.crowdLevel,
            moodBoosters: rec.moodBoosters,
            photoSpots: rec.photoSpots,
            distanceFromLocation: rec.distanceFromLocation,
            estimatedCost: rec.estimatedCost,
          };
        });
      } catch (error) {
        console.error("Failed to parse recommendations:", error);
      }
    }

    // Fallback to empty array if parsing fails
    return [];
  };

  const allRecommendations = parseRecommendations();
  const recommendations = allRecommendations;

  // Load saved items on mount (only for PRO users)
  useEffect(() => {
    if (user && subscriptionTier === "PRO" && allRecommendations.length > 0) {
      // Check which items are saved
      const checkSavedItems = async () => {
        const savedIds = new Set<string>();
        for (const rec of allRecommendations) {
          try {
            const saved = await isItemSaved(user.id, rec.id);
            if (saved) {
              savedIds.add(rec.id);
            }
          } catch {
            // Silently fail - item is not saved
          }
        }
        setSavedItems(savedIds);
      };
      checkSavedItems();
    }
  }, [user, subscriptionTier, allRecommendations]);

  const toggleSave = async (item: Recommendation) => {
    if (!user) {
      Alert.alert("Please sign in to save items");
      return;
    }

    // Block free users from saving items
    if (subscriptionTier === "FREE") {
      Alert.alert(
        "Pro Feature",
        "Saving items to your collection is available for Pro subscribers only. Upgrade to Pro to save unlimited recommendations!",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Upgrade to Pro",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    // Prevent multiple clicks
    if (savingItems.has(item.id)) {
      return;
    }

    const isCurrentlySaved = savedItems.has(item.id);

    // Optimistic update - update UI immediately
    setSavingItems((prev) => new Set(prev).add(item.id));
    setSavedItems((prev) => {
      const newSet = new Set(prev);
      if (isCurrentlySaved) {
        newSet.delete(item.id);
      } else {
        newSet.add(item.id);
      }
      return newSet;
    });

    try {
      if (isCurrentlySaved) {
        await unsaveRecommendation(user.id, item.id);
      } else {
        await saveRecommendation(user.id, item, subscriptionTier || "FREE");
      }
    } catch (error: any) {
      // Revert optimistic update on error
      setSavedItems((prev) => {
        const newSet = new Set(prev);
        if (isCurrentlySaved) {
          newSet.add(item.id);
        } else {
          newSet.delete(item.id);
        }
        return newSet;
      });
      const errorMessage = error?.message || "Failed to save item";
      Alert.alert("Error", errorMessage);
    } finally {
      setSavingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(item.id);
        return newSet;
      });
    }
  };

  const getCategoryStyleText = () => {
    if (categories.length > 0 && styles.length > 0) {
      return `${categories.join(", ")} & ${styles.join(", ")}`;
    } else if (categories.length > 0) {
      return categories.join(", ");
    } else if (styles.length > 0) {
      return styles.join(", ");
    }
    return " All Categories";
  };

  const renderRecommendationItem = (item: Recommendation, index: number) => {
    const isSaved = savedItems.has(item.id);

    const handleImageError = (imageUrl: string) => {
      setFailedImageUrls((prev) => new Set(prev).add(imageUrl));
    };

    const handleImagePress = (imageUrl: string, imageIndex: number) => {
      const validImages = item.images.filter(
        (url) => !failedImageUrls.has(url)
      );
      setSelectedImageList(validImages);
      setSelectedImage(imageUrl);
      setSelectedImageIndex(imageIndex);
      // Scroll to the selected image after a brief delay to ensure ScrollView is rendered
      setTimeout(() => {
        scrollToImage(imageIndex);
      }, 100);
    };

    // Filter out failed images
    const validImages = item.images.filter((url) => !failedImageUrls.has(url));

    return (
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: "/details",
            params: {
              recommendation: JSON.stringify(item),
            },
          })
        }
        key={item.id}
        activeOpacity={0.7}
      >
        <View className="bg-white mb-3 rounded-lg overflow-hidden" style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
          {/* Main Image */}
          {validImages && validImages.length > 0 && (
            <View className="relative">
              <Image
                source={{ uri: validImages[0] }}
                style={{
                  width: "100%",
                  height: 200,
                  backgroundColor: "#F5F5F5",
                }}
                contentFit="cover"
                transition={200}
                onError={() => handleImageError(validImages[0])}
              />
              {/* Vibe Match - Above Image */}
              {item.vibeMatch !== undefined && item.vibeMatch !== null && (
                <View className="absolute top-3 left-3 bg-white/95 rounded-full px-3 py-1.5 flex-row items-center">
                  <Ionicons name="star" size={16} color="#1A73E8" />
                  <Text className="text-sm text-gray-700 ml-1.5 font-medium">
                    {item.vibeMatch}% match
                  </Text>
                </View>
              )}
            </View>
          )}

          <View className="p-4">
            {/* Header Row */}
            <View className="flex-row items-start justify-between mb-2">
              <View className="flex-1 mr-2">
                <Text className="text-lg font-medium text-gray-900 mb-1" numberOfLines={2}>
                  {item.name}
                </Text>
                {item.category && (
                  <Text className="text-xs text-gray-500 mb-2">
                    {item.category}
                  </Text>
                )}
              </View>
              {subscriptionTier === "PRO" ? (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleSave(item);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={isSaved ? "bookmark" : "bookmark-outline"}
                    size={22}
                    color={isSaved ? "#1A73E8" : "#5F6368"}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleSave(item);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    color="#9AA0A6"
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Description */}
            <Text className="text-sm text-gray-700 mb-3 leading-5" numberOfLines={2}>
              {item.description}
            </Text>

            {/* Quick Info Row */}
            <View className="flex-row items-center gap-4 mb-3">
              {item.distanceFromLocation && (
                <View className="flex-row items-center">
                  <Ionicons name="location-outline" size={14} color="#5F6368" />
                  <Text className="text-xs text-gray-600 ml-1">
                    {item.distanceFromLocation}
                  </Text>
                </View>
              )}
              {item.estimatedCost && (
                <View className="flex-row items-center">
                  <Ionicons name="cash-outline" size={14} color="#5F6368" />
                  <Text className="text-xs text-gray-600 ml-1">
                    {item.estimatedCost}
                  </Text>
                </View>
              )}
            </View>

            {/* Address */}
            {item.address && (
              <View className="flex-row items-start mb-2">
                <Ionicons name="location" size={14} color="#5F6368" style={{ marginTop: 2 }} />
                <Text className="text-xs text-gray-600 ml-1 flex-1" numberOfLines={1}>
                  {item.address}
                </Text>
              </View>
            )}

            {/* Tags - Minimal */}
            {item.tags && item.tags.length > 0 && (
              <View className="flex-row flex-wrap gap-1.5 mt-2">
                {item.tags.slice(0, 3).map((tag, tagIndex) => (
                  <View
                    key={tagIndex}
                    className="bg-gray-100 px-2 py-1 rounded"
                  >
                    <Text className="text-xs text-gray-600">
                      {tag}
                    </Text>
                  </View>
                ))}
                {item.tags.length > 3 && (
                  <View className="bg-gray-100 px-2 py-1 rounded">
                    <Text className="text-xs text-gray-600">
                      +{item.tags.length - 3}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const handleBack = () => {
    // Check if all recommendations are saved
    const allSaved = recommendations.every((rec) => savedItems.has(rec.id));

    if (allSaved) {
      router.back();
    } else {
      setShowBackConfirmation(true);
    }
  };

  const handleConfirmBack = () => {
    setShowBackConfirmation(false);
    router.back();
  };

  const handleShare = async () => {
    // Check if user has Pro subscription
    if (subscriptionTier !== "PRO") {
      Alert.alert(
        "Pro Feature",
        "Sharing recommendations is available for Pro subscribers only. Upgrade to Pro to share your favorite recommendations with friends!",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Upgrade to Pro",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    try {
      const shareText =
        `🌟 Vibe Recommendations for ${location}\n\n` +
        `Categories: ${getCategoryStyleText()}\n\n` +
        recommendations
          .map((item, index) => {
            let itemText = `${index + 1}. ${item.name}\n`;

            itemText += `   ${item.description}\n`;

            if (item.address) {
              itemText += `   📍 ${item.address}\n`;
            }

            if (item.openHours) {
              itemText += `   ⏰ ${item.openHours}\n`;
            }

            if (item.phoneNumber) {
              itemText += `   📞 ${item.phoneNumber}\n`;
            }

            if (item.website) {
              itemText += `   🌐 ${item.website}\n`;
            }

            return itemText.trim();
          })
          .join("\n\n") +
        `\n\nGenerated by VibeGen ✨`;

      await Share.share({
        message: shareText,
        title: "Vibe Recommendations",
      });
    } catch {
      Alert.alert("Error", "Failed to share recommendations");
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View
        className="bg-white border-b border-gray-200 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center justify-between py-3">
          <TouchableOpacity
            onPress={handleBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="#202124" />
          </TouchableOpacity>
          <Text className="text-base font-medium text-gray-900">
            Recommendations
          </Text>
          {subscriptionTier === "PRO" ? (
            <TouchableOpacity
              onPress={handleShare}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="share-outline" size={24} color="#202124" />
            </TouchableOpacity>
          ) : (
            <View className="w-6" />
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4">
          {/* Location and Category Info */}
          <View className="mb-4 pb-3 border-b border-gray-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="location-outline" size={18} color="#5F6368" />
              <Text className="text-base font-medium text-gray-900 ml-2">
                {location}
              </Text>
            </View>
            <Text className="text-sm text-gray-600 ml-7">
              {getCategoryStyleText()}
            </Text>
            {/* Active Filters */}
            {activeFilters.length > 0 && (
              <View className="flex-row flex-wrap gap-1.5 mt-2 ml-7">
                {activeFilters.map((filter: any, idx: number) => (
                  <View
                    key={idx}
                    className="bg-gray-100 px-2 py-1 rounded"
                  >
                    <Text className="text-xs text-gray-600">
                      {filter.value}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Recommendations List */}
          {recommendations.length > 0 ? (
            recommendations.map((item, index) =>
              renderRecommendationItem(item, index)
            )
          ) : (
            <View className="items-center justify-center py-16">
              <Ionicons name="search-outline" size={48} color="#9AA0A6" />
              <Text className="text-base font-medium text-gray-900 mt-4 mb-1">
                No recommendations found
              </Text>
              <Text className="text-sm text-gray-500 text-center">
                Try adjusting your preferences and search again
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Full Screen Image Modal */}
      <Modal
        visible={selectedImage !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View className="flex-1 bg-black/95 items-center justify-center">
          {/* Close Button */}
          <TouchableOpacity
            onPress={() => setSelectedImage(null)}
            className="absolute top-12 right-4 z-10 bg-black/50 rounded-full p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Image Counter */}
          {selectedImageList.length > 1 && (
            <View className="absolute top-12 left-4 z-10 bg-black/50 rounded px-3 py-1.5">
              <Text className="text-white text-sm font-medium">
                {selectedImageIndex + 1} / {selectedImageList.length}
              </Text>
            </View>
          )}

          {/* Image ScrollView for swiping */}
          {selectedImage && (
            <ScrollView
              ref={imageScrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / screenWidth
                );
                if (index >= 0 && index < selectedImageList.length) {
                  setSelectedImage(selectedImageList[index]);
                  setSelectedImageIndex(index);
                }
              }}
            >
              {selectedImageList.map((imageUrl, index) => (
                <View
                  key={index}
                  style={{ width: screenWidth, height: screenHeight }}
                  className="items-center justify-center"
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={{
                      width: screenWidth,
                      height: screenHeight,
                    }}
                    contentFit="contain"
                    transition={200}
                  />
                </View>
              ))}
            </ScrollView>
          )}

          {/* Navigation Arrows */}
          {selectedImageList.length > 1 && (
            <>
              {selectedImageIndex > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    const newIndex = selectedImageIndex - 1;
                    setSelectedImage(selectedImageList[newIndex]);
                    setSelectedImageIndex(newIndex);
                    scrollToImage(newIndex);
                  }}
                  className="absolute left-4 bg-black/50 rounded-full p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              {selectedImageIndex < selectedImageList.length - 1 && (
                <TouchableOpacity
                  onPress={() => {
                    const newIndex = selectedImageIndex + 1;
                    setSelectedImage(selectedImageList[newIndex]);
                    setSelectedImageIndex(newIndex);
                    scrollToImage(newIndex);
                  }}
                  className="absolute right-4 bg-black/50 rounded-full p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Modal>

      {/* Back Confirmation Dialog */}
      <ConfirmationDialog
        visible={showBackConfirmation}
        title="Are you sure you want to go back?"
        message="You will lose your current recommendations"
        confirmText="Yes, go back"
        cancelText="Cancel"
        onConfirm={handleConfirmBack}
        onCancel={() => setShowBackConfirmation(false)}
        confirmButtonStyle="danger"
      />
    </View>
  );
}
