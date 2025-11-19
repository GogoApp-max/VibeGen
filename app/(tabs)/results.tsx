import { Text, View } from "react-native";

export default function Results() {
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-2xl font-semibold text-tab-active">Results</Text>
      <Text className="text-base text-tab-inactive mt-2">
        AI-generated recommendations will appear here
      </Text>
    </View>
  );
}
