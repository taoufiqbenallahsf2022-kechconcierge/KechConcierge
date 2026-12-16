import { request } from "./api";
import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { useGlobalSearchParams, usePathname } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useSession } from "./session";
import { categories } from "./domain";
type Page = {
  id: string;
  path: string;
  type: string;
  started: number;
  sequence: number;
};
let current: Page | null = null;
let send: ((events: unknown[]) => Promise<unknown>) | null = null;
export function interaction(
  eventType: string,
  target: string,
  metadata: Record<string, unknown> = {},
) {
  if (!current || !send) return;
  const p = current;
  void send([
    {
      id: randomUUID(),
      pageInstanceId: p.id,
      pageUrl: p.path,
      pageType: p.type,
      eventType,
      target,
      component: p.type,
      occurredAt: new Date().toISOString(),
      sequence: ++p.sequence,
      elapsedMs: Math.min(Date.now() - p.started, 2147483647),
      inputType: "touch",
      pointerCapability: "coarse",
      hoverCapability: false,
      metadata,
    },
  ]).catch(() => {});
}
export function PageTracking() {
  const { api, locale, identity } = useSession(),
    pathname = usePathname(),
    params = useGlobalSearchParams<{ type?: string; code?: string }>();
  const previous = useRef("");
  useEffect(() => {
    const category = categories.find((c) => c.type === params.type);
    const path =
      pathname.startsWith("/product/") && category
        ? "/" + category.slug + "/" + encodeURIComponent(params.code || "")
        : pathname
            .replace(/\/chat\/[^/]+/, "/chat")
            .replace(/\/pay\/[^/]+/, "/pay/:token");
    const p = {
      id: randomUUID(),
      path,
      type: category
        ? "product"
        : pathname === "/"
          ? "home"
          : pathname.split("/")[1] || "home",
      started: Date.now(),
      sequence: 0,
    };
    current = p;
    send = (events) => request("/interactions", identity, "POST", { events });
    void api("/page-visits", "POST", {
      pageUrl: path,
      pageName: category ? params.code : pathname,
      language: locale,
      sessionId: identity.sessionId,
      clientPageInstanceId: p.id,
      navigationType: "client_navigation",
      previousPageUrl: previous.current || null,
      clientVisitedAt: new Date().toISOString(),
      source: "mobile-app",
    }).catch(() => {});
    previous.current = path;
    interaction("page_enter", p.type, { channel: Platform.OS });
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active")
        interaction("page_engagement", p.type, {
          duration: Date.now() - p.started,
        });
    });
    return () => {
      interaction("page_leave", p.type, { duration: Date.now() - p.started });
      sub.remove();
      if (current === p) {
        current = null;
        send = null;
      }
    };
  }, [
    api,
    pathname,
    params.type,
    params.code,
    locale,
    identity.journeyId,
    identity.sessionId,
    identity,
  ]);
  return null;
}
export function useScrollTracking(target = "content") {
  const milestones = useRef(new Set<number>());
  const pathname = usePathname();
  useEffect(() => {
    milestones.current.clear();
  }, [pathname]);
  return (event: {
    nativeEvent: {
      contentOffset: { y: number };
      layoutMeasurement: { height: number };
      contentSize: { height: number };
    };
  }) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    if (contentSize.height <= layoutMeasurement.height) return;
    const percent = Math.min(
      100,
      Math.round(
        ((contentOffset.y + layoutMeasurement.height) / contentSize.height) *
          100,
      ),
    );
    for (const mark of [25, 50, 75, 100])
      if (percent >= mark && !milestones.current.has(mark)) {
        milestones.current.add(mark);
        interaction("scroll_depth", target, { percent: mark });
      }
  };
}
