import { Pressable, View, Keyboard } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { TextInput } from "./Typography";
import { colors } from "./ui";
import { useT } from "../lib/i18n";
export default function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderColor: "#E7E4DF",
        backgroundColor: "white",
        borderRadius: 28,
        paddingHorizontal: 16,
        minHeight: 50,
        boxShadow: "0 2px 8px rgba(21,44,57,0.06)",
      }}
    >
      <Ionicons name="search-outline" size={20} color={colors.ink} />
      <TextInput
        accessibilityLabel={t("search")}
        placeholder={t("search")}
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={() => Keyboard.dismiss()}
        style={{
          flex: 1,
          minHeight: 48,
          fontSize: 14,
          color: colors.ink,
          paddingVertical: 10,
        }}
      />
      {!!value && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("clearSearch")}
          hitSlop={10}
          onPress={() => onChange("")}
          style={{ padding: 4 }}
        >
          <Ionicons name="close-circle" size={19} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}
