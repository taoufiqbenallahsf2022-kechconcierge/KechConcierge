import { router } from "expo-router";
import { Screen, Button } from "../components/ui";
import { useT } from "../lib/i18n";
export default function Missing() {
  const t = useT();
  return (
    <Screen>
      <Button title={t("discover")} onPress={() => router.replace("/")} />
    </Screen>
  );
}
