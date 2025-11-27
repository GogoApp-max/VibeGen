import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmButtonStyle?: "primary" | "danger";
}

export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  confirmButtonStyle = "primary",
}: ConfirmationDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/50 items-center justify-center px-4">
        <View className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl">
          {/* Icon */}
          <View className="items-center mb-4">
            <View
              className={`rounded-full p-4 ${
                confirmButtonStyle === "danger"
                  ? "bg-red-100"
                  : "bg-primary-blue/10"
              }`}
            >
              <Ionicons
                name={
                  confirmButtonStyle === "danger" ? "warning" : "help-circle"
                }
                size={32}
                color={confirmButtonStyle === "danger" ? "#EF4444" : "#87CEEB"}
              />
            </View>
          </View>

          {/* Title */}
          <Text className="text-xl font-bold text-gray-900 text-center mb-2">
            {title}
          </Text>

          {/* Message */}
          <Text className="text-sm text-gray-600 text-center mb-6 leading-5">
            {message}
          </Text>

          {/* Buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 bg-gray-100 rounded-xl py-3.5 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-base font-semibold text-gray-700">
                {cancelText}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              className={`flex-1 rounded-xl py-3.5 items-center ${
                confirmButtonStyle === "danger"
                  ? "bg-red-500"
                  : "bg-primary-orange"
              }`}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
