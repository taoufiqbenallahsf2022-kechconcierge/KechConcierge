import { Text } from "./Typography";
import { ScrollView, Pressable } from "react-native";
import { locales } from "../lib/domain";
import { useSession } from "../lib/session";
import { colors, styles } from "./ui";
export default function LanguagePicker() {
  const { locale, setLocale } = useSession();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      {locales.map((code) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: locale === code }}
          key={code}
          onPress={() => void setLocale(code)}
          style={[
            styles.pill,
            { backgroundColor: locale === code ? colors.ink : "white" },
          ]}
        >
          <Text
            style={{
              color: locale === code ? "white" : colors.ink,
              fontWeight: "700",
            }}
          >
            {code.toUpperCase()}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
