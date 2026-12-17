import { z } from "zod";
const whole = z.number().int().nonnegative().safe();
export const giving = z.object({
  donation_count: whole,
  donation_cents: whole,
  test_count: whole,
  test_cents: whole,
});
export function queueTotal(
  count: number | null,
  length: number | undefined,
  page: number,
  size: number,
) {
  return count ?? (page === 1 && length !== undefined && length <= size ? length : null);
}
export function cad(cents: number, en: boolean) {
  return new Intl.NumberFormat(en ? "en-CA" : "fr-CA", {
    style: "currency",
    currency: "CAD",
  }).format(cents / 100);
}
