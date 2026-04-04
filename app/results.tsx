import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { isBroadLocation } from "@/utils/vibeScore";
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
import { useEffect, useState } from "react";
import {
  Alert,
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
  backupSpot?: { name: string; description: string; distance: string };
}

export default function Results() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    new Set(),
  );
  const [showBackConfirmation, setShowBackConfirmation] = useState(false);
  const [savingItems, setSavingItems] = useState<Set<string>>(new Set());
  const { user } = useAuth();
  const { subscriptionTier } = useRevenueCat();

  const categories = params.categories
    ? JSON.parse(params.categories as string)
    : [];
  const styles = params.styles ? JSON.parse(params.styles as string) : [];
  const location = (params.location as string) || "All over the world";

  const parseRecommendations = (): Recommendation[] => {
    if (params.recommendations) {
      try {
        const geminiRecs: GeminiRecommendation[] = JSON.parse(
          params.recommendations as string,
        );
        return geminiRecs.map((rec) => {
          const validImages =
            rec.images && Array.isArray(rec.images)
              ? rec.images
                  .filter((url) => {
                    if (!url || typeof url !== "string") return false;
                    const t = url.trim();
                    return (
                      t !== "" &&
                      !t.toLowerCase().includes("placeholder") &&
                      !t.toLowerCase().includes("null") &&
                      (t.startsWith("http://") || t.startsWith("https://"))
                    );
                  })
                  .slice(0, 10)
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
            vibeMatch: rec.vibeMatch,
            whyThisVibe: rec.whyThisVibe,
            crowdLevel: rec.crowdLevel,
            distanceFromLocation: rec.distanceFromLocation,
            estimatedCost: rec.estimatedCost,
            conversationStarters: rec.conversationStarters,
            reservationNeeded: rec.reservationNeeded,
            dressvibe: rec.dressvibe,
            signatureItem: rec.signatureItem,
            googleRating: rec.googleRating,
            reviewCount: rec.reviewCount,
            scenarioFitScore: rec.scenarioFitScore,
            trendingOn: rec.trendingOn,
            socialProof: rec.socialProof,
            backupSpot: rec.backupSpot,
          };
        });
      } catch (error) {
        console.error("Failed to parse recommendations:", error);
      }
    }
    return [];
  };

  const recommendations = parseRecommendations();

  useEffect(() => {
    if (user && subscriptionTier === "PRO" && recommendations.length > 0) {
      const checkSavedItems = async () => {
        const savedIds = new Set<string>();
        for (const rec of recommendations) {
          try {
            const saved = await isItemSaved(user.id, rec.id);
            if (saved) savedIds.add(rec.id);
          } catch {
            /* silently fail */
          }
        }
        setSavedItems(savedIds);
      };
      checkSavedItems();
    }
  }, [user, subscriptionTier]);

  const toggleSave = async (item: Recommendation) => {
    if (!user) {
      Alert.alert(t("results.signInToSave"));
      return;
    }
    if (subscriptionTier === "FREE") {
      Alert.alert(
        t("results.proFeature"),
        t("results.savingProMsg"),
        [
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("results.upgradeToProBtn"),
            onPress: () => router.push("/subscription"),
          },
        ],
      );
      return;
    }
    if (savingItems.has(item.id)) return;
    const isCurrentlySaved = savedItems.has(item.id);
    setSavingItems((prev) => new Set(prev).add(item.id));
    setSavedItems((prev) => {
      const s = new Set(prev);
      isCurrentlySaved ? s.delete(item.id) : s.add(item.id);
      return s;
    });
    try {
      isCurrentlySaved
        ? await unsaveRecommendation(user.id, item.id)
        : await saveRecommendation(user.id, item, subscriptionTier || "FREE");
    } catch (error: any) {
      setSavedItems((prev) => {
        const s = new Set(prev);
        isCurrentlySaved ? s.add(item.id) : s.delete(item.id);
        return s;
      });
      Alert.alert(t("common.error"), error?.message || t("results.failedToSave"));
    } finally {
      setSavingItems((prev) => {
        const s = new Set(prev);
        s.delete(item.id);
        return s;
      });
    }
  };

  const handleShare = async () => {
    if (subscriptionTier !== "PRO") {
      Alert.alert(t("results.proFeature"), t("results.shareProMsg"), [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("results.upgradeToProBtn"), onPress: () => router.push("/subscription") },
      ]);
      return;
    }
    try {
      await Share.share({
        message:
          t("results.shareMsg", { location }) +
          "\n\n" +
          recommendations
            .map(
              (r, i) =>
                `${i + 1}. ${r.name}\n${r.description}${r.address ? `\n📍 ${r.address}` : ""}`,
            )
            .join("\n\n"),
        title: t("results.title"),
      });
    } catch {
      Alert.alert(t("common.error"), t("results.failedToShare"));
    }
  };

  const renderCard = (item: Recommendation, index: number) => {
    const isSaved = savedItems.has(item.id);
    const validImages = item.images.filter((url) => !failedImageUrls.has(url));
    const hasImage = validImages.length > 0;
    const vibeScore = item.vibeMatch ?? 0;

    const whySummary = item.whyThisVibe
      ? item.whyThisVibe.split(/[.!]/)[0].trim()
      : item.description;

    return (
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.88}
        onPress={() =>
          router.push({
            pathname: "/details",
            params: { recommendation: JSON.stringify(item), location },
          })
        }
        className="mb-5"
        style={{
          borderRadius: 20,
          backgroundColor: "#FFFFFF",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 4,
          overflow: "hidden",
        }}
      >
        {/* Hero image */}
        <View style={{ aspectRatio: 4 / 3, position: "relative" }}>
          {hasImage ? (
            <Image
              source={{ uri: validImages[0] }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
              onError={() =>
                setFailedImageUrls((prev) => new Set(prev).add(validImages[0]))
              }
            />
          ) : (
            <View className="w-full h-full bg-gray-100 items-center justify-center">
              <Ionicons name="image-outline" size={40} color="#D1D5DB" />
            </View>
          )}

          {/* Google rating top-right */}
          {(item.googleRating ?? 0) > 0 && (
            <View
              className="absolute top-3 right-3 flex-row items-center gap-1 rounded-full px-3 py-1.5"
              style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
            >
              <Ionicons name="star" size={12} color="#FFB347" />
              <Text className="text-xs font-bold text-white">
                {item.googleRating!.toFixed(1)}
              </Text>
            </View>
          )}

          {/* Vibe match bar bottom-left */}
          {vibeScore > 0 && (
            <View
              className="absolute bottom-3 left-3 rounded-full overflow-hidden"
              style={{
                width: 120,
                height: 22,
                backgroundColor: "rgba(0,0,0,0.35)",
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${vibeScore}%`,
                  backgroundColor: "#E8739A",
                  borderRadius: 99,
                }}
              />
              <View className="absolute inset-0 flex-row items-center px-2.5 gap-1">
                <Ionicons name="sparkles" size={10} color="#FFFFFF" />
                <Text className="text-white text-xs font-bold">
                  {t("results.vibeMatch", { score: vibeScore })}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Card body */}
        <View className="p-4">
          {/* Name row */}
          <View className="flex-row items-start justify-between mb-1">
            <View className="flex-1 mr-3">
              <Text
                className="text-lg font-bold text-dategen-dark"
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <Text className="text-xs text-gray-400 mt-0.5">
                {[
                  item.category,
                  isBroadLocation(location) ? undefined : item.distanceFromLocation,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>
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
                color={isSaved ? "#E8739A" : "#D1D5DB"}
              />
            </TouchableOpacity>
          </View>

          {/* Why recommended */}
          <View className="flex-row items-start gap-1.5 mb-3 mt-1">
            <View className="mt-0.5">
              <Ionicons name="checkmark-circle" size={14} color="#E8739A" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold tracking-widest uppercase mb-0.5 text-dategen-accent">
                {t("results.whyRecommended")}
              </Text>
              <Text
                className="text-sm text-gray-600 leading-5"
                numberOfLines={2}
              >
                {whySummary}
              </Text>
            </View>
          </View>

          {/* Plan this Date CTA */}
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { recommendation: JSON.stringify(item), location },
              })
            }
            activeOpacity={0.8}
            className="rounded-full flex-row items-center justify-center bg-dategen-pink"
            style={{ height: 44 }}
          >
            <Text className="text-sm font-bold text-dategen-dark mr-1">
              {t("results.planThisDate")}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#1A1A2E" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={() => setShowBackConfirmation(true)}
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

        <View className="flex-1 items-center">
          <Text className="text-base font-bold text-dategen-dark">
            {t("results.title")}
          </Text>
          <Text className="text-xs text-gray-400 font-medium">
            {t("results.handpicked")}
          </Text>
        </View>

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

      {/* Location + scenario pill */}
      <View className="px-5 pb-4">
        <View
          className="flex-row items-center self-start bg-white rounded-full px-4 py-2 gap-2"
          style={{ borderWidth: 1, borderColor: "#F3E8EE" }}
        >
          <Ionicons name="location-outline" size={13} color="#E8739A" />
          <Text className="text-xs font-semibold text-dategen-dark">
            {location}
          </Text>
          {(categories.length > 0 || styles.length > 0) && (
            <>
              <View className="w-px h-3 bg-gray-200" />
              <Ionicons name="sparkles-outline" size={13} color="#E8739A" />
              <Text className="text-xs font-semibold text-dategen-dark">
                {[...categories, ...styles].join(" · ")}
              </Text>
            </>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
      >
        {recommendations.length > 0 ? (
          <>
            {recommendations.map((item, index) => renderCard(item, index))}

            {/* Mascot footer */}
            <View className="items-center py-6 gap-3">
              <Image
                source={require("../assets/images/decoration-ribbon.png")}
                style={{ width: 100, height: 70 }}
                contentFit="contain"
              />
              <Text className="text-sm text-gray-400 font-medium text-center">
                {t("results.footer")}
              </Text>
            </View>
          </>
        ) : (
          <View className="items-center justify-center py-16 gap-4">
            <Image
              source={require("../assets/images/decoration-empty.png")}
              style={{ width: 96, height: 96 }}
              contentFit="contain"
            />
            <Text className="text-base font-bold text-dategen-dark">
              {t("results.noSpotsTitle")}
            </Text>
            <Text className="text-sm text-gray-400 text-center">
              {t("results.noSpotsMsg")}
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              className="rounded-2xl px-6 py-3 bg-dategen-dark"
            >
              <Text className="text-white font-bold">{t("common.back")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <ConfirmationDialog
        visible={showBackConfirmation}
        title={t("results.leaveTitle")}
        message={t("results.leaveMsg")}
        confirmText={t("results.leaveConfirm")}
        cancelText={t("results.leaveCancel")}
        onConfirm={() => {
          setShowBackConfirmation(false);
          router.back();
        }}
        onCancel={() => setShowBackConfirmation(false)}
        confirmButtonStyle="danger"
      />
    </SafeAreaView>
  );
}
