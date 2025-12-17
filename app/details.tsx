import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Linking,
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

export default function Details() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set()
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const screenWidth = Dimensions.get("window").width;
  const imageScrollViewRef = useRef<ScrollView>(null);

  // Parse recommendation from params
  const parseRecommendation = (): Recommendation | null => {
    if (params.recommendation) {
      try {
        return JSON.parse(params.recommendation as string);
      } catch (error) {
        console.error("Failed to parse recommendation:", error);
      }
    }
    return null;
  };

  const recommendation = parseRecommendation();

  if (!recommendation) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <Text className="text-gray-500">No recommendation data found</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 bg-primary-blue px-6 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const validImages = (recommendation.images || []).filter(
    (url) => !failedImageUrls.has(url) && url
  );

  const handleImageError = (imageUrl: string) => {
    setFailedImageUrls((prev) => new Set(prev).add(imageUrl));
  };

  const handlePhonePress = (phone?: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const handleWebsitePress = async (url?: string) => {
    if (url) {
      const formattedUrl = url.startsWith("http") ? url : `https://${url}`;
      const canOpen = await Linking.canOpenURL(formattedUrl);
      if (canOpen) {
        await Linking.openURL(formattedUrl);
      } else {
        Alert.alert("Error", "Cannot open this website");
      }
    }
  };

  const handleNavigation = () => {
    // Use address if available (most accurate), otherwise fall back to name
    let searchQuery = "";

    if (recommendation.address) {
      // Address is most accurate for navigation
      searchQuery = recommendation.address;
    } else if (recommendation.name) {
      // Fall back to name if address not available
      searchQuery = recommendation.name;
    } else {
      Alert.alert("Error", "Location information not available");
      return;
    }

    // Combine name and address for better accuracy if both are available
    if (recommendation.name && recommendation.address) {
      searchQuery = `${recommendation.name}, ${recommendation.address}`;
    }

    const encodedQuery = encodeURIComponent(searchQuery);
    const url = `https://maps.google.com/?q=${encodedQuery}`;
    Linking.openURL(url);
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View
        className="bg-white border-b border-gray-100 px-4 shadow-sm"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center py-4 relative">
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-gray-50 rounded-full p-2.5 z-10"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={20} color="#374151" />
          </TouchableOpacity>
          <View className="absolute left-0 right-0 items-center px-3">
            <Text
              className="text-lg font-bold text-gray-900 text-center"
              numberOfLines={1}
            >
              {recommendation.name}
            </Text>
            {recommendation.category && (
              <View className="bg-primary-orange/10 px-2 py-0.5 rounded-full mt-1">
                <Text className="text-xs font-medium text-primary-orange">
                  {recommendation.category}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* Images ScrollView */}
        {validImages.length > 0 && (
          <View
            className="w-full relative"
            style={{ height: screenWidth * 0.8 }}
          >
            <ScrollView
              ref={imageScrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              className="flex-1"
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / screenWidth
                );
                if (index >= 0 && index < validImages.length) {
                  setCurrentImageIndex(index);
                }
              }}
            >
              {validImages.map((imageUrl, index) => (
                <Image
                  key={index}
                  source={{ uri: imageUrl }}
                  style={{
                    width: screenWidth,
                    height: screenWidth * 0.8,
                  }}
                  contentFit="cover"
                  transition={200}
                  onError={() => handleImageError(imageUrl)}
                />
              ))}
            </ScrollView>
            {validImages.length > 1 && (
              <>
                <View className="absolute bottom-4 right-4 bg-black/70 rounded-full px-3 py-1.5">
                  <Text className="text-white text-xs font-semibold">
                    {currentImageIndex + 1} / {validImages.length}
                  </Text>
                </View>
                {/* Image indicators */}
                <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-1.5">
                  {validImages.map((_, index) => (
                    <View
                      key={index}
                      className={`h-1.5 rounded-full ${
                        index === currentImageIndex
                          ? "bg-white w-6"
                          : "bg-white/60 w-1.5"
                      }`}
                    />
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        <View className="px-4 pt-6">
          {/* Tags */}
          {recommendation.tags && recommendation.tags.length > 0 && (
            <View className="flex-row flex-wrap gap-2 mb-6">
              {recommendation.tags.map((tag, index) => (
                <View
                  key={index}
                  className="bg-primary-blue/10 px-3 py-1.5 rounded-full"
                >
                  <Text className="text-xs font-medium text-primary-classicBlue">
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* VibeGen AI Summary */}
          <View className="mb-6">
            <View className="flex-row items-center gap-2 mb-3">
              <View className="bg-primary-orange/10 rounded-full p-1.5">
                <Ionicons name="sparkles" size={16} color="#FFB347" />
              </View>
              <Text className="text-base font-semibold text-gray-900">
                VibeGen AI Summary
              </Text>
            </View>
            <View className="bg-primary-blue/5 rounded-xl p-4 border border-primary-blue/10">
              <Text className="text-sm leading-6">
                {recommendation.description}
              </Text>
            </View>
          </View>

          {/* Contact Information */}
          <View className="bg-gray-50 rounded-2xl p-5 mb-6 border border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-4">
              Contact Information
            </Text>

            {recommendation.address && (
              <>
                <View className="flex-row items-start gap-3 pb-4">
                  <View className="bg-primary-blue/10 rounded-full p-2 mt-0.5">
                    <Ionicons name="location" size={18} color="#6B7280" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">Address</Text>
                    <Text className="text-sm text-gray-900 leading-5 font-medium">
                      {recommendation.address}
                    </Text>
                  </View>
                </View>
                {recommendation.openHours ||
                recommendation.phoneNumber ||
                recommendation.website ? (
                  <View className="h-px bg-gray-200 mb-4" />
                ) : null}
              </>
            )}

            {recommendation.openHours && (
              <>
                <View className="flex-row items-start gap-3 pb-4">
                  <View className="bg-gray-200/50 rounded-full p-2 mt-0.5">
                    <Ionicons name="time-outline" size={18} color="#6B7280" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">
                      Opening Hours
                    </Text>
                    <Text className="text-sm text-gray-900 leading-5 font-medium">
                      {recommendation.openHours}
                    </Text>
                  </View>
                </View>
                {recommendation.phoneNumber || recommendation.website ? (
                  <View className="h-px bg-gray-200 mb-4" />
                ) : null}
              </>
            )}

            {recommendation.phoneNumber && (
              <>
                <TouchableOpacity
                  className="flex-row items-start gap-3 pb-4"
                  onPress={() => handlePhonePress(recommendation.phoneNumber)}
                  activeOpacity={0.7}
                >
                  <View className="bg-gray-200/50 rounded-full p-2 mt-0.5">
                    <Ionicons name="call-outline" size={18} color="#6B7280" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">Phone</Text>
                    <Text className="text-sm text-gray-900 text-primary-blue leading-5 font-medium">
                      {recommendation.phoneNumber}
                    </Text>
                  </View>
                </TouchableOpacity>
                {recommendation.website ? (
                  <View className="h-px bg-gray-200 mb-4" />
                ) : null}
              </>
            )}

            {recommendation.website && (
              <TouchableOpacity
                className="flex-row items-start gap-3"
                onPress={() => handleWebsitePress(recommendation.website)}
                activeOpacity={0.7}
              >
                <View className="bg-gray-200/50 rounded-full p-2 mt-0.5">
                  <Ionicons name="globe-outline" size={18} color="#6B7280" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 mb-1">Website</Text>
                  <Text className="text-sm text-primary-blue leading-5 font-medium">
                    Visit Website
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Navigation Button */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 shadow-lg"
        style={{ paddingBottom: insets.bottom + 16, paddingTop: 16 }}
      >
        <TouchableOpacity
          onPress={handleNavigation}
          className="bg-primary-blue rounded-xl py-4 px-6 flex-row items-center justify-center"
        >
          <Ionicons
            name="navigate"
            size={20}
            color="#FFFFFF"
            className="mr-2"
          />
          <Text className="text-white text-lg font-semibold text-center">
            Navigate
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
