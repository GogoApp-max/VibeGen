import { Switch, View } from "react-native";

interface ThemeToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export function ThemeToggle({ value, onValueChange }: ThemeToggleProps) {
  return (
    <View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#E5E5E5", true: "#4A90E2" }}
        thumbColor="#FFFFFF"
        ios_backgroundColor="#E5E5E5"
      />
    </View>
  );
}
