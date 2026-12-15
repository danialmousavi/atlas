import { z } from "zod";
import { asciiDigits } from "./digits";

export const loginOtpSchema = z.object({
  code: z
    .string()
    .transform(asciiDigits)
    .pipe(z.string().regex(/^\d{5}$/, "کد تأیید باید ۵ رقم باشد.")),
});
