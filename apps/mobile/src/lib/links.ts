import { Alert, Linking } from "react-native";
import { router } from "expo-router";
import { categories } from "./domain";
import { WEBSITE_URL } from "./config";
export function openContentLink(input: string) {
  try {
    const url = new URL(input, WEBSITE_URL);
    if (!["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) return;
    const ours = url.origin === new URL(WEBSITE_URL).origin;
    const parts = url.pathname
      .replace(/^\/(en|fr|es|pt|it|de)(?=\/|$)/, "")
      .split("/")
      .filter(Boolean);
    if (ours) {
      const category = categories.find((c) => c.slug === parts[0]);
      if (category) {
        if (parts[1])
          router.push({
            pathname: "/product/[code]",
            params: { code: decodeURIComponent(parts[1]), type: category.type },
          });
        else
          router.push({
            pathname: "/explore",
            params: { type: category.type },
          });
        return;
      }
      if (!parts.length) {
        router.push("/");
        return;
      }
      if (parts[0] === "services") {
        router.push("/explore");
        return;
      }
      if (parts[0] === "chat") {
        router.push("/chat/new");
        return;
      }
      if (["contact", "about"].includes(parts[0])) {
        router.push(parts[0] === "contact" ? "/contact" : "/about");
        return;
      }
    }
    void Linking.openURL(url.toString()).catch(() =>
      Alert.alert("Unable to open this link."),
    );
  } catch {
    /* Ignore malformed links from content. */
  }
}
