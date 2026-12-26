import { mildClimateLines, mildWinterCountries } from "../../content/scenes/mildClimate";
import { worldData } from "../data/worldStore";
import type { GameSessionState } from "../data/types";
import { getLocation } from "./world/geography";

export function hasMildWinters(country: string | null | undefined): boolean {
  return Boolean(country && mildWinterCountries.has(country));
}

export function bornWithMildWinters(state: GameSessionState): boolean {
  return hasMildWinters(getLocation(worldData(), state.biography.residenceHistory[0]?.placeId ?? "")?.country);
}

/** The same shared line without snow and stoves where her childhood had none; other lines pass unchanged. */
export function climateLine(state: GameSessionState, line: string): string {
  const mild = mildClimateLines[line];
  return mild && bornWithMildWinters(state) ? mild : line;
}
