import { mildClimateLines, mildWinterCountries, placeCustoms, riceTableCountries, riceTableLines, seaPassageCountries, seaPassageLines, tropicalCountries, tropicalLines } from "../../content/scenes/mildClimate";
import { worldData } from "../data/worldStore";
import type { GameSessionState } from "../data/types";
import { originOf } from "./origin";
import { getLocation } from "./world/geography";

export function hasMildWinters(country: string | null | undefined): boolean {
  return Boolean(country && mildWinterCountries.has(country));
}

/**
 * A line written for every country, as this life would say it: in the words of the chosen story where the shared ones
 * would be untrue for her, without snow and stoves where her childhood had none. Other lines pass unchanged.
 */
export function sharedLine(state: GameSessionState, line: string): string {
  const own = originOf(state.selection)?.lines[line];
  if (own) return own;
  const mild = mildClimateLines[line];
  const tropical = tropicalLines[line];
  const bySea = seaPassageLines[line];
  const withRice = riceTableLines[line];
  const customs = placeCustoms.filter((custom) => custom.lines[line]);
  if (!mild && !tropical && !bySea && !withRice && !customs.length) return line;
  const country = getLocation(worldData(), state.biography.residenceHistory[0]?.placeId ?? "")?.country;
  const custom = customs.find((entry) => country && entry.countries.has(country))?.lines[line];
  if (custom) return custom;
  if (bySea && country && seaPassageCountries.has(country)) return bySea;
  if (withRice && country && riceTableCountries.has(country)) return withRice;
  if (tropical && country && tropicalCountries.has(country)) return tropical;
  return mild && hasMildWinters(country) ? mild : line;
}
