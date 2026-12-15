import type { ReactNode } from "react";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { assets } from "@/config/assets";
import { InsuranceCard, type InsuranceCardProps } from "@/components/ui/insurance/insurance-card";

export interface InsuranceServicesProps {
  id?: string;
  title: string;
  icon?: ReactNode;
  items: readonly (InsuranceCardProps & { id: string })[];
}

export function InsuranceServices({
  id = "insurance-services",
  title,
  icon,
  items,
}: InsuranceServicesProps) {
  return (
    <Container
      as="section"
      gutters={false}
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative z-10 -mt-[112px] scroll-mt-8 pb-16 text-center sm:-mt-[172px] lg:-mt-[212px]"
    >
      <Container>
        <IconBox aria-hidden="true">
          {icon ?? <Image src={assets.icons.squer} alt="" width={18} height={18} />}
        </IconBox>
        <h2
          id={`${id}-title`}
          className="mt-3 font-heading text-xl leading-9 font-extrabold text-ink sm:text-2xl"
        >
          {title}
        </h2>
        <ul className="mx-auto mt-7 flex max-w-[580px] flex-wrap justify-center gap-2">
          {items.map(({ id: itemId, ...item }) => (
            <li key={itemId} className="min-w-0 w-[calc(50%-4px)] sm:w-[calc(25%-6px)]">
              <InsuranceCard {...item} />
            </li>
          ))}
        </ul>
      </Container>
    </Container>
  );
}
