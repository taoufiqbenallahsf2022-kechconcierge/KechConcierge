import BrandLoading from "../components/BrandLoading";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { FontReadyContext } from "../components/Typography";
import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { SessionProvider, useSession } from "../lib/session";
import { colors } from "../components/ui";
import { useT } from "../lib/i18n";
import { PageTracking } from "../lib/telemetry";
import ChatInvitation from "../components/ChatInvitation";
void SplashScreen.preventAutoHideAsync().catch(() => {});
export { ErrorBoundary } from "expo-router";
function Navigation() {
  const { ready, error } = useSession(),
    t = useT();
  if (!ready || error) return <BrandLoading error={error} />;
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.ink,
          headerStyle: { backgroundColor: "white" },
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold", fontSize: 17 },
          contentStyle: { backgroundColor: colors.cream },
          headerBackTitle: t("back"),
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[code]"
          options={{ title: "Moorish Concierge" }}
        />
        <Stack.Screen name="chat/[id]" options={{ title: "Cécile" }} />
        <Stack.Screen
          name="contact"
          options={{ title: t("contact"), presentation: "modal" }}
        />
        <Stack.Screen
          name="booking"
          options={{ title: t("request"), presentation: "modal" }}
        />
        <Stack.Screen
          name="auth"
          options={{ title: t("authModal.login"), presentation: "modal" }}
        />
        <Stack.Screen
          name="profile"
          options={{ title: t("accountPage.profileTitle") }}
        />
        <Stack.Screen
          name="preferences"
          options={{ title: t("accountPage.preferencesTitle") }}
        />
        <Stack.Screen name="about" options={{ title: t("header.about") }} />
      </Stack>
      <PageTracking />
      <ChatInvitation />
    </>
  );
}
export default function Root() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return <BrandLoading />;
  return (
    <FontReadyContext.Provider value={fontsLoaded}>
      <SafeAreaProvider>
        <SessionProvider>
          <Navigation />
        </SessionProvider>
      </SafeAreaProvider>
    </FontReadyContext.Provider>
  );
}
