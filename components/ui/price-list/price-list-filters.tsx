import type { CSSProperties } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { PriceListRange } from "./price-list-range";
import type { PriceListFilter, PriceListFiltersState } from "./price-list-types";
import styles from "./price-list.module.css";

interface FilterProps {
  filters: readonly PriceListFilter[];
  state: PriceListFiltersState;
  resetIcon?: string;
  onChange: (value: PriceListFiltersState) => void;
}

/** Render the filters defined by the insurance product and report changes to the list. */
export function PriceListFilters({ filters, state, resetIcon, onChange }: FilterProps) {
  const active =
    Object.values(state.choices).some((values) => values.length) ||
    filters.some(
      (filter) =>
        filter.kind === "minimum" && (state.minimums[filter.id] ?? filter.min) > filter.min,
    );

  return (
    <section className={styles.filters} aria-label="فیلترهای نتایج">
      <header className={styles.filterHeader}>
        <h2>فیلترها</h2>
        <button
          type="button"
          className={styles.reset}
          disabled={!active}
          onClick={() => onChange({ choices: {}, minimums: {} })}
        >
          {resetIcon && <AssetImage src={resetIcon} alt="" width={17} height={18} />}
          حذف فیلتر
        </button>
      </header>
      {filters.map((filter) => {
        const selected = state.choices[filter.id] ?? [];
        return (
          <details key={filter.id} open className={styles.filterGroup}>
            <summary>
              {filter.label}
              <span className={styles.chevron} aria-hidden="true" />
            </summary>
            <div className={styles.filterBody}>
              {filter.kind === "minimum" ? (
                <PriceListRange
                  filter={filter}
                  value={state.minimums[filter.id] ?? filter.min}
                  onChange={(value) =>
                    onChange({
                      ...state,
                      minimums: { ...state.minimums, [filter.id]: value },
                    })
                  }
                />
              ) : (
                filter.options.map((option) => (
                  <label
                    key={option.id}
                    className={styles.filterOption}
                    style={
                      filter.selectedColor
                        ? ({ "--filter-selected-color": filter.selectedColor } as CSSProperties)
                        : undefined
                    }
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(option.id)}
                      onChange={(event) =>
                        onChange({
                          ...state,
                          choices: {
                            ...state.choices,
                            [filter.id]: event.target.checked
                              ? [...selected, option.id]
                              : selected.filter((item) => item !== option.id),
                          },
                        })
                      }
                    />
                    {option.label}
                  </label>
                ))
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}
