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
        className="bg-white border-b border-gray-200 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center py-3 relative">
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="#202124" />
          </TouchableOpacity>
          <View className="absolute left-0 right-0 items-center px-12">
            <Text
              className="text-base font-medium text-gray-900 text-center"
              numberOfLines={1}
            >
              {recommendation.name}
            </Text>
            {recommendation.category && (
              <Text className="text-xs text-gray-500 mt-0.5">
                {recommendation.category}
              </Text>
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
            {/* Vibe Match - Above Image */}
            {recommendation.vibeMatch !== undefined &&
              recommendation.vibeMatch !== null && (
                <View className="absolute top-4 left-4 bg-white/95 rounded-full px-3 py-2 flex-row items-center z-10">
                  <Ionicons name="star" size={18} color="#1A73E8" />
                  <Text className="text-base text-gray-700 ml-2 font-medium">
                    {recommendation.vibeMatch}% match
                  </Text>
                </View>
              )}
            {validImages.length > 1 && (
              <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-1.5">
                {validImages.map((_, index) => (
                  <View
                    key={index}
                    className={`h-1 rounded-full ${
                      index === currentImageIndex
                        ? "bg-white w-6"
                        : "bg-white/50 w-1"
                    }`}
                  />
                ))}
              </View>
            )}
          </View>
        )}

        <View className="px-4 pt-4">
          {/* Tags */}
          {recommendation.tags && recommendation.tags.length > 0 && (
            <View className="flex-row flex-wrap gap-1.5 mb-4">
              {recommendation.tags.map((tag, index) => (
                <View
                  key={index}
                  className="bg-gray-100 px-2 py-1 rounded"
                >
                  <Text className="text-xs text-gray-600">
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Description */}
          <View className="mb-5 pb-4 border-b border-gray-200">
            <Text className="text-base font-medium text-gray-900 mb-2">
              About
            </Text>
            <Text className="text-sm leading-6 text-gray-700">
              {recommendation.description}
            </Text>
          </View>

          {/* Why This Vibe */}
          {recommendation.whyThisVibe && (
            <View className="mb-5 pb-4 border-b border-gray-200">
              <Text className="text-base font-medium text-gray-900 mb-2">
                Why This Vibe?
              </Text>
              <Text className="text-sm leading-6 text-gray-700">
                {recommendation.whyThisVibe}
              </Text>
            </View>
          )}

          {/* Atmosphere */}
          {recommendation.atmosphere && (
            <View className="mb-5 pb-4 border-b border-gray-200">
              <Text className="text-base font-medium text-gray-900 mb-2">
                Atmosphere
              </Text>
              <Text className="text-sm leading-6 text-gray-700">
                {recommendation.atmosphere}
              </Text>
            </View>
          )}

          {/* Quick Info */}
          {(recommendation.perfectFor ||
            recommendation.bestTime ||
            recommendation.crowdLevel ||
            recommendation.distanceFromLocation ||
            recommendation.estimatedCost) && (
            <View className="mb-5 pb-4 border-b border-gray-200">
              <Text className="text-base font-medium text-gray-900 mb-3">
                Quick Info
              </Text>
              <View>
                {recommendation.perfectFor &&
                  recommendation.perfectFor.length > 0 && (
                    <View className="mb-3">
                      <Text className="text-xs text-gray-500 mb-2 uppercase tracking-wide">
                        Perfect For
                      </Text>
                      <View className="flex-row flex-wrap gap-1.5">
                        {recommendation.perfectFor.map((context, idx) => (
                          <View
                            key={idx}
                            className="bg-gray-100 px-2 py-1 rounded"
                          >
                            <Text className="text-xs text-gray-600">
                              {context}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                {recommendation.bestTime && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="time-outline" size={16} color="#5F6368" />
                    <Text className="text-sm text-gray-700 ml-2">
                      Best time: {recommendation.bestTime}
                    </Text>
                  </View>
                )}
                {recommendation.crowdLevel && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="people-outline" size={16} color="#5F6368" />
                    <Text className="text-sm text-gray-700 ml-2">
                      Crowd level: {recommendation.crowdLevel}
                    </Text>
                  </View>
                )}
                {recommendation.distanceFromLocation && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="location-outline" size={16} color="#5F6368" />
                    <Text className="text-sm text-gray-700 ml-2">
                      {recommendation.distanceFromLocation}
                    </Text>
                  </View>
                )}
                {recommendation.estimatedCost && (
                  <View className="flex-row items-center">
                    <Ionicons name="cash-outline" size={16} color="#5F6368" />
                    <Text className="text-sm text-gray-700 ml-2">
                      {recommendation.estimatedCost}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Mood Boosters */}
          {recommendation.moodBoosters &&
            recommendation.moodBoosters.length > 0 && (
              <View className="mb-5 pb-4 border-b border-gray-200">
                <Text className="text-base font-medium text-gray-900 mb-2">
                  Mood Boosters
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {recommendation.moodBoosters.map((booster, idx) => (
                    <View
                      key={idx}
                      className="bg-gray-100 px-2 py-1 rounded"
                    >
                      <Text className="text-xs text-gray-600">
                        {booster}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

          {/* Photo Spots */}
          {recommendation.photoSpots && recommendation.photoSpots.length > 0 && (
            <View className="mb-5 pb-4 border-b border-gray-200">
              <Text className="text-base font-medium text-gray-900 mb-2">
                Photo-Worthy Spots
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {recommendation.photoSpots.map((spot, idx) => (
                  <View
                    key={idx}
                    className="bg-gray-100 px-2 py-1 rounded"
                  >
                    <Text className="text-xs text-gray-600">
                      {spot}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Contact Information */}
          <View className="mb-5 pb-4 border-b border-gray-200">
            <Text className="text-base font-medium text-gray-900 mb-3">
              Contact
            </Text>
            <View>
              {recommendation.address && (
                <View className="flex-row items-start mb-3">
                  <Ionicons name="location" size={18} color="#5F6368" style={{ marginTop: 2 }} />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-500 mb-0.5 uppercase tracking-wide">Address</Text>
                    <Text className="text-sm text-gray-900 leading-5">
                      {recommendation.address}
                    </Text>
                  </View>
                </View>
              )}

              {recommendation.openHours && (
                <View className="flex-row items-start mb-3">
                  <Ionicons name="time-outline" size={18} color="#5F6368" style={{ marginTop: 2 }} />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-500 mb-0.5 uppercase tracking-wide">
                      Opening Hours
                    </Text>
                    <Text className="text-sm text-gray-900 leading-5">
                      {recommendation.openHours}
                    </Text>
                  </View>
                </View>
              )}

              {recommendation.phoneNumber && (
                <TouchableOpacity
                  className="flex-row items-start mb-3"
                  onPress={() => handlePhonePress(recommendation.phoneNumber)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="call-outline" size={18} color="#1A73E8" style={{ marginTop: 2 }} />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-500 mb-0.5 uppercase tracking-wide">Phone</Text>
                    <Text className="text-sm text-blue-600 leading-5">
                      {recommendation.phoneNumber}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              {recommendation.website && (
                <TouchableOpacity
                  className="flex-row items-start"
                  onPress={() => handleWebsitePress(recommendation.website)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="globe-outline" size={18} color="#1A73E8" style={{ marginTop: 2 }} />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-500 mb-0.5 uppercase tracking-wide">Website</Text>
                    <Text className="text-sm text-blue-600 leading-5">
                      Visit Website
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Navigation Button */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4"
        style={{ paddingBottom: insets.bottom + 16, paddingTop: 16 }}
      >
        <TouchableOpacity
          onPress={handleNavigation}
          className="bg-blue-600 rounded-lg py-3.5 px-6 flex-row items-center justify-center"
          activeOpacity={0.8}
        >
          <Ionicons
            name="navigate"
            size={20}
            color="#FFFFFF"
          />
          <Text className="text-white text-base font-medium text-center ml-2">
            Navigate
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
