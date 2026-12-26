import { countryContent } from "./countries";
import type { CountryOrigin } from "./countries/types";

/** Every separate life story by its id; ids are unique across countries and stay in saves forever. */
export const originById: ReadonlyMap<string, CountryOrigin & { country: string }> = new Map(
  countryContent.flatMap((content) => (content.origins?.options ?? []).map((origin) => [origin.id, { ...origin, country: content.country }] as const))
);
