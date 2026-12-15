import { AssetImage } from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { CheckoutBirthDate } from "@/components/ui/checkout/checkout-birth-date";
import { CheckoutField } from "@/components/ui/checkout/checkout-field";
import { CheckoutPanel } from "@/components/ui/checkout/checkout-panel";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import { travelAssets } from "@/config/travel-assets";
import { asciiDigits } from "@/config/zod/auth/digits";
import { checkoutAgeGroups, type TravelPassenger } from "./travel-travelers";
import styles from "./travel-checkout.module.css";

const genders = [
  { value: "female", label: "زن" },
  { value: "male", label: "مرد" },
];
const visas = [
  { value: "tourist", label: "گردشگری" },
  { value: "business", label: "تجاری" },
  { value: "student", label: "تحصیلی" },
  { value: "other", label: "سایر" },
];

/** Render and validate one passenger using shared checkout fields. */
export function TravelPassengerCard({
  passenger,
  index,
  removable,
  onRemove,
  onChange,
}: {
  passenger: TravelPassenger;
  index: number;
  removable: boolean;
  onRemove: () => void;
  onChange: (value: Partial<TravelPassenger>) => void;
}) {
  const ageLabel = checkoutAgeGroups.find(({ id }) => id === passenger.group)?.label;
  return (
    <CheckoutPanel
      title={`${formatNumber(index + 1)} ـ ${ageLabel}`}
      action={
        <Button
          variant="outline"
          size="sm"
          disabled={!removable}
          aria-label={`حذف مسافر ${formatNumber(index + 1)}`}
          className={styles.remove}
          startIcon={<AssetImage src={travelAssets.trash} alt="" width={17} height={18} />}
          onClick={onRemove}
        >
          حذف
        </Button>
      }
    >
      <div className={styles.passengerFields}>
        <CheckoutField
          label="جنسیت"
          options={genders}
          value={passenger.gender}
          required
          onChange={(event) => onChange({ gender: event.target.value })}
        />
        <CheckoutField
          label="نام لاتین"
          placeholder="نام لاتین خود را بنویسید…"
          dir="ltr"
          pattern="[A-Za-z]+(?:[ '\-][A-Za-z]+)*"
          title="نام را با حروف لاتین وارد کنید."
          required
          value={passenger.firstName}
          onChange={(event) => onChange({ firstName: event.target.value })}
        />
        <CheckoutField
          label="نام خانوادگی لاتین"
          placeholder="نام خانوادگی لاتین خود را بنویسید…"
          dir="ltr"
          pattern="[A-Za-z]+(?:[ '\-][A-Za-z]+)*"
          title="نام خانوادگی را با حروف لاتین وارد کنید."
          required
          value={passenger.lastName}
          onChange={(event) => onChange({ lastName: event.target.value })}
        />
        <CheckoutField
          label="کد ملی"
          placeholder="کد ملی خود را بنویسید…"
          dir="ltr"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          required
          value={passenger.nationalId}
          onChange={(event) => onChange({ nationalId: asciiDigits(event.target.value) })}
        />
        <CheckoutField
          label="شماره پاسپورت"
          placeholder="شماره پاسپورت خود را بنویسید…"
          dir="ltr"
          pattern="[A-Za-z0-9]+"
          required
          value={passenger.passport}
          onChange={(event) =>
            onChange({ passport: asciiDigits(event.target.value).toUpperCase() })
          }
        />
        <CheckoutField
          label="نوع ویزا"
          options={visas}
          value={passenger.visa}
          required
          onChange={(event) => onChange({ visa: event.target.value })}
        />
      </div>
      <CheckoutBirthDate
        value={passenger.birthDates}
        onChange={(birthDates) => onChange({ birthDates })}
      />
    </CheckoutPanel>
  );
}
