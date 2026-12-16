import { Text } from "../../components/Typography";
import { View } from "react-native";
import { router } from "expo-router";
import { useSession } from "../../lib/session";
import { useT } from "../../lib/i18n";
import { Screen, styles, Button } from "../../components/ui";
import LanguagePicker from "../../components/LanguagePicker";
import { openContentLink } from "../../lib/links";
import { WEBSITE_URL } from "../../lib/config";
export default function Account() {
  const { profile, identity, logout, locale } = useSession(),
    t = useT();
  const web = (path: string) =>
    WEBSITE_URL + (locale === "en" ? "" : "/" + locale) + path;
  return (
    <Screen>
      <Text style={styles.eyebrow}>MOORISH CONCIERGE</Text>
      <Text style={styles.title}>
        {profile ? profile.firstName : t("account")}
      </Text>
      {identity.token ? (
        <View style={styles.card}>
          <Text style={styles.body}>{profile?.email}</Text>
          <Button
            secondary
            title={t("accountPage.profileTitle")}
            onPress={() => router.push("/profile")}
          />
          <Button
            secondary
            title={t("accountPage.preferencesTitle")}
            onPress={() => router.push("/preferences")}
          />
          <Button
            secondary
            title={t("header.logout")}
            onPress={() => void logout()}
          />
        </View>
      ) : (
        <Button
          title={t("header.login")}
          onPress={() => router.push("/auth")}
        />
      )}
      <Text style={styles.heading}>{t("language")}</Text>
      <LanguagePicker />
      <Button
        secondary
        title={t("header.about")}
        onPress={() => router.push("/about")}
      />
      <Button
        secondary
        title={t("contact")}
        onPress={() => router.push("/contact")}
      />
      <Button
        secondary
        title={t("footer.terms")}
        onPress={() => openContentLink(web("/terms"))}
      />
      <Button
        secondary
        title={t("footer.privacy")}
        onPress={() => openContentLink(web("/terms#privacy"))}
      />
      <Button
        secondary
        title={t("footer.refundPolicy")}
        onPress={() => openContentLink(web("/terms#refund-policy"))}
      />
      <Text style={styles.muted}>{t("footer.slogan")}</Text>
    </Screen>
  );
}
