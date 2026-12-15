import { travelAgeGroups, type AgeGroup, type TravelerCounts } from "@/config/travel-quote";
import { persianDigits } from "@/lib/vehicle-quote";
import styles from "./travel-quote.module.css";

interface TravelerCountFieldProps {
  travelers: TravelerCounts;
  onChange: (group: AgeGroup, difference: number) => void;
}

/** Let users add or remove travelers independently in each age group. */
export function TravelerCountField({ travelers, onChange }: TravelerCountFieldProps) {
  return (
    <fieldset>
      <legend className={styles.label}>
        تعداد افراد <span className={styles.hint}>(مثلاً از ۶۶ تا ۷۰ سالگی)</span>
      </legend>
      <div className={styles.counters}>
        {travelAgeGroups.map(({ id, label }) => (
          <div key={id} className={styles.counter}>
            <span>{label}</span>
            <div className={styles.counterActions}>
              <button
                type="button"
                aria-label={`افزایش تعداد افراد ${label}`}
                onClick={() => onChange(id, 1)}
              >
                <AssetImage src={travelAssets.plus} alt="" width={20} height={20} />
              </button>
              <output aria-label={`تعداد افراد ${label}`}>
                {persianDigits(String(travelers[id]))}
              </output>
              <button
                type="button"
                aria-label={`کاهش تعداد افراد ${label}`}
                disabled={!travelers[id]}
                onClick={() => onChange(id, -1)}
              >
                <span className={styles.minusIcon} aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
import { AssetImage } from "@/components/ui/asset-image";
import { travelAssets } from "@/config/travel-assets";
