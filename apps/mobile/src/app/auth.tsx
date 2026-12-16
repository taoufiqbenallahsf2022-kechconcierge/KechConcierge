import { Alert, Pressable, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, Screen, Field, Button, styles } from "../components/ui";
import { GoogleSignInUnavailable } from "../lib/google-auth";
import { Text } from "../components/Typography";
import { useRef, useState } from "react";

import { router } from "expo-router";
import { useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import LanguagePicker from "../components/LanguagePicker";
export default function Auth() {
  const { api, login, loginGoogle, locale } = useSession(),
    t = useT();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login"),
    [firstName, setFirst] = useState(""),
    [lastName, setLast] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [phone, setPhone] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const pending = useRef(false);
  function change(mode: "login" | "signup" | "forgot") {
    setMode(mode);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirm("");
  }
  async function submit() {
    if (pending.current) return;
    setError("");
    setSuccess("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t("authModal.invalidEmail"));
      return;
    }
    if (
      mode === "signup" &&
      (!firstName.trim() ||
        !lastName.trim() ||
        password.length < 6 ||
        password !== confirm)
    ) {
      setError(
        !firstName.trim() || !lastName.trim()
          ? t("authModal.requiredField").replace(
              "{{field}}",
              t(
                !firstName.trim()
                  ? "authModal.firstName"
                  : "authModal.lastName",
              ),
            )
          : password !== confirm
            ? t("authModal.passwordsDoNotMatch")
            : t("authModal.passwordTooShort"),
      );
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
        if (router.canGoBack()) router.back();
        else router.replace("/account");
      } else if (mode === "signup") {
        await api("/auth/signup", "POST", {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
          mobilePhone: phone,
          language: locale,
        });
        setSuccess(
          t("authModal.verificationSentPrefix") +
            " " +
            email +
            ". " +
            t("authModal.verificationSentSuffix"),
        );
        setPassword("");
        setConfirm("");
      } else {
        await api("/password/forgot-password", "POST", {
          email: email.trim(),
          language: locale,
        });
        setSuccess(t("forgotPassword.emailSent"));
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function google() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      if (await loginGoogle()) {
        if (router.canGoBack()) router.back();
        else router.replace("/account");
      }
    } catch (error) {
      if (error instanceof GoogleSignInUnavailable) {
        Alert.alert(
          t("googleUnavailableTitle"),
          t(
            error.reason === "expo-go"
              ? "googleExpoGoNotice"
              : "googleSetupNotice",
          ),
        );
      } else setError(t("authModal.googleFailed"));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Text style={styles.title}>
        {mode === "login"
          ? t("authModal.welcomeBack")
          : mode === "signup"
            ? t("authModal.createAccount")
            : t("forgotPassword.title")}
      </Text>
      <Text style={styles.muted}>
        {mode === "signup"
          ? t("authModal.signupDescription")
          : mode === "login"
            ? t("authModal.loginDescription")
            : t("forgotPassword.restoreEmailDescription")}
      </Text>
      {mode === "signup" && (
        <>
          <Field
            label={t("authModal.firstName")}
            value={firstName}
            onChangeText={setFirst}
            autoComplete="given-name"
          />
          <Field
            label={t("authModal.lastName")}
            value={lastName}
            onChangeText={setLast}
            autoComplete="family-name"
          />
          <Field
            label={t("authModal.phoneNumber")}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />
          <LanguagePicker />
        </>
      )}
      <Field
        label={t("authModal.emailAddress")}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      {mode !== "forgot" && (
        <Field
          label={t("authModal.password")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      )}
      {mode === "signup" && (
        <Field
          label={t("authModal.confirmPassword")}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {!!success && (
        <Text accessibilityRole="alert" style={styles.body}>
          {success}
        </Text>
      )}
      <Button
        title={
          mode === "login"
            ? t("authModal.login")
            : mode === "signup"
              ? t("authModal.signup")
              : t("forgotPassword.sendResetLink")
        }
        busy={busy}
        onPress={() => void submit()}
      />
      {mode !== "forgot" && (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginVertical: 2,
            }}
          >
            <View
              style={{ height: 1, flex: 1, backgroundColor: colors.line }}
            />
            <Text style={styles.muted}>{t("authModal.or")}</Text>
            <View
              style={{ height: 1, flex: 1, backgroundColor: colors.line }}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void google()}
            style={{
              minHeight: 44,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#DADCE0",
              backgroundColor: "white",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 12,
              opacity: busy ? 0.5 : 1,
            }}
          >
            <Ionicons name="logo-google" size={18} color={colors.ink} />
            <Text
              style={{ fontSize: 14, fontWeight: "500", color: colors.ink }}
            >
              {t("googleContinue")}
            </Text>
          </Pressable>
        </>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => change(mode === "login" ? "signup" : "login")}
        style={{
          minHeight: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            textDecorationLine: "underline",
            color: colors.ink,
          }}
        >
          {mode === "login"
            ? t("authModal.createAccount")
            : t("authModal.backToLogin")}
        </Text>
      </Pressable>
      {mode === "login" && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => change("forgot")}
          style={{
            minHeight: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 13, color: colors.muted }}>
            {t("authModal.forgotPassword")}
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}
