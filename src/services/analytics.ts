/**
 * Product analytics, privacy-first (SPEC Part 2, "Privacy rule for analytics").
 *
 * Only the events and properties listed here can be sent. Craving logs, slips,
 * mood, amounts, reasons and quit dates never leave the phone, so there is no
 * way to pass them: `track` only accepts these typed events.
 *
 * Plug PostHog or Firebase into `sink` once a key exists. Until then events go
 * to the dev console only.
 */

type Events = {
  onboarding_step: { step: number; name: string };
  onboarding_complete: Record<string, never>;
  paywall_view: { source: 'onboarding' | 'locked' | 'settings' };
  paywall_close: Record<string, never>;
  trial_start: { plan: 'yearly' };
  purchase: { plan: 'yearly' | 'monthly' };
  restore: { success: boolean };
  share_card: { milestone: string };
  widget_prompt: Record<string, never>;
};

type Sink = (name: string, props: Record<string, unknown>) => void;

let sink: Sink = (name, props) => {
  if (__DEV__) console.log('[analytics]', name, props);
};

export function setAnalyticsSink(s: Sink) {
  sink = s;
}

export function track<E extends keyof Events>(event: E, props: Events[E]) {
  try {
    sink(event, props as Record<string, unknown>);
  } catch {
    // Analytics must never break the app.
  }
}
