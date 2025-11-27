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
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          <Text className="text-lg font-bold text-gray-900 text-center mb-3">
            {title}
          </Text>
          <Text className="text-sm text-gray-600 text-center mb-6">
            {message}
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 bg-gray-100 rounded-xl py-3 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-base font-semibold text-gray-700">
                {cancelText}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              className={`flex-1 rounded-xl py-3 items-center ${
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
