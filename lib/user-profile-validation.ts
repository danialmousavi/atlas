import type { EditableUserProfile, UserProfileValidationErrors } from "@/types/user-dashboard";

const mobilePattern = /^09\d{9}$/;
const nationalIdPattern = /^\d{10}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeProfileDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function validateUserProfile(profile: EditableUserProfile): UserProfileValidationErrors {
  const errors: UserProfileValidationErrors = {};
  if (!profile.fullName.trim()) errors.fullName = "نام و نام خانوادگی را وارد کنید.";
  if (!mobilePattern.test(normalizeProfileDigits(profile.mobileNumber)))
    errors.mobileNumber = "شماره موبایل معتبر نیست.";
  if (profile.nationalId && !nationalIdPattern.test(normalizeProfileDigits(profile.nationalId)))
    errors.nationalId = "کد ملی باید ۱۰ رقم باشد.";
  if (profile.email && !emailPattern.test(profile.email)) errors.email = "ایمیل معتبر نیست.";
  return errors;
}
