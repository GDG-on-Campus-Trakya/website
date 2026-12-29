"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnswerOptions from "@/components/personality/AnswerOptions";
import { pickResult } from "@/lib/personality-result";

// Only tag visits to the main site. No publisher URL, answers or user identifier.
const referral = "?utm_source=quiz_embed&utm_medium=referral";

const COPY = {
  tr: { question: "Soru", previous: "Geri", result: "Sonucun", open: "Sonuç sayfasını aç", retry: "Yeniden çöz" },
  en: { question: "Question", previous: "Back", result: "Your result", open: "Open result page", retry: "Try again" },
};

export default function QuizPlayer({ test, locale, pageUrl }) {
  const copy = COPY[locale];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const heading = useRef(null);
  const timer = useRef(null);
  const moved = useRef(false);
  const total = test.questions.length;
  const question = test.questions[index];
  const result = index === total ? pickResult(test, answers) : null;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!moved.current) return;
    // Only move inside the player. Never scroll the article or steal focus on load.
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  function move(next) {
    clearTimeout(timer.current);
    timer.current = null;
    moved.current = true;
    setIndex(next);
  }

  function choose(choice) {
    if (timer.current !== null) return;
    const next = answers.slice();
    next[index] = choice;
    setAnswers(next);
    timer.current = window.setTimeout(() => move(index + 1), 180);
  }

  function onKeyDown(event) {
    if (!question || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const choice = "1234abcd".indexOf(event.key.toLowerCase()) % 4;
    if (choice >= 0 && choice < question.options.length) {
      event.preventDefault();
      choose(choice);
    }
  }

  return (
    <main onKeyDown={onKeyDown} className="mx-auto flex min-h-dvh max-w-3xl flex-col border border-rule bg-paper p-3 sm:px-7 sm:py-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-sm font-bold leading-tight text-ink-2 min-[540px]:text-base">{test.title}</h1>
        <span className="shrink-0 font-outlier text-xs text-muted-foreground min-[540px]:text-sm">
          {result ? copy.result : `${copy.question} ${index + 1} / ${total}`}
        </span>
      </header>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {test.questions.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-sm ${i < index ? "bg-brand" : i === index ? "bg-ink" : "bg-rule"}`} />
        ))}
      </div>
      <section className="flex flex-1 flex-col justify-center py-3 min-[540px]:py-5">
        <h2 ref={heading} tabIndex={-1} id="question-title"
          className="font-display text-[clamp(1.25rem,5vw,2.3rem)] font-extrabold leading-[1.1] outline-none">
          {result ? result.title : question.question}
        </h2>
        {result ? (
          <>
            <p className="mt-3 max-w-measure text-ink-2">{result.description}</p>
            {result.traits.length > 0 && (
              <p className="mt-3 text-sm font-semibold text-brand">{result.traits.join(" · ")}</p>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <a href={`${pageUrl}/${result.slug}${referral}`} target="_blank" rel="noopener noreferrer">
                  {copy.open}<ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
              <Button variant="ghost" onClick={() => { setAnswers([]); move(0); }}>
                <RotateCcw aria-hidden="true" />{copy.retry}
              </Button>
            </div>
          </>
        ) : (
          <AnswerOptions key={index} options={question.options} chosen={answers[index]} choose={choose} compact />
        )}
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-x-2 border-t border-rule pt-2">
        {!result && index > 0 && (
          <Button size="sm" variant="ghost" className="-ml-3" onClick={() => move(index - 1)}>
            <ArrowLeft aria-hidden="true" />{copy.previous}
          </Button>
        )}
        <a href={pageUrl + referral} target="_blank" rel="noopener noreferrer"
          className="ml-auto inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand hover:underline">
          GDG on Campus Trakya<ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </footer>
    </main>
  );
}
