import { assets } from "./assets";
import type { MarqueeLogo } from "@/components/ui/logo-marquee";

const logo = (file: string) => `${assets.insuranceLogosDirectory}/${encodeURIComponent(file)}`;

export const insurancePartnerLogos = [
  { id: "parsian", name: "بیمه پارسیان", src: logo("PARSIAN 1.svg") },
  { id: "day", name: "بیمه دی", src: logo("image 36.svg") },
  { id: "dana", name: "بیمه دانا", src: logo("image 24.svg") },
  { id: "karafarin", name: "بیمه کارآفرین", src: logo("image 31.svg") },
  { id: "asia", name: "بیمه آسیا", src: logo("ASIA 1.svg") },
  { id: "arman", name: "بیمه آرمان", src: logo("image 25.svg") },
  { id: "ma", name: "بیمه ما", src: logo("image 23.svg") },
  { id: "kosar", name: "بیمه کوثر", src: logo("image 28.svg") },
  { id: "saman", name: "بیمه سامان", src: logo("image 22.svg") },
  { id: "alborz", name: "بیمه البرز", src: logo("image 26.svg") },
  { id: "taavon", name: "بیمه تعاون", src: logo("image 27.svg") },
  { id: "tejarat-no", name: "بیمه تجارت نو", src: logo("image 29.svg") },
  { id: "novin", name: "بیمه نوین", src: logo("image 30.svg") },
  { id: "iran", name: "بیمه ایران", src: logo("image 32.svg") },
  { id: "razi", name: "بیمه رازی", src: logo("image 33.svg") },
  { id: "sina", name: "بیمه سینا", src: logo("image 34.svg") },
  { id: "moallem", name: "بیمه معلم", src: logo("image 35.svg") },
  { id: "pasargad", name: "بیمه پاسارگاد", src: logo("image 37.svg") },
  { id: "sarmad", name: "بیمه سرمد", src: logo("image 38.svg") },
] as const satisfies readonly MarqueeLogo[];

// image 39.svg is another export of the Day logo; the company is listed once.
