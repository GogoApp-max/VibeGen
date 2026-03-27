import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SettingsHeaderProps {
  title: string;
  showBackButton?: boolean;
}

export function SettingsHeader({ title, showBackButton = true }: SettingsHeaderProps) {
  const router = useRouter();

  return (
    <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F8F6F7" }}>
      <View className="flex-row items-center px-5 py-3">
        {showBackButton ? (
          <TouchableOpacity
            onPress={() => router.canGoBack() && router.back()}
            className="w-9 h-9 rounded-full bg-white items-center justify-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 4,
              elevation: 2,
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={20} color="#1A1A2E" />
          </TouchableOpacity>
        ) : (
          <View className="w-9" />
        )}
        <Text className="flex-1 text-center text-base font-bold text-dategen-dark">
          {title}
        </Text>
        <View className="w-9" />
      </View>
    </SafeAreaView>
  );
}
