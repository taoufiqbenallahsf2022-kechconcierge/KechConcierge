import { Pressable, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Text } from "./Typography";
import { colors } from "./ui";
import { useT } from "../lib/i18n";
export default function CollectionEndCard({
  category,
  onPress,
}: {
  category: string;
  onPress: () => void;
}) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("viewAll") + " · " + category}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 118,
        height: 132,
        alignSelf: "flex-start",
        borderRadius: 18,
        backgroundColor: pressed ? "#F0E7DF" : "#F7F2EC",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 12,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: "white",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="arrow-forward" size={18} color={colors.ink} />
      </View>
      <View style={{ alignItems: "center", gap: 3 }}>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: colors.ink,
            textAlign: "center",
          }}
        >
          {t("viewAll")}
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontSize: 11,
            lineHeight: 15,
            color: colors.muted,
            textAlign: "center",
          }}
        >
          {category}
        </Text>
      </View>
    </Pressable>
  );
}
