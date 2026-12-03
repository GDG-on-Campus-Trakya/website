import { setRequestLocale } from "next-intl/server";
import { getAllTests } from "@/lib/personality-test";
import PersonalityTestClient from "./PersonalityTestClient";
import { getLocalizedField } from "@/utils/localeUtils";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { cleanTitle, hasEnglishTranslation } from "@/lib/personality-seo";

export const revalidate = 3600;

const HUB_FAQ = {
  tr: [
    {
      question: "Kişilik testleri ücretsiz mi ve kayıt gerektiriyor mu?",
      answer:
        "Tüm kişilik testleri tamamen ücretsizdir. Hesap açmadan ya da giriş yapmadan istediğin testi hemen çözebilirsin.",
    },
    {
      question: "Testler kaç dakika sürüyor?",
      answer:
        "Testlerin çoğu 5 ile 14 soru arasındadır ve genellikle 1–3 dakikada tamamlanır. Dilersen 1–4 veya A–D tuşlarıyla da hızlıca cevaplayabilirsin.",
    },
    {
      question: "Sonucumu Instagram hikâyesinde paylaşabilir miyim?",
      answer:
        "Evet. Testi bitirdiğinde sonucuna özel paylaşım bağlantısı ve Instagram hikâyesi boyutunda indirilebilir görsel kartı otomatik olarak oluşturulur.",
    },
  ],
  en: [
    {
      question: "Are the personality tests free and do they require sign-up?",
      answer:
        "Every personality test is completely free. You can take any test right away without creating an account or signing in.",
    },
    {
      question: "How long does a test take?",
      answer:
        "Most tests have between 5 and 14 questions and take 1 to 3 minutes. You can also answer using the 1–4 or A–D keys.",
    },
    {
      question: "Can I share my result in an Instagram story?",
      answer:
        "Yes. When you finish a test, a shareable result link and a downloadable vertical story image are generated automatically.",
    },
  ],
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isEnglish = locale === "en";

  return buildMetadata({
    locale,
    path: "/personality-test",
    absoluteTitle: true,
    title: isEnglish
      ? "Personality Tests — Free Interactive Character Quizzes"
      : "Kişilik Testleri — Ücretsiz Eğlenceli Karakter Testleri",
    description: isEnglish
      ? "Take free personality and character tests across games, shows, music, tech and everyday life. No sign-up required; download a ready-to-share story card."
      : "Oyun, dizi, müzik, kültür ve teknoloji kategorilerinde ücretsiz kişilik ve karakter testleri. Kayıt olmadan hemen çöz, sonucunu hikâyende paylaş.",
  });
}

export default async function PersonalityTestPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isEnglish = locale === "en";
  const tests = await getAllTests();
  const pageUrl = absoluteUrl(locale, "/personality-test");
  const faqItems = HUB_FAQ[locale] || HUB_FAQ.tr;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: isEnglish ? "Personality Tests" : "Kişilik Testleri",
      description: isEnglish
        ? "Free personality and character tests across games, shows, music, tech and everyday life."
        : "Oyun, dizi, müzik, kültür ve teknoloji alanlarında ücretsiz kişilik ve karakter testleri.",
      url: pageUrl,
      inLanguage: locale,
      isAccessibleForFree: true,
      provider: {
        "@type": "Organization",
        name: isEnglish
          ? "GDG on Campus Trakya University"
          : "GDG on Campus Trakya Üniversitesi",
        url: absoluteUrl(locale),
      },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: tests.length,
        itemListElement: tests.map((test, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(
            hasEnglishTranslation(test) ? locale : "tr",
            `/personality-test/${test.slug}`
          ),
          name: cleanTitle(getLocalizedField(test, "title", locale)),
        })),
      },
      hasPart: tests.map((test) => ({
        "@type": "Quiz",
        name: cleanTitle(getLocalizedField(test, "title", locale)),
        description: getLocalizedField(test, "description", locale),
        url: absoluteUrl(
          hasEnglishTranslation(test) ? locale : "tr",
          `/personality-test/${test.slug}`
        ),
        isAccessibleForFree: true,
        numberOfQuestions: test.questionCount,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isEnglish ? "Home" : "Ana Sayfa",
          item: absoluteUrl(locale),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: isEnglish ? "Personality Tests" : "Kişilik Testleri",
          item: pageUrl,
        },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <PersonalityTestClient initialTests={tests} faqItems={faqItems} />
    </>
  );
}
