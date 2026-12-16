import { Text } from "../components/Typography";

import { router } from "expo-router";
import { useT } from "../lib/i18n";
import { Screen, Button, styles } from "../components/ui";
export default function About() {
  const t = useT();
  return (
    <Screen>
      <Text style={styles.eyebrow}>{t("aboutPage.eyebrow")}</Text>
      <Text style={styles.title}>{t("aboutPage.title")}</Text>
      <Text style={styles.body}>{t("aboutPage.heroDescription")}</Text>
      <Text style={styles.heading}>{t("aboutPage.storyTitle")}</Text>
      <Text style={styles.body}>{t("aboutPage.storyParagraph1")}</Text>
      <Text style={styles.body}>{t("aboutPage.storyParagraph3")}</Text>
      <Button
        title={t("aboutPage.exploreServices")}
        onPress={() => router.push("/explore")}
      />
      <Button
        secondary
        title={t("aboutPage.openConcierge")}
        onPress={() => router.push("/chat/new")}
      />
      <Button
        secondary
        title={t("contact")}
        onPress={() => router.push("/contact")}
      />
    </Screen>
  );
}
