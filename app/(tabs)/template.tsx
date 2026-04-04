import { getStopType } from "@/constants/stopTypes";
import { DATE_TEMPLATES, DateTemplate } from "@/constants/templates";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export default function Template() {
  const router = useRouter();
  const { t } = useTranslation();

  const handleTemplatePress = (template: DateTemplate) => {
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
        <Text className="text-base font-bold text-dategen-dark">
          {t("template.title")}
        </Text>
        <Text className="text-xs text-gray-400 font-medium mt-0.5">
          {t("template.subtitle")}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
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
                        {t(`templateMoods.${template.mood}`, { defaultValue: template.mood })}
                      </Text>
                    </View>

                    {/* Title */}
                    <Text className="text-white text-lg font-bold mb-3">
                      {t(`templateTitles.${template.id}`, { defaultValue: template.title })}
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
                              style={{
                                backgroundColor: "rgba(255,255,255,0.22)",
                              }}
                            >
                              <Ionicons
                                name={stop.icon as any}
                                size={11}
                                color="#FFFFFF"
                              />
                              <Text className="text-white text-xs font-semibold">
                                {t(`stopTypes.${stop.id}`, { defaultValue: stop.label })}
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

    </SafeAreaView>
  );
}
