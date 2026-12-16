export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
export type Identity = {
  visitorId: string;
  journeyId: string;
  sessionId: string;
  token: string | null;
};
export async function sendRequest<T>(
  apiUrl: string,
  path: string,
  identity: Identity,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
  userAgent?: string,
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) controller.abort();
  const timeout = setTimeout(abort, 20000);
  try {
    const response = await fetch(`${apiUrl}/api${path}`, {
      method,
      signal: controller.signal,
      headers: {
        ...(userAgent ? { "User-Agent": userAgent } : {}),
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-visitor-id": identity.visitorId,
        "x-journey-id": identity.journeyId,
        "x-session-id": identity.sessionId,
        ...(identity.token
          ? { Authorization: `Bearer ${identity.token}` }
          : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (response.status === 204) return undefined as T;
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new ApiError(
        data.message || `Request failed (${response.status})`,
        response.status,
        data.code,
      );
    return data as T;
  } catch (error) {
    if (error instanceof ApiError || signal?.aborted) throw error;
    throw new Error(
      error instanceof Error && error.name === "AbortError"
        ? "The request timed out. Please try again."
        : "Unable to connect. Check your connection and try again.",
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}
