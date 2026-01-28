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
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleSave(item);
                  }}
                  className="bg-gray-50 rounded-full p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="bookmark" size={22} color="#FFB347" />
                </TouchableOpacity>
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

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500 mb-4">
          Please sign in to view your collection
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/signin")}
          className="bg-primary-blue px-6 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Block free users from viewing collection
  if (subscriptionTier === "FREE") {
    return (
      <View className="flex-1 bg-white">
        <View
          className="bg-white border-b border-gray-100 px-4"
          style={{ paddingTop: Math.max(insets.top, 8) }}
        >
          <View className="flex-row items-center justify-between py-4 px-4">
            <Text className="text-lg font-bold text-gray-900">
              My Collection
            </Text>
          </View>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <View className="bg-primary-orange/10 rounded-full p-6 mb-4">
            <Ionicons name="lock-closed" size={48} color="#FFB347" />
          </View>
          <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
            Pro Feature
          </Text>
          <Text className="text-sm text-gray-600 text-center mb-6 leading-6">
            Saving and viewing your collection is available for Pro subscribers only. Upgrade to Pro to save unlimited recommendations!
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/subscription")}
            className="bg-primary-orange px-8 py-4 rounded-xl shadow-md"
            style={{
              shadowColor: '#FFB347',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text className="text-white font-bold text-base">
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
        <ActivityIndicator size="large" color="#FFB347" className="mb-4" />
        <Text className="text-sm text-gray-500 text-center">
          Loading your collection...
        </Text>
        <Text className="text-xs text-gray-400 text-center mt-4">
          This may take a few moments...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View
        className="bg-white border-b border-gray-100 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center justify-between py-4 px-4">
          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900">
              My Collection
            </Text>
            <Text className="text-sm text-gray-500 mt-1">
              {savedItems.length} saved{" "}
              {savedItems.length === 1 ? "item" : "items"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-6">
          {savedItems.length > 0 ? (
            savedItems.map((item, index) =>
              renderRecommendationItem(item, index)
            )
          ) : (
            <View className="items-center justify-center py-32">
              <View className="bg-primary-blue/10 rounded-full p-6 mb-4">
                <Ionicons name="bookmark-outline" size={48} color="#87CEEB" />
              </View>
              <Text className="text-lg font-semibold text-gray-900 mb-2">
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
            className="absolute top-12 right-4 z-10 bg-white/20 rounded-full p-3"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {selectedImageList.length > 1 && (
            <View className="absolute top-24 bg-primary-orange/90 rounded-full px-4 py-2 z-10">
              <Text className="text-white text-sm font-semibold">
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
    </View>
  );
}
