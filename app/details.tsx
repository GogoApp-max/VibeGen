import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

interface BackupSpot {
  name: string;
  description: string;
  distance: string;
  address?: string;
}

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
  conversationStarters?: string[];
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  backupSpot?: BackupSpot;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <View
      className="bg-white rounded-2xl p-4 mb-4"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {children}
    </View>
  );
}

function SectionTitle({ label }: { label: string }) {
  return (
    <Text className="text-base font-bold text-dategen-dark mb-3">{label}</Text>
  );
}

function QuickInfoTile({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value?: string;
}) {
  if (!value) return null;
  return (
    <View
      className="flex-1 bg-dategen-bg rounded-xl p-3 items-center"
      style={{ minHeight: 72 }}
    >
      <Ionicons name={icon as any} size={18} color="#E8739A" />
      <Text className="text-xs text-gray-400 mt-1 mb-0.5 uppercase tracking-wide text-center">
        {label}
      </Text>
      <Text
        className="text-xs font-bold text-dategen-dark text-center"
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

export default function Details() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set(),
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageScrollViewRef = useRef<ScrollView>(null);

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

  const rec = parseRecommendation();

  if (!rec) {
    return (
      <SafeAreaView className="flex-1 bg-dategen-bg items-center justify-center">
        <Image
          source={require("../assets/images/decoration-empty.png")}
          style={{ width: 80, height: 80 }}
          contentFit="contain"
        />
        <Text className="text-gray-500 mt-4 mb-4">No spot data found</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="rounded-2xl px-6 py-3"
          style={{ backgroundColor: "#1A1A2E" }}
        >
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const validImages = (rec.images || []).filter(
    (url) => !failedImageUrls.has(url) && url,
  );

  const whyBullets = rec.whyThisVibe
    ? rec.whyThisVibe
        .split(/(?<=[.!])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 3)
        .slice(0, 4)
    : [];

  const vibeScore = rec.vibeMatch ?? 0;

  const handleNavigation = () => {
    const query = rec.address ? `${rec.name}, ${rec.address}` : rec.name;
    Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(query)}`);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${rec.name}\n${rec.description}${rec.address ? `\n📍 ${rec.address}` : ""}`,
        title: rec.name,
      });
    } catch {
      Alert.alert("Error", "Failed to share");
    }
  };

  const handlePhone = () =>
    rec.phoneNumber && Linking.openURL(`tel:${rec.phoneNumber}`);

  const handleWebsite = async () => {
    if (!rec.website) return;
    const url = rec.website.startsWith("http")
      ? rec.website
      : `https://${rec.website}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) Linking.openURL(url);
    else Alert.alert("Error", "Cannot open this website");
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-9 h-9 rounded-full bg-white items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons name="chevron-back" size={20} color="#1A1A2E" />
        </TouchableOpacity>

        <Text className="flex-1 text-center text-base font-bold text-dategen-dark">
          Spot Details
        </Text>

        <TouchableOpacity
          onPress={handleShare}
          className="w-9 h-9 rounded-full bg-white items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons name="share-outline" size={20} color="#1A1A2E" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* Hero image carousel */}
        {validImages.length > 0 ? (
          <View
            style={{
              width: "100%",
              height: SCREEN_WIDTH * 0.72,
              position: "relative",
            }}
          >
            <ScrollView
              ref={imageScrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(
                  e.nativeEvent.contentOffset.x / SCREEN_WIDTH,
                );
                if (idx >= 0 && idx < validImages.length)
                  setCurrentImageIndex(idx);
              }}
            >
              {validImages.map((url, i) => (
                <Image
                  key={i}
                  source={{ uri: url }}
                  style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.72 }}
                  contentFit="cover"
                  transition={200}
                  onError={() =>
                    setFailedImageUrls((prev) => new Set(prev).add(url))
                  }
                />
              ))}
            </ScrollView>

            {/* Vibe score ring overlay */}
            {vibeScore > 0 && (
              <View
                className="absolute top-4 left-4"
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: "rgba(0,0,0,0.5)",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 3,
                  borderColor: "#E8739A",
                }}
              >
                <Text className="text-white text-xs font-extrabold leading-none">
                  {vibeScore}
                </Text>
                <Text
                  className="text-white"
                  style={{ fontSize: 8, opacity: 0.8 }}
                >
                  MATCH
                </Text>
              </View>
            )}

            {/* Image dots */}
            {validImages.length > 1 && (
              <View className="absolute bottom-3 left-0 right-0 flex-row justify-center gap-1.5">
                {validImages.map((_, i) => (
                  <View
                    key={i}
                    className="rounded-full"
                    style={{
                      width: i === currentImageIndex ? 20 : 6,
                      height: 6,
                      backgroundColor:
                        i === currentImageIndex
                          ? "#FFFFFF"
                          : "rgba(255,255,255,0.45)",
                    }}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View
            className="w-full items-center justify-center bg-gray-100"
            style={{ height: SCREEN_WIDTH * 0.72 }}
          >
            <Ionicons name="image-outline" size={48} color="#D1D5DB" />
          </View>
        )}

        {/* Content */}
        <View className="px-5 pt-5">
          {/* Name + rating */}
          <View className="flex-row items-start justify-between mb-1">
            <Text
              className="font-extrabold text-dategen-dark flex-1 mr-3"
              style={{ fontSize: 24, lineHeight: 30 }}
              numberOfLines={2}
            >
              {rec.name}
            </Text>
            {vibeScore > 0 && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="star" size={16} color="#FFB347" />
                <Text className="text-sm font-bold text-dategen-dark">
                  {(vibeScore / 20).toFixed(1)}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-sm text-gray-400 mb-5">
            {[rec.category, rec.address?.split(",").slice(-2).join(",").trim()]
              .filter(Boolean)
              .join(" · ")}
          </Text>

          {/* About */}
          <SectionCard>
            <SectionTitle label="About" />
            <Text className="text-sm text-gray-600 leading-6">
              {rec.description}
            </Text>
          </SectionCard>

          {/* Why it's perfect for a date */}
          {(whyBullets.length > 0 || rec.whyThisVibe) && (
            <SectionCard>
              <SectionTitle label="Why it's perfect for a date" />
              {whyBullets.length > 0 ? (
                whyBullets.map((bullet, i) => (
                  <View key={i} className="flex-row items-start gap-2 mb-2">
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#E8739A"
                      style={{ marginTop: 2 }}
                    />
                    <Text className="text-sm text-gray-600 leading-5 flex-1">
                      {bullet}
                    </Text>
                  </View>
                ))
              ) : (
                <Text className="text-sm text-gray-600 leading-6">
                  {rec.whyThisVibe}
                </Text>
              )}
            </SectionCard>
          )}

          {/* Quick Info 2x2 grid */}
          {(rec.crowdLevel ||
            rec.reservationNeeded ||
            rec.dressvibe ||
            rec.signatureItem) && (
            <SectionCard>
              <SectionTitle label="Quick Info" />
              <View className="gap-2">
                <View className="flex-row gap-2">
                  <QuickInfoTile
                    icon="volume-medium-outline"
                    label="Noise Level"
                    value={rec.crowdLevel}
                  />
                  <QuickInfoTile
                    icon="calendar-outline"
                    label="Reservation"
                    value={rec.reservationNeeded}
                  />
                </View>
                <View className="flex-row gap-2">
                  <QuickInfoTile
                    icon="shirt-outline"
                    label="Dress Vibe"
                    value={rec.dressvibe}
                  />
                  <QuickInfoTile
                    icon="restaurant-outline"
                    label="Signature"
                    value={rec.signatureItem}
                  />
                </View>
              </View>
            </SectionCard>
          )}

          {/* Conversation Starters — dark card */}
          {rec.conversationStarters && rec.conversationStarters.length > 0 && (
            <View
              className="rounded-2xl p-4 mb-4"
              style={{ backgroundColor: "#1A1A2E" }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-bold text-white">
                  Conversation Starters
                </Text>
                <Image
                  source={require("../assets/images/decoration-chat.png")}
                  style={{ width: 36, height: 36 }}
                  contentFit="contain"
                />
              </View>
              <View className="gap-2">
                {rec.conversationStarters.map((starter, i) => (
                  <View
                    key={i}
                    className="mb-5 last:mb-0"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      padding: 6,
                    }}
                  >
                    <Text className="text-white text-sm leading-5 italic">
                      "{starter}"
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Contact & Hours */}
          {(rec.address || rec.openHours || rec.phoneNumber || rec.website) && (
            <SectionCard>
              <SectionTitle label="Contact & Hours" />
              {rec.address && (
                <View className="flex-row items-start mb-3">
                  <Ionicons
                    name="location-outline"
                    size={18}
                    color="#E8739A"
                    style={{ marginTop: 1 }}
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                      Address
                    </Text>
                    <Text className="text-sm text-dategen-dark leading-5">
                      {rec.address}
                    </Text>
                  </View>
                </View>
              )}
              {rec.openHours && (
                <View className="flex-row items-start mb-3">
                  <Ionicons
                    name="time-outline"
                    size={18}
                    color="#E8739A"
                    style={{ marginTop: 1 }}
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                      Hours
                    </Text>
                    <Text className="text-sm text-dategen-dark leading-5">
                      {rec.openHours}
                    </Text>
                  </View>
                </View>
              )}
              {rec.phoneNumber && (
                <TouchableOpacity
                  onPress={handlePhone}
                  activeOpacity={0.7}
                  className="flex-row items-start mb-3"
                >
                  <Ionicons
                    name="call-outline"
                    size={18}
                    color="#E8739A"
                    style={{ marginTop: 1 }}
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                      Phone
                    </Text>
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: "#E8739A" }}
                    >
                      {rec.phoneNumber}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              {rec.website && (
                <TouchableOpacity
                  onPress={handleWebsite}
                  activeOpacity={0.7}
                  className="flex-row items-start"
                >
                  <Ionicons
                    name="globe-outline"
                    size={18}
                    color="#E8739A"
                    style={{ marginTop: 1 }}
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                      Website
                    </Text>
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: "#E8739A" }}
                    >
                      Visit Website
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </SectionCard>
          )}

          {/* Plan B: Backup Spot */}
          {rec.backupSpot && (
            <View
              className="rounded-2xl p-4 mb-4"
              style={{
                backgroundColor: "#FFFFFF",
                borderWidth: 1.5,
                borderColor: "#F3E8EE",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-bold text-dategen-dark">
                  Plan B: Backup Spot
                </Text>
                <View
                  className="rounded-full px-2.5 py-1"
                  style={{ backgroundColor: "#FCE3EC" }}
                >
                  <Text
                    className="text-xs font-bold"
                    style={{ color: "#E8739A" }}
                  >
                    NEARBY
                  </Text>
                </View>
              </View>
              <View className="flex-row items-start gap-3 mb-3">
                <View
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{ backgroundColor: "#FCE3EC" }}
                >
                  <Ionicons name="map-outline" size={18} color="#E8739A" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-dategen-dark mb-0.5">
                    {rec.backupSpot.name}
                  </Text>
                  <Text className="text-xs text-gray-500 leading-4 mb-1">
                    {rec.backupSpot.description}
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <Ionicons name="walk-outline" size={12} color="#9CA3AF" />
                    <Text className="text-xs text-gray-400">
                      {rec.backupSpot.distance}
                    </Text>
                  </View>
                </View>
              </View>

              {(rec.backupSpot.address || rec.backupSpot.name) && (
                <TouchableOpacity
                  onPress={() => {
                    const query = rec.backupSpot!.address
                      ? `${rec.backupSpot!.name}, ${rec.backupSpot!.address}`
                      : rec.backupSpot!.name;
                    Linking.openURL(
                      `https://maps.google.com/?q=${encodeURIComponent(query)}`,
                    );
                  }}
                  activeOpacity={0.8}
                  className="flex-row items-center justify-center rounded-xl py-2.5 gap-2"
                  style={{ backgroundColor: "#FCE3EC" }}
                >
                  <Ionicons name="navigate-outline" size={15} color="#E8739A" />
                  <Text
                    className="text-sm font-bold"
                    style={{ color: "#C0496A" }}
                  >
                    Navigate to Plan B
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Get Directions CTA */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-dategen-bg border-t border-rose-100"
        style={{
          paddingBottom: insets.bottom + 12,
          paddingTop: 12,
          paddingHorizontal: 20,
        }}
      >
        <TouchableOpacity
          onPress={handleNavigation}
          activeOpacity={0.82}
          className="rounded-2xl flex-row items-center justify-center"
          style={{ height: 56, backgroundColor: "#1A1A2E" }}
        >
          <Ionicons name="navigate" size={18} color="#E8739A" />
          <Text className="text-base font-bold text-white ml-2">
            Get Directions
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
