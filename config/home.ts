import { assets } from "./assets";
import type { InsuranceServicesProps } from "@/components/home/insurance-services";
import type { HowItWorksProps } from "@/components/home/how-it-works";
import type { InsuranceBenefitsProps } from "@/components/home/insurance-benefits";
import type { PurchaseJourneyProps } from "@/components/home/purchase-journey";
import type { InsurancePartnersProps } from "@/components/home/insurance-partners";
import { insurancePartnerLogos } from "./insurance-partners";
import type { ThirdPartyPromoCardProps } from "@/components/ui/insurance/third-party-promo-card";
import type { AcademySectionProps } from "@/components/home/academy-section";
import { academyNews, academyTutorials } from "./academy";

export const heroContent = {
  eyebrow: "راهنمای انتخاب بیمه",
  badgeLabel: "بدون دردسر",
  title: "قیمت بیمه‌ها رو ببین",
  subtitle: "مقایسه کن",
  subtitleSuffix: "همین الان بخر",
  primaryAction: { label: "انتخاب بیمه", href: "/#insurance-services" },
  secondaryAction: { label: "بیمه شخص ثالث", href: "/third-party-insurance" },
};

export const insuranceServices = [
  {
    id: "body",
    label: "بیمه بدنه",
    image: assets.insurance.body,
    imageWidth: 111,
    imageHeight: 89,
    href: "/body-insurance",
  },
  {
    id: "third-party",
    label: "بیمه شخص ثالث",
    image: assets.insurance.thirdParty,
    imageWidth: 133,
    imageHeight: 66,
    href: "/third-party-insurance",
  },
  {
    id: "travel",
    label: "بیمه مسافرتی",
    image: assets.insurance.travel,
    imageWidth: 133,
    imageHeight: 66,
    href: "/travel-insurance",
  },

  // { id: "motorcycle", label: "بیمه شخص موتور", image: assets.insurance.motorcycle, imageWidth: 80, imageHeight: 77 },
  // { id: "life", label: "بیمه عمر", image: assets.insurance.life, imageWidth: 87, imageHeight: 75 },
  // { id: "health", label: "بیمه سلامت", image: assets.insurance.health, imageWidth: 98, imageHeight: 73 },
  // { id: "mobile", label: "بیمه موبایل", image: assets.insurance.mobile, imageWidth: 97, imageHeight: 97 },
  // { id: "home", label: "بیمه خانه", image: assets.insurance.home, imageWidth: 85, imageHeight: 78 },
  // { id: "all", label: "همه بیمه‌ها", image: assets.insurance.all, imageWidth: 128, imageHeight: 72 },
] as const satisfies InsuranceServicesProps["items"];

export const howItWorksContent = {
  title: "دات‌وان بیمه چطور کار می‌کند",
  description: "راهنمای بیمه شخص ثالث را بخوان و با نمونه قیمت‌ها شیوهٔ مقایسه را ببین.",
  logo: { src: assets.fadeLogo, alt: "" },
  items: [
    {
      id: "compare",
      title: "مقایسه شفاف",
      description: "قیمت و پوشش شرکت‌ها کنار هم، بدون هزینه پنهان.",
    },
    {
      id: "issue",
      title: "صدور از خود شرکت بیمه",
      description: "بیمه‌نامه مستقیم از شرکت بیمه صادر می‌شود.",
    },
    { id: "support", title: "پشتیبانی همراه تو", description: "از استعلام تا خسارت، کنارت هستیم." },
  ],
} as const satisfies HowItWorksProps;

export const insuranceBenefitsContent = {
  title: "چرا دات‌وان بیمه؟",
  description: "برای انتخاب بیمه، پوشش‌ها و شرایط هر شرکت را بررسی کن.",
  columns: [
    {
      id: "service",
      cards: [
        {
          id: "fast-issuance",
          animation: "letter",
          title: "صدور سریع بیمه‌نامه",
          description: "هنگام انتخاب بیمه، زمان و شیوهٔ صدور بیمه‌نامه را از شرکت صادرکننده بپرس.",
          image: { src: assets.benefits.fastIssuance, width: 232, height: 226 },
          size: "compact",
        },
        {
          id: "online-purchase",
          animation: "online",
          title: "بدون مراجعه حضوری",
          description: "پوشش‌ها، قیمت‌ها و شرایط شرکت‌های بیمه را پیش از مراجعه بررسی کن.",
          image: { src: assets.benefits.onlinePurchase, width: 385, height: 295 },
          size: "tall",
        },
      ],
    },
    {
      id: "payment-and-renewal",
      cards: [
        {
          id: "installments",
          animation: "installments",
          title: "خرید قسطی",
          description:
            "برای مقایسه پیشنهادهای اقساطی، پیش‌پرداخت و مجموع مبلغ قسط‌ها را در نظر بگیر.",
          image: { src: assets.benefits.installments, width: 255, height: 285 },
          size: "tall",
          badge: { label: "شرایط اقساط", placement: "connected" },
        },
        {
          id: "renewal-reminder",
          animation: "renewal",
          title: "یادآور تمدید",
          description: "تاریخ پایان اعتبار را یادداشت کن تا بتوانی به‌موقع برای تمدید اقدام کنی.",
          image: {
            src: assets.benefits.renewal,
            width: 224,
            height: 175,
            foregroundSrc: assets.benefits.renewalPointer,
          },
          size: "compact",
          badge: { label: "سررسید بیمه", placement: "beside-image" },
        },
      ],
    },
  ],
} as const satisfies InsuranceBenefitsProps;

export const purchaseJourneyContent = {
  title: "مقایسه بیمه در ۴ قدم",
  description: "پیشنهادها را با شرایط یکسان بررسی کن.",
  steps: [
    { id: "choose", title: "انتخاب بیمه", description: "نوع بیمه موردنظرت را مشخص کن." },
    { id: "coverage", title: "پوشش مالی", description: "سقف پوشش یکسانی برای مقایسه در نظر بگیر." },
    {
      id: "duration",
      title: "مدت اعتبار",
      description: "پیشنهادهایی با مدت اعتبار یکسان را بررسی کن.",
    },
    {
      id: "compare",
      title: "مقایسه قیمت‌ها",
      description: "قیمت و شرایط شرکت‌های بیمه را کنار هم ببین.",
    },
  ],
  action: { label: "آشنایی با بیمه شخص ثالث", href: "/third-party-insurance" },
} as const satisfies PurchaseJourneyProps;

export const insurancePartnersContent = {
  title: "شرکت‌های بیمه همکار ما",
  description: "بیمه‌نامه‌ات مستقیم از این شرکت‌ها صادر می‌شود",
  logos: insurancePartnerLogos,
  durationSeconds: 48,
  direction: "left",
  spotlight: true,
} as const satisfies InsurancePartnersProps;

export const thirdPartyPromoContent = {
  title: "راهنمای انتخاب بیمه شخص ثالث",
  description: "قبل از انتخاب بیمه‌نامه، پوشش مالی، مدت اعتبار و شرایط تخفیف را بررسی کن.",
  features: ["پوشش و تعهدات", "عوامل مؤثر بر قیمت", "تخفیف عدم خسارت"],
  walletSrc: assets.walletInstallments,
} as const satisfies ThirdPartyPromoCardProps;

export const academyContent = {
  title: "آکادمی بیمه دات‌وان",
  description: "بیمه را ساده یاد بگیر و از تازه‌ترین خبرها باخبر باش.",
  micSrc: assets.academyMic,
  defaultCategory: "education",
  initialCount: 3,
  categories: [
    { id: "education", label: "آموزش", items: academyTutorials },
    { id: "news", label: "اخبار", items: academyNews, emptyMessage: "هنوز خبری منتشر نشده است." },
  ],
} as const satisfies AcademySectionProps;
