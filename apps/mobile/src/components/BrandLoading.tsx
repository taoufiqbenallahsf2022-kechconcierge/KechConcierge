import { Image, View } from "react-native";
import { Text } from "./Typography";
export default function BrandLoading({ error }: { error?: string | null }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFAF6",
        padding: 32,
        gap: 28,
      }}
    >
      <Image
        source={require("../../assets/brand.png")}
        accessibilityLabel="Moorish Concierge"
        resizeMode="contain"
        style={{ width: 112, height: 112 }}
      />
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{
            fontSize: 14,
            lineHeight: 22,
            color: "#8C3030",
            textAlign: "center",
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
