import { Text } from "../components/Typography";
import { useRef, useState } from "react";
import { Pressable, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Product, money, validDates, categoryFor } from "../lib/domain";
import { useSession } from "../lib/session";
import { useResource } from "../lib/useResource";
import { useT } from "../lib/i18n";
import { Screen, Feedback, Button, styles, colors } from "../components/ui";
import { DateField } from "../components/DateField";
import {
  ContactFields,
  ContactValues,
  contactValid,
} from "../components/ContactFields";
export default function Booking() {
  const { identity } = useSession();
  return (
    <BookingContent
      key={identity.journeyId + (identity.token ? ":signed-in" : ":guest")}
    />
  );
}
function BookingContent() {
  const params = useLocalSearchParams<{
      code: string;
      type: string;
      planId?: string;
      action?: string;
    }>(),
    { api, locale, profile } = useSession(),
    t = useT();
  const {
    data: p,
    loading,
    error,
    reload,
  } = useResource<Product>(
    "/products/details/" +
      encodeURIComponent(params.code || "") +
      "?type=" +
      encodeURIComponent(params.type || "") +
      "&lang=" +
      locale.toUpperCase(),
  );
  const [planId, setPlan] = useState(params.planId || ""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState(""),
    [success, setSuccess] = useState(false);
  const [form, setForm] = useState<ContactValues>({
    firstName: profile?.firstName || "",
    lastName: profile?.lastName || "",
    email: profile?.email || "",
    mobilePhone: profile?.mobilePhone || "",
    comment: "",
  });
  const pending = useRef(false);
  const trip = params.action === "trip",
    plan = p?.plans?.find((p) => p.id === planId);
  async function submit() {
    if (!p || pending.current) return;
    setFeedback("");
    if (!validDates(start, end)) {
      setFeedback(t("start") + " / " + t("end") + ": YYYY-MM-DD");
      return;
    }
    if (p.plans?.length && !plan) {
      setFeedback(t("choosePlan"));
      return;
    }
    const subject = [p.title, plan?.title].filter(Boolean).join(" — "),
      comment = subject + " · " + start + " → " + end;
    if (!trip && !contactValid({ ...form, comment })) {
      setFeedback(t("contactPage.validation.invalidEmail"));
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      if (trip) {
        await api("/trip-cart/items", "POST", {
          productId: p.id,
          productType: p.type,
          productName: p.title,
          category: categoryFor(p.type)?.slug,
          image: p.thumbnail,
          plans: p.plans || [],
          planId: plan?.id,
          planTitle: plan?.title,
          startDate: start,
          endDate: end,
        });
        router.replace("/trip");
      } else {
        await api("/contact-requests", "POST", {
          ...form,
          email: form.email.trim(),
          comment,
          subject,
          requestType: "PRODUCT_REQUEST",
          language: locale,
        });
        setSuccess(true);
      }
    } catch (e) {
      setFeedback((e as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Feedback loading={loading} error={error} retry={reload} />
      {p && (
        <>
          <Text style={styles.eyebrow}>{trip ? t("add") : t("request")}</Text>
          <Text style={styles.title}>{p.title}</Text>
          {success ? (
            <>
              <Text accessibilityRole="alert" style={styles.body}>
                {t("success")}
              </Text>
              <Button title={t("back")} onPress={() => router.back()} />
            </>
          ) : (
            <>
              {!!p.plans?.length && (
                <>
                  <Text style={styles.heading}>{t("choosePlan")}</Text>
                  <ScrollView
                    horizontal
                    contentContainerStyle={{ gap: 10 }}
                    showsHorizontalScrollIndicator={false}
                  >
                    {p.plans.map((option) => (
                      <Pressable
                        key={option.id}
                        onPress={() => setPlan(option.id)}
                        style={[
                          styles.card,
                          {
                            width: 230,
                            borderColor:
                              planId === option.id
                                ? colors.orange
                                : colors.line,
                          },
                        ]}
                      >
                        <Text style={styles.heading}>{option.title}</Text>
                        <Text style={styles.price}>
                          {money(option.salePrice, locale, option.currency)}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </>
              )}
              <DateField
                label={t("start")}
                value={start}
                onChange={(value) => {
                  setStart(value);
                  if (end && end < value) setEnd(value);
                }}
              />
              <DateField
                label={t("end")}
                value={end}
                onChange={setEnd}
                minimum={start}
              />
              {!trip && (
                <ContactFields form={form} setForm={setForm} comment={false} />
              )}
              <Text accessibilityRole="alert" style={styles.error}>
                {feedback}
              </Text>
              <Button
                title={trip ? t("add") : t("request")}
                busy={busy}
                onPress={() => void submit()}
              />
            </>
          )}
        </>
      )}
    </Screen>
  );
}
