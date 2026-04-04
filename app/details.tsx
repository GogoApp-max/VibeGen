import { calculateVibeScore } from "@/utils/vibeScore";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Linking,
  Modal,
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
import { useTranslation } from "react-i18next";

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
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  distanceFromLocation?: string;
  estimatedCost?: string;
  conversationStarters?: string[];
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  googleRating?: number;
  reviewCount?: number;
  scenarioFitScore?: number;
  trendingOn?: string[];
  socialProof?: string;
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

function ScoreRow({
  label,
  icon,
  pts,
  max,
  color,
}: {
  label: string;
  icon: string;
  pts: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.round((pts / max) * 100) : 0;
  return (
    <View className="flex-row items-center gap-2 mb-2.5">
      <Ionicons
        name={icon as any}
        size={13}
        color={color}
        style={{ width: 16 }}
      />
      <Text className="text-xs text-gray-500" style={{ width: 88 }}>
        {label}
      </Text>
      <View className="flex-1 rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "#F3F4F6" }}>
        <View
          style={{
            width: `${pct}%`,
            height: "100%",
            backgroundColor: color,
            borderRadius: 99,
          }}
        />
      </View>
      <Text
        className="text-xs font-bold text-dategen-dark"
        style={{ width: 34, textAlign: "right" }}
      >
        {pts}/{max}
      </Text>
    </View>
  );
}

export default function Details() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set(),
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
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
        <Text className="text-gray-500 mt-4 mb-4">{t("details.noSpotData")}</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="rounded-2xl px-6 py-3 bg-dategen-dark"
        >
          <Text className="text-white font-bold">{t("common.goBack")}</Text>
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

  const userLocation = params.location as string | undefined;

  const breakdown = calculateVibeScore({
    googleRating: rec.googleRating,
    reviewCount: rec.reviewCount,
    scenarioFitScore: rec.scenarioFitScore,
    trendingOn: rec.trendingOn,
    distanceFromLocation: rec.distanceFromLocation,
    location: userLocation,
  });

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
      Alert.alert(t("common.error"), t("details.failedToShare"));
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
    else Alert.alert(t("common.error"), t("details.cannotOpenWebsite"));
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
          {t("details.title")}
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
                <Text className="text-white text-[8px] opacity-80">
                  {t("details.match")}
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
              className="text-2xl font-extrabold text-dategen-dark flex-1 mr-3"
              style={{ lineHeight: 30 }}
              numberOfLines={2}
            >
              {rec.name}
            </Text>
            {(rec.googleRating ?? 0) > 0 && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="star" size={16} color="#FFB347" />
                <Text className="text-sm font-bold text-dategen-dark">
                  {rec.googleRating!.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-sm text-gray-400 mb-5">
            {[rec.category, rec.address?.split(",").slice(-2).join(",").trim()]
              .filter(Boolean)
              .join(" · ")}
          </Text>

          {/* Vibe Score Breakdown */}
          {vibeScore > 0 && (
            <>
              {/* Score explanation modal */}
              <Modal
                visible={showScoreInfo}
                transparent
                animationType="fade"
                onRequestClose={() => setShowScoreInfo(false)}
              >
                <TouchableOpacity
                  className="flex-1"
                  style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
                  activeOpacity={1}
                  onPress={() => setShowScoreInfo(false)}
                >
                  <View className="flex-1 justify-end">
                    <TouchableOpacity activeOpacity={1}>
                      <View
                        className="bg-white mx-4 mb-8 rounded-3xl p-5"
                        style={{
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: -4 },
                          shadowOpacity: 0.12,
                          shadowRadius: 20,
                          elevation: 10,
                        }}
                      >
                        {/* Modal header */}
                        <View className="flex-row items-center justify-between mb-4">
                          <Text className="text-base font-bold text-dategen-dark">
                            {t("details.vibeScore")}
                          </Text>
                          <TouchableOpacity
                            onPress={() => setShowScoreInfo(false)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          >
                            <Ionicons name="close-circle" size={22} color="#D1D5DB" />
                          </TouchableOpacity>
                        </View>

                        {/* Components */}
                        {[
                          {
                            icon: "star-outline",
                            color: "#FFB347",
                            label: "Quality",
                            max: "25 pts",
                            desc: "Tiered Google rating (4.0–4.1 → 6 pts, 4.4–4.5 → 14 pts, 4.8+ → 18 pts) plus a review confidence bonus up to 7 pts — more reviews means a more trustworthy score.",
                          },
                          {
                            icon: "heart-outline",
                            color: "#E8739A",
                            label: "Scenario Fit",
                            max: "35 pts",
                            desc: "How well the venue suits the specific date scenario you chose (e.g. First Date, Anniversary). This is the biggest component — the right vibe matters most.",
                          },
                          {
                            icon: "trending-up-outline",
                            color: "#7C3AED",
                            label: "Social Buzz",
                            max: "20 pts",
                            desc: "Whether the venue is actively trending on TikTok or Instagram, confirmed via Google Search. 10 pts per platform. Real social proof, not guesswork.",
                          },
                          {
                            icon: "checkmark-circle-outline",
                            color: "#10B981",
                            label: "Easy Access",
                            max: "20 pts",
                            desc: "Based on distance from your chosen location (≤0.5 km → 20 pts, ≤1 km → 15, ≤2 km → 10, ≤3 km → 5, farther → 0). For broad city-level searches, a neutral 10 pts is used since no specific address was provided.",
                          },
                        ].map((item) => (
                          <View
                            key={item.label}
                            className="flex-row items-start gap-3 mb-4"
                          >
                            <View
                              className="w-8 h-8 rounded-xl items-center justify-center mt-0.5"
                              style={{ backgroundColor: `${item.color}18` }}
                            >
                              <Ionicons
                                name={item.icon as any}
                                size={16}
                                color={item.color}
                              />
                            </View>
                            <View className="flex-1">
                              <View className="flex-row items-center gap-1.5 mb-0.5">
                                <Text className="text-sm font-bold text-dategen-dark">
                                  {item.label}
                                </Text>
                                <View
                                  className="rounded-full px-1.5 py-0.5"
                                  style={{ backgroundColor: `${item.color}18` }}
                                >
                                  <Text
                                    className="text-xs font-bold"
                                    style={{ color: item.color }}
                                  >
                                    {item.max}
                                  </Text>
                                </View>
                              </View>
                              <Text className="text-xs text-gray-500 leading-4">
                                {item.desc}
                              </Text>
                            </View>
                          </View>
                        ))}

                        {/* Total */}
                        <View
                          className="rounded-2xl p-3 flex-row items-center justify-between"
                          style={{ backgroundColor: "#F9FAFB" }}
                        >
                          <Text className="text-sm text-gray-500">
                            Maximum possible score
                          </Text>
                          <Text className="text-sm font-extrabold text-dategen-dark">
                            100 pts
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </Modal>

            <SectionCard>
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-1.5">
                          <Text className="text-base font-bold text-dategen-dark">
                                  {t("details.vibeScore")}
                                </Text>
                  <TouchableOpacity
                    onPress={() => setShowScoreInfo(true)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name="information-circle-outline"
                      size={17}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
                <View className="flex-row items-end gap-0.5">
                  <Text
                    className="text-2xl font-extrabold text-dategen-dark"
                    style={{ lineHeight: 26 }}
                  >
                    {vibeScore}
                  </Text>
                  <Text className="text-sm text-gray-400 mb-0.5">/100</Text>
                </View>
              </View>

              <ScoreRow
                label="Quality"
                icon="star-outline"
                pts={breakdown.quality}
                max={25}
                color="#FFB347"
              />
              <ScoreRow
                label="Scenario Fit"
                icon="heart-outline"
                pts={breakdown.scenarioFit}
                max={35}
                color="#E8739A"
              />
              <ScoreRow
                label="Social Buzz"
                icon="trending-up-outline"
                pts={breakdown.socialBuzz}
                max={20}
                color="#7C3AED"
              />
              <ScoreRow
                label="Easy Access"
                icon="checkmark-circle-outline"
                pts={breakdown.practicalEase}
                max={20}
                color="#10B981"
              />

              {rec.trendingOn && rec.trendingOn.length > 0 && (
                <View
                  className="flex-row items-start gap-1.5 mt-3 pt-3"
                  style={{ borderTopWidth: 1, borderTopColor: "#F3F4F6" }}
                >
                  <Ionicons
                    name="trending-up"
                    size={13}
                    color="#7C3AED"
                    style={{ marginTop: 1 }}
                  />
                  <Text className="text-xs text-gray-500 flex-1 leading-4">
                    Trending on{" "}
                    <Text className="font-semibold text-dategen-dark">
                      {rec.trendingOn.join(" & ")}
                    </Text>
                    {rec.socialProof ? `  ·  ${rec.socialProof}` : ""}
                  </Text>
                </View>
              )}
            </SectionCard>
            </>
          )}

          {/* About */}
          <SectionCard>
            <SectionTitle label={t("details.about")} />
            <Text className="text-sm text-gray-600 leading-6">
              {rec.description}
            </Text>
          </SectionCard>

          {/* Why it's perfect for a date */}
          {(whyBullets.length > 0 || rec.whyThisVibe) && (
            <SectionCard>
              <SectionTitle label={t("details.whyRecommended")} />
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
              <SectionTitle label={t("details.quickInfo")} />
              <View className="gap-2">
                <View className="flex-row gap-2">
                  <QuickInfoTile
                    icon="volume-medium-outline"
                    label={t("details.noiseLevel")}
                    value={rec.crowdLevel}
                  />
                  <QuickInfoTile
                    icon="calendar-outline"
                    label={t("details.reservation")}
                    value={rec.reservationNeeded}
                  />
                </View>
                <View className="flex-row gap-2">
                  <QuickInfoTile
                    icon="shirt-outline"
                    label={t("details.dressVibe")}
                    value={rec.dressvibe}
                  />
                  <QuickInfoTile
                    icon="restaurant-outline"
                    label={t("details.signatureItem")}
                    value={rec.signatureItem}
                  />
                </View>
              </View>
            </SectionCard>
          )}

          {/* Conversation Starters — dark card */}
          {rec.conversationStarters && rec.conversationStarters.length > 0 && (
            <View
              className="rounded-2xl p-4 mb-4 bg-dategen-dark"
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-bold text-white">
                  {t("details.convoStarters")}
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
              <SectionTitle label={t("details.contactHours")} />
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
                      {t("details.address")}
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
                      {t("details.hours")}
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
                      {t("details.phone")}
                    </Text>
                    <Text className="text-sm font-semibold text-dategen-accent">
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
                      {t("details.website")}
                    </Text>
                    <Text className="text-sm font-semibold text-dategen-accent">
                      {t("details.openWebsite")}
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
                  {t("details.backupSpot")}
                </Text>
                <View className="rounded-full px-2.5 py-1 bg-dategen-pink">
                  <Text className="text-xs font-bold text-dategen-accent">
                    NEARBY
                  </Text>
                </View>
              </View>
              <View className="flex-row items-start gap-3 mb-3">
                <View className="w-10 h-10 rounded-xl items-center justify-center bg-dategen-pink">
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
                  className="flex-row items-center justify-center rounded-xl py-2.5 gap-2 bg-dategen-pink"
                >
                  <Ionicons name="navigate-outline" size={15} color="#E8739A" />
                  <Text className="text-sm font-bold text-dategen-accentDark">
                    {t("details.getDirections")}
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
          className="rounded-2xl flex-row items-center justify-center bg-dategen-dark"
          style={{ height: 56 }}
        >
          <Ionicons name="navigate" size={18} color="#E8739A" />
          <Text className="text-base font-bold text-white ml-2">
            {t("details.getDirections")}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
