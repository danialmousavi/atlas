import { insurancePartnerLogos } from "./insurance-partners";

export const bodyVehicleTypes = [
  { value: "car", label: "سواری" },
  { value: "pickup", label: "وانت" },
  { value: "truck", label: "کامیون" },
  { value: "light-truck", label: "کامیونت" },
] as const;

export const bodyUses = [
  { value: "personal", label: "شخصی" },
  { value: "taxi", label: "تاکسی" },
  { value: "dotone-taxi", label: "تاکسی دات‌وان" },
  { value: "free-zone", label: "منطقه آزاد" },
] as const;

export type BodyVehicleType = (typeof bodyVehicleTypes)[number]["value"];
export type BodyVehicleUse = (typeof bodyUses)[number]["value"];

export const bodyVehicles: Record<BodyVehicleType, Readonly<Record<string, readonly string[]>>> = {
  car: {
    BYD: ["Ciel 5", "F3", "Song Plus"],
    جک: ["J4", "J5", "S3", "S5"],
    ایران‌خودرو: [
      "دنا",
      "دنا پلاس",
      "تارا",
      "رانا پلاس",
      "پژو ۲۰۶",
      "پژو ۲۰۷",
      "پژو پارس",
      "سمند",
      "سورن پلاس",
      "هایما S7",
    ],
    سایپا: ["شاهین", "کوییک", "ساینا", "تیبا", "پراید ۱۱۱", "پراید ۱۳۱"],
    ام‌وی‌ام: ["X22", "X22 Pro", "X33", "X55 Pro", "آریزو ۵"],
    فونیکس: ["تیگو ۷ پرو", "تیگو ۸ پرو", "آریزو ۶ پرو", "FX"],
    "بهمن موتور": ["دیگنیتی پرایم", "دیگنیتی پرستیژ", "فیدلیتی پرایم", "فیدلیتی پرستیژ", "ریسپکت"],
    پژو: ["۲۰۰۸", "۳۰۱", "۵۰۸"],
    رنو: ["تندر ۹۰", "ساندرو", "داستر", "مگان", "کپچر"],
    هیوندای: ["اکسنت", "النترا", "سوناتا", "توسان", "سانتافه"],
    کیا: ["ریو", "سراتو", "اپتیما", "اسپورتیج", "سورنتو"],
    تویوتا: ["یاريس", "کرولا", "کمری", "RAV4", "پرادو"],
    نیسان: ["ماکسیما", "تیانا", "جوک", "ایکس‌تریل"],
    مزدا: ["مزدا ۳", "مزدا ۳ نیو", "CX-5"],
    چانگان: ["CS35", "CS35 Plus", "CS55 Plus"],
    سوزوکی: ["ویتارا", "گرند ویتارا", "سیاز"],
    کی‌ام‌سی: ["J7", "A5", "X5"],
  },
  pickup: {
    ایران‌خودرو: ["آریسان", "آریسان ۲"],
    سایپا: ["پراید ۱۵۱", "نیسان زامیاد"],
    جک: ["T8", "T9"],
  },
  truck: { "ایران‌خودرو دیزل": ["آکسور", "واگن هود"], "سایپا دیزل": ["ولوو FH", "دانگ فنگ"] },
  "light-truck": { "بهمن دیزل": ["ایسوزو", "فورس"], جک: ["N56", "N85"] },
};

export const previousInsurers = insurancePartnerLogos.map(({ id, name }) => ({
  value: id,
  label: name,
}));
export const bodyDiscounts = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];

export const bodyNoClaimOptions = [
  { value: "0", label: "صفر سال (۰ درصد)" },
  { value: "1", label: "یک سال (۳۰ درصد)" },
  { value: "2", label: "دو سال (۴۰ درصد)" },
  { value: "3", label: "سه سال (۵۰ درصد)" },
  { value: "4", label: "چهار سال (۶۰ درصد)" },
] as const;
