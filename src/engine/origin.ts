import { branchCatalog } from "../../content/scenes/branchCatalog";
import type { CountryOrigin } from "../../content/scenes/countries/types";
import { countryContent } from "../../content/scenes/countries";
import { originById } from "../../content/scenes/origins";
import type { BranchDefinition, BranchType, GameSessionState, RegionId, StartSelection } from "../data/types";
import { worldData } from "../data/worldStore";
import { getLocation } from "./world/geography";

/** The story the player chose, or null: most countries offer one story, and older saves were never asked. */
export function originOf(selection: Pick<StartSelection, "originId">): CountryOrigin | null {
  return selection.originId ? originById.get(selection.originId) ?? null : null;
}

/** The question the opening screen adds for a birthplace whose law divided people into separate lives. */
export function originChoice(regionId: RegionId): NonNullable<(typeof countryContent)[number]["origins"]> | null {
  const country = getLocation(worldData(), regionId)?.country;
  return countryContent.find((content) => content.country === country)?.origins ?? null;
}

/** A turning point in the words of this life. The outcomes, moves and themes are the same for everyone. */
export function branchFor(state: GameSessionState, type: BranchType): BranchDefinition {
  const definition = branchCatalog.find((candidate) => candidate.type === type);
  if (!definition) throw new Error(`Branch definition is missing: ${type}`);
  const own = originOf(state.selection)?.branches.filter((branch) => branch.type === type) ?? [];
  if (!own.length) return definition;
  const year = state.biography.branches.find((branch) => branch.type === type)?.year ?? 0;
  return own.filter((branch) => (branch.fromYear ?? 0) <= year && year <= (branch.toYear ?? Number.POSITIVE_INFINITY))
    .reduce<BranchDefinition>((text, branch) => ({ ...text, ...branch.text }), definition);
}
