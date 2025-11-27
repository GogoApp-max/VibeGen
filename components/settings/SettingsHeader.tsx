import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SettingsHeaderProps {
  title: string;
  showBackButton?: boolean;
}

export function SettingsHeader({
  title,
  showBackButton = true,
}: SettingsHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View
      className="bg-white border-b border-gray-100 px-4"
      style={{ paddingTop: Math.max(insets.top, 8) }}
    >
      <View className="flex-row items-center justify-center py-4">
        {showBackButton && (
          <TouchableOpacity
            onPress={handleBack}
            className="absolute left-0 p-2 -ml-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#000000" />
          </TouchableOpacity>
        )}
        <Text className="text-lg font-bold text-black">{title}</Text>
      </View>
    </View>
  );
}
