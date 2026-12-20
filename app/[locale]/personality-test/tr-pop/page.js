import { setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { getAllTests } from "@/lib/personality-test";
import { isTrPop } from "@/lib/personality-seo";
import { TestCard } from "@/components/personality/cards";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;
const path = "/personality-test/tr-pop";
const copy = {
  tr: {
    back: "Tüm testler", title: "TR-Pop testleri", start: "Başla",
    description: "Hangi TR-Pop üyesisin? Crush, Aura, Radikal, Vibe ve diğer gruplardan birini seç. Sonucunu arkadaşına gönder, aynı üye mi çıktınız öğren.",
  },
  en: {
    back: "All quizzes", title: "TR-Pop quizzes", start: "Start",
    description: "Pick a group or try the all-star quiz. Explore Crush, Aura, Radikal and Vibe, then compare results with a friend. Questions are in Turkish.",
  },
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const { title, description } = copy[locale];
  return buildMetadata({ locale, path, title, description, image: "/test-covers/hangi-tr-pop-uyesisin.webp" });
}

export default async function TrPopPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tests = (await getAllTests()).filter(isTrPop);
  const { title, description, back, start } = copy[locale];
  return (
    <div className="mx-auto w-full max-w-page px-gutter pb-16 pt-8">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage", name: title,
        url: absoluteUrl(locale, path), description, inLanguage: locale,
        mainEntity: { "@type": "ItemList", numberOfItems: tests.length,
          itemListElement: tests.map((test, i) => ({
            "@type": "ListItem", position: i+1, name: test.title,
            url: absoluteUrl("tr", `/personality-test/${test.slug}`),
          })),
        },
      }} />
      <Link href="/personality-test" className="inline-flex items-center gap-2 font-semibold hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />{back}
      </Link>
      <header className="mt-6 border-b border-rule pb-7">
        <h1 className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-none tracking-tight">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-2">{description}</p>
        <a href="/bilgi-testleri#tr-pop" hrefLang="tr" className="mt-4 inline-block font-bold text-brand underline underline-offset-4">
          {locale === "tr" ? "TR-Pop bilgi testlerini çöz" : "Try TR-Pop trivia in Turkish"}
        </a>
      </header>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tests.map((test, i) => (
          <li key={test.id}>
            <TestCard test={test} title={test.title} description={test.description} index={i}
              priority={i < 2} questionsLabel={`${test.questionCount} ${locale === "tr" ? "soru" : "questions"}`} startLabel={start} />
          </li>
        ))}
      </ul>
    </div>
  );
}
