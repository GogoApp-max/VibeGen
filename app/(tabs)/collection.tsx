import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { useTranslation } from "react-i18next";
import { getStopType } from "@/constants/stopTypes";
import {
  getSavedItems,
  unsaveRecommendation,
} from "@/services/savedItems";
import {
  SavedItinerary,
  deleteItinerary,
  getSavedItineraries,
} from "@/services/savedItineraries";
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
import { SafeAreaView } from "react-native-safe-area-context";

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
  googleRating?: number;
  trendingOn?: string[];
}

type ActiveTab = "spots" | "plans";

export default function Collection() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, isLoading: authLoading } = useAuth();
  const { subscriptionTier } = useRevenueCat();

  const [activeTab, setActiveTab] = useState<ActiveTab>("spots");
  const [savedSpots, setSavedSpots] = useState<Recommendation[]>([]);
  const [savedPlans, setSavedPlans] = useState<SavedItinerary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());

  // Image modal state (kept for potential future use)
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [selectedImageList, setSelectedImageList] = useState<string[]>([]);
  const imageScrollViewRef = useRef<ScrollView>(null);

  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  const loadAll = useCallback(async () => {
    if (!user) return;
    if (subscriptionTier === "FREE") {
      setIsLoading(false);
      setSavedSpots([]);
      setSavedPlans([]);
      return;
    }
    setIsLoading(true);
    try {
      const [spotItems, planItems] = await Promise.all([
        getSavedItems(user.id),
        getSavedItineraries(user.id),
      ]);
      const spots: Recommendation[] = spotItems.map((item) => ({
        ...item.recommendation,
        isSaved: true,
      }));
      setSavedSpots(spots);
      setSavedPlans(planItems);
    } catch (error: any) {
      Alert.alert(t("common.error"), error?.message || t("collection.failedToLoadCollection"));
    } finally {
      setIsLoading(false);
    }
  }, [user, subscriptionTier]);

  useEffect(() => {
    if (user && !authLoading) {
      loadAll();
    }
  }, [user, authLoading, loadAll]);

  useFocusEffect(
    useCallback(() => {
      if (user && !authLoading && subscriptionTier !== "FREE") {
        loadAll();
      }
    }, [user, authLoading, subscriptionTier, loadAll])
  );

  const toggleSave = async (item: Recommendation) => {
    if (!user) {
      Alert.alert(t("common.error"), t("collection.pleaseSignIn"));
      return;
    }
    Alert.alert(
      t("collection.removeFromCollection"),
      t("collection.removeSpotMsg", { name: item.name }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("collection.remove"),
          style: "destructive",
          onPress: async () => {
            try {
              await unsaveRecommendation(user.id, item.id);
              setSavedSpots((prev) => prev.filter((i) => i.id !== item.id));
            } catch (error: any) {
              Alert.alert(t("common.error"), error?.message || t("collection.failedToRemoveItem"));
            }
          },
        },
      ]
    );
  };

  const handleDeletePlan = (plan: SavedItinerary) => {
    Alert.alert(
      t("collection.removeFromCollection"),
      t("collection.removePlanMsg", { name: plan.itinerary.templateTitle }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("collection.remove"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItinerary(plan.id);
              setSavedPlans((prev) => prev.filter((p) => p.id !== plan.id));
            } catch (error: any) {
              Alert.alert(t("common.error"), error?.message || t("collection.failedToRemovePlan"));
            }
          },
        },
      ]
    );
  };

  const handleViewPlan = (plan: SavedItinerary) => {
    router.push({
      pathname: "/itinerary-results",
      params: {
        itinerary: JSON.stringify(plan.itinerary.stops),
        templateId: plan.itinerary.templateId,
        templateTitle: plan.itinerary.templateTitle,
        location: plan.itinerary.location,
        budget: plan.itinerary.budget,
        savedItineraryId: plan.id,
      },
    });
  };

  const scrollToImage = (index: number) => {
    if (imageScrollViewRef.current) {
      imageScrollViewRef.current.scrollTo({ x: index * screenWidth, animated: true });
    }
  };

  const renderSpotCard = (item: Recommendation, index: number) => {
    const validImages = (item.images || []).filter((url) => !failedImageUrls.has(url));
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
            params: { recommendation: JSON.stringify(item) },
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

          {vibeScore > 0 && (
            <View
              className="absolute top-3 right-3 flex-row items-center gap-1 rounded-full px-3 py-1.5"
              style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
            >
              <Ionicons name="star" size={12} color="#FFB347" />
              <Text className="text-xs font-bold text-white">
                {(vibeScore / 20).toFixed(1)}
              </Text>
            </View>
          )}

          {vibeScore > 0 && (
            <View
              className="absolute bottom-3 left-3 rounded-full overflow-hidden"
              style={{ width: 120, height: 22, backgroundColor: "rgba(0,0,0,0.35)" }}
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
                  {vibeScore}% match
                </Text>
              </View>
            </View>
          )}
        </View>

        <View className="p-4">
          <View className="flex-row items-start justify-between mb-1">
            <View className="flex-1 mr-3">
              <Text className="text-lg font-bold text-dategen-dark" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-xs text-gray-400 mt-0.5">
                {[item.category, item.distanceFromLocation].filter(Boolean).join(" · ")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                toggleSave(item);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="bookmark" size={22} color="#E8739A" />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-start gap-1.5 mb-3 mt-1">
            <View className="mt-0.5">
              <Ionicons name="checkmark-circle" size={14} color="#E8739A" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold tracking-widest uppercase mb-0.5 text-dategen-accent">
                {t("collection.whyRecommended")}
              </Text>
              <Text className="text-sm text-gray-600 leading-5" numberOfLines={2}>
                {whySummary}
              </Text>
            </View>
          </View>

          {item.tags && item.tags.length > 0 && (
            <View className="flex-row flex-wrap gap-1.5 mb-3">
              {item.tags.slice(0, 3).map((tag, tagIndex) => (
                <View key={tagIndex} className="bg-rose-50 px-2.5 py-1 rounded-full">
                  <Text className="text-xs text-rose-400">{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { recommendation: JSON.stringify(item) },
              })
            }
            activeOpacity={0.8}
            className="rounded-full flex-row items-center justify-center bg-dategen-pink"
            style={{ height: 44 }}
          >
            <Text className="text-sm font-bold text-dategen-dark mr-1">
              {t("collection.viewDetails")}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#1A1A2E" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPlanCard = (plan: SavedItinerary) => {
    const { templateTitle, location, budget, stops } = plan.itinerary;
    return (
      <View
        key={plan.id}
        className="mb-5 bg-white"
        style={{
          borderRadius: 20,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 4,
          overflow: "hidden",
        }}
      >
        {/* Title row */}
        <View className="flex-row items-center justify-between px-4 pt-4 pb-1">
          <Text
            className="text-base font-bold text-dategen-dark flex-1 mr-3"
            numberOfLines={1}
          >
            {templateTitle}
          </Text>
          <TouchableOpacity
            onPress={() => handleDeletePlan(plan)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Meta row */}
        <View className="flex-row items-center gap-2 px-4 pb-3">
          <Ionicons name="location-outline" size={12} color="#E8739A" />
          <Text className="text-xs text-gray-400 font-medium">{location}</Text>
          <View className="w-px h-3 bg-gray-200" />
          <Ionicons name="cash-outline" size={12} color="#E8739A" />
          <Text className="text-xs text-gray-400 font-medium">{budget}</Text>
        </View>

        {/* Stop sequence pills */}
        <View className="flex-row items-center flex-wrap gap-1 px-4 pb-4">
          {stops.map((stop, idx) => {
            const stopType = getStopType(stop.stopType) ??
              getStopType(stop.stopType.toLowerCase().replace(/\s+/g, "-"));
            if (!stopType) return null;
            return (
              <View key={idx} className="flex-row items-center">
              <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1 bg-dategen-highlight">
                <Ionicons name={stopType.icon as any} size={11} color="#C0496A" />
                <Text className="text-xs font-semibold text-dategen-accentDark">
                  {stopType.label}
                </Text>
              </View>
                {idx < stops.length - 1 && (
                  <Ionicons
                    name="chevron-forward"
                    size={12}
                    color="#D1D5DB"
                    style={{ marginHorizontal: 2 }}
                  />
                )}
              </View>
            );
          })}
        </View>

        {/* Divider */}
        <View className="h-px bg-gray-100 mx-4" />

        {/* CTA */}
        <View className="p-4">
          <TouchableOpacity
            onPress={() => handleViewPlan(plan)}
            activeOpacity={0.8}
            className="rounded-full flex-row items-center justify-center bg-dategen-pink"
            style={{ height: 44 }}
          >
            <Text className="text-sm font-bold text-dategen-dark mr-1">
              {t("collection.viewPlan")}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#1A1A2E" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-dategen-bg px-6">
        <Image
          source={require("../../assets/images/decoration-empty.png")}
          style={{ width: 96, height: 96 }}
          contentFit="contain"
        />
        <Text className="text-base font-bold text-dategen-dark mt-4 mb-2 text-center">
          {t("collection.signInTitle")}
        </Text>
        <Text className="text-sm text-gray-400 text-center mb-6">
          {t("collection.signInSubtitle")}
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/signin")}
          className="rounded-full px-8 py-3 bg-dategen-dark"
          activeOpacity={0.8}
        >
          <Text className="text-white font-bold">{t("common.signIn")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (subscriptionTier === "FREE") {
    return (
      <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
        <View className="px-5 py-3">
          <Text className="text-base font-bold text-dategen-dark">{t("collection.title")}</Text>
          <Text className="text-xs text-gray-400 font-medium mt-0.5">{t("collection.subtitle")}</Text>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <View
            className="items-center justify-center rounded-full mb-4 bg-dategen-pink"
            style={{ width: 72, height: 72 }}
          >
            <Ionicons name="lock-closed-outline" size={32} color="#E8739A" />
          </View>
          <Text className="text-base font-bold text-dategen-dark mb-2 text-center">
            {t("collection.proFeature")}
          </Text>
          <Text className="text-sm text-gray-400 text-center mb-6 leading-5">
            {t("collection.proMsg")}
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/subscription")}
            className="rounded-full px-8 py-3 bg-dategen-dark"
            activeOpacity={0.8}
          >
            <Text className="text-white font-bold">{t("collection.upgradeToProBtn")}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (authLoading || isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-dategen-bg">
        <ActivityIndicator size="large" color="#E8739A" />
        <Text className="text-sm text-gray-400 mt-3">{t("collection.loadingCollection")}</Text>
      </View>
    );
  }

  const spotCount = savedSpots.length;
  const planCount = savedPlans.length;

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="px-5 py-3">
        <Text className="text-base font-bold text-dategen-dark">{t("collection.title")}</Text>
        <Text className="text-xs text-gray-400 font-medium mt-0.5">
          {activeTab === "spots"
            ? t("collection.spotsSaved_other", { count: spotCount })
            : t("collection.plansSaved_other", { count: planCount })}
        </Text>
      </View>

      {/* Tab switcher */}
      <View className="flex-row items-center px-5 pb-4 gap-2">
        <TouchableOpacity
          onPress={() => setActiveTab("spots")}
          activeOpacity={0.75}
          className="rounded-full px-5 py-2"
          style={{
            backgroundColor: activeTab === "spots" ? "#1A1A2E" : "#FFFFFF",
            borderWidth: 1.5,
            borderColor: activeTab === "spots" ? "#1A1A2E" : "#E5E7EB",
          }}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: activeTab === "spots" ? "#FFFFFF" : "#6B7280" }}
          >
            {t("collection.spots")} {spotCount > 0 ? `(${spotCount})` : ""}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab("plans")}
          activeOpacity={0.75}
          className="rounded-full px-5 py-2"
          style={{
            backgroundColor: activeTab === "plans" ? "#1A1A2E" : "#FFFFFF",
            borderWidth: 1.5,
            borderColor: activeTab === "plans" ? "#1A1A2E" : "#E5E7EB",
          }}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: activeTab === "plans" ? "#FFFFFF" : "#6B7280" }}
          >
            {t("collection.plans")} {planCount > 0 ? `(${planCount})` : ""}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Spots tab */}
      {activeTab === "spots" && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        >
          {savedSpots.length > 0 ? (
            <>
              {savedSpots.map((item, index) => renderSpotCard(item, index))}
              <View className="items-center py-6 gap-3">
                <Image
                  source={require("../../assets/images/decoration-ribbon.png")}
                  style={{ width: 100, height: 70 }}
                  contentFit="contain"
                />
                <Text className="text-sm text-gray-400 font-medium text-center">
                  {t("collection.collectionFooter")}
                </Text>
              </View>
            </>
          ) : (
            <View className="items-center justify-center py-16 gap-4">
              <Image
                source={require("../../assets/images/decoration-empty.png")}
                style={{ width: 96, height: 96 }}
                contentFit="contain"
              />
              <Text className="text-base font-bold text-dategen-dark">
                {t("collection.nothingSaved")}
              </Text>
              <Text className="text-sm text-gray-400 text-center">
                {t("collection.nothingSavedHint")}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Plans tab */}
      {activeTab === "plans" && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        >
          {savedPlans.length > 0 ? (
            <>
              {savedPlans.map((plan) => renderPlanCard(plan))}
              <View className="items-center py-6 gap-3">
                <Image
                  source={require("../../assets/images/decoration-ribbon.png")}
                  style={{ width: 100, height: 70 }}
                  contentFit="contain"
                />
                <Text className="text-sm text-gray-400 font-medium text-center">
                  {t("collection.plansFooter")}
                </Text>
              </View>
            </>
          ) : (
            <View className="items-center justify-center py-16 gap-4">
              <Image
                source={require("../../assets/images/decoration-empty.png")}
                style={{ width: 96, height: 96 }}
                contentFit="contain"
              />
              <Text className="text-base font-bold text-dategen-dark">
                {t("collection.noPlansTitle")}
              </Text>
              <Text className="text-sm text-gray-400 text-center">
                {t("collection.noPlansHint")}
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/template")}
                className="rounded-full px-8 py-3 bg-dategen-dark"
                activeOpacity={0.8}
              >
                <Text className="text-white font-bold">{t("collection.startPlanning")}</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}

      {/* Full screen image modal (unused, kept for future use) */}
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
                    style={{ width: screenWidth, height: screenHeight }}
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
    </SafeAreaView>
  );
}
