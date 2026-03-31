import { DATE_TEMPLATES, DateTemplate } from "@/constants/templates";
import { getStopType } from "@/constants/stopTypes";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Template() {
  const router = useRouter();
  const { subscriptionTier } = useRevenueCat();
  const [showPaywall, setShowPaywall] = useState(false);
  const isFree = subscriptionTier === "FREE";

  const handleTemplatePress = (template: DateTemplate) => {
    if (isFree) {
      setShowPaywall(true);
      return;
    }
    router.push({
      pathname: "/template-preferences",
      params: {
        templateId: template.id,
        templateTitle: template.title,
        templateStops: JSON.stringify(template.stops),
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="px-5 py-3">
        <Text className="text-base font-bold text-dategen-dark">Date Planner</Text>
        <Text className="text-xs text-gray-400 font-medium mt-0.5">
          Pick a flow, we plan the whole night
        </Text>
      </View>

      {/* Template grid — dimmed when free */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        style={{ opacity: isFree ? 0.32 : 1 }}
        scrollEnabled={!isFree}
      >
        <View className="gap-4">
          {DATE_TEMPLATES.map((template) => (
            <TouchableOpacity
              key={template.id}
              activeOpacity={0.88}
              onPress={() => handleTemplatePress(template)}
              style={{
                borderRadius: 20,
                overflow: "hidden",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 4,
              }}
            >
              <View style={{ aspectRatio: 16 / 7 }}>
                <Image
                  source={{ uri: template.imageUri }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                  transition={200}
                />
                <View
                  className="absolute inset-0"
                  style={{
                    backgroundColor: "rgba(0,0,0,0.44)",
                    justifyContent: "flex-end",
                  }}
                >
                  <View className="p-4">
                    {/* Mood badge */}
                    <View
                      className="self-start rounded-full px-3 py-1 mb-2"
                      style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
                    >
                      <Text className="text-white text-xs font-bold tracking-widest uppercase">
                        {template.mood}
                      </Text>
                    </View>

                    {/* Title */}
                    <Text className="text-white text-lg font-bold mb-3">
                      {template.title}
                    </Text>

                    {/* Stop sequence */}
                    <View className="flex-row items-center flex-wrap gap-1">
                      {template.stops.map((stopId, idx) => {
                        const stop = getStopType(stopId);
                        if (!stop) return null;
                        return (
                          <View key={stopId} className="flex-row items-center">
                            <View
                              className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                              style={{ backgroundColor: "rgba(255,255,255,0.22)" }}
                            >
                              <Ionicons
                                name={stop.icon as any}
                                size={11}
                                color="#FFFFFF"
                              />
                              <Text className="text-white text-xs font-semibold">
                                {stop.label}
                              </Text>
                            </View>
                            {idx < template.stops.length - 1 && (
                              <Ionicons
                                name="chevron-forward"
                                size={12}
                                color="rgba(255,255,255,0.55)"
                                style={{ marginHorizontal: 2 }}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Invisible overlay to capture taps when free */}
      {isFree && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowPaywall(true)}
          className="absolute inset-0"
          style={{ top: 64 }}
        />
      )}

      {/* Upgrade modal */}
      <Modal
        visible={showPaywall}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPaywall(false)}
      >
        <View
          className="flex-1 items-center justify-center px-8"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <View className="w-full rounded-3xl p-6 items-center bg-white">
            <View className="w-16 h-16 rounded-full items-center justify-center mb-4 bg-dategen-pink">
              <Ionicons name="trail-sign-outline" size={28} color="#E8739A" />
            </View>

            <Text className="text-lg font-bold text-dategen-dark mb-2 text-center">
              Unlock Date Planner
            </Text>
            <Text className="text-sm text-gray-400 text-center mb-6 leading-5">
              Full-evening itineraries with multiple stops{"\n"}are available
              for Pro subscribers.
            </Text>

            <TouchableOpacity
              onPress={() => {
                setShowPaywall(false);
                router.push("/subscription");
              }}
              className="w-full rounded-full items-center justify-center mb-3 bg-dategen-dark"
              style={{ height: 48 }}
              activeOpacity={0.85}
            >
              <Text className="text-white font-bold text-base">
                Upgrade to Pro
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowPaywall(false)}
              className="py-2"
            >
              <Text className="text-sm text-gray-400 font-medium">
                Maybe later
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
