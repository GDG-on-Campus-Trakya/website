"use client";

import { useState, useRef } from "react";
import { actions } from "@/lib/personality/metrics.mjs";
import { Button } from "@/components/ui/button";

export default function QuizMetrics({ user, locale }) {
  const tr = locale === "tr";
  const [rows, setRows] = useState(null);
  const [days, setDays] = useState(7);
  const [error, setError] = useState(false);
  const request = useRef(0);
  const labels = tr ? ["Başlama","Bitirme","Paylaşım","Kopya","Sosyal tık","İndirme","HTML","Test linki"]
    : ["Starts","Finishes","Shares","Copies","Social clicks","Downloads","HTML","Quiz links"];

  async function load(period) {
    const id = ++request.current;
    setDays(period);
    setRows(null);
    setError(false);
    try {
      const res = await fetch("/api/admin/quiz-metrics?days=" + period, {
        headers: { Authorization: "Bearer " + await user.getIdToken() }, cache: "no-store",
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (id === request.current) setRows(data);
    } catch {
      if (id === request.current) setError(true);
    }
  }
  return <details className="mb-8 min-w-0 border-y border-rule py-3" onToggle={e => { if (e.currentTarget.open) load(days); }}>
    <summary className="cursor-pointer font-semibold text-brand">{tr ? "Test istatistikleri" : "Quiz activity"}</summary>
    <div className="my-4 flex flex-wrap gap-2">
      {[7,28].map(n => <Button key={n} size="sm" variant={n === days ? "default" : "outline"} aria-pressed={n === days} onClick={() => load(n)}>
        {tr ? "Son " + n + " gün" : "Last " + n + " days"}
      </Button>)}
    </div>
    <p className="mb-3 max-w-measure text-sm text-ink-2">{tr
      ? "Bugün dahil, Türkiye saatiyle. Yalnızca izin verenlerin site içindeki işlemleri sayılır. Her oyuncu ayrı bir turdur. Paylaşım cihazın bildirdiği işlemdir, sosyal tık paylaşım penceresini açar. Son iki sütun yayıncıların kopyaladığı kod ve bağlantıları gösterir."
      : "Includes today in Istanbul time. Counts consented on-site actions, one round per player. Shares are device-reported. Social clicks open a sharing window. The last two columns count publisher copies."}</p>
    {error ? <p role="alert">{tr ? "Sayaçlar okunamadı. Tekrar dene." : "Counters unavailable. Try again."}</p>
      : !rows ? <p role="status">{tr ? "Yükleniyor…" : "Loading…"}</p>
      : !rows.length ? <p>{tr ? "Henüz veri yok." : "No data yet."}</p>
      : <div className="overflow-x-auto">
        <table className="w-full text-right text-sm tabular-nums">
          <thead><tr><th className="text-left">{tr ? "Test" : "Quiz"}</th>{labels.map(l => <th className="whitespace-nowrap px-2 py-3" key={l}>{l}</th>)}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.slug} className="border-t border-rule">
            <th className="min-w-48 py-2 text-left font-medium">{row.slug.replaceAll("-", " ")}</th>
            {actions.map(k => <td className="px-2" key={k}>{row[k]}</td>)}
          </tr>)}</tbody>
          <tfoot><tr className="border-t border-rule font-semibold"><th className="py-2 text-left">{tr ? "Toplam" : "Total"}</th>
            {actions.map(k => <td key={k} className="px-2">{rows.reduce((sum,row) => sum + row[k],0)}</td>)}</tr></tfoot>
        </table>
      </div>}
  </details>;
}
