import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import { CheckoutField } from "@/components/ui/checkout/checkout-field";
import { travelAssets } from "@/config/travel-assets";
import { TravelPassengerCard } from "./travel-passenger-card";
import { checkoutAgeGroups, type CheckoutAgeGroup, type TravelPassenger } from "./travel-travelers";
import styles from "./travel-checkout.module.css";

/** Render the selected policy and edit the passenger list before delivery. */
export function TravelPassengersForm({
  form,
  provider,
  logo,
  coverage,
  resultsHref,
  passengers,
  onChange,
  onAdd,
  onContinue,
}: {
  form: string;
  provider: string;
  logo?: string;
  coverage: string;
  resultsHref: string;
  passengers: readonly TravelPassenger[];
  onChange: (next: TravelPassenger[]) => void;
  onAdd: (group: CheckoutAgeGroup) => void;
  onContinue: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [group, setGroup] = useState("adult");
  return (
    <form
      id={form}
      autoComplete="off"
      className={styles.passengers}
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <div className={styles.policy}>
        {logo && (
          <IconBox size="lg" aria-hidden="true">
            <AssetImage src={logo} width={40} height={40} alt="" />
          </IconBox>
        )}
        <strong>
          بیمه {provider} با پوشش {coverage}
        </strong>
        <Link href={resultsHref}>
          <AssetImage src={travelAssets.checkout.edit} alt="" width={20} height={20} />
          تغییر بیمه‌نامه
        </Link>
      </div>
      <p className={styles.notice}>
        <AssetImage src={travelAssets.checkout.notice} alt="" width={18} height={18} />
        این بیمه از تاریخ شروع سفر شما فعال می‌شود.
      </p>
      <h1 className={styles.passengerHeading}>
        <IconBox size="sm" className={styles.identityIcon} aria-hidden="true">
          <AssetImage src={travelAssets.checkout.identity} alt="" width={20} height={20} />
        </IconBox>
        اطلاعات مسافران را وارد نمایید
      </h1>
      {passengers.map((passenger, index) => (
        <TravelPassengerCard
          key={passenger.id}
          index={index}
          passenger={passenger}
          removable={passengers.length > 1}
          onRemove={() => onChange(passengers.filter(({ id }) => id !== passenger.id))}
          onChange={(value) =>
            onChange(
              passengers.map((item) => (item.id === passenger.id ? { ...item, ...value } : item)),
            )
          }
        />
      ))}
      <div className={styles.addRow}>
        {adding && (
          <CheckoutField
            label="گروه سنی مسافر جدید"
            value={group}
            options={checkoutAgeGroups.map(({ id, label }) => ({ value: id, label }))}
            onChange={(event: ChangeEvent<HTMLSelectElement>) => setGroup(event.target.value)}
          />
        )}
        <Button
          variant="outline"
          className={styles.add}
          size="sm"
          startIcon={<AssetImage src={travelAssets.plus} alt="" width={20} height={20} />}
          onClick={() => {
            if (!adding) {
              setAdding(true);
              return;
            }
            const ageGroup = checkoutAgeGroups.find(({ id }) => id === group);
            if (ageGroup) onAdd(ageGroup.id);
            setAdding(false);
          }}
        >
          {adding ? "افزودن مسافر" : "اضافه کردن مسافر جدید"}
        </Button>
      </div>
    </form>
  );
}
