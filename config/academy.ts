import type { AcademyArticle } from "@/components/home/academy-section";

const description = "بیمه را ساده یاد بگیر و از تازه‌ترین خبرها باخبر باش.";

// Preview copy and code-native illustrations; add imageSrc, href, and videoSrc when publishing content.
export const academyTutorials = [
  {
    id: "installment-purchase",
    title: "چطور بیمه شخص ثالث رو از دات‌وان بیمه قسطی بخرم؟",
    description,
    illustration: "calendar",
  },
  {
    id: "online-purchase",
    title: "چطور بیمه شخص ثالث رو از دات‌وان بیمه آنلاین بخرم؟",
    description,
    illustration: "car-shield",
  },
  {
    id: "transfer-discount",
    title: "چطور تخفیف بیمه شخص ثالث رو در دات‌وان بیمه وارد کنم؟",
    description,
    illustration: "calendar",
  },
  {
    id: "digital-policy",
    title: "چطور بیمه‌نامه دیجیتال رو دریافت کنم؟",
    description,
    illustration: "car-shield",
  },
  {
    id: "renewal-reminder",
    title: "چطور زمان تمدید بیمه رو فراموش نکنم؟",
    description,
    illustration: "calendar",
  },
  {
    id: "compare-prices",
    title: "چطور قیمت بیمه شرکت‌ها رو مقایسه کنم؟",
    description,
    illustration: "car-shield",
  },
] as const satisfies readonly AcademyArticle[];

// News remains empty until real articles are supplied.
export const academyNews: readonly AcademyArticle[] = [];
