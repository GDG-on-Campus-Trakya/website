"use client";

/* Hallmark · genre: playful-editorial · personality tests share the home page exception (design.md)
 * macrostructure: big title + search, category filter strip, grid of cover cards, concise FAQ
 */
import { useState, useEffect, useMemo } from "react";
import { generateSlug } from "@/lib/slug";
import { classifyTestCategory, TEST_CATEGORIES } from "@/lib/personality-seo";
import { useLocale } from "next-intl";
import { getLocalizedField } from "@/utils/localeUtils";
import { ArrowRight, CodeXml, Disc3, UsersRound, Search, Trophy, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/page";
import { MARKS, TestCard } from "@/components/personality/cards";
import DirectLink from "next/link";

const COPY = {
  tr: {
    loading: "Testler yükleniyor…",
    title: "Kişilik testleri",
    subtitle: "Ücretsiz ve kayıt gerektirmeyen kısa testler. Soruları cevapla, sonucunu hikâyende ya da arkadaşlarınla paylaş.",
    count: (n) => `${n} test`,
    categoriesLabel: "Test kategorileri",
    search: "Test ara",
    clear: "Aramayı temizle",
    questionCount: (count) => `${count} soru`,
    start: "Başla",
    faqTitle: "Sık sorulan sorular",
    noResults: "Eşleşen test yok",
    noTests: "Henüz test yok",
    noResultsBody: (query) => `"${query}" ile eşleşen bir test bulunamadı.`,
    noCategoryBody: "Bu kategoride henüz test yok.",
    noTestsBody: "Yeni testler eklendiğinde burada görünecek.",
  },
  en: {
    loading: "Loading tests…",
    title: "Personality tests",
    subtitle: "Free short tests with no sign-up needed. Answer the questions, then share your result in your story or with friends.",
    count: (n) => (n === 1 ? "1 test" : `${n} tests`),
    categoriesLabel: "Test categories",
    search: "Search tests",
    clear: "Clear search",
    questionCount: (count) => `${count} questions`,
    start: "Start",
    faqTitle: "Frequently asked questions",
    noResults: "Nothing matches",
    noTests: "No tests yet",
    noResultsBody: (query) => `No test matches "${query}".`,
    noCategoryBody: "There are no tests in this category yet.",
    noTestsBody: "New tests appear here when they are added.",
  },
};

export default function PersonalityTestClient({ initialTests = [], faqItems = [] }) {
  const locale = useLocale();
  const copy = COPY[locale] || COPY.tr;

  const [tests, setTests] = useState(initialTests);
  const [loading, setLoading] = useState(initialTests.length === 0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    // Static tests are present even when the server could not read Firestore.
    if (initialTests.some(test => !test.id.startsWith("editorial-"))) return;

    const fetchTests = async () => {
      try {
        // Only without server data, so Firestore is not part of the page's bundle. Destructure
        // each import directly: webpack can then drop the Firestore exports nobody uses.
        const { db } = await import("@/firebase");
        const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
        const testsQuery = query(collection(db, "personality_tests"), orderBy("order", "asc"));
        const querySnapshot = await getDocs(testsQuery);

        const remote = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            ...data,
            id: doc.id,
            slug: data.slug || generateSlug(data.title || ""),
            questionCount: data.questionCount || data.questions?.length || 0,
          };
        });
        const remoteSlugs = new Set(remote.map(test => test.slug));
        setTests([...initialTests.filter(test => !remoteSlugs.has(test.slug)), ...remote]);
      } catch (error) {
        console.error("Error fetching tests:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [initialTests]);

  const categoryCounts = useMemo(() => {
    const counts = { all: tests.length };
    for (const test of tests) {
      const cat = classifyTestCategory(test);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [tests]);

  const search = searchQuery.trim().toLocaleLowerCase(locale === "en" ? "en" : "tr");
  const filteredTests = tests.filter((test) => {
    if (activeCategory !== "all" && classifyTestCategory(test) !== activeCategory) {
      return false;
    }
    if (!search) return true;
    const haystack = `${getLocalizedField(test, "title", locale) || ""} ${getLocalizedField(test, "description", locale) || ""}`;
    return haystack.toLocaleLowerCase(locale === "en" ? "en" : "tr").includes(search);
  });

  return (
    <div className="mx-auto w-full max-w-page px-gutter pb-16 pt-8 md:pt-12">
      <header className="grid items-end gap-6 border-b border-rule pb-8 md:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <div className="flex gap-1.5" aria-hidden="true">
            {MARKS.map((mark) => (
              <span key={mark} className={`h-2 w-10 rounded-sm ${mark}`} />
            ))}
          </div>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-tight">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-2">{copy.subtitle}</p>
        </div>

        <div>
          {!loading && tests.length > 0 && (
            <p className="mb-2 font-outlier text-sm tabular-nums text-muted-foreground">
              {copy.count(filteredTests.length)}
            </p>
          )}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.search}
              aria-label={copy.search}
              className="pl-10 pr-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={copy.clear}
                className="absolute right-0 top-1/2 flex h-control w-11 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors duration-micro hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid divide-y divide-rule border-b border-rule md:grid-cols-2 lg:grid-cols-4 md:divide-x md:divide-y-0">
        {[
          ["/bilgi-testleri", Trophy, locale === "en" ? "Trivia quizzes (Turkish)" : "Bilgi testleri"],
          ["/personality-test/tr-pop", Disc3, locale === "en" ? "TR-Pop quizzes" : "TR-Pop testleri"],
          ["/personality-test/beni-ne-kadar-taniyorsun", UsersRound, locale === "en" ? "How well do you know me?" : "Beni ne kadar tanıyorsun?"],
          ["/sitene-test-ekle", CodeXml, locale === "en" ? "Embed a quiz (Turkish)" : "Sitene test ekle"],
        ].map(([path, Icon, title]) => {
          const TestLink = ["/bilgi-testleri", "/sitene-test-ekle"].includes(path) ? DirectLink : Link;
          return <TestLink key={path} href={path} prefetch={false}
            className="group flex items-center gap-3 py-4 text-brand hover:underline focus-visible:outline-ring md:px-4 md:first:pl-0 md:last:pr-0">
            <Icon aria-hidden="true" className="size-6 shrink-0" />
            <span className="font-display text-xl font-bold">{title}</span>
            <ArrowRight aria-hidden="true" className="ml-auto size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
          </TestLink>;
        })}
      </div>

      <DirectLink href="/testler" prefetch={false} className="mt-5 inline-block font-bold text-brand hover:underline">
        {locale === "en" ? "Quizzes by topic (Turkish)" : "Konularına göre testler"}
      </DirectLink>
      {!loading && tests.length > 0 && (
        <nav aria-label={copy.categoriesLabel} className="mt-4 flex flex-wrap gap-2">
          {TEST_CATEGORIES.filter((cat) => cat.key === "all" || (categoryCounts[cat.key] || 0) > 0).map(
            (cat) => {
              const isSelected = activeCategory === cat.key;
              const label = locale === "en" ? cat.en : cat.tr;
              const count = categoryCounts[cat.key] || 0;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded border px-3.5 py-2 text-sm font-semibold transition-colors duration-micro ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isSelected
                      ? "border-ink bg-ink text-paper"
                      : "border-rule bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-outlier text-xs tabular-nums ${
                      isSelected ? "text-paper/80" : "text-muted-foreground"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            }
          )}
        </nav>
      )}

      {loading ? (
        <p className="mt-8 text-md text-ink-2">{copy.loading}</p>
      ) : filteredTests.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTests.map((test, index) => (
            <li key={test.id}>
              <TestCard
                test={test}
                index={index}
                priority={index < 2}
                title={getLocalizedField(test, "title", locale)}
                description={getLocalizedField(test, "description", locale)}
                questionsLabel={copy.questionCount(test.questionCount || test.questions?.length || 0)}
                startLabel={copy.start}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState
            title={searchQuery || activeCategory !== "all" ? copy.noResults : copy.noTests}
            description={
              searchQuery
                ? copy.noResultsBody(searchQuery)
                : activeCategory !== "all"
                  ? copy.noCategoryBody
                  : copy.noTestsBody
            }
          />
        </div>
      )}

      {faqItems.length > 0 && (
        <section aria-labelledby="hub-faq" className="mt-16 border-t border-rule pt-10 md:mt-20">
          <h2 id="hub-faq" className="font-display text-2xl font-extrabold md:text-3xl">
            {copy.faqTitle}
          </h2>
          <dl className="mt-6 max-w-3xl divide-y divide-rule border-y border-rule">
            {faqItems.map((item) => (
              <div key={item.question} className="py-5">
                <dt className="font-display text-lg font-bold text-ink">{item.question}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink-2">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
