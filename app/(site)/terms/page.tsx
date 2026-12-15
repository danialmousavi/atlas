import type { Metadata } from "next";
import { InformationPage } from "@/components/layout/information-page";
import styles from "@/components/layout/information-page.module.css";
import { siteTerms } from "@/config/site-terms";

export const metadata: Metadata = { title: "قوانین و مقررات | دات‌وان بیمه" };

const sectionNumber = new Intl.NumberFormat("fa-IR");

/** Render the rules reference as readable, selectable text. */
export default function TermsPage() {
  return (
    <InformationPage>
      <article className={styles.terms}>
        <h1>قوانین و مقررات دات‌وان بیمه</h1>
        {siteTerms.map((section, index) => (
          <section key={section.id} id={section.id} aria-labelledby={`terms-${section.id}`}>
            <h2 id={`terms-${section.id}`}>
              {sectionNumber.format(index + 1)}. {section.title}
            </h2>
            {"paragraphs" in section &&
              section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {"items" in section && (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </InformationPage>
  );
}
