import { z } from "zod";
import { asciiDigits } from "./digits";

export const loginPhoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .transform(asciiDigits)
    .pipe(z.string().regex(/^09\d{9}$/, "شماره موبایل باید ۱۱ رقمی باشد و با ۰۹ شروع شود.")),
});
