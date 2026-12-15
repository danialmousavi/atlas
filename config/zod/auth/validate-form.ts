import type { z } from "zod";

/** Map the first validation issue for each flat form field to Formik. */
export function validateForm(schema: z.ZodType) {
  return function validate(values: unknown) {
    const errors: Record<string, string> = {};
    const result = schema.safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") errors[field] ??= issue.message;
      }
    }
    return errors;
  };
}
