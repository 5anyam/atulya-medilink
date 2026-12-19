'use client';

// Fires a Meta Pixel standard event. The pixel base code loads with
// strategy="afterInteractive", so on a fast page (e.g. the Thank You page)
// window.fbq may not exist yet when this is called. We retry for a few
// seconds instead of silently dropping the event.
export function trackFbEvent(
  eventName: string,
  params: Record<string, unknown>,
  eventId?: string
): void {
  if (typeof window === 'undefined') return;

  const send = () => {
    if (eventId) {
      window.fbq('track', eventName, params, { eventID: eventId });
    } else {
      window.fbq('track', eventName, params);
    }
  };

  if (typeof window.fbq === 'function') {
    send();
    return;
  }

  let tries = 0;
  const timer = window.setInterval(() => {
    tries += 1;
    if (typeof window.fbq === 'function') {
      window.clearInterval(timer);
      send();
    } else if (tries >= 50) {
      // ~10 seconds; pixel blocked (ad blocker) or failed to load
      window.clearInterval(timer);
    }
  }, 200);
}

// Converts "429", "429.00", "1,299.50", 429 → a plain number (NaN-safe → 0).
export function toAmount(v: unknown): number {
  const n = Number(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Number(n.toFixed(2)) : 0;
}
