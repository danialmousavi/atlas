import { z } from "zod";
import { asciiDigits } from "../auth/digits";

const requiredText = z.string().trim().min(1);
const digits = (pattern: RegExp) =>
  z.string().trim().transform(asciiDigits).pipe(z.string().regex(pattern));
const documentTypes = ["image/jpeg", "image/png", "image/webp"];

export const ownerDocumentAccept = documentTypes.join(",");

/** Check the format of a selected document image in the browser. */
export function isOwnerDocument(file: File) {
  return documentTypes.includes(file.type) && file.size > 0;
}

const document = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File && isOwnerDocument(value),
);

export const ownerSchema = z.object({
  firstName: requiredText,
  lastName: requiredText,
  nationalId: digits(/^\d{10}$/),
  mobile: digits(/^09\d{9}$/),
  birthDate: z.object({
    gregorian: z.object({
      year: z.number().positive(),
      month: z.number().positive(),
      day: z.number().positive(),
    }),
  }),
  province: requiredText,
  city: requiredText,
  postalCode: digits(/^\d{10}$/),
  address: requiredText,
  front: document,
  back: document,
});
