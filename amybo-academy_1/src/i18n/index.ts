import "server-only";
import en from "./dictionaries/en";
import am from "./dictionaries/am";
import type { Locale } from "./config";

const dictionaries = { en, am };

export const getDictionary = (locale: Locale) => dictionaries[locale] ?? en;
export type { Dictionary } from "./dictionaries/en";
