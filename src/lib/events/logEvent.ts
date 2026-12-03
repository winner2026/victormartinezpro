/**
 * Event logging - MVP
 *
 * No es analytics. Es una afirmación verificable:
 * "El usuario hizo X durante Y segundos en Z contexto"
 *
 * Eventos mínimos:
 * - recording_started
 * - recording_completed
 * - recording_abandoned
 * - playback_started
 * - playback_completed
 * - analysis_viewed
 * - analysis_section_engaged
 * - cta_retake_clicked
 * - free_limit_reached
 */

export type EventName =
  | "recording_started"
  | "recording_started_with_video"
  | "recording_completed"
  | "recording_abandoned"
  | "recording_auto_stopped"
  | "early_abandonment"
  | "playback_started"
  | "playback_completed"
  | "proceeded_to_analysis"
  | "analysis_viewed"
  | "analysis_section_viewed"
  | "analysis_section_engaged"
  | "decision_revisited"
  | "cta_retake_clicked"
  | "cta_analyze_clicked"
  | "free_limit_reached"
  | "upgrade_page_viewed"
  | "upgrade_plan_selected"
  | "camera_error"
  | "mic_error"
  | "exercise_started"
  | "result_shared"
  | "voice_test_started"
  | "voice_test_completed"
  | "history_viewed";

export type EventMetadata = {
  duration?: number;
  section?: string;
  time?: number;
  [key: string]: any;
};

/**
 * Log an event (client-side)
 *
 * Sends event to API for server-side persistence
 */
import { trackGA4Event } from "@/lib/analytics/gtag";

const GA4_EVENT_MAP: Record<string, string> = {
  CHECKOUT_STARTED: "begin_checkout",
  PRODUCT_VIEWED: "view_item",
};

export async function trackFunnelEvent(
  eventName: string,
  metadata: EventMetadata = {},
  sessionId?: string
): Promise<void> {
  try {
    if (typeof window === "undefined") return;
    const ga4Name = GA4_EVENT_MAP[eventName.toUpperCase()] || eventName.toLowerCase();
    trackGA4Event(ga4Name, {
      ...metadata,
      page_path: window.location.pathname,
    });
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName,
        sessionId: sessionId || null,
        metadata: {
          ...metadata,
          path: window.location.pathname,
          timestamp: Date.now(),
        },
      }),
    }).catch(() => {});
  } catch {}
}

export async function logEvent(
  event: EventName,
  metadata: EventMetadata = {}
): Promise<void> {
  try {
    const userId =
      localStorage.getItem("user_id") ||
      localStorage.getItem("oratoria_user_id");
    if (!userId) {
      await trackFunnelEvent(event, metadata);
      return;
    }

    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName: event,
        metadata: {
          ...metadata,
          timestamp: Date.now(),
        },
      }),
    }).catch(() => {});
  } catch {}
}
