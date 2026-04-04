import { ReactNode } from "react";
import { View } from "react-native";

interface SettingsSectionProps {
  children: ReactNode;
}

export function SettingsSection({ children }: SettingsSectionProps) {
  return (
    <View
      className="bg-white rounded-2xl mb-4 overflow-hidden"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {children}
    </View>
  );
}
