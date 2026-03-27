import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface GenerateButtonProps {
  isGenerating: boolean;
  location: string;
  onGenerate: () => void;
  onLocationPress: () => void;
}

export function GenerateButton({
  isGenerating,
  location,
  onGenerate,
  onLocationPress,
}: GenerateButtonProps) {
  const insets = useSafeAreaInsets();
  const locationLabel = location
    ? location.split(",")[0].trim().slice(0, 12)
    : "Set City";

  return (
    <View
      className="bg-dategen-bg border-t border-rose-100"
      style={{ paddingBottom: insets.bottom + 12, paddingTop: 12, paddingHorizontal: 20 }}
    >
      <View className="flex-row items-center gap-3">
        {/* Generate Magic CTA */}
        <TouchableOpacity
          onPress={onGenerate}
          disabled={isGenerating}
          activeOpacity={0.82}
          className="flex-1 rounded-2xl flex-row items-center justify-center"
          style={{
            height: 56,
            backgroundColor: "#FCE3EC",
            opacity: isGenerating ? 0.75 : 1,
            shadowColor: "#FCE3EC",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          {isGenerating ? (
            <>
              <ActivityIndicator size="small" color="#9B4F6A" />
              <Text className="text-sm font-bold ml-2" style={{ color: "#9B4F6A" }}>
                Finding spots...
              </Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles" size={18} color="#9B4F6A" />
              <Text className="text-base font-bold ml-2" style={{ color: "#1A1A2E" }}>
                Generate Magic
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Location badge */}
        <TouchableOpacity
          onPress={onLocationPress}
          activeOpacity={0.8}
          className="rounded-2xl flex-row items-center justify-center bg-white border border-rose-200"
          style={{
            height: 56,
            paddingHorizontal: 14,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 6,
            elevation: 3,
          }}
        >
          <Ionicons name="heart" size={16} color="#E8739A" />
          <Text className="text-xs font-bold ml-1.5" style={{ color: "#1A1A2E" }}>
            {locationLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
