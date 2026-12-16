import { test } from "node:test";
import assert from "node:assert/strict";
import {
  googleIdToken,
  GoogleSignInUnavailable,
  type GoogleSdk,
} from "../src/lib/google-auth.ts";
test("Expo Go never loads or invokes the missing native Google module", async () => {
  let imported = false;
  await assert.rejects(
    () =>
      googleIdToken(
        { platform: "android", expoGo: true, webClientId: "web-client" },
        async () => {
          imported = true;
          throw new Error("Native module missing");
        },
      ),
    (e) => e instanceof GoogleSignInUnavailable && e.reason === "expo-go",
  );
  assert.equal(imported, false);
});
test("missing native client configuration is caught before loading Google", async () => {
  let imported = false;
  await assert.rejects(
    () =>
      googleIdToken({ platform: "android", expoGo: false }, async () => {
        imported = true;
        throw new Error("Not configured");
      }),
    (e) => e instanceof GoogleSignInUnavailable && e.reason === "configuration",
  );
  assert.equal(imported, false);
});
test("configured native sign-in returns an ID token for the existing backend verification", async () => {
  let client = "";
  const sdk: GoogleSdk = {
    GoogleSignin: {
      configure: (options) => {
        client = options.webClientId;
      },
      hasPlayServices: async () => true,
      signIn: async () => ({
        type: "success",
        data: { idToken: "synthetic-id-token" },
      }),
    },
    statusCodes: { SIGN_IN_CANCELLED: "cancelled" },
  };
  assert.equal(
    await googleIdToken(
      {
        platform: "android",
        expoGo: false,
        webClientId: "existing-web-client",
      },
      async () => sdk,
    ),
    "synthetic-id-token",
  );
  assert.equal(client, "existing-web-client");
});
test("cancelling native Google sign-in returns no token and is not treated as a failed login", async () => {
  const sdk: GoogleSdk = {
    GoogleSignin: {
      configure: () => {},
      hasPlayServices: async () => true,
      signIn: async () => ({ type: "cancelled" }),
    },
    statusCodes: { SIGN_IN_CANCELLED: "cancelled" },
  };
  assert.equal(
    await googleIdToken(
      { platform: "android", expoGo: false, webClientId: "web-client" },
      async () => sdk,
    ),
    null,
  );
});
