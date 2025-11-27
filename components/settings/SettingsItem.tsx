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
  iconColor = "#FFB347",
  label,
  value,
  onPress,
  rightElement,
  showChevron = true,
  isLast = false,
}: SettingsItemProps) {
  const content = (
    <View
      className={`flex-row items-center justify-between py-4 px-4 ${
        !isLast ? "border-b border-gray-100" : ""
      }`}
    >
      <View className="flex-row items-center flex-1">
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${iconColor}20` }}
        >
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text className="text-base text-gray-900 flex-1">{label}</Text>
      </View>
      <View className="flex-row items-center">
        {value && <Text className="text-sm text-gray-500 mr-2">{value}</Text>}
        {rightElement}
        {showChevron && !rightElement && (
          <Ionicons name="chevron-forward" size={20} color="#AAAAAA" />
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
