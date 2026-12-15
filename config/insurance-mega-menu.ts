import type { InsuranceMegaMenuCategory } from "@/types/insurance-mega-menu";

/** Only product pages that are currently live receive an href. */
export const insuranceMegaMenuCategories: readonly InsuranceMegaMenuCategory[] = [
  {
    id: "vehicle",
    title: "بیمه وسایل نقلیه",
    icon: "vehicle",
    items: [
      { label: "بیمه شخص ثالث خودرو", href: "/third-party-insurance" },
      { label: "بیمه بدنه", href: "/body-insurance" },
      { label: "بیمه شخص ثالث موتور" },
      { label: "بیمه چک خودرو" },
    ],
  },
  {
    id: "property",
    title: "بیمه اموال",
    icon: "property",
    items: [
      { label: "بیمه آتش‌سوزی" },
      { label: "بیمه زلزله" },
      { label: "بیمه جنگ" },
      { label: "بیمه موبایل" },
      { label: "بیمه آتش‌سوزی اداری و تجاری" },
      { label: "بیمه آتش‌سوزی صنعتی" },
      { label: "بیمه بسته جامع مسئولیت" },
    ],
  },
  {
    id: "person",
    title: "بیمه اشخاص",
    icon: "person",
    items: [
      { label: "بیمه مسافرتی", href: "/travel-insurance" },
      { label: "بیمه عمر" },
      { label: "درمان تکمیلی" },
      { label: "بیمه حوادث انفرادی" },
      { label: "بیمه مسافرت داخلی" },
      { label: "بیمه مسافرین ورودی به ایران" },
      { label: "بیمه حوادث گروهی" },
      { label: "بیمه کرونا" },
      { label: "بیمه مستمری پیشامد جنگ" },
      { label: "بیمه اطمینان دیدگان" },
    ],
  },
  {
    id: "liability",
    title: "بیمه مسئولیت",
    icon: "liability",
    items: [
      { label: "بیمه مسئولیت پزشکان" },
      { label: "بیمه آسانسور" },
      { label: "بیمه مسئولیت کارفرما در قبال کارکنان ساختمانی" },
      { label: "بیمه مسئولیت کارفرما در قبال کارکنان غیر ساختمانی" },
      { label: "بیمه مسئولیت مدیران ساختمان" },
      { label: "بیمه مسئولیت مهندسین ناظر" },
    ],
  },
];
