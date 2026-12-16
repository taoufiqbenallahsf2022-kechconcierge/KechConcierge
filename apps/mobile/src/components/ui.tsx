import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, TextInput } from "./Typography";
import { useScrollTracking } from "../lib/telemetry";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useT } from "../lib/i18n";
export const colors = {
  cream: "#FFFAF6",
  paper: "#FFFFFF",
  ink: "#152C39",
  muted: "#71808C",
  orange: "#F65300",
  line: "#F2E4D8",
  night: "#121721",
};
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 18, gap: 14, paddingBottom: 40 },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.7,
  },
  heading: { fontSize: 18, fontWeight: "700", color: colors.ink },
  body: { fontSize: 14, lineHeight: 22, color: colors.ink },
  muted: { fontSize: 13, lineHeight: 20, color: colors.muted },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  price: { fontSize: 19, color: colors.orange, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "500", color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    color: colors.ink,
    fontSize: 14,
  },
  pill: {
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 13,
    paddingVertical: 9,
    backgroundColor: "white",
  },
  error: { color: "#AB2929", fontSize: 14, lineHeight: 21 },
  eyebrow: {
    color: colors.orange,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
  },
  divider: { height: 1, backgroundColor: colors.line },
});
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  busy = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: secondary ? "white" : colors.orange,
        borderWidth: 1,
        borderColor: secondary ? colors.line : colors.orange,
        opacity: disabled || busy ? 0.55 : pressed ? 0.8 : 1,
      })}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? colors.orange : "white"} />
      ) : (
        <Text
          style={{
            fontWeight: "600",
            fontSize: 14,
            color: secondary ? colors.ink : "white",
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...props}
        style={[
          styles.input,
          props.multiline && { minHeight: 92, textAlignVertical: "top" },
          props.style,
        ]}
      />
    </View>
  );
}
export function Screen({
  children,
  style,
}: React.PropsWithChildren<{ style?: ViewStyle }>) {
  const onScroll = useScrollTracking(),
    insets = useSafeAreaInsets();
  return (
    <ScrollView
      onScroll={onScroll}
      scrollEventThrottle={250}
      style={[styles.page, style]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(16, insets.bottom) + 28 },
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}
export function Feedback({
  loading,
  error,
  retry,
  empty,
}: {
  loading?: boolean;
  error?: string | null;
  retry?: () => void;
  empty?: boolean;
}) {
  const t = useT();
  if (loading)
    return <ActivityIndicator color={colors.orange} style={{ padding: 35 }} />;
  if (error)
    return (
      <View style={styles.card}>
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
        {retry && <Button title={t("retry")} onPress={retry} />}
      </View>
    );
  if (empty)
    return (
      <Text style={[styles.muted, { padding: 24, textAlign: "center" }]}>
        {t("empty")}
      </Text>
    );
  return null;
}
export function Photo({
  uri,
  label,
  height = 180,
  fit = "cover",
}: {
  uri?: string | null;
  label: string;
  height?: number;
  fit?: "cover" | "contain";
}) {
  const [failedUri, setFailedUri] = React.useState<string | null>(null);
  return uri && uri !== failedUri ? (
    <Image
      accessibilityLabel={label}
      source={{ uri }}
      onError={() => setFailedUri(uri)}
      style={{ height, width: "100%", backgroundColor: "#EFE5DC" }}
      resizeMode={fit}
    />
  ) : (
    <View
      style={{
        height,
        backgroundColor: "#EFE5DC",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}
