import type { ReactNode } from "react";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { assets } from "@/config/assets";
import { BenefitCard, type BenefitCardProps } from "@/components/ui/benefits/benefit-card";

export interface InsuranceBenefitsProps {
  id?: string;
  title: string;
  description: string;
  icon?: ReactNode;
  columns: readonly {
    id: string;
    cards: readonly (BenefitCardProps & { id: string })[];
  }[];
}

export function InsuranceBenefits({
  id = "insurance-benefits",
  title,
  description,
  icon,
  columns,
}: InsuranceBenefitsProps) {
  return (
    <Container
      as="section"
      id={id}
      aria-labelledby={`${id}-title`}
      className="pb-16 text-center sm:pb-24"
    >
      <IconBox aria-hidden="true">
        {icon ?? <Image src={assets.icons.helpSquare} alt="" width={20} height={20} />}
      </IconBox>
      <h2 id={`${id}-title`} className="mt-3 font-heading text-2xl leading-10 font-bold text-ink">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-7 text-muted">{description}</p>
      <div className="mx-auto mt-7 grid max-w-[1200px] grid-cols-1 gap-4 md:grid-cols-2">
        {columns.map((column) => (
          <div key={column.id} className="flex min-w-0 flex-col gap-4">
            {column.cards.map(({ id: cardId, ...card }) => (
              <BenefitCard key={cardId} {...card} />
            ))}
          </div>
        ))}
      </div>
    </Container>
  );
}
