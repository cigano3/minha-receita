export type AnalyticsEvent =
  | "quiz_started"
  | "quiz_submitted"
  | "recipe_generated"
  | "paywall_viewed"
  | "checkout_started"
  | "checkout_completed"
  | "limit_blocked"
  | "affiliate_click";

export const EVT = {
  QUIZ_STARTED: "quiz_started",
  QUIZ_SUBMITTED: "quiz_submitted",
  RECIPE_GENERATED: "recipe_generated",
  LIMIT_BLOCKED: "limit_blocked",
  PAYWALL_VIEWED: "paywall_viewed",
  CHECKOUT_STARTED: "checkout_started",
  CHECKOUT_COMPLETED: "checkout_completed",
  AFFILIATE_CLICK: "affiliate_click",
} as const;

export function track(event: AnalyticsEvent, props?: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") {
    // dev fallback
    // eslint-disable-next-line no-console
    console.debug("[analytics]", event, props || {});
    return;
  }
  // TODO: PostHog/DB tracking
}


