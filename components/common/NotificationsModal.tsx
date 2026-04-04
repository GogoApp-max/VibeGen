import { AppNotification, NOTIFICATIONS } from "@/constants/notifications";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Modal, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

interface Props {
  visible: boolean;
  readIds: Set<string>;
  onClose: () => void;
}

function NotificationRow({
  item,
  isUnread,
}: {
  item: AppNotification;
  isUnread: boolean;
}) {
  return (
    <View
      className="flex-row items-start px-5 py-4"
      style={{
        borderLeftWidth: isUnread ? 3 : 3,
        borderLeftColor: isUnread ? "#E8739A" : "transparent",
        backgroundColor: isUnread ? "#FFF8FA" : "#FFFFFF",
      }}
    >
      {/* Icon circle */}
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3 mt-0.5"
        style={{ backgroundColor: `${item.iconColor}18` }}
      >
        <Ionicons name={item.icon as any} size={18} color={item.iconColor} />
      </View>

      {/* Text */}
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-0.5">
          <Text className="text-sm font-bold text-dategen-dark flex-1 mr-2">
            {item.title}
          </Text>
          <Text className="text-xs text-gray-400">{item.date}</Text>
        </View>
        <Text className="text-sm text-gray-500 leading-5">{item.body}</Text>
      </View>
    </View>
  );
}

export function NotificationsModal({ visible, readIds, onClose }: Props) {
  const { t } = useTranslation();
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center px-5 py-3">
          <View className="flex-1">
            <Text className="text-base font-bold text-dategen-dark">
              {t("notifications.title")}
            </Text>
            <Text className="text-xs text-gray-400 font-medium mt-0.5">
              {t("notifications.subtitle")}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="w-9 h-9 rounded-full bg-white items-center justify-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 4,
              elevation: 2,
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={20} color="#1A1A2E" />
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View className="h-px bg-gray-100 mx-5 mb-2" />

        {/* Notification list */}
        <FlatList
          data={NOTIFICATIONS}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View className="h-px bg-gray-100 mx-5" />
          )}
          renderItem={({ item }) => (
            <NotificationRow item={item} isUnread={!readIds.has(item.id)} />
          )}
          ListEmptyComponent={
            <View className="items-center justify-center py-16">
              <Ionicons
                name="notifications-off-outline"
                size={40}
                color="#D1D5DB"
              />
              <Text className="text-sm text-gray-400 mt-3">
                {t("notifications.empty")}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}
