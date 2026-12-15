export type VehicleType = "car" | "pickup" | "motorcycle";

export interface VehicleOption {
  value: VehicleType;
  label: string;
}

export interface PlateDraft {
  first: string;
  letter: string;
  middle: string;
  region: string;
  motorcycleNumber: string;
}

export interface VehicleDetails {
  brand: string;
  model: string;
  year: string;
}

export type VehicleQuoteRequest =
  | {
      mode: "plate";
      vehicleType: "car" | "pickup";
      plate: { first: string; letter: string; middle: string; region: string };
    }
  | { mode: "free-zone"; vehicleType: "car" | "pickup"; plate: { number: string } }
  | { mode: "plate"; vehicleType: "motorcycle"; plate: { number: string } }
  | { mode: "without-plate"; vehicleType: VehicleType; details: VehicleDetails };

export type QuoteField = keyof PlateDraft | keyof VehicleDetails | "freeZoneNumber";
export type QuoteErrors = Partial<Record<QuoteField, string>>;

export const vehicleOptions: readonly VehicleOption[] = [
  { value: "car", label: "سواری" },
  { value: "pickup", label: "وانت" },
  { value: "motorcycle", label: "موتور" },
];

export const plateLetters = [
  "ب",
  "ج",
  "د",
  "س",
  "ص",
  "ط",
  "ع",
  "ق",
  "ک",
  "ل",
  "م",
  "ن",
  "و",
  "ه",
  "ی",
] as const;

export function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/\D/g, "");
}

export function persianDigits(value: string) {
  return value.replace(/\d/g, (digit) => String.fromCharCode(1776 + Number(digit)));
}

export function validatePlate(vehicleType: VehicleType, plate: PlateDraft): QuoteErrors {
  if (vehicleType === "motorcycle") {
    return plate.motorcycleNumber ? {} : { motorcycleNumber: "شماره پلاک موتور را وارد کن." };
  }
  const errors: QuoteErrors = {};
  if (!/^\d{2}$/.test(plate.first)) errors.first = "دو رقم اول پلاک را کامل وارد کن.";
  if (!plate.letter) errors.letter = "حرف پلاک را انتخاب کن.";
  if (!/^\d{3}$/.test(plate.middle)) errors.middle = "سه رقم میانی پلاک را کامل وارد کن.";
  if (!/^\d{2}$/.test(plate.region)) errors.region = "کد دو رقمی پلاک را کامل وارد کن.";
  return errors;
}

export function validateVehicleDetails(details: VehicleDetails): QuoteErrors {
  const errors: QuoteErrors = {};
  if (!details.brand.trim()) errors.brand = "برند وسیله نقلیه را وارد کن.";
  if (!details.model.trim()) errors.model = "مدل وسیله نقلیه را وارد کن.";
  if (!/^\d{4}$/.test(details.year)) errors.year = "سال ساخت را با چهار رقم وارد کن.";
  return errors;
}
