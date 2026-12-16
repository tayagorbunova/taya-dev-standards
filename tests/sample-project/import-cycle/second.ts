import { first } from "@/import-cycle/first";

export const second = 1;

export function both() {
  return first + second;
}
