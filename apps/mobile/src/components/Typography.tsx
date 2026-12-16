import { createContext, useContext, forwardRef } from "react";
import {
  Text as NativeText,
  TextInput as NativeInput,
  StyleSheet,
  type TextProps,
  type TextInputProps,
} from "react-native";
export const FontReadyContext = createContext(false);
function face(weight: unknown) {
  const number = Number(weight) || 400;
  return number >= 700
    ? "Inter_700Bold"
    : number >= 600
      ? "Inter_600SemiBold"
      : number >= 500
        ? "Inter_500Medium"
        : "Inter_400Regular";
}
export function Text({ style, ...props }: TextProps) {
  const loaded = useContext(FontReadyContext),
    flat = StyleSheet.flatten(style);
  return (
    <NativeText
      {...props}
      style={[
        style,
        {
          fontFamily: loaded ? face(flat?.fontWeight) : undefined,
          fontWeight: loaded ? undefined : flat?.fontWeight,
          includeFontPadding: false,
        },
      ]}
    />
  );
}
export const TextInput = forwardRef<
  React.ComponentRef<typeof NativeInput>,
  TextInputProps
>(function TextInput({ style, ...props }, ref) {
  const loaded = useContext(FontReadyContext);
  return (
    <NativeInput
      {...props}
      ref={ref}
      style={[
        style,
        {
          fontFamily: loaded ? "Inter_400Regular" : undefined,
          includeFontPadding: false,
        },
      ]}
    />
  );
});
