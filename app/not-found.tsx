import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/layout/Header/site-header";
import { Footer } from "@/components/layout/Footer/footer";
import { footerContent } from "@/config/footer";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-white p-3 text-ink focus:not-sr-only focus:fixed focus:top-2 focus:right-2"
      >
        رفتن به محتوای اصلی
      </a>
      <Suspense>
        <SiteHeader />
      </Suspense>
      <main id="main-content" className={styles.page}>
        <div aria-hidden="true" className={styles.grid} />
        <div aria-hidden="true" className={styles.glow} />
        <Container className={styles.content}>
          <div className={styles.code} aria-hidden="true">
            <span>4</span>
            <span className={styles.zero}>
              <i />
              <i />
              <i />
            </span>
            <span>4</span>
          </div>
          <p className={styles.eyebrow}>صفحه پیدا نشد</p>
          <h1>انگار مسیر را اشتباه آمده‌ای</h1>
          <p className={styles.description}>
            صفحه‌ای که دنبالش هستی وجود ندارد یا به آدرس دیگری منتقل شده است.
          </p>
          <div className={styles.actions}>
            <Button href="/" size="md">
              بازگشت به صفحهٔ اصلی
            </Button>
            <Button href="/#home-third-party-promo" variant="outline" size="md">
              راهنمای بیمه شخص ثالث
            </Button>
          </div>
        </Container>
      </main>
      <Footer {...footerContent} />
    </>
  );
}
