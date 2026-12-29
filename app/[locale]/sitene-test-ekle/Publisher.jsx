"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import EmbedQuiz from "@/components/personality/EmbedQuiz";

const fold = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i");

export default function Publisher({ items }) {
  const [query, setQuery] = useState("");
  const [slug, setSlug] = useState(items.find(item => item.slug.startsWith("hangi-crush-uyesisin"))?.slug);
  const matches = items.filter(item => fold(item.title).includes(fold(query.trim())));
  const test = matches.find(item => item.slug === slug) || matches[0];
  return (
    <div className="grid items-start gap-8 border-t border-rule pt-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="min-w-0">
        <label htmlFor="find-quiz" className="font-semibold">Test ara</label>
        <Input id="find-quiz" className="mt-2" type="search" placeholder="Crush, Winx, Hogwarts…" value={query} onChange={e => setQuery(e.target.value)} />
        <label htmlFor="choose-quiz" className="mt-4 block font-semibold">Test seç <span aria-live="polite" className="font-outlier text-sm">({matches.length})</span></label>
        {test ? <>
          <select id="choose-quiz" className="mt-2 h-control w-full truncate rounded border border-input bg-paper px-3" value={test.slug} onChange={e => setSlug(e.target.value)}>
            {matches.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
          </select>
          <div className="mt-5">
            <EmbedQuiz key={test.slug} {...test} locale="tr" expanded />
          </div>
        </> : <p role="status" className="mt-2">Eşleşme yok. Daha kısa bir kelime dene.</p>}
      </div>
      {test && <section className="min-w-0">
        <h2 className="mb-3 flex flex-wrap items-baseline justify-between gap-2 font-semibold">
          Canlı önizleme
          <a className="text-sm text-brand hover:underline" href={test.pageUrl} target="_blank" rel="noopener noreferrer">{test.count} soru · Test sayfasını aç</a>
        </h2>
        <iframe key={test.slug} title={test.title} src={'/embed/tr/' + test.slug} className="block h-[560px] w-full border-0" referrerPolicy="no-referrer" />
      </section>}
    </div>
  );
}
