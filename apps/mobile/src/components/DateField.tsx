import { Text } from "./Typography";
import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { styles, Field } from "./ui";
export function dateString(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function DateField({
  label,
  value,
  onChange,
  minimum,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimum?: string;
}) {
  const [open, setOpen] = useState(false);
  if (Platform.OS === "web")
    return (
      <Field
        label={label + " (YYYY-MM-DD)"}
        value={value}
        onChangeText={onChange}
        placeholder="YYYY-MM-DD"
      />
    );
  return (
    <View style={{ gap: 7 }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => setOpen(true)}
        style={styles.input}
      >
        <Text style={styles.body}>{value || "—"}</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          mode="date"
          value={value ? new Date(value + "T12:00:00") : new Date()}
          minimumDate={
            minimum
              ? new Date(minimum + "T00:00:00")
              : new Date(new Date().setHours(0, 0, 0, 0))
          }
          onChange={(event, date) => {
            setOpen(Platform.OS === "ios");
            if (event.type !== "dismissed" && date) onChange(dateString(date));
          }}
        />
      )}
    </View>
  );
}
