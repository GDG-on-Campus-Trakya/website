"use client";

import { useRef, useState } from "react";
import { CodeXml, Copy, ExternalLink, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { embedCode } from "@/lib/personality/embed.mjs";
import { trackQuiz } from "@/lib/personality/analytics";

const COPY = {
  tr: {
    open: "Bu testi sitene ekle",
    help: "Kodu yazının HTML bölümüne yapıştır. Okurların sayfadan ayrılmadan testi çözebilir. Editörün iframe kabul etmiyorsa test bağlantısını ekle.",
    preview: "Önizlemeyi aç",
    code: "HTML kodu",
    iframe: "Kodu kopyala",
    link: "Bağlantıyı kopyala",
    copied: "Kod kopyalandı.",
    linked: "Test bağlantısı kopyalandı.",
    manual: "Otomatik kopyalanamadı. Seçili metni elle kopyalayabilirsin.",
  },
  en: {
    open: "Embed this quiz",
    help: "Paste the code into your article’s HTML so readers can play on the page. If your editor blocks iframes, add the quiz link instead.",
    preview: "Open preview",
    code: "HTML code",
    iframe: "Copy code",
    link: "Copy link",
    copied: "Code copied.",
    linked: "Quiz link copied.",
    manual: "Could not copy automatically. Copy the selected text manually.",
  },
};

export default function EmbedQuiz({ pageUrl, title, locale, slug, expanded = false }) {
  const copy = COPY[locale];
  const code = embedCode(pageUrl, title, locale, slug);
  const field = useRef(null);
  const [message, setMessage] = useState("");
  const [manualLink, setManualLink] = useState(false);

  async function copyText(kind) {
    const isLink = kind === "link";
    try {
      await navigator.clipboard.writeText(isLink ? pageUrl : code);
      setManualLink(false);
      setMessage(isLink ? copy.linked : copy.copied);
      trackQuiz("quiz_embed_copy", slug, kind);
    } catch {
      setManualLink(isLink);
      setMessage(copy.manual);
      requestAnimationFrame(() => field.current?.select());
    }
  }

  return (
    <details open={expanded || undefined} className="group mt-2 min-w-0" onToggle={() => { setMessage(""); setManualLink(false); }}>
      <summary className="inline-flex min-h-control cursor-pointer list-none items-center gap-2 rounded-sm text-sm font-semibold text-brand hover:underline [&::-webkit-details-marker]:hidden">
        <CodeXml aria-hidden="true" className="size-4" />
        {copy.open}
      </summary>
      <div className="grid min-w-0 gap-3 border-t border-rule pt-3 text-sm">
        <p className="text-ink-2">{copy.help}</p>
        <textarea
          ref={field}
          aria-label={manualLink ? copy.link : copy.code}
          className="w-full resize-y rounded border border-input bg-paper-2 p-3 font-mono text-xs leading-relaxed"
          value={manualLink ? pageUrl : code}
          rows={5}
          onFocus={event => event.currentTarget.select()}
          readOnly
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => copyText("iframe")}><Copy aria-hidden="true" />{copy.iframe}</Button>
          <Button variant="outline" size="sm" onClick={() => copyText("link")}><Link2 aria-hidden="true" />{copy.link}</Button>
          <a href={`/embed/${locale}/${slug}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1 font-semibold text-brand hover:underline">
            {copy.preview}<ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
        {!expanded && <a className="font-semibold text-brand hover:underline" href="/sitene-test-ekle">
          {locale === "tr" ? "Ekleyebileceğin tüm testleri gör" : "Browse all Turkish embeds"}
        </a>}
        <p role="status" className="empty:hidden">{message}</p>
      </div>
    </details>
  );
}
