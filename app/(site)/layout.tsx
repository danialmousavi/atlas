import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/Header/site-header";
import { Footer } from "@/components/layout/Footer/footer";
import { footerContent } from "@/config/footer";

export default function SiteLayout({ children }: { children: ReactNode }) {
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
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer {...footerContent} />
    </>
  );
}
