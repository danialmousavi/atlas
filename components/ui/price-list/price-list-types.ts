export interface PriceListFact {
  label: string;
  value: string;
  icon?: string;
  valueLogo?: { src: string; width: number; height: number };
}

export interface PriceListBadge {
  label: string;
  icon?: string;
}

export interface PriceListOffer {
  id: string;
  provider: string;
  logo?: string;
  orderHref?: string;
  price: number;
  badges: readonly (string | PriceListBadge)[];
  facts: readonly PriceListFact[];
  attributes: Readonly<Record<string, string | number | readonly string[]>>;
  sections: readonly { title: string; items: readonly string[] }[];
}

export type PriceListFilter =
  | {
      id: string;
      label: string;
      kind: "choices";
      match?: "any" | "all";
      selectedColor?: string;
      options: readonly { id: string; label: string }[];
    }
  | {
      id: string;
      label: string;
      kind: "minimum";
      min: number;
      max: number;
      step: number;
      unit: string;
    };

export interface PriceListFiltersState {
  choices: Record<string, string[]>;
  minimums: Record<string, number>;
}
