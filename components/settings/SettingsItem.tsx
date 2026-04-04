import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface SettingsItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  label: string;
  value?: string;
  onPress?: () => void;
  rightElement?: ReactNode;
  showChevron?: boolean;
  isLast?: boolean;
}

export function SettingsItem({
  icon,
  iconColor = "#E8739A",
  label,
  value,
  onPress,
  rightElement,
  showChevron = true,
  isLast = false,
}: SettingsItemProps) {
  const content = (
    <View
      className={`flex-row items-center justify-between py-3.5 px-4 ${
        !isLast ? "border-b border-gray-50" : ""
      }`}
    >
      <View className="flex-row items-center flex-1">
        <View
          className="w-9 h-9 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: `${iconColor}18` }}
        >
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <Text className="text-sm font-semibold text-dategen-dark flex-1">{label}</Text>
      </View>
      <View className="flex-row items-center gap-1">
        {value && <Text className="text-xs text-gray-400 mr-1">{value}</Text>}
        {rightElement}
        {showChevron && !rightElement && (
          <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View>{content}</View>;
}
