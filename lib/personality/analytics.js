import { canUseAnalytics } from '@/utils/cookieConsent';

// No answers, names or invite codes. Tracking must never block playing.
export async function trackQuiz(event, slug, channel) {
  try {
    if (!(await canUseAnalytics())) return;
    const { track } = await import('@vercel/analytics');
    track(event, channel ? { slug, channel } : { slug });
  } catch {
    // Analytics can be disabled by the browser.
  }
}
