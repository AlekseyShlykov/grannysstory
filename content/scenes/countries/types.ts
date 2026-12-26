import type { BranchDefinition, BranchType } from "../../../src/data/types";
import type { MilestoneDefinition, MilestoneVoice } from "../../historical/milestoneSchema";
import type { HistoricalVoice } from "../historicalVoice";
import type { Occupation } from "../occupations";
import type { RegionNarrative } from "../regions";

/** Her own wording of a turning point, optionally only for the years in which a rule or a custom made it different. */
export interface OriginBranch {
  type: BranchType;
  fromYear?: number;
  toYear?: number;
  text: Partial<Pick<BranchDefinition, "setup" | "setupWithoutMother" | "questionA" | "questionB" | "answerA" | "answerB"
    | "consequenceA" | "consequenceB" | "foreshadow" | "lateA" | "lateB" | "titleA" | "titleB">>;
}

/**
 * One of the separate life stories of a country whose law itself divided people (South Africa, D-046). The player
 * chooses it on the opening screen, it is immutable, and the grandmother never has to announce it. Everything here
 * replaces or extends the shared content; a life saved without an origin keeps hearing the shared lines only.
 */
export interface CountryOrigin {
  id: string;
  /** Answer on the opening screen. */
  label: string;
  names: { firstNames: string[]; surnames: string[] }[];
  /** The complete list of jobs open to her: ids of this country's, this origin's or generic jobs. */
  occupationIds: string[];
  /** Jobs that exist only in this story. */
  occupations: Occupation[];
  /** World location id → her ordinary day, instead of the city's shared one. */
  ordinaryTexts: Record<string, string>;
  /** Milestones only this story tells. */
  milestones: MilestoneDefinition[];
  /** Shared milestone id → what is different when she tells it: some of the lines, or how readily she brings it up. */
  milestoneChanges: Record<string, Partial<Pick<MilestoneDefinition, "kind" | "insistent">> & { voice?: Partial<MilestoneVoice> }>;
  historicalVoice: Record<string, HistoricalVoice>;
  branches: OriginBranch[];
  /** Shared line → hers, word for word; checked by tests against the lines that really exist. */
  lines: Record<string, string>;
  /** Childhood objects that do not fit this story. */
  silentThreadIds: string[];
}

/**
 * Hand-written narrative content for one country added in world-1.2. Facts come only from verified world records
 * (event ids, place ids); every line here is original fiction in the grandmother's voice, reviewed against
 * dialogue_bible.md. English for every Russian string lives in src/i18n/en/<country>.json.
 */
export interface CountryContent {
  /** ISO country code (IT, ES, JP …). */
  country: string;
  /** Keyed by world location id of a menu settlement; a place appears in the menu only with an entry here (D-010). */
  regionNarratives: Record<string, RegionNarrative>;
  /** Jobs of this country: named workplaces only where verified records place them. */
  occupations: Occupation[];
  /** Ids of the neutral generic jobs in occupations.ts (west-*) whose wording fits this country. */
  sharedGenericJobIds: string[];
  /** Women's usual retirement age used by the late work line, with what the source says. */
  retirementAge: { age: number; note: string };
  /** Essential national milestones of this country, referencing verified record ids. */
  milestones: MilestoneDefinition[];
  /** Optional hand-written lines for characteristic local records (D-012). */
  historicalVoice: Record<string, HistoricalVoice>;
  /** Separate life stories to choose between on the opening screen; absent where the country offers one. */
  origins?: { question: string; hint: string; options: CountryOrigin[] };
}

export function emptyCountryContent(country: string, age = 60): CountryContent {
  return {
    country,
    regionNarratives: {},
    occupations: [],
    sharedGenericJobIds: [],
    retirementAge: { age, note: "заглушка до вычитанного текста" },
    milestones: [],
    historicalVoice: {}
  };
}
