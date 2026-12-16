#!/usr/bin/env node
/// <reference lib="dom" />

export function pick(first: boolean, second: boolean): number {
  // oxlint-disable-next-line no-nested-ternary -- the sample needs a disabled rule
  return first ? 1 : second ? 2 : 3;
}

export function pickAgain(first: boolean, second: boolean): number {
  // eslint-disable-next-line no-nested-ternary -- the sample needs a disabled rule
  return first ? 1 : second ? 2 : 3;
}

// @ts-expect-error -- the sample needs a type error
export const count: number = "one";

// prettier-ignore
export const list = [1,2,3];
