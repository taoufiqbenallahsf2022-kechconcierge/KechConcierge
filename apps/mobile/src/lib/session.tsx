import Constants, { ExecutionEnvironment } from "expo-constants";
import { googleIdToken } from "./google-auth";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { AppState, Platform } from "react-native";
import { ApiError, Identity, request } from "./api";
import { Locale, locales, Profile } from "./domain";

const SessionContext = createContext<Session | null>(null);
type Session = {
  ready: boolean;
  error: string | null;
  identity: Identity;
  profile: Profile | null;
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  api: <T>(
    path: string,
    method?: string,
    body?: unknown,
    signal?: AbortSignal,
  ) => Promise<T>;
};
const TOKEN_KEY = "moorish.mobile.access-token";
let previewToken: string | null = null;
const tokenStorage = {
  get: () =>
    Platform.OS === "web"
      ? Promise.resolve(previewToken)
      : SecureStore.getItemAsync(TOKEN_KEY),
  set: (token: string) =>
    Platform.OS === "web"
      ? Promise.resolve((previewToken = token))
      : SecureStore.setItemAsync(TOKEN_KEY, token),
  remove: () =>
    Platform.OS === "web"
      ? Promise.resolve((previewToken = null))
      : SecureStore.deleteItemAsync(TOKEN_KEY),
};
const initialIdentity: Identity = {
  visitorId: "",
  journeyId: "",
  sessionId: "",
  token: null,
};
export function SessionProvider({ children }: React.PropsWithChildren) {
  const [identity, setIdentity] = useState(initialIdentity),
    [profile, setProfile] = useState<Profile | null>(null);
  const [locale, updateLocale] = useState<Locale>("en"),
    [ready, setReady] = useState(false),
    [error, setError] = useState<string | null>(null);
  const current = useRef(identity);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [stored, token] = await Promise.all([
          AsyncStorage.multiGet([
            "moorish.mobile.visitor",
            "moorish.mobile.journey",
            "moorish.mobile.locale",
          ]),
          tokenStorage.get(),
        ]);
        const visitorId = stored[0][1] || `visitor_${randomUUID()}`,
          journeyId = stored[1][1] || randomUUID();
        await AsyncStorage.multiSet([
          ["moorish.mobile.visitor", visitorId],
          ["moorish.mobile.journey", journeyId],
        ]);
        const restored = {
          visitorId,
          journeyId,
          sessionId: randomUUID(),
          token,
        };
        if (!mounted) return;
        current.current = restored;
        setIdentity(restored);
        const language = stored[2][1];
        if (locales.includes(language as Locale))
          updateLocale(language as Locale);
        if (token) {
          try {
            const result = await request<{ profile: Profile }>(
              "/account/me",
              restored,
            );
            if (mounted) setProfile(result.profile);
          } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
              await tokenStorage.remove();
              const reset = {
                ...restored,
                token: null,
                journeyId: randomUUID(),
              };
              await AsyncStorage.setItem(
                "moorish.mobile.journey",
                reset.journeyId,
              );
              current.current = reset;
              if (mounted) setIdentity(reset);
            }
          }
        }
      } catch {
        if (mounted)
          setError("Unable to restore your session. Please restart the app.");
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);
  const logout = useCallback(async () => {
    await tokenStorage.remove();
    const next = {
      ...current.current,
      token: null,
      journeyId: randomUUID(),
      sessionId: randomUUID(),
    };
    await AsyncStorage.setItem("moorish.mobile.journey", next.journeyId);
    current.current = next;
    setIdentity(next);
    setProfile(null);
  }, []);
  const api = useCallback(
    async <T,>(
      path: string,
      method = "GET",
      body?: unknown,
      signal?: AbortSignal,
    ) => {
      const owner = current.current;
      try {
        return await request<T>(path, owner, method, body, signal);
      } catch (e) {
        if (
          e instanceof ApiError &&
          e.status === 401 &&
          owner.token &&
          current.current.token === owner.token &&
          current.current.journeyId === owner.journeyId
        )
          await logout();
        throw e;
      }
    },
    [logout],
  );
  const refreshProfile = useCallback(async () => {
    const owner = current.current;
    const result = await api<{ profile: Profile }>("/account/me");
    if (
      current.current.token === owner.token &&
      current.current.journeyId === owner.journeyId
    )
      setProfile(result.profile);
  }, [api]);
  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api<{ accessToken: string; individual: Profile }>(
        "/auth/login",
        "POST",
        { email, password },
      );
      await tokenStorage.set(result.accessToken);
      const next = { ...current.current, token: result.accessToken };
      current.current = next;
      setIdentity(next);
      setProfile(result.individual);
    },
    [api],
  );
  const loginGoogle = useCallback(async () => {
    const idToken = await googleIdToken({
      platform: Platform.OS,
      expoGo:
        Constants.executionEnvironment === ExecutionEnvironment.StoreClient,
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    });
    if (!idToken) return false;
    const result = await api<{ accessToken: string; individual: Profile }>(
      "/auth/google-auth",
      "POST",
      { idToken, language: locale },
    );
    await tokenStorage.set(result.accessToken);
    const next = { ...current.current, token: result.accessToken };
    current.current = next;
    setIdentity(next);
    setProfile(result.individual);
    return true;
  }, [api, locale]);
  const setLocale = useCallback(async (value: Locale) => {
    await AsyncStorage.setItem("moorish.mobile.locale", value);
    updateLocale(value);
  }, []);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && current.current.token)
        void refreshProfile().catch(() => {});
    });
    return () => sub.remove();
  }, [refreshProfile]);
  return (
    <SessionContext.Provider
      value={{
        ready,
        error,
        identity,
        profile,
        locale,
        setLocale,
        login,
        loginGoogle,
        logout,
        refreshProfile,
        api,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionProvider is required");
  return session;
}
