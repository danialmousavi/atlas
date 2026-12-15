const messages = new Map<string, string>([
  ["not_authenticated", "برای ادامه وارد حساب کاربری شوید."],
  ["session_expired", "مهلت ورود شما تمام شده است. دوباره وارد شوید."],
  ["otp_cooldown", "برای دریافت کد جدید کمی صبر کنید."],
  ["otp_locked", "تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید."],
  ["signup_token_invalid", "برای ثبت‌نام، شماره موبایل را دوباره تأیید کنید."],
  ["user_exists", "برای این شماره قبلاً حساب کاربری ساخته شده است."],
  ["national_id_taken", "این کد ملی قبلاً ثبت شده است."],
  ["invalid_national_id", "کد ملی معتبر نیست."],
  ["birth_date_invalid", "تاریخ تولد را بررسی کنید."],
  ["FETCH_ERROR", "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید."],
  ["TIMEOUT_ERROR", "پاسخ سرور بیش از حد طول کشید. دوباره تلاش کنید."],
  ["PARSING_ERROR", "پاسخ سرور قابل خواندن نیست."],
  ["request_cancelled", "درخواست لغو شد."],
  ["400", "اطلاعات واردشده را بررسی کنید."],
  ["401", "برای ادامه وارد حساب کاربری شوید."],
  ["403", "اجازهٔ انجام این کار را ندارید."],
  ["404", "مورد درخواستی پیدا نشد."],
  ["409", "اطلاعات تغییر کرده است. دوباره بررسی کنید."],
  ["429", "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید."],
]);

/** Prefer a known Atlas code and keep server diagnostics out of the UI. */
export function getErrorMessage(code: string, status: number | string): string {
  const fallback =
    typeof status === "number" && status >= 500
      ? "سرویس موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید."
      : "درخواست انجام نشد. دوباره تلاش کنید.";
  return messages.get(code) ?? messages.get(String(status)) ?? fallback;
}
