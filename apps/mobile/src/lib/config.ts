import { Platform } from "react-native";
import Constants from "expo-constants";

// Expo supplies the computer's LAN address to Expo Go. A phone's localhost is the phone itself.
import { resolveApiUrl } from "./environment";
export const API_URL = resolveApiUrl(
  process.env.EXPO_PUBLIC_API_URL,
  Constants.expoConfig?.hostUri ||
    (Platform.OS === "web" && typeof window !== "undefined"
      ? window.location.hostname
      : undefined),
  __DEV__,
);
export const WEBSITE_URL = (
  process.env.EXPO_PUBLIC_WEBSITE_URL || "https://moorishconcierge.com"
).replace(/\/$/, "");
export const CECILE_IMAGE =
  "https://imagedelivery.net/qcrNy2QA3vt3EbTLsOQBpA/5b445fa7-6859-4ac0-6585-84cd621b6400/public";
