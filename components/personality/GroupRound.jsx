"use client";

import { useState } from "react";
import { UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackQuiz } from "@/lib/personality/analytics";

export function GroupStart({ locale, start }) {
  const tr = locale === "tr";
  const [size, setSize] = useState(3);
  return (
    <details className="mt-3">
      <summary className="inline-flex min-h-control cursor-pointer list-none items-center gap-2 font-semibold text-brand hover:underline [&::-webkit-details-marker]:hidden">
        <UsersRound className="size-5" aria-hidden="true" />
        {tr ? "Arkadaşlarınla çöz" : "Play with friends"}
      </summary>
      <p className="mt-1 max-w-measure text-sm text-ink-2">
        {tr ? "Aynı telefonda sırayla çözün. Sonuçlar en son açılır. İsim gerekmez, sayfayı yenilerseniz tur sıfırlanır." : "Pass one phone around. Results appear together at the end. No names needed. Reloading resets the round."}
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">{tr ? "Kaç kişisiniz?" : "Players"}
          <select className="mt-1 block h-control w-full min-w-24 rounded border border-input bg-paper px-3" value={size} onChange={e => setSize(Number(e.target.value))}>
            {[2,3,4,5,6,7,8].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
        <Button onClick={() => start(size)}>{tr ? "Grup turunu başlat" : "Start group round"}</Button>
      </div>
    </details>
  );
}

export function GroupRound({ locale, title, size, results, next, exit, topRef, headingRef, slug }) {
  const tr = locale === "tr";
  const [status, setStatus] = useState("");
  const done = results.length === size;
  const player = n => tr ? n + ". oyuncu" : "Player " + n;
  const same = new Set(results.map(r => r.slug)).size < size;
  async function copy() {
    const lines = results.map((r, i) => player(i + 1) + " — " + r.title);
    try {
      await navigator.clipboard.writeText([title, ...lines, window.location.origin + window.location.pathname].join("\n"));
      trackQuiz("quiz_copy", slug, "group");
      setStatus(tr ? "Sonuçlar ve test bağlantısı kopyalandı." : "Results and quiz link copied.");
    } catch {
      setStatus(tr ? "Kopyalanamadı. Sonuçların ekran görüntüsünü alabilirsin." : "Copy failed. You can take a screenshot.");
    }
  }
  return (
    <main ref={topRef} className="mx-auto w-full max-w-3xl scroll-mt-20 px-gutter py-12">
      <p className="font-semibold text-brand">{title}</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight" tabIndex={-1} ref={headingRef}>
        {done ? (tr ? "Grubun sonuçları" : "Group results") : (tr ? "Sıra " + (results.length + 1) + ". oyuncuda" : player(results.length + 1) + " is up")}
      </h1>
      {done ? <>
        <p className="mt-2">{same ? (tr ? "Aynı sonucu alanlar var." : "Some of you matched.") : (tr ? "Hepiniz farklı bir sonuç aldınız." : "Everyone got a different result.")}</p>
        <ol className="my-6 divide-y divide-rule border-y border-rule">
          {results.map((r,i) => <li key={i} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
            <span className="text-ink-2">{player(i + 1)}</span>
            <div><h2 className="font-display text-xl font-bold">{r.title}</h2><p className="mt-1 text-sm text-ink-2">{r.description}</p></div>
          </li>)}
        </ol>
        <Button onClick={copy}>{tr ? "Sonuçları kopyala" : "Copy results"}</Button>
        <p role="status" className="text-sm">{status}</p>
      </> : <>
        <p className="my-5">{tr ? "Telefonu sıradaki arkadaşına ver. Sonuçlar son oyuncuya kadar gizli." : "Pass the phone to the next player. Results stay hidden until everyone finishes."}</p>
        <Button onClick={next}>{tr ? "Hazırım, başla" : "Ready, start"}</Button>
      </>}
      <Button className="mt-4 block" variant="outline" onClick={exit}>
        {done ? (tr ? "Teste dön" : "Back to quiz") : (tr ? "Turu bitir ve sonuçları sil" : "End round and clear results")}
      </Button>
    </main>
  );
}
