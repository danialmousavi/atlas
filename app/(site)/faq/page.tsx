import type { Metadata } from "next";
import Link from "next/link";
import { InformationPage } from "@/components/layout/information-page";
import styles from "@/components/layout/information-page.module.css";
import { FaqSection } from "@/components/ui/faq/faq-section";
import { siteQuestions } from "@/config/site-information";

export const metadata: Metadata = { title: "سؤالات متداول | دات‌وان بیمه" };

/** Use the shared accordion for the site's general insurance questions. */
export default function FaqPage() {
  return (
    <InformationPage>
      <FaqSection
        id="site-faq"
        title="سؤالات متداول"
        standalone
        icon={
          <svg
            className={styles.faqIcon}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13 19a9 9 0 0 1-4-.3L4 20l1.1-4A9 9 0 1 1 21 11" />
            <path d="M22 22l-3.2-.9A6 6 0 1 1 21 19Z" />
          </svg>
        }
        className={styles.pageFaq}
        items={siteQuestions.map((item) =>
          item.id === "issuance"
            ? {
                ...item,
                answer: (
                  <>
                    درخواست پس از تکمیل اطلاعات و پرداخت برای بررسی ارسال می‌شود. وضعیت درخواست و
                    بیمه‌نامه را در بخش <Link href="/user-dashboard/policies">«بیمه‌های من»</Link>{" "}
                    پیگیری کنید.
                  </>
                ),
              }
            : item.id === "support"
              ? {
                  ...item,
                  answer: (
                    <>
                      برای مشاهده وضعیت خرید به بخش{" "}
                      <Link href="/user-dashboard/orders">«پیگیری سفارش»</Link> بروید. برای پیگیری
                      یک درخواست، شماره سفارش را آماده داشته باشید.
                    </>
                  ),
                }
              : item,
        )}
      />
    </InformationPage>
  );
}
