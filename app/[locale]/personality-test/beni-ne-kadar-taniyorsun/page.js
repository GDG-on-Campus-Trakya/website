import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import FriendQuiz from "./FriendQuiz";

function copy(locale) {
  return locale === "tr" ? {
    title: "Beni ne kadar tanıyorsun?",
    description: "8 soruda kendi arkadaşlık testini hazırla. Bağlantıyı gönder, arkadaşın tercihlerini tahmin etsin ve kaçını bildiğini görsün.",
  } : {
    title: "How well do you know me?",
    description: "Make a friendship quiz in eight questions. Share the link so your friend can guess your choices and check their score.",
  };
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/personality-test/beni-ne-kadar-taniyorsun", ...copy(locale) });
}

export default async function FriendPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <FriendQuiz {...copy(locale)} locale={locale} />;
}
