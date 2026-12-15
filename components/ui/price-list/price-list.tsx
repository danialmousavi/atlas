"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { AssetImage } from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { PriceListFilters } from "./price-list-filters";
import { formatNumber } from "./price-list-format";
import { PriceListOfferCard } from "./price-list-offer";
import { PriceListOrderDialog } from "./price-list-order-dialog";
import type {
  PriceListFact,
  PriceListFilter,
  PriceListFiltersState,
  PriceListOffer,
} from "./price-list-types";
import styles from "./price-list.module.css";

interface PriceListProps {
  title: string;
  offers: readonly PriceListOffer[];
  summary?: readonly PriceListFact[];
  editHref?: string;
  resultLabel?: string;
  filters?: readonly PriceListFilter[];
  resetIcon?: string;
  sortIcon?: string;
  unit?: string;
  pageSize?: number;
}

/** Match all groups, allowing each choice filter to require any or all selected options. */
function matches(
  offer: PriceListOffer,
  filters: readonly PriceListFilter[],
  state: PriceListFiltersState,
) {
  return filters.every((filter) => {
    const value = offer.attributes[filter.id];
    if (filter.kind === "minimum")
      return typeof value === "number" && value >= (state.minimums[filter.id] ?? filter.min);
    const selected = state.choices[filter.id] ?? [];
    if (!selected.length) return true;
    const values = typeof value === "string" ? [value] : (value ?? []);
    if (typeof values === "number") return false;
    return filter.match === "all"
      ? selected.every((option) => values.includes(option))
      : selected.some((option) => values.includes(option));
  });
}

/** Present a product's quotes using a shared summary, filters and offer cards. */
export function PriceList({
  title,
  offers,
  summary = [],
  editHref,
  resultLabel = "نتایج محصول",
  filters = [],
  resetIcon,
  sortIcon,
  unit = "تومان",
  pageSize = 8,
}: PriceListProps) {
  const sortId = useId();
  const listTop = useRef<HTMLDivElement>(null);
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [state, setState] = useState<PriceListFiltersState>({ choices: {}, minimums: {} });
  const [selectedOffer, setSelectedOffer] = useState<PriceListOffer | null>(null);
  const results = offers
    .filter((offer) => matches(offer, filters, state))
    .sort((a, b) => (sort === "asc" ? a.price - b.price : b.price - a.price));
  const pages = Math.ceil(results.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pages));

  /** Show the next set of quotes and return the viewport to the result count. */
  function navigate(next: number) {
    setPage(next);
    listTop.current?.scrollIntoView({ block: "start" });
  }

  return (
    <Container className={styles.page} dir="rtl">
      <h1>{title}</h1>
      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="خلاصه و فیلترها">
          {summary.length ? (
            <section className={styles.summary} aria-label="خلاصه اطلاعات">
              <dl>
                {summary.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {editHref && (
                <Link href={editHref} className={styles.edit}>
                  ویرایش اطلاعات
                </Link>
              )}
            </section>
          ) : null}
          {filters.length > 0 && (
            <PriceListFilters
              filters={filters}
              state={state}
              resetIcon={resetIcon}
              onChange={(value) => {
                setState(value);
                setPage(1);
              }}
            />
          )}
        </aside>
        <section className={styles.results} aria-label="پیشنهادهای بیمه">
          <div className={styles.toolbar} ref={listTop}>
            <div className={styles.sort}>
              {sortIcon && <AssetImage src={sortIcon} alt="" width={16} height={16} />}
              <label htmlFor={sortId}>مرتب‌سازی</label>
              <select
                id={sortId}
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
              >
                <option value="asc">ارزان‌ترین</option>
                <option value="desc">گران‌ترین</option>
              </select>
            </div>
            <p aria-live="polite">
              {resultLabel} <strong>{formatNumber(results.length)}</strong>
            </p>
          </div>
          {results.length ? (
            <div className={styles.offers}>
              {results.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((offer) => (
                <PriceListOfferCard
                  key={offer.id}
                  offer={offer}
                  unit={unit}
                  onOrder={setSelectedOffer}
                />
              ))}
            </div>
          ) : (
            <p className={styles.empty}>پیشنهادی با این فیلترها پیدا نشد.</p>
          )}
          {pages > 1 && (
            <nav className={styles.pagination} aria-label="صفحه‌بندی نتایج" dir="ltr">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                aria-label="صفحه قبل"
                onClick={() => navigate(currentPage - 1)}
              >
                ‹
              </Button>
              <bdi dir="ltr" aria-live="polite">
                {formatNumber(currentPage)} / {formatNumber(pages)}
              </bdi>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === pages}
                aria-label="صفحه بعد"
                onClick={() => navigate(currentPage + 1)}
              >
                ›
              </Button>
            </nav>
          )}
        </section>
      </div>
      <PriceListOrderDialog
        offer={selectedOffer}
        unit={unit}
        onClose={() => setSelectedOffer(null)}
      />
    </Container>
  );
}
