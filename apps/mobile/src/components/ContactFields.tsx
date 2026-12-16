import { Text } from "./Typography";
import { View, Pressable, ScrollView } from "react-native";
import { Field, styles, colors } from "./ui";
import { useT } from "../lib/i18n";
export type ContactValues = {
  firstName: string;
  lastName: string;
  email: string;
  mobilePhone: string;
  comment: string;
};
export function contactValid(form: ContactValues) {
  return Boolean(
    form.firstName.trim() &&
    form.lastName.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
    form.comment.trim(),
  );
}
export function ContactFields({
  form,
  setForm,
  comment = true,
  disabled = false,
}: {
  form: ContactValues;
  setForm: (form: ContactValues) => void;
  comment?: boolean;
  disabled?: boolean;
}) {
  const t = useT();
  return (
    <View style={{ gap: 16 }}>
      {(
        [
          "firstName",
          "lastName",
          "email",
          "mobilePhone",
          ...(comment ? ["comment"] : []),
        ] as (keyof ContactValues)[]
      ).map((key) => (
        <Field
          editable={!disabled}
          key={key}
          label={t("contactPage." + key)}
          value={form[key]}
          onChangeText={(value) => setForm({ ...form, [key]: value })}
          multiline={key === "comment"}
          autoCapitalize={
            key === "email"
              ? "none"
              : key === "mobilePhone"
                ? "none"
                : "sentences"
          }
          keyboardType={
            key === "email"
              ? "email-address"
              : key === "mobilePhone"
                ? "phone-pad"
                : "default"
          }
          autoComplete={
            key === "firstName"
              ? "given-name"
              : key === "lastName"
                ? "family-name"
                : key === "email"
                  ? "email"
                  : key === "mobilePhone"
                    ? "tel"
                    : "off"
          }
        />
      ))}
    </View>
  );
}
export function RequestTypePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.label}>{t("contactPage.requestType")}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {["ADVISOR_GUIDE", "SUPPORT", "PARTNERSHIP", "COMPLAINT", "OTHER"].map(
          (type) => (
            <Pressable
              key={type}
              onPress={() => onChange(type)}
              style={[
                styles.pill,
                { backgroundColor: value === type ? colors.ink : "white" },
              ]}
            >
              <Text style={{ color: value === type ? "white" : colors.ink }}>
                {t("contactPage.requestTypes." + type)}
              </Text>
            </Pressable>
          ),
        )}
      </ScrollView>
    </View>
  );
}

export function contactError(form: ContactValues, t: (key: string) => string) {
  if (!form.firstName.trim()) return t("contactPage.validation.firstName");
  if (!form.lastName.trim()) return t("contactPage.validation.lastName");
  if (!form.email.trim()) return t("contactPage.validation.email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    return t("contactPage.validation.invalidEmail");
  if (!form.comment.trim()) return t("contactPage.validation.comment");
  return "";
}
