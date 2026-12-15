import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { iranYekan, modam } from "@/lib/fonts";
import { CustomCursor } from "@/components/experience/custom-cursor";
import { SmoothScroll } from "@/components/experience/smooth-scroll";
import { LoginDialog } from "@/components/auth/login-dialog";
import { StoreProvider } from "@/store/provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "بیمه | راهنما و مقایسه قیمت",
  description: "با بیمه شخص ثالث آشنا شوید و نمونه قیمت‌های بیمه را مقایسه کنید.",
};

/** Mount the shared store and one login dialog across all routes. */
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${iranYekan.variable} ${modam.variable} h-full antialiased`}
    >
      <body className={`${iranYekan.className} min-h-full flex flex-col`}>
        <Suspense fallback={null}>
          <SmoothScroll />
        </Suspense>
        <CustomCursor />
        <StoreProvider>
          {children}
          <LoginDialog />
        </StoreProvider>
      </body>
    </html>
  );
}
