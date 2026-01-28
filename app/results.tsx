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
            distance: "Nearby", // Distance can be calculated later with geocoding
            imageUrl: validImages[0] || "",
            images: validImages,
            isSaved: false,
            address: rec.address,
            tags: rec.tags,
            category: rec.category,
            website: rec.website,
            openHours: rec.openHours,
            phoneNumber: rec.phoneNumber,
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

    const isCurrentlySaved = savedItems.has(item.id);

    try {
      if (isCurrentlySaved) {
        await unsaveRecommendation(user.id, item.id);
        setSavedItems((prev) => {
          const newSet = new Set(prev);
          newSet.delete(item.id);
          return newSet;
        });
      } else {
        await saveRecommendation(user.id, item, subscriptionTier || "FREE");
        setSavedItems((prev) => {
          const newSet = new Set(prev);
          newSet.add(item.id);
          return newSet;
        });
      }
    } catch (error: any) {
      const errorMessage = error?.message || "Failed to save item";
        Alert.alert("Error", errorMessage);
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
      >
        <View className="bg-white rounded-2xl mb-4 p-5 shadow-sm border border-gray-100">
          <View className="flex-row">
            <View className="flex-1">
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1 mr-2">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {item.name}
                  </Text>
                  {item.category && (
                    <View className="bg-primary-orange/10 px-2 py-1 rounded-full self-start mb-2">
                      <Text className="text-sm font-medium text-primary-orange">
                        {item.category}
                      </Text>
                    </View>
                  )}
                </View>
                {subscriptionTier === "PRO" ? (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleSave(item);
                  }}
                  className="bg-gray-50 rounded-full p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={isSaved ? "bookmark" : "bookmark-outline"}
                    size={22}
                    color={isSaved ? "#FFB347" : "#9CA3AF"}
                  />
                </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleSave(item);
                    }}
                    className="bg-gray-50 rounded-full p-2 opacity-50"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name="lock-closed-outline"
                      size={22}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                )}
              </View>

              <Text className="text-sm text-gray-600 mb-3 leading-6">
                {item.description}
              </Text>

              {item.address && (
                <View className="flex-row items-start gap-2 mb-3 bg-gray-50 rounded-lg px-3 py-2">
                  <Ionicons name="location" size={16} color="#87CEEB" />
                  <Text className="text-xs text-gray-700 flex-1 leading-4">
                    {item.address}
                  </Text>
                </View>
              )}

              {item.tags && item.tags.length > 0 && (
                <View className="flex-row flex-wrap gap-2 mt-1">
                  {item.tags.map((tag, tagIndex) => (
                    <View
                      key={tagIndex}
                      className="bg-primary-blue/10 px-3 py-1.5 rounded-full"
                    >
                      <Text className="text-xs font-medium text-primary-classicBlue">
                        {tag}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Images ScrollView - Outside flex-row to span full width */}
          {validImages && validImages.length > 0 && (
            <View className="mt-4">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 4 }}
                style={{ height: 140 }}
              >
                {validImages.map((imageUrl, imgIndex) => (
                  <TouchableOpacity
                    key={imgIndex}
                    onPress={() => handleImagePress(imageUrl, imgIndex)}
                    activeOpacity={0.9}
                    className="mr-3"
                  >
                    <Image
                      source={{ uri: imageUrl }}
                      style={{
                        width: 140,
                        height: 140,
                        borderRadius: 12,
                        backgroundColor: "#F3F4F6",
                      }}
                      contentFit="cover"
                      transition={200}
                      onError={() => handleImageError(imageUrl)}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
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
        className="bg-white border-b border-gray-100 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center justify-between py-4">
          <TouchableOpacity
            onPress={handleBack}
            className="bg-gray-50 rounded-full p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-gray-900">
            Vibe Recommendations
          </Text>
          {subscriptionTier === "PRO" ? (
            <TouchableOpacity
              onPress={handleShare}
              className="bg-gray-50 rounded-full p-2"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="share-outline" size={20} color="#374151" />
            </TouchableOpacity>
          ) : (
            <View className="w-10" />
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-6">
          {/* Location and Category Info */}
          <View className="bg-primary-blue/5 rounded-2xl px-5 py-4 mb-6 border border-primary-blue/20">
            <View className="flex-row items-center gap-2 mb-2 pr-2">
              <Ionicons name="location" size={20} color="#87CEEB" />
              <Text className="text-lg font-bold text-gray-900">
                {location}
              </Text>
            </View>
            <View className="flex-row items-center gap-2 pr-2">
              <Ionicons name="pricetag" size={16} color="#FFB347" />
              <Text className="text-sm text-gray-700 font-medium">
                {getCategoryStyleText()}
              </Text>
            </View>
          </View>

          {/* Recommendations List */}
          {recommendations.length > 0 ? (
            recommendations.map((item, index) =>
              renderRecommendationItem(item, index)
            )
          ) : (
            <View className="items-center justify-center py-16">
              <View className="bg-primary-blue/10 rounded-full p-6 mb-4">
                <Ionicons name="search-outline" size={48} color="#87CEEB" />
              </View>
              <Text className="text-lg font-semibold text-gray-900 mb-2">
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
            className="absolute top-12 right-4 z-10 bg-white/20 rounded-full p-3"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Image Counter */}
          {selectedImageList.length > 1 && (
            <View className="absolute top-24 bg-primary-orange/90 rounded-full px-4 py-2 z-10">
              <Text className="text-white text-sm font-semibold">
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
                  className="absolute left-4 bg-primary-blue/80 rounded-full p-3"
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
                  className="absolute right-4 bg-primary-blue/80 rounded-full p-3"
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
