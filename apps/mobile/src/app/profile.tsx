import { Text } from "../components/Typography";
import { useState } from "react";

import { Redirect } from "expo-router";
import { useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { Screen, Field, Button, styles } from "../components/ui";
import LanguagePicker from "../components/LanguagePicker";
export default function Profile() {
  const { identity } = useSession();
  return (
    <ProfileContent
      key={identity.journeyId + (identity.token ? ":signed-in" : ":guest")}
    />
  );
}
function ProfileContent() {
  const { identity, profile, api, refreshProfile, locale } = useSession(),
    t = useT();
  const [first, setFirst] = useState(profile?.firstName || ""),
    [last, setLast] = useState(profile?.lastName || ""),
    [country, setCountry] = useState(profile?.country || ""),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState("");
  if (!identity.token) return <Redirect href="/auth" />;
  async function save() {
    if (busy) return;
    if (!first.trim() || !last.trim()) {
      setFeedback(t("accountPage.validation.firstName"));
      return;
    }
    setBusy(true);
    try {
      await api("/account/me", "PATCH", {
        firstName: first.trim(),
        lastName: last.trim(),
        country,
        language: locale,
      });
      await refreshProfile();
      setFeedback(t("accountPage.profileSaved"));
    } catch (e) {
      setFeedback((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Field
        label={t("accountPage.firstName")}
        value={first}
        onChangeText={setFirst}
      />
      <Field
        label={t("accountPage.lastName")}
        value={last}
        onChangeText={setLast}
      />
      <Field
        label={t("accountPage.country")}
        value={country}
        onChangeText={setCountry}
      />
      <Field
        label={t("accountPage.email")}
        value={profile?.email || ""}
        editable={false}
      />
      <Field
        label={t("accountPage.mobilePhone")}
        value={profile?.mobilePhone || ""}
        editable={false}
      />
      <Text style={styles.muted}>{t("accountPage.protectedFieldsNote")}</Text>
      <LanguagePicker />
      <Text accessibilityRole="alert" style={styles.body}>
        {feedback}
      </Text>
      <Button
        title={t("accountPage.saveProfile")}
        busy={busy}
        onPress={() => void save()}
      />
    </Screen>
  );
}
