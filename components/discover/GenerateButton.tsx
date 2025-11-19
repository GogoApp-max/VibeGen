import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface GenerateButtonProps {
  isGenerating: boolean;
  onGenerate: () => void;
}

export function GenerateButton({
  isGenerating,
  onGenerate,
}: GenerateButtonProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="bg-white border-t border-gray-200 px-4 pt-4 pb-6"
      style={{ paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <TouchableOpacity
        onPress={onGenerate}
        disabled={isGenerating}
        className={`bg-primary-orange rounded-xl py-4 px-6 flex-row items-center justify-center ${
          isGenerating ? "opacity-70" : ""
        }`}
      >
        <Text className="text-white text-lg font-semibold text-center">
          Generate My Vibe Recommendation
        </Text>
      </TouchableOpacity>
    </View>
  );
}
