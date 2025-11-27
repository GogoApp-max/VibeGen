import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

interface GenerateButtonProps {
  isGenerating: boolean;
  onGenerate: () => void;
}

export function GenerateButton({
  isGenerating,
  onGenerate,
}: GenerateButtonProps) {
  return (
    <TouchableOpacity
      onPress={onGenerate}
      disabled={isGenerating}
      activeOpacity={0.8}
      className="absolute bottom-4 right-4 bg-primary-orange rounded-full flex-row items-center justify-center px-5"
      style={{
        height: 56,
        elevation: 8,
        opacity: isGenerating ? 0.8 : 1,
      }}
    >
      {isGenerating ? (
        <>
          <ActivityIndicator size="small" color="white" />
          <Text className="text-white text-base font-semibold ml-2">
            Generating...
          </Text>
        </>
      ) : (
        <>
          <Ionicons name="sparkles" size={20} color="white" />
          <Text className="text-white text-base font-semibold ml-2">
            Generate
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}
