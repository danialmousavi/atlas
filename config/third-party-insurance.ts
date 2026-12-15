import type { ThirdPartyInsuranceHeroProps } from "@/components/third-party-insurance/third-party-insurance-hero";
import { assets } from "./assets";

export const thirdPartyPlateForm = {
  frameSrc: assets.plateFrame,
  submitLabel: "بررسی اطلاعات",
};

export const thirdPartyInsuranceHeroContent = {
  eyebrow: "بیمه",
  badgeLabel: "شخص ثالث",
  lead: "راهنمای انتخاب بیمه",
  title: "بیمه شخص ثالث را چطور مقایسه کنیم؟",
  description: "با پوشش‌های بیمه شخص ثالث و عوامل مؤثر بر قیمت آن آشنا شوید.",
  features: ["سقف پوشش مالی", "مدت اعتبار بیمه‌نامه", "تخفیف عدم خسارت"],
  form: thirdPartyPlateForm,
} as const satisfies ThirdPartyInsuranceHeroProps;
