import { Platform } from "react-native";
import { API_URL } from "./config";
import { sendRequest, type Identity } from "./transport";
export { ApiError, type Identity } from "./transport";
export function request<T>(
  path: string,
  identity: Identity,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
) {
  return sendRequest<T>(
    API_URL,
    path,
    identity,
    method,
    body,
    signal,
    Platform.OS === "web"
      ? undefined
      : "MoorishConcierge/1.0 (" + Platform.OS + "; Mobile)",
  );
}
