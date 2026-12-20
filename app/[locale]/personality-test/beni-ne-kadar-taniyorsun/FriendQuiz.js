"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, UsersRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { preferences, readInvite, scoreGuesses } from "@/lib/personality/friends.mjs";
import { trackQuiz } from "@/lib/personality/analytics";

const slug = "beni-ne-kadar-taniyorsun";

export default function FriendQuiz({ title, description, locale }) {
  const tr = locale === "tr";
  const questions = preferences[locale];
  const [invite, setInvite] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [step, setStep] = useState(-1);
  const [status, setStatus] = useState("");
  const heading = useRef(null);
  const inviteField = useRef(null);
  const finished = step === questions.length;

  useEffect(() => {
    function load() {
      const hash = window.location.hash;
      const key = readInvite(hash);
      setInvalid(Boolean(hash && !key));
      setInvite(key);
      setAnswers([]);
      setStep(-1);
      setStatus("");
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  useEffect(() => {
    if (step >= 0) heading.current?.focus();
  }, [step]);

  function start() {
    if (invalid || finished) {
      window.history.replaceState(null, "", window.location.pathname);
      setInvite(null);
      setInvalid(false);
    }
    setAnswers([]);
    setStatus("");
    setStep(0);
    trackQuiz("quiz_start", slug, invite && !finished ? "guess" : "create");
  }

  function answer(index) {
    setAnswers([...answers.slice(0, step), index]);
    if (step + 1 === questions.length) trackQuiz("quiz_complete", slug, invite ? "guess" : "create");
    setStep(step + 1);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteField.current.value);
      setStatus(tr ? "Bağlantı kopyalandı." : "Link copied.");
      trackQuiz("quiz_copy", slug);
    } catch {
      inviteField.current.select();
      setStatus(tr ? "Seçili bağlantıyı elle kopyalayabilirsin." : "Copy the selected link manually.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-gutter pb-16 pt-8">
      <Link href="/personality-test" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />{tr ? "Tüm testler" : "All quizzes"}
      </Link>
      <header className="mt-8 flex items-start gap-4 border-b border-rule pb-6">
        <UsersRound className="mt-1 size-9 shrink-0 text-brand" aria-hidden="true" />
        <h1 className="font-display text-3xl font-extrabold leading-none tracking-tight sm:text-5xl">{title}</h1>
      </header>
      {step < 0 ? (
        <div className="mt-6 space-y-5">
          {invalid && <p role="alert" className="text-error">{tr ? "Davet bağlantısı eksik veya geçersiz." : "This invite is incomplete or invalid."}</p>}
          <p className="text-xl text-ink-2">{invite
            ? (tr ? "Arkadaşın seçimlerini yaptı. Sence her soruda neyi seçti? Sekiz tahminin sonunda cevapları karşılaştır." : "Guess your friend’s eight choices, then compare answers.")
            : description}</p>
          {!invite && <p className="text-sm text-ink-2">{tr ? "Cevaplar bağlantının içinde yer alır. Bağlantıyı alan herkes onları görebilir." : "Anyone with the link can see your answers. Only share it with people you trust."}</p>}
          <Button size="lg" onClick={start}>{invite ? (tr ? "Tahmin et" : "Start guessing") : (tr ? "Testimi hazırla" : "Make my quiz")}</Button>
        </div>
      ) : !finished ? (
        <section className="mt-8">
          <p className="font-outlier text-sm text-ink-2">{step + 1} / {questions.length}</p>
          <h2 tabIndex={-1} ref={heading} className="mt-3 font-display text-3xl font-bold outline-none">{questions[step][0]}</h2>
          <p className="mt-2 text-ink-2">{invite ? (tr ? "Arkadaşın hangisini seçti?" : "What did your friend choose?") : (tr ? "Sen hangisini seçersin?" : "What would you pick?")}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {questions[step].slice(1).map((option, i) => (
              <button className="flex min-h-20 items-center gap-4 rounded-lg bg-paper-2 p-4 text-left text-lg font-semibold hover:bg-paper-3 focus-visible:outline-ring aria-pressed:ring-2 aria-pressed:ring-brand"
                key={option} aria-pressed={answers[step] === i} onClick={() => answer(i)}>
                <span className="font-display text-2xl font-bold text-brand" aria-hidden="true">{"ABCD"[i]}</span>{option}
              </button>
            ))}
          </div>
          {step > 0 && <Button variant="ghost" className="mt-4" onClick={() => setStep(step-1)}><ArrowLeft />{tr ? "Geri" : "Back"}</Button>}
        </section>
      ) : (
        <section className="mt-8">
          {invite ? (
            <>
              <h2 tabIndex={-1} ref={heading} className="font-display text-4xl font-extrabold outline-none">
                {scoreGuesses(invite, answers)} / {questions.length} {tr ? "doğru" : "correct"}
              </h2>
              <ul className="my-6 divide-y divide-rule">
                {questions.map(([prompt, ...options], i) => (
                  <li key={prompt} className="py-3">
                    <h3 className="font-bold">{prompt}</h3>
                    <p className="text-ink-2">{answers[i] === invite[i]
                      ? (tr ? "Doğru! " : "Correct! ") + options[invite[i]]
                      : (tr ? "Tahminin " : "You guessed ") + options[answers[i]] + (tr ? " · Arkadaşının seçimi " : " · Your friend picked ") + options[invite[i]]}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2 tabIndex={-1} ref={heading} className="font-display text-3xl font-bold outline-none">{tr ? "Testin hazır!" : "Your quiz is ready!"}</h2>
              <p className="mt-2 text-ink-2">{tr ? "Bu bağlantıyı arkadaşına gönder. Puanını bitirince kendi ekranında görecek." : "Send this link to a friend. They’ll see their score when they finish."}</p>
              <input ref={inviteField} readOnly aria-label={tr ? "Davet bağlantısı" : "Invite link"} onFocus={e => e.target.select()}
                className="my-4 w-full rounded border border-input bg-paper-2 p-3"
                value={window.location.origin + window.location.pathname + "#v1-" + answers.join("")} />
              <Button onClick={copyLink}><Copy />{tr ? "Bağlantıyı kopyala" : "Copy invite"}</Button>
              <p role="status" className="my-2 min-h-6 text-sm">{status}</p>
            </>
          )}
          <Button variant="outline" onClick={start}>{tr ? "Yeni test hazırla" : "Make a new quiz"}</Button>
        </section>
      )}
    </div>
  );
}
