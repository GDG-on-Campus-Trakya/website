"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Download, RotateCcw, Share2, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ImageCredit } from "@/components/personality/cards";
import { countCorrect, verdict } from "@/lib/knowledge/score.mjs";
import { trackQuiz } from "@/lib/personality/analytics";

function Photo({ quiz }) {
  return (
    <figure className="min-w-0">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-paper-3">
        <Image src={quiz.imageUrl} alt={quiz.imageAlt} fill priority fetchPriority="high"
          sizes="(min-width: 768px) 48vw, 100vw" className="object-contain" />
      </div>
      <ImageCredit credit={quiz.imageCredit} />
    </figure>
  );
}

function Pair({ quiz }) {
  if (!quiz.personality || !quiz.personalityTitle) return null;
  return (
    <Link href={'/personality-test/' + quiz.personality} prefetch={false}
      className="mt-5 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
      {quiz.personalityTitle} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

function ScoreActions({ quiz, score, reset }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const total = quiz.questions.length;
  const text = quiz.title + " · " + score + "/" + total + " yaptım. Sıra sende!";

  async function share() {
    setMessage("");
    try {
      const url = window.location.origin + '/bilgi-testleri/' + quiz.slug;
      if (navigator.share) {
        await navigator.share({ title: quiz.title, text, url });
      } else {
        await navigator.clipboard.writeText(text + " " + url);
        setMessage("Puanın ve test bağlantın kopyalandı.");
      }
      trackQuiz(navigator.share ? "quiz_share" : "quiz_copy", quiz.slug, "knowledge");
    } catch (error) {
      if (error.name !== "AbortError") setMessage("Paylaşım açılamadı. Testin adresini tarayıcıdan kopyalayabilirsin.");
    }
  }

  async function download() {
    setLoading(true);
    setMessage("");
    try {
      const { saveScore } = await import("./saveScore");
      await saveScore(quiz, score);
      trackQuiz("quiz_download", quiz.slug, "knowledge_card");
    } catch {
      setMessage("Kart indirilemedi. Puanını bağlantıyla paylaşabilirsin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={share}><Share2 aria-hidden="true" /> Puanımı paylaş</Button>
        <Button onClick={download} loading={loading} variant="outline"><Download aria-hidden="true" /> Kartı indir</Button>
        <Button onClick={reset} variant="ghost"><RotateCcw aria-hidden="true" /> Tekrar çöz</Button>
      </div>
      <p role="status" className="mt-2 text-sm">{message}</p>
    </>
  );
}

const letters = "ABCD";

export default function Quiz({ quiz }) {
  const { questions, title, slug } = quiz;
  const [index, setIndex] = useState(-1);
  const [answers, setAnswers] = useState([]);
  const top = useRef(null);
  const heading = useRef(null);
  const total = questions.length;
  const current = questions[index];
  const score = countCorrect(questions, answers);
  const chosen = answers[index];
  const answered = chosen !== undefined;

  useEffect(() => {
    if (index < 0) return;
    heading.current?.focus({ preventScroll: true });
    if (top.current?.getBoundingClientRect().top < 72) top.current.scrollIntoView({ block: "start" });
  }, [index]);

  function start() {
    setAnswers([]);
    setIndex(0);
    trackQuiz("quiz_start", slug, "knowledge");
  }

  function advance() {
    if (!answered) return;
    if (index + 1 === total) trackQuiz("quiz_complete", slug, "knowledge");
    setIndex(index + 1);
  }

  return (
    <article ref={top} className="scroll-mt-24">
      {index === -1 ? (
        <>
          <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
            <Photo quiz={quiz} />
            <div>
              <p className="font-semibold text-ink-2">{total} soru · Yaklaşık 3 dakika</p>
              <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-tight [overflow-wrap:anywhere]">{title}</h1>
              <p className="mt-5 text-lg text-ink-2">{quiz.intro}</p>
              <div className="mt-6">
                <Button size="lg" onClick={start}>Teste başla <ArrowRight aria-hidden="true" /></Button>
              </div>
              <Pair quiz={quiz} />
            </div>
          </div>
          <section className="mt-8 border-t border-rule pt-6">
            <h2 className="font-display text-2xl font-extrabold">Testten iki soru</h2>
            <ul className="ml-5 mt-3 list-disc space-y-2 text-ink-2">
              {[questions[0], questions[4]].map(q => <li key={q.prompt}>{q.prompt}</li>)}
            </ul>
            <p className="mt-4 text-sm text-ink-2">Her doğru cevap bir puan. Seçimini yaptığında doğru cevabı ve açıklamasını göreceksin.</p>
          </section>
        </>
      ) : current ? (
        <div className="mx-auto max-w-3xl py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-bold text-ink-2">
            <h1>{title}</h1><span className="tabular-nums">{score} doğru</span>
          </div>
          <ol className="mt-4 flex gap-1.5" aria-label="Soru ilerlemesi">
            {questions.map((q, i) => (
              <li key={i} aria-current={i === index ? "step" : undefined}
                className={'h-2 flex-1 rounded-sm ' + (answers[i] === undefined ? (index === i ? 'bg-brand' : 'bg-rule') :
                  answers[i] === q.correct ? 'bg-emerald-600' : 'bg-rose-600')}>
                <span className="sr-only">{i + 1}. soru {answers[i] === undefined ? "" : answers[i] === q.correct ? "doğru" : "yanlış"}</span>
              </li>
            ))}
          </ol>
          <h2 ref={heading} tabIndex={-1} className="mt-6 font-display text-[clamp(1.75rem,4vw,3rem)] font-extrabold leading-tight tracking-tight outline-none">
            <span className="mb-2 block font-sans text-base tracking-normal text-brand">Soru {index + 1} / {total}</span>
            {current.prompt}
          </h2>
          <div key={index} className="mt-6 grid gap-3 sm:grid-cols-2">
            {current.options.map((option, i) => {
              const right = answered && i === current.correct;
              const wrong = answered && i === chosen && !right;
              const tone = right ? "border-emerald-600 bg-emerald-50 text-emerald-950" :
                wrong ? "border-rose-600 bg-rose-50 text-rose-950" : "border-rule bg-paper-2 enabled:hover:border-brand";
              return (
                <button type="button" key={i} disabled={answered}
                  onClick={() => setAnswers(prev => prev.length === index ? [...prev, i] : prev)}
                  className={'flex min-h-16 items-center gap-3 rounded-lg border-2 px-4 py-3 text-left font-semibold focus-visible:outline-2 focus-visible:outline-ring sm:min-h-24 sm:text-lg ' + tone}>
                  <span className="font-display text-xl font-extrabold">{letters[i]}</span>
                  <span className="flex-1">{option}</span>
                  {right && <Check aria-label="Doğru cevap" className="size-5 shrink-0" />}
                  {wrong && <X aria-label="Yanlış cevap" className="size-5 shrink-0" />}
                </button>
              );
            })}
          </div>
          <div role="status" aria-live="polite">
            {answered && (
              <div className="mt-5 border-l-4 border-brand pl-4">
                <p className="font-bold">{chosen === current.correct ? "Doğru!" : "Doğru cevap " + current.options[current.correct]}</p>
                <p className="mt-1 text-ink-2">{current.explanation}</p>
              </div>
            )}
          </div>
          {answered && (
            <Button size="lg" onClick={advance} className="mt-5 w-full sm:w-auto">
              {index + 1 === total ? "Sonucumu gör" : "Sonraki soru"} <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
            <Photo quiz={quiz} />
            <div>
              <h1 ref={heading} tabIndex={-1} className="font-semibold outline-none">{title}</h1>
              <p className="mt-2 font-display text-7xl font-extrabold leading-none tracking-tight text-brand md:text-8xl">
                {score}<span className="text-4xl text-ink-2"> / {total}</span>
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold">{verdict(score, total)}</h2>
              <ScoreActions quiz={quiz} score={score} reset={start} />
              <Pair quiz={quiz} />
            </div>
          </div>
          <h2 className="mt-10 font-display text-3xl font-extrabold">Cevapların</h2>
          <ol className="mt-3 divide-y divide-rule">
            {questions.map((q, i) => {
              const right = answers[i] === q.correct;
              return (
                <li key={i} className="py-4">
                  <p className="font-bold">{i + 1}. {q.prompt}</p>
                  {!right && <p className="mt-2 text-ink-2">Senin yanıtın · {q.options[answers[i]]}</p>}
                  <p className="mt-1 font-semibold">{right ? "Doğru bildin" : "Doğru cevap"} · {q.options[q.correct]}</p>
                  <p className="mt-1 text-ink-2">{q.explanation}</p>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </article>
  );
}
