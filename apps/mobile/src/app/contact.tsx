import { Text } from "../components/Typography";
import { useRef, useState } from "react";

import { useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { Button, Screen, styles } from "../components/ui";
import {
  ContactFields,
  ContactValues,
  contactValid,
  RequestTypePicker,
} from "../components/ContactFields";
import { openContentLink } from "../lib/links";
export default function Contact() {
  const { identity } = useSession();
  return (
    <ContactContent
      key={identity.journeyId + (identity.token ? ":signed-in" : ":guest")}
    />
  );
}
function ContactContent() {
  const { api, profile, locale } = useSession(),
    t = useT();
  const [form, setForm] = useState<ContactValues>({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      email: profile?.email || "",
      mobilePhone: profile?.mobilePhone || "",
      comment: "",
    }),
    [type, setType] = useState("ADVISOR_GUIDE"),
    [busy, setBusy] = useState(false),
    [success, setSuccess] = useState(false),
    [error, setError] = useState("");
  const pending = useRef(false);
  async function submit() {
    if (pending.current) return;
    if (!contactValid(form)) {
      setError(
        t("contactPage.genericError") +
          " " +
          t("contactPage.validation.invalidEmail"),
      );
      return;
    }
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await api("/contact-requests", "POST", {
        ...form,
        email: form.email.trim(),
        requestType: type,
        language: locale,
      });
      setSuccess(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Text style={styles.title}>{t("contactPage.title")}</Text>
      {success ? (
        <Text accessibilityRole="alert" style={styles.body}>
          {t("success")}
        </Text>
      ) : (
        <>
          <RequestTypePicker value={type} onChange={setType} />
          <ContactFields form={form} setForm={setForm} />
          {!!error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          )}
          <Button
            title={t("contactPage.send")}
            busy={busy}
            onPress={() => void submit()}
          />
        </>
      )}
      <Button
        secondary
        title="WhatsApp"
        onPress={() => openContentLink("https://wa.me/212763066907")}
      />
      <Button
        secondary
        title="contact@moorishconcierge.com"
        onPress={() => openContentLink("mailto:contact@moorishconcierge.com")}
      />
    </Screen>
  );
}
