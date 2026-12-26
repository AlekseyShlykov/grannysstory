import { mildClimateLines, mildWinterCountries, tropicalCountries, tropicalLines } from "../../content/scenes/mildClimate";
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
  if (!mild && !tropical) return line;
  const country = getLocation(worldData(), state.biography.residenceHistory[0]?.placeId ?? "")?.country;
  if (tropical && country && tropicalCountries.has(country)) return tropical;
  return mild && hasMildWinters(country) ? mild : line;
}
