import type { Metadata } from "next";
import Image from "next/image";
import { InformationPage } from "@/components/layout/information-page";
import styles from "@/components/layout/information-page.module.css";
import tower from "@/public/icons/body-icons/t3_1737831358_برج_جهان_کودک 1.png";

export const metadata: Metadata = { title: "درباره ما | دات‌وان بیمه" };

/** Introduce DotOne Insurance using the supplied tower photograph. */
export default function AboutPage() {
  return (
    <InformationPage>
      <section className={styles.about} aria-labelledby="about-title">
        <div>
          <h1 id="about-title">درباره ما</h1>
          <p>
            دات‌وان بیمه، پلتفرم آنلاین مقایسه و خرید خدمات بیمه‌ای است که با هدف ساده‌سازی
            فرآیندهای بیمه و تسهیل دسترسی به پوشش‌های متنوع بیمه‌ای فعالیت می‌کند.
          </p>
          <p>
            ما با همکاری شرکت‌های معتبر بیمه‌ای، بستری یکپارچه فراهم کرده‌ایم تا کاربران بتوانند
            خدمات و پوشش‌های بیمه‌ای مختلف را بررسی، مقایسه و متناسب با نیاز خود انتخاب کنند.
          </p>
          <p>
            دات‌وان بیمه با بهره‌گیری از ظرفیت‌های اکوسیستم دات‌وان، طیف متنوعی از خدمات و محصولات
            بیمه‌ای را برای افراد، کارکنان، سازمان‌ها و کسب‌وکارها ارائه می‌دهد. ما با در نظر گرفتن
            نیازهای متفاوت در حوزه‌های مختلف، از بیمه‌های عمومی و تخصصی مرتبط با صنایع و حمل‌ونقل تا
            بیمه‌های زندگی، درمان تکمیلی و خدمات بیمه‌ای سازمانی، به دنبال فراهم کردن راهکارهایی
            جامع و متناسب با نیاز هر گروه از مخاطبان هستیم.
          </p>
          <p>
            ماموریت ما، ایجاد تجربه‌ای ساده، شفاف و قابل اعتماد در انتخاب و دریافت خدمات بیمه‌ای
            است؛ از مرحله استعلام و خرید تا پشتیبانی و بهره‌مندی از خدمات بیمه.
          </p>
        </div>
        <Image
          src={tower}
          alt="نمای برج جهان کودک و شهر تهران"
          sizes="(max-width: 760px) 92vw, 568px"
        />
      </section>
    </InformationPage>
  );
}
