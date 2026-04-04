import { NotificationsModal } from "@/components/common/NotificationsModal";
import { ScenarioCard } from "@/components/discover/ScenarioCard";
import { SCENARIOS } from "@/constants/discover";
import {
  NOTIFICATIONS,
  NOTIFICATIONS_STORAGE_KEY,
} from "@/constants/notifications";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { getMonthlyRequestStatus } from "@/utils/monthlyRequestTracker";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_WIDTH = SCREEN_WIDTH - 42;

interface TrendingCard {
  id: string;
  titleKey: string;
  subtitleKey: string;
  scenarioLabelKey: string;
  imageUri: string;
}

const TRENDING_CARDS: TrendingCard[] = [
  {
    id: "hanami",
    titleKey: "home.trending_flowerPicnic",
    subtitleKey: "home.trending_flowerPicnicSubtitle",
    scenarioLabelKey: "home.trending_flowerPicnicScenario",
    imageUri:
      "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=800&q=80",
  },
  {
    id: "river-walk",
    titleKey: "home.trending_riverWalk",
    subtitleKey: "home.trending_riverWalkSubtitle",
    scenarioLabelKey: "home.trending_riverWalkScenario",
    imageUri:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
  },
  {
    id: "park-date",
    titleKey: "home.trending_parkDate",
    subtitleKey: "home.trending_parkDateSubtitle",
    scenarioLabelKey: "home.trending_parkDateScenario",
    imageUri:
      "https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=800&q=80",
  },
  {
    id: "animal-cafe",
    titleKey: "home.trending_animalCafe",
    subtitleKey: "home.trending_animalCafeSubtitle",
    scenarioLabelKey: "home.trending_animalCafeScenario",
    imageUri:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80",
  },
];

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { subscriptionTier, isPro, isLoading: revenueCatLoading } = useRevenueCat();
  const [showAllScenarios, setShowAllScenarios] = useState(false);
  const [activeTrendingIndex, setActiveTrendingIndex] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [usageStatus, setUsageStatus] = useState<{
    used: number;
    remaining: number;
    limit: number;
  } | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY).then((raw) => {
      if (raw) setReadIds(new Set(JSON.parse(raw) as string[]));
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!revenueCatLoading && !isPro) {
        getMonthlyRequestStatus(user?.id || null, subscriptionTier || "FREE").then(
          setUsageStatus,
        );
      }
    }, [revenueCatLoading, isPro, user?.id, subscriptionTier]),
  );

  const unreadCount = NOTIFICATIONS.filter((n) => !readIds.has(n.id)).length;

  const handleOpenNotifications = useCallback(async () => {
    const allIds = NOTIFICATIONS.map((n) => n.id);
    const newSet = new Set(allIds);
    setReadIds(newSet);
    await AsyncStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(allIds),
    );
    setShowNotifications(true);
  }, []);

  const visibleScenarios = showAllScenarios ? SCENARIOS : SCENARIOS.slice(0, 6);

  const handleScenarioPress = (scenarioId: string) => {
    const scenario = SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    router.push({
      pathname: "/preferences",
      params: {
        scenarioId: scenario.id,
        scenarioLabel: scenario.label,
      },
    });
  };

  const handleTrendingPress = (card: TrendingCard) => {
    router.push({
      pathname: "/preferences",
      params: {
        scenarioId: card.id,
        scenarioLabel: t(card.scenarioLabelKey),
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-3">
        <View className="flex-row items-center gap-2">
          <Image
            source={require("../../assets/images/mascot-neutral.png")}
            style={{ width: 36, height: 36, borderRadius: 10 }}
            contentFit="contain"
          />
          <Text className="text-xl font-bold text-dategen-dark tracking-tight">
            {t("home.appName")}
          </Text>
        </View>
        <TouchableOpacity
          className="w-9 h-9 items-center justify-center"
          onPress={handleOpenNotifications}
        >
          <View className="relative">
            <Ionicons name="notifications-outline" size={22} color="#1A1A2E" />
            {unreadCount > 0 && (
              <View className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 items-center justify-center">
                <Text className="text-white font-bold text-[9px]">
                  {unreadCount}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Hero headline */}
        <View className="px-5 pt-2 pb-6 flex-row items-flex-start">
          <View className="flex-1 pr-2">
            <Text className="text-xl font-extrabold text-dategen-dark leading-tight">
              {t("home.headline")}
            </Text>
            <Text className="text-sm text-gray-400 mt-2 font-medium">
              {t("home.subheadline")}
            </Text>
            {!isPro && usageStatus && usageStatus.used > 0 && (
              <TouchableOpacity
                onPress={() => router.push("/subscription")}
                activeOpacity={0.75}
                className="flex-row items-center gap-1.5 self-start mt-3"
              >
                <View
                  className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
                  style={{
                    backgroundColor:
                      usageStatus.remaining === 0
                        ? "#FEE2E2"
                        : usageStatus.remaining === 1
                          ? "#FEF3C7"
                          : "#F3F4F6",
                  }}
                >
                  <Ionicons
                    name="flash"
                    size={11}
                    color={
                      usageStatus.remaining === 0
                        ? "#DC2626"
                        : usageStatus.remaining === 1
                          ? "#D97706"
                          : "#9CA3AF"
                    }
                  />
                  <Text
                    className="text-xs font-semibold"
                    style={{
                      color:
                        usageStatus.remaining === 0
                          ? "#DC2626"
                          : usageStatus.remaining === 1
                            ? "#D97706"
                            : "#6B7280",
                    }}
                  >
                    {usageStatus.remaining === 0
                      ? t("home.noFreePlansLeft")
                      : t("home.plansUsed", { used: usageStatus.used, limit: usageStatus.limit })}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
        {/* Trending cards */}
        <View className="px-6 mb-8">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(
                e.nativeEvent.contentOffset.x / CARD_WIDTH,
              );
              setActiveTrendingIndex(idx);
            }}
          >
            {TRENDING_CARDS.map((card) => (
              <TouchableOpacity
                key={card.id}
                activeOpacity={0.88}
                style={{ width: CARD_WIDTH }}
                className="rounded-2xl overflow-hidden"
                onPress={() => handleTrendingPress(card)}
              >
                <View style={{ aspectRatio: 4 / 2 }}>
                  <Image
                    source={{ uri: card.imageUri }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                  <View
                    className="absolute inset-0"
                    style={{
                      justifyContent: "flex-end",
                    }}
                  >
                    <View className="p-4">
                      <View className="bg-white/20 self-start px-3 py-1 rounded-full mb-2">
                        <Text className="text-white text-xs font-bold tracking-widest uppercase">
                          {t("home.trending")}
                        </Text>
                      </View>
                      <Text className="text-white text-base font-bold">
                        {t(card.titleKey)}
                      </Text>
                      <Text className="text-white text-xs mt-1">
                        {t(card.subtitleKey)}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Pagination dots */}
          <View className="flex-row justify-center gap-1.5 mt-3">
            {TRENDING_CARDS.map((_, i) => (
              <View
                key={i}
                className="rounded-full"
                style={{
                  width: i === activeTrendingIndex ? 20 : 6,
                  height: 6,
                  backgroundColor:
                    i === activeTrendingIndex ? "#1A1A2E" : "#D1D5DB",
                }}
              />
            ))}
          </View>
        </View>
        {/* Scenario grid */}
        <View className="px-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-dategen-dark">
              {t("home.whatsTheVibe")}
            </Text>
            {/* <TouchableOpacity onPress={() => setShowAllScenarios((v) => !v)}>
              <Text className="text-sm font-semibold text-dategen-accent">
                {showAllScenarios ? "Show less" : "See all"}
              </Text>
            </TouchableOpacity> */}
          </View>

          <View className="gap-3">
            {Array.from(
              { length: Math.ceil(visibleScenarios.length / 2) },
              (_, rowIndex) => (
                <View key={rowIndex} className="flex-row gap-3">
                  {visibleScenarios
                    .slice(rowIndex * 2, rowIndex * 2 + 2)
                    .map((scenario) => (
                      <ScenarioCard
                        key={scenario.id}
                        scenario={scenario}
                        isSelected={false}
                        onPress={() => handleScenarioPress(scenario.id)}
                      />
                    ))}
                  {visibleScenarios.slice(rowIndex * 2, rowIndex * 2 + 2)
                    .length === 1 && <View className="flex-1" />}
                </View>
              ),
            )}
          </View>
        </View>
      </ScrollView>

      <NotificationsModal
        visible={showNotifications}
        readIds={readIds}
        onClose={() => setShowNotifications(false)}
      />
    </SafeAreaView>
  );
}
