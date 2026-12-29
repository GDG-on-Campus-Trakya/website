import { metricAction } from './metrics.mjs';
import { canUseAnalytics } from '@/utils/cookieConsent';

// No answers, names or invite codes. Tracking must never block playing.
export async function trackQuiz(event, slug, channel) {
  try {
    if (!(await canUseAnalytics())) return;
    await fetch('/api/quiz-metrics', {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'X-Quiz-Consent': 'yes' },
      body: JSON.stringify({ slug, action: metricAction(event, channel) }),
    });
  } catch {
    // Analytics can be disabled by the browser.
  }
}
