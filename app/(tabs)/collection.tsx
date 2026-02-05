import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import {
  getSavedItemIds,
  getSavedItems,
  unsaveRecommendation,
} from "@/services/savedItems";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  ScrollView,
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

export default function Collection() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading } = useAuth();
  const { subscriptionTier } = useRevenueCat();
  const [savedItems, setSavedItems] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set()
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [selectedImageList, setSelectedImageList] = useState<string[]>([]);
  const imageScrollViewRef = useRef<ScrollView>(null);
  const currentItemIdsRef = useRef<Set<string>>(new Set());

  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  const loadSavedItems = useCallback(async () => {
    if (!user) return;
    
    // Block free users from loading collection
    if (subscriptionTier === "FREE") {
      setIsLoading(false);
      setSavedItems([]);
      return;
    }

    setIsLoading(true);
    try {
      const items = await getSavedItems(user.id);
      const recommendations: Recommendation[] = items.map((item) => ({
        ...item.recommendation,
        isSaved: true,
      }));
      setSavedItems(recommendations);
      // Update ref with current IDs
      currentItemIdsRef.current = new Set(recommendations.map((rec) => rec.id));
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to load saved items");
    } finally {
      setIsLoading(false);
    }
  }, [user, subscriptionTier]);

  const checkAndReloadIfChanged = useCallback(async () => {
    if (!user || subscriptionTier === "FREE") return;

    try {
      // Get current saved item IDs from database
      const currentIds = await getSavedItemIds(user.id);
      const currentIdsSet = new Set(currentIds);

      // Compare with stored IDs
      const storedIds = currentItemIdsRef.current;
      const hasChanged =
        storedIds.size !== currentIdsSet.size ||
        ![...storedIds].every((id) => currentIdsSet.has(id)) ||
        ![...currentIdsSet].every((id) => storedIds.has(id));

      // Only reload if there are actual changes
      if (hasChanged) {
        loadSavedItems();
      }
    } catch {
      // If check fails, reload to be safe
      loadSavedItems();
    }
  }, [user, subscriptionTier, loadSavedItems]);

  useEffect(() => {
    if (user && !authLoading) {
      loadSavedItems();
    }
  }, [user, authLoading, loadSavedItems]);

  // Check for changes when screen comes into focus, only reload if changed
  useFocusEffect(
    useCallback(() => {
      if (user && !authLoading && subscriptionTier !== "FREE") {
        checkAndReloadIfChanged();
      }
    }, [user, authLoading, subscriptionTier, checkAndReloadIfChanged])
  );

  const toggleSave = async (item: Recommendation) => {
    if (!user) {
      Alert.alert("Error", "Please sign in to save items");
      return;
    }

    Alert.alert(
      "Remove from Collection",
      `Are you sure you want to remove "${item.name}" from your collection?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await unsaveRecommendation(user.id, item.id);
              setSavedItems((prev) => prev.filter((i) => i.id !== item.id));
              // Update ref to reflect the change
              currentItemIdsRef.current.delete(item.id);
            } catch (error: any) {
              Alert.alert("Error", error?.message || "Failed to remove item");
            }
          },
        },
      ]
    );
  };

  const scrollToImage = (index: number) => {
    if (imageScrollViewRef.current) {
      imageScrollViewRef.current.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    }
  };

  const renderRecommendationItem = (item: Recommendation, index: number) => {
    const handleImageError = (imageUrl: string) => {
      setFailedImageUrls((prev) => new Set(prev).add(imageUrl));
    };

    const handleImagePress = (imageUrl: string, imageIndex: number) => {
      const validImages = (item.images || []).filter(
        (url) => !failedImageUrls.has(url)
      );
      setSelectedImageList(validImages);
      setSelectedImage(imageUrl);
      setSelectedImageIndex(imageIndex);
      setTimeout(() => {
        scrollToImage(imageIndex);
      }, 100);
    };

    const validImages = (item.images || []).filter(
      (url) => !failedImageUrls.has(url)
    );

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
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  toggleSave(item);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="bookmark" size={22} color="#1A73E8" />
              </TouchableOpacity>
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

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500 mb-4">
          Please sign in to view your collection
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/signin")}
          className="bg-primary-orange px-6 py-3 rounded-lg"
          activeOpacity={0.8}
        >
          <Text className="text-white font-medium">Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Block free users from viewing collection
  if (subscriptionTier === "FREE") {
    return (
      <View className="flex-1 bg-white">
        <View
          className="bg-white border-b border-gray-200 px-4"
          style={{ paddingTop: Math.max(insets.top, 8) }}
        >
          <View className="flex-row items-center justify-between py-3">
            <Text className="text-base font-medium text-gray-900">
              My Collection
            </Text>
          </View>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="lock-closed-outline" size={48} color="#9AA0A6" />
          <Text className="text-base font-medium text-gray-900 mt-4 mb-2 text-center">
            Pro Feature
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-6 leading-5 px-4">
            Saving and viewing your collection is available for Pro subscribers only.
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/subscription")}
            className="bg-primary-orange px-6 py-3 rounded-lg"
            activeOpacity={0.8}
          >
            <Text className="text-white font-medium text-base">
              Upgrade to Pro
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (authLoading || isLoading) {
    return (
      <View className="absolute inset-0 z-10 items-center justify-center bg-white/95">
        <ActivityIndicator size="large" color="#1A73E8" className="mb-4" />
        <Text className="text-sm text-gray-600 text-center">
          Loading your collection...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View
        className="bg-white border-b border-gray-200 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center justify-between py-3">
          <View className="flex-1">
            <Text className="text-base font-medium text-gray-900">
              My Collection
            </Text>
            <Text className="text-sm text-gray-500 mt-0.5">
              {savedItems.length} {savedItems.length === 1 ? "item" : "items"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4">
          {savedItems.length > 0 ? (
            savedItems.map((item, index) =>
              renderRecommendationItem(item, index)
            )
          ) : (
            <View className="items-center justify-center py-16">
              <Ionicons name="bookmark-outline" size={48} color="#9AA0A6" />
              <Text className="text-base font-medium text-gray-900 mt-4 mb-1">
                No saved items yet
              </Text>
              <Text className="text-sm text-gray-500 text-center">
                Save recommendations to see them here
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
          <TouchableOpacity
            onPress={() => setSelectedImage(null)}
            className="absolute top-12 right-4 z-10 bg-black/50 rounded-full p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {selectedImageList.length > 1 && (
            <View className="absolute top-12 left-4 z-10 bg-black/50 rounded px-3 py-1.5">
              <Text className="text-white text-sm font-medium">
                {selectedImageIndex + 1} / {selectedImageList.length}
              </Text>
            </View>
          )}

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
    </View>
  );
}
