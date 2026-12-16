import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "../../components/ui";
import { useT } from "../../lib/i18n";
export default function Layout() {
  const t = useT(),
    insets = useSafeAreaInsets();
  const icons: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
    index: "home-outline",
    explore: "compass-outline",
    trip: "bag-handle-outline",
    chats: "chatbubble-ellipses-outline",
    account: "person-outline",
  };
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerTitle: "Moorish Concierge",
        headerTitleStyle: {
          fontFamily: "Inter_600SemiBold",
          fontSize: 17,
          color: colors.ink,
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: "below-icon",
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 10,
          lineHeight: 16,
        },
        tabBarStyle: {
          borderTopColor: colors.line,
          backgroundColor: "white",
          height: 66 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(8, insets.bottom),
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={icons[route.name]}
            color={color as string}
            size={Math.min(size, 22)}
          />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: t("discover") }} />
      <Tabs.Screen name="explore" options={{ title: t("explore") }} />
      <Tabs.Screen
        name="trip"
        options={{ title: t("trip"), tabBarHideOnKeyboard: true }}
      />
      <Tabs.Screen name="chats" options={{ title: t("chats") }} />
      <Tabs.Screen name="account" options={{ title: t("account") }} />
    </Tabs>
  );
}
