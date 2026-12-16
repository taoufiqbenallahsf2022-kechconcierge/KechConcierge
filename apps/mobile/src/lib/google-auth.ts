export type GoogleRuntime = {
  platform: string;
  expoGo: boolean;
  webClientId?: string;
  iosClientId?: string;
};
export class GoogleSignInUnavailable extends Error {
  reason: "expo-go" | "configuration";
  constructor(reason: "expo-go" | "configuration") {
    super(reason);
    this.reason = reason;
  }
}
export type GoogleSdk = {
  GoogleSignin: {
    configure: (options: {
      webClientId: string;
      iosClientId?: string;
      offlineAccess: boolean;
    }) => void;
    hasPlayServices: () => Promise<boolean>;
    signIn: () => Promise<
      | { type: "success"; data: { idToken: string | null } }
      | { type: "cancelled" }
    >;
  };
  statusCodes: { SIGN_IN_CANCELLED: string };
};
export async function googleIdToken(
  runtime: GoogleRuntime,
  load: () => Promise<GoogleSdk> = () =>
    import("@react-native-google-signin/google-signin"),
): Promise<string | null> {
  // This guard must stay before the dynamic import: Expo Go has no Google native module.
  if (runtime.expoGo || runtime.platform === "web")
    throw new GoogleSignInUnavailable("expo-go");
  if (
    !runtime.webClientId ||
    (runtime.platform === "ios" && !runtime.iosClientId)
  )
    throw new GoogleSignInUnavailable("configuration");
  const sdk = await load();
  sdk.GoogleSignin.configure({
    webClientId: runtime.webClientId,
    iosClientId: runtime.iosClientId,
    offlineAccess: false,
  });
  try {
    if (runtime.platform === "android")
      await sdk.GoogleSignin.hasPlayServices();
    const result = await sdk.GoogleSignin.signIn();
    if (result.type === "cancelled") return null;
    if (!result.data.idToken) throw new Error("Missing Google ID token");
    return result.data.idToken;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === sdk.statusCodes.SIGN_IN_CANCELLED
    )
      return null;
    throw error;
  }
}
