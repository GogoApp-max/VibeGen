import { ReactNode } from "react";
import { View } from "react-native";

interface SettingsSectionProps {
  children: ReactNode;
}

export function SettingsSection({ children }: SettingsSectionProps) {
  return (
    <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4 overflow-hidden">
      {children}
    </View>
  );
}
