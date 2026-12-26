import { mildClimateLines, mildWinterCountries, tropicalCountries, tropicalLines } from "../../content/scenes/mildClimate";
import { worldData } from "../data/worldStore";
import type { GameSessionState } from "../data/types";
import { getLocation } from "./world/geography";

export function hasMildWinters(country: string | null | undefined): boolean {
  return Boolean(country && mildWinterCountries.has(country));
}

/** The same shared line without snow and stoves where her childhood had none; other lines pass unchanged. */
export function climateLine(state: GameSessionState, line: string): string {
  const mild = mildClimateLines[line];
  const tropical = tropicalLines[line];
  if (!mild && !tropical) return line;
  const country = getLocation(worldData(), state.biography.residenceHistory[0]?.placeId ?? "")?.country;
  if (tropical && country && tropicalCountries.has(country)) return tropical;
  return mild && hasMildWinters(country) ? mild : line;
}
