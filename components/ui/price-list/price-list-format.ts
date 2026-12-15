const formatter = new Intl.NumberFormat("fa-IR");

/** Format coverage, total prices and result counts consistently. */
export function formatNumber(value: number) {
  return formatter.format(value);
}
