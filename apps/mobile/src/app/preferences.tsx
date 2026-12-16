import { Text } from "../components/Typography";
import { useState } from "react";
import { Switch, View } from "react-native";
import { Redirect } from "expo-router";
import { useSession } from "../lib/session";
import { useResource } from "../lib/useResource";
import { useT } from "../lib/i18n";
import { Screen, Feedback, Button, colors, styles } from "../components/ui";
type Consent = { channel: string; channelStatus: string };
export default function Preferences() {
  const { identity } = useSession();
  return (
    <PreferencesContent
      key={identity.journeyId + (identity.token ? ":signed-in" : ":guest")}
    />
  );
}
function PreferencesContent() {
  const { identity, api } = useSession(),
    t = useT();
  const { data, loading, error, reload } = useResource<{ consents: Consent[] }>(
      identity.token ? "/account/consents" : null,
    ),
    [changes, setChanges] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState("");
  const values = (data?.consents || []).map((c) => ({
    ...c,
    channelStatus: changes[c.channel] || c.channelStatus,
  }));
  if (!identity.token) return <Redirect href="/auth" />;
  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      await api("/account/consents", "PATCH", { consents: values });
      setFeedback(t("accountPage.preferencesSaved"));
    } catch (e) {
      setFeedback((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Text style={styles.body}>
        {t("accountPage.communicationPreferencesDescription")}
      </Text>
      <Feedback loading={loading} error={error} retry={reload} />
      {values.map((v) => (
        <View key={v.channel} style={[styles.card, styles.row]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>
              {t("accountPage.channels." + v.channel.toLowerCase() + "Title")}
            </Text>
            <Text style={styles.muted}>
              {t(
                "accountPage.channels." +
                  v.channel.toLowerCase() +
                  "Description",
              )}
            </Text>
          </View>
          <Switch
            accessibilityLabel={t(
              "accountPage.channels." + v.channel.toLowerCase() + "Title",
            )}
            value={v.channelStatus === "OPTIN"}
            trackColor={{ true: colors.orange }}
            onValueChange={(value) =>
              setChanges((old) => ({
                ...old,
                [v.channel]: value ? "OPTIN" : "OPTOUT",
              }))
            }
          />
        </View>
      ))}
      <Text style={styles.body}>{feedback}</Text>
      <Button
        title={t("accountPage.savePreferences")}
        disabled={!values.length || loading}
        busy={busy}
        onPress={() => void save()}
      />
    </Screen>
  );
}
