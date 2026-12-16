import { Text } from "../../components/Typography";
import TripItemCard from "../../components/TripItemCard";
import { useCallback, useRef, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
} from "react-native";
import { useHeaderHeight } from "expo-router/react-navigation";

import { router, useFocusEffect } from "expo-router";
import { Cart } from "../../lib/domain";
import { useResource } from "../../lib/useResource";
import { useSession } from "../../lib/session";
import { useT } from "../../lib/i18n";
import { Screen, Feedback, Button, styles, colors } from "../../components/ui";
import {
  ContactFields,
  ContactValues,
  contactError,
} from "../../components/ContactFields";
export default function Trip() {
  const { identity } = useSession();
  return (
    <TripContent
      key={identity.journeyId + (identity.token ? ":signed-in" : ":guest")}
    />
  );
}
function TripContent() {
  const headerHeight = useHeaderHeight();
  const [checkout, setCheckout] = useState(false);
  const { api, profile, locale } = useSession(),
    t = useT();
  const { data, setData, loading, error, reload } = useResource<{
    cart: Cart | null;
  }>("/trip-cart");
  const [form, setForm] = useState<ContactValues>({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      email: profile?.email || "",
      mobilePhone: profile?.mobilePhone || "",
      comment: "",
    }),
    [feedback, setFeedback] = useState(""),
    [busy, setBusy] = useState(false),
    [success, setSuccess] = useState(false),
    [hasRequest, setHasRequest] = useState(false);
  const submittedRequest = useRef<string | null>(null),
    pending = useRef(false);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          if (!checkout) return false;
          if (!busy) setCheckout(false);
          return true;
        },
      );
      return () => subscription.remove();
    }, [checkout, busy]),
  );
  const items = data?.cart?.items || [];
  async function submit() {
    if (pending.current || !items.length) return;
    const validationError = contactError(
      { ...form, comment: "Trip request" },
      t,
    );
    if (validationError) {
      setFeedback(validationError);
      return;
    }
    pending.current = true;
    setBusy(true);
    setFeedback("");
    try {
      let requestId = submittedRequest.current;
      if (!requestId) {
        const response = await api<{ contactRequest: { id: string } }>(
          "/contact-requests",
          "POST",
          {
            ...form,
            email: form.email.trim(),
            requestType: "PRODUCT_REQUEST",
            subject: "Trip request",
            comment:
              items
                .map(
                  (i) =>
                    i.productName +
                    " · " +
                    (i.planTitle || "") +
                    " · " +
                    i.startDate.slice(0, 10) +
                    " → " +
                    i.endDate.slice(0, 10),
                )
                .join("\n") + (form.comment ? "\n" + form.comment : ""),
            tripItems: items.map((i) => ({
              ...i,
              startDate: i.startDate.slice(0, 10),
              endDate: i.endDate.slice(0, 10),
            })),
            language: locale,
          },
        );
        requestId = response.contactRequest.id;
        submittedRequest.current = requestId;
        setHasRequest(true);
      }
      await api("/trip-cart/submit", "POST", {
        contactRequestId: requestId,
        email: form.email.trim(),
      });
      setSuccess(true);
      setData({ cart: null });
    } catch (e) {
      setFeedback((e as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      const result = await api<{ cart: Cart }>(
        "/trip-cart/items/" + id,
        "DELETE",
      );
      setData(result);
      if (!result.cart?.items.length) setCheckout(false);
      submittedRequest.current = null;
      setHasRequest(false);
    } catch (e) {
      setFeedback((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, minHeight: 0, backgroundColor: colors.cream }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={headerHeight}
    >
      <Screen key={checkout ? "details" : "review"} style={{ minHeight: 0 }}>
        {checkout && !success && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => setCheckout(false)}
            style={{
              minHeight: 44,
              justifyContent: "center",
              alignSelf: "flex-start",
            }}
          >
            <Text style={{ color: colors.ink, fontSize: 13 }}>
              ‹ {t("tripReview")}
            </Text>
          </Pressable>
        )}
        <Text style={styles.title}>
          {checkout && !success ? t("tripDetails") : t("trip")}
        </Text>
        <Feedback loading={loading} error={error} retry={reload} />
        {success ? (
          <Text style={styles.body}>{t("success")}</Text>
        ) : !loading && !items.length ? (
          <>
            <Feedback empty />
            <Button
              title={t("explore")}
              onPress={() => router.push("/explore")}
            />
          </>
        ) : null}
        {!checkout &&
          items.map((item) => (
            <TripItemCard
              key={item.id}
              item={item}
              disabled={busy || hasRequest}
              onUpdate={(cart) => setData({ cart })}
              onRemove={() => void remove(item.id)}
            />
          ))}
        {checkout && !!items.length && (
          <>
            <Text style={styles.muted}>{t("tripDetailsHint")}</Text>
            <ContactFields
              form={form}
              setForm={setForm}
              disabled={hasRequest || busy}
            />
          </>
        )}
        {!!feedback && (
          <Text accessibilityRole="alert" style={styles.error}>
            {feedback}
          </Text>
        )}
      </Screen>
      {!!items.length && !success && (
        <View
          style={{
            flexShrink: 0,
            backgroundColor: "white",
            borderTopWidth: 1,
            borderTopColor: colors.line,
            paddingHorizontal: 18,
            paddingVertical: 12,
            gap: 8,
          }}
        >
          <Text style={styles.label}>
            {t("tripItemCount").replace("{count}", String(items.length))}
          </Text>
          <Button
            title={checkout ? t("request") : t("tripContinue")}
            busy={busy}
            disabled={loading || !!error}
            onPress={() => {
              if (checkout) void submit();
              else {
                setFeedback("");
                setCheckout(true);
              }
            }}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
