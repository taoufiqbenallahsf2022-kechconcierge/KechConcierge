export function resolveApiUrl(
  explicit: string | undefined,
  hostUri: string | undefined,
  development: boolean,
) {
  if (explicit) {
    const url = new URL(explicit);
    if (!["http:", "https:"].includes(url.protocol))
      throw new Error("The API URL must use HTTP or HTTPS.");
    if (!development && url.protocol !== "https:")
      throw new Error("Release builds require an HTTPS API URL.");
    return url.toString().replace(/\/$/, "");
  }
  if (!development)
    throw new Error(
      "Set EXPO_PUBLIC_API_URL to your website-api HTTPS address before building.",
    );
  const hostname = hostUri?.replace(/^https?:\/\//, "").split(":")[0];
  if (!hostname || hostname.endsWith("exp.direct"))
    throw new Error(
      "Set EXPO_PUBLIC_API_URL to an API address reachable from your phone.",
    );
  return `http://${hostname}:3001`;
}
