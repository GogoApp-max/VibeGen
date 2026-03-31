import { Scenario } from "@/constants/discover";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

const RIBBON = require("@/assets/images/decoration-ribbon.png");

interface ScenarioCardProps {
  scenario: Scenario;
  isSelected: boolean;
  onPress: () => void;
}

interface AccentStyle {
  iconColor: string;
  iconBg: string;
}

const SCENARIO_ACCENTS: Record<string, AccentStyle> = {
  "first-date": { iconColor: "#E8739A", iconBg: "#FCEEF4" },
  "late-night": { iconColor: "#7B68EE", iconBg: "#EEEEFF" },
  "rainy-date": { iconColor: "#4A90E2", iconBg: "#EBF4FC" },
  "special-day": { iconColor: "#F4A636", iconBg: "#FEF6EA" },
  casual: { iconColor: "#4CAF82", iconBg: "#EBF7F2" },
  anniversary: { iconColor: "#E05C7B", iconBg: "#FCEEF4" },
  "make-together": { iconColor: "#2AA87E", iconBg: "#E8F7F2" },
};

const DEFAULT_ACCENT: AccentStyle = { iconColor: "#C0496A", iconBg: "#FCEEF4" };

export function ScenarioCard({
  scenario,
  isSelected,
  onPress,
}: ScenarioCardProps) {
  const accent = SCENARIO_ACCENTS[scenario.id] ?? DEFAULT_ACCENT;

  return (
    <View className="flex-1" style={{ overflow: "visible" }}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.75}
        className={`flex-1 rounded-2xl p-4 ${
          isSelected
            ? "bg-dategen-pink border-2 border-rose-300"
            : "bg-white border border-gray-100"
        }`}
        style={{
          shadowColor: isSelected ? "#E8739A" : "#000",
          shadowOffset: { width: 0, height: isSelected ? 4 : 2 },
          shadowOpacity: isSelected ? 0.18 : 0.05,
          shadowRadius: isSelected ? 12 : 8,
          elevation: isSelected ? 6 : 2,
          overflow: "visible",
        }}
      >
        {/* Ribbon — top-right corner, rotated 45°, bleeds outside card */}
        <Image
          source={RIBBON}
          style={{
            width: 44,
            height: 30,
            position: "absolute",
            top: -10,
            right: -18,
            transform: [{ rotate: "30deg" }],
            zIndex: 10,
          }}
          contentFit="contain"
        />

        {scenario.image ? (
          <View
            className="w-14 h-14 rounded-full items-center justify-center mb-3"
            style={{
              backgroundColor: isSelected
                ? "rgba(255,255,255,0.65)"
                : accent.iconBg,
            }}
          >
            <Image
              source={scenario.image}
              style={{ width: 55, height: 55 }}
              contentFit="contain"
            />
          </View>
        ) : (
          <View
            className="w-14 h-14 rounded-full items-center justify-center mb-3"
            style={{
              backgroundColor: isSelected
                ? "rgba(255,255,255,0.65)"
                : accent.iconBg,
            }}
          >
            <Ionicons
              name={scenario.icon as any}
              size={22}
              color={isSelected ? "#C0496A" : accent.iconColor}
            />
          </View>
        )}

        <Text className="text-sm font-bold text-dategen-dark leading-tight mb-1">
          {scenario.label}
        </Text>
        <Text
          className="text-xs leading-tight"
          style={{ color: isSelected ? "#C0496A" : "#9CA3AF" }}
        >
          {scenario.subtitle}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
