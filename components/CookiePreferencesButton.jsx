"use client";

import { OPEN_COOKIE_PREFERENCES } from "@/components/CookieConsent";

export default function CookiePreferencesButton({ className, children }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COOKIE_PREFERENCES))}
    >
      {children}
    </button>
  );
}
