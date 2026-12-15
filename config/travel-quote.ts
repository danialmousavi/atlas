export const travelCountries = [
  "آرژانتین",
  "آلمان",
  "افغانستان",
  "استرالیا",
  "الجزایر",
  "برزیل",
  "اسپانیا",
  "امارات متحده عربی",
  "ایتالیا",
  "ترکیه",
  "تایلند",
  "چین",
  "سوئیس",
  "فرانسه",
  "کانادا",
  "هلند",
] as const;

export const travelAgeGroups = [
  { id: "child", label: "از ۰ تا ۱۲ سالگی" },
  { id: "adult", label: "از ۱۳ تا ۶۵ سالگی" },
  { id: "senior", label: "از ۶۶ تا ۷۰ سالگی" },
  { id: "older", label: "از ۷۱ تا ۷۵ سالگی" },
] as const;

export const travelDurations = [
  { id: "7", label: "۱ تا ۷ روز" },
  { id: "15", label: "۸ تا ۱۵ روز" },
  { id: "30", label: "۱۶ تا ۳۰ روز" },
  { id: "60", label: "۳۱ تا ۶۰ روز" },
  { id: "90", label: "۶۱ تا ۹۰ روز" },
] as const;

export type AgeGroup = (typeof travelAgeGroups)[number]["id"];
export type TravelerCounts = Record<AgeGroup, number>;
