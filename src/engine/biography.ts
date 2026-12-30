import { branchCatalog } from "../../content/scenes/branchCatalog";
import type { CountryOrigin } from "../../content/scenes/countries/types";
import { namePalettes, type NamePalette } from "../../content/scenes/names";
import { retirementAge } from "../../content/scenes/occupations";
import { genericRegionNarrative, regionNarratives } from "../../content/scenes/regions";
import { getPlace, placeNameAt } from "../data/world";
import { hasWorldPacks, worldData } from "../data/worldStore";
import type {
  BiographyState,
  BranchDefinition,
  GameSessionState,
  HistoricalAnchor,
  HistoricalEvent,
  LifeEvent,
  MemoryState,
  Person,
  RelationshipState,
  RegionPack,
  StartSelection
} from "../data/types";
import { seededRandom } from "./random";
import { earlyLifeThreadForSeed, earlyLifeThreadForState } from "./earlyLifeThread";
import { narrativeHeadline } from "./eventTitles";
import { narrativeRegionId, validateSelection } from "./setup";
import { branchAnchorCandidates, chooseBranchWithHistory, lifeProfile, lifeResidences } from "./world/biographyLink";
import { getLocation, resolveLocationId } from "./world/geography";
import { checkMove, corridorDestinations, pickDestination, recalculatesRoutes } from "./world/migration";
import { localMigrationWindows, unreviewedMigrationWindows } from "../../content/historical/migrationLimits";
import { migrationCorridors } from "../../content/historical/migrationCorridors";
import { annotatePartitions, placeAtYear, undecidedPartition } from "./world/partition";
import { dividedCitySides } from "../../content/scenes/dividedCity";
import { sharedLine } from "./sharedLines";
import { branchFor, originOf } from "./origin";
import { planWork, workAfterProfessionChoice } from "./work";
import { childhoodFamily, planCanon } from "./memory/lifeFacts";

const traits = ["отвечает не сразу", "любит точные бытовые подробности", "смеётся над собственными ошибками", "не любит говорить торжественно"] as const;
const childlessStatuses = [
  "chose_no_children",
  "wanted_no_children",
  "circumstances_changed",
  "no_strong_preference",
  "mentor_without_children"
] as const;

const workDecisionTypes = new Set<BranchDefinition["type"]>(["education", "profession", "familyResponsibility"]);

function latestPlausibleBranchYear(type: BranchDefinition["type"], birthYear: number, country: string): number {
  if (type === "education") return birthYear + 30;
  if (type === "profession") return birthYear + 40;
  if (type === "familyResponsibility") return birthYear + retirementAge(country) - 5;
  return Number.POSITIVE_INFINITY;
}

// An authored choice needs two usable outcomes. The travel model has unreviewed historical windows;
// place new turning points outside that window, keeping the education-age bound and all disclosed saves.
function reviewedChoiceYear(country: string, placeId: string, year: number, latest = Number.POSITIVE_INFINITY): number {
  const window = unreviewedMigrationWindows.find((item) => item.country === country && year >= item.fromYear && year <= item.toYear)
    ?? localMigrationWindows.find((item) => !item.entryOnly && item.placeId === placeId && year >= item.fromYear && year <= item.toYear);
  return window ? (window.toYear + 1 <= latest ? window.toYear + 1 : window.fromYear - 1) : year;
}

const childlessDescriptions = {
  chose_no_children: "Она сознательно не хотела собственных детей и не считала свою жизнь неполной.",
  wanted_no_children: "Она хотела детей, но их не было; со временем это осталось частью жизни, а не её единственным объяснением.",
  circumstances_changed: "Она откладывала решение о детях, а потом обстоятельства изменились. Она не сводит к этому всю свою судьбу.",
  no_strong_preference: "Она никогда не чувствовала, что материнство обязательно должно стать центром её жизни.",
  mentor_without_children: "Собственных детей у неё не было, зато она много лет оставалась важным взрослым для младших родственников."
} as const;

export function ageAt(birthYear: number, year: number): number {
  return year - birthYear;
}

export function anchorAsLifeEvent(anchor: HistoricalAnchor, placeId: string): LifeEvent {
  return {
    id: `context:world:${anchor.id}`,
    year: anchor.year,
    title: anchor.title,
    text: anchor.summary,
    placeId,
    peopleIds: [],
    provenance: "VERIFIED_HISTORICAL",
    sourceIds: anchor.sourceIds,
    salience: "historical",
    known: true
  };
}

export function activeBranchDefinition(state: GameSessionState): BranchDefinition {
  const active = nextUnresolvedBranch(state) ?? state.biography.branches.at(-1);
  if (!active) throw new Error("Active branch definition is missing");
  return branchFor(state, active.type);
}

export function nextUnresolvedBranch(state: GameSessionState) {
  return [...state.biography.branches]
    .filter((branch) => !branch.resolved)
    .sort((a, b) => a.year - b.year)[0];
}

export function branchOutcomeLock(state: GameSessionState, branchId: string, outcomeId: "pathA" | "pathB"): string | null {
  const branch = state.biography.branches.find((candidate) => candidate.id === branchId);
  if (!branch) return "Этой развилки нет в биографии.";
  const priorOutcomes = new Map(
    state.biography.branches
      .filter((candidate) => candidate.year < branch.year && candidate.resolved && candidate.outcome)
      .map((candidate) => [candidate.type, candidate.outcome!.id] as const)
  );
  return branchOutcomeLockForHistory(branch, outcomeId, priorOutcomes);
}

export function branchOutcomeLockForHistory(
  branch: GameSessionState["biography"]["branches"][number],
  outcomeId: "pathA" | "pathB",
  priorOutcomes: ReadonlyMap<BranchDefinition["type"], "pathA" | "pathB">
): string | null {
  if (branch.lockedOutcomes?.[outcomeId]) return branch.lockedOutcomes[outcomeId]!;
  if (branch.type === "marriage" && outcomeId === "pathA" && priorOutcomes.get("love") === "pathB") {
    return "Этот брак уже не мог состояться: раньше они решили не уезжать вместе, и отношения закончились.";
  }
  return null;
}

function warEventForRegion(pack: RegionPack): HistoricalEvent | null {
  return pack.events.find((candidate) => {
    const year = Number(candidate.startDate.slice(0, 4));
    return year >= 1941 && year <= 1945;
  }) ?? null;
}

/** Game weight (D-004): how often a migration turning point takes an open cross-border corridor. Not a statistic. */
export const CROSS_BORDER_SHARE = 0.3;

interface HistoryPlan {
  branch: BranchDefinition;
  anchor: HistoricalAnchor | null;
  destinationPlaceId: string | null;
}

/**
 * With world packs loaded, verified circumstances at her birthplace decide which turning points are plausible
 * and a migration destination is drawn from places that existed and were reachable in that year. A separate
 * random stream keeps the v0.4 generation (no packs) byte-identical.
 */
function planWithHistory(selection: StartSelection, biography: BiographyState, initial: BranchDefinition, branchYear: number): HistoryPlan {
  const legacyDestination = regionNarratives[narrativeRegionId(selection.birthRegionId)]?.destinationPlaceId ?? null;
  const birthPlaceId = biography.residenceHistory[0]!.placeId;
  const world = worldData();
  if (!hasWorldPacks() || !resolveLocationId(world, birthPlaceId)) return { branch: initial, anchor: null, destinationPlaceId: legacyDestination };
  const random = seededRandom(`${selection.runSeed}:history`);
  const profile = lifeProfile(selection.birthYear, world, biography);
  const { definition, anchor } = chooseBranchWithHistory(world, lifeResidences(biography), profile, branchCatalog, initial, branchYear, random);
  // In a divided city the move starts from her part of it (West Berlin residents moved within the FRG).
  const originId = placeAtYear(biography.residenceHistory, branchYear) ?? birthPlaceId;
  const legacyOk = legacyDestination !== null && checkMove(world, originId, legacyDestination, branchYear).ok;
  const domestic = legacyOk ? legacyDestination : pickDestination(world, originId, branchYear, random);
  // A documented corridor across the border (recruitment agreements, flight from the GDR before the Wall) may be
  // taken instead. Separate stream: lives with no open corridor are generated exactly as before.
  const abroad = corridorDestinations(world, originId, branchYear, migrationCorridors);
  const corridorRandom = seededRandom(`${selection.runSeed}:corridor`);
  const destinationPlaceId = abroad.length && corridorRandom.next() < CROSS_BORDER_SHARE ? corridorRandom.pick(abroad) : domestic;
  return { branch: definition, anchor, destinationPlaceId };
}

interface GeneratedFamily {
  people: Person[];
  relationship: RelationshipState;
  familyEvent: Pick<LifeEvent, "year" | "title" | "text" | "peopleIds">;
}

function grandmotherName(country: string, birthPlaceId: string, random: ReturnType<typeof seededRandom>, origin: CountryOrigin | null): string {
  const palette: NamePalette = origin
    ? { firstNames: origin.names.flatMap((group) => group.firstNames), surnames: origin.names.flatMap((group) => group.surnames), groups: origin.names }
    : namePalettes[country] ?? namePalettes.RU!;
  const { firstNames, surnames } = palette.byPlace?.[birthPlaceId] ?? palette;
  const first = random.pick(firstNames);
  // Three draws regardless of palette, so the rest of the generated life does not depend on the naming culture.
  const patronymic = random.pick(namePalettes.RU!.patronymics!);
  const surname = random.pick(palette.groups?.find((group) => group.firstNames.includes(first))?.surnames ?? surnames);
  if (palette.patronymics) return `${first} ${patronymic} ${surname}`;
  return palette.surnameFirst ? `${surname} ${first}` : `${first} ${surname}`;
}

function createFamily(selection: StartSelection, random: ReturnType<typeof seededRandom>, country: string): GeneratedFamily {
  const variant = random.pick(["biological_grandmother", "adoptive_grandmother", "great_aunt", "cousin_grandmother"] as const);
  const parentBirthYear = selection.birthYear + random.int(22, 28);
  const playerBirthYear = parentBirthYear + random.int(20, 26);
  const parentIsDaughter = random.next() < 0.62;
  const grandmother: Person = {
    id: "grandmother",
    name: grandmotherName(country, selection.birthRegionId, random, originOf(selection)),
    birthYear: selection.birthYear,
    parentIds: []
  };
  const player: Person = { id: "player", name: "ты", birthYear: playerBirthYear, parentIds: ["parent"] };

  if (variant === "biological_grandmother" || variant === "adoptive_grandmother") {
    const adoptive = variant === "adoptive_grandmother";
    const parent: Person = {
      id: "parent",
      name: parentIsDaughter ? (adoptive ? "её приёмная дочь, твоя мама" : "её дочь, твоя мама") : (adoptive ? "её приёмный сын, твой папа" : "её сын, твой папа"),
      birthYear: parentBirthYear,
      parentIds: adoptive ? [] : ["grandmother"],
      sex: parentIsDaughter ? "female" : "male"
    };
    return {
      people: [grandmother, parent, player],
      relationship: {
        variant,
        playerRelationLabel: adoptive ? "приёмная бабушка" : "родная бабушка",
        introduction: adoptive
          ? `Она ${parentIsDaughter ? "удочерила твою маму" : "усыновила твоего папу"} задолго до твоего рождения. Слово «приёмная» здесь объясняет родство, но не дистанцию.`
          : `Она твоя родная бабушка, ${parentIsDaughter ? "мама твоей мамы" : "мама твоего папы"}, хотя близость между вами всё равно складывалась не автоматически.`,
        childrenStatus: adoptive ? "adoptive_parent" : "biological_parent",
        childrenText: adoptive
          ? `У неё не было биологических детей; ${parentIsDaughter ? "твою маму она удочерила" : "твоего папу она усыновила"}.`
          : `У неё родил${parentIsDaughter ? "ась дочь, твоя мама" : "ся сын, твой папа"}.`,
        hasOwnChildren: true,
        familyAnchorId: "parent",
        edges: [
          { fromId: "grandmother", toId: "parent", kind: adoptive ? "adoptive_parent" : "biological_parent" },
          { fromId: "parent", toId: "player", kind: "biological_parent" }
        ]
      },
      familyEvent: {
        year: parentBirthYear,
        title: adoptive ? "Стала матерью приёмного ребёнка" : (parentIsDaughter ? "Родилась дочь" : "Родился сын"),
        text: adoptive
          ? "В семье появился ребёнок, которого она растила как своего. Этот личный факт художественный и не предполагает биологического родства."
          : "Так начинается следующая ветвь семьи, которая позднее приведёт к игроку. Этот личный факт художественный.",
        peopleIds: ["grandmother", "parent"]
      }
    };
  }

  // Separate streams: concrete sexes were added later and must not shift the rest of an existing seed's life.
  const bridgeIsSister = seededRandom(`${selection.runSeed}:bridge-sex`).next() < 0.5;
  const collateralParentIsDaughter = seededRandom(`${selection.runSeed}:collateral-parent-sex`).next() < 0.5;
  const grandparentWord = bridgeIsSister ? "твоя бабушка" : "твой дедушка";
  const bridge: Person = {
    id: variant === "great_aunt" ? "grandmother_sibling" : "player_grandparent",
    name: variant === "great_aunt"
      ? `её ${bridgeIsSister ? "сестра" : "брат"}, ${grandparentWord}`
      : `её ${bridgeIsSister ? "двоюродная сестра" : "двоюродный брат"}, ${grandparentWord}`,
    birthYear: selection.birthYear + random.int(0, 3),
    parentIds: [],
    sex: bridgeIsSister ? "female" : "male"
  };
  const collateralParentBirth = bridge.birthYear + random.int(22, 28);
  const collateralPlayerBirth = collateralParentBirth + random.int(20, 26);
  const parent: Person = {
    id: "parent",
    name: collateralParentIsDaughter ? "твоя мама" : "твой папа",
    birthYear: collateralParentBirth,
    parentIds: [bridge.id],
    sex: collateralParentIsDaughter ? "female" : "male"
  };
  player.birthYear = collateralPlayerBirth;
  const childrenStatus = random.pick(childlessStatuses);
  return {
    people: [grandmother, bridge, parent, player],
    relationship: {
      variant,
      playerRelationLabel: variant === "great_aunt" ? "старшая родственница, которую в семье зовут бабушкой" : "двоюродная бабушка",
      introduction: variant === "great_aunt"
        ? `Формально она сестра ${bridgeIsSister ? "твоей бабушки" : "твоего дедушки"}. В семье её всегда звали бабушкой, и ты тоже.`
        : `Она двоюродная сестра ${bridgeIsSister ? "твоей бабушки" : "твоего дедушки"}. Для тебя она всегда была просто бабушкой.`,
      childrenStatus,
      childrenText: childlessDescriptions[childrenStatus],
      hasOwnChildren: false,
      familyAnchorId: bridge.id,
      edges: [
        { fromId: "grandmother", toId: bridge.id, kind: variant === "great_aunt" ? "sibling" : "cousin" },
        { fromId: bridge.id, toId: "parent", kind: "biological_parent" },
        { fromId: "parent", toId: "player", kind: "biological_parent" }
      ]
    },
    familyEvent: {
      year: Math.min(collateralPlayerBirth + 6, selection.conversationYear - 1),
      title: "Стала для младших родственников бабушкой",
      text: `${childlessDescriptions[childrenStatus]} Родство с игроком идёт по боковой ветви семьи и не создаёт ей вымышленных потомков.`,
      peopleIds: ["grandmother", "player"]
    }
  };
}

function historicalLifeEvent(selection: StartSelection, event: HistoricalEvent, flags: string[]): LifeEvent {
  const year = Number(event.startDate.slice(0, 4));
  const present = !event.applicability.requiresFlag || flags.includes(event.applicability.requiresFlag);
  return {
    id: `context:${event.id}`,
    year,
    title: event.title,
    text: event.historicalContext,
    placeId: event.locationId,
    peopleIds: present ? ["grandmother"] : [],
    provenance: "VERIFIED_HISTORICAL",
    sourceIds: [event.sourceId],
    salience: "historical",
    known: false
  };
}

function initialBiography(selection: StartSelection, pack: RegionPack): BiographyState {
  const random = seededRandom(selection.runSeed);
  const birthPlaceId = random.pick(pack.birthPlaces);
  const country = getLocation(worldData(), birthPlaceId)?.country ?? "RU";
  const origin = originOf(selection);
  const earlyThread = earlyLifeThreadForSeed(selection.runSeed, country, origin, birthPlaceId);
  const family = createFamily(selection, random, country);
  const people = [...family.people, ...childhoodFamily(selection, family.relationship, family.people)];
  const branch = random.pick(branchCatalog);
  const branchYear = reviewedChoiceYear(country, birthPlaceId, Math.min(selection.birthYear + random.int(19, 27), 1965), selection.birthYear + 30);
  const flags: string[] = [];
  if (selection.birthRegionId === "leningrad" && random.next() < 0.55) flags.push("in_city_during_blockade");
  if (selection.birthRegionId === "leningrad" && !flags.includes("in_city_during_blockade")) flags.push("left_city_before_blockade");
  const historical = warEventForRegion(pack);
  const narrative = regionNarratives[narrativeRegionId(selection.birthRegionId)] ?? genericRegionNarrative;
  const ordinaryYear = Math.min(selection.birthYear + narrative.ordinaryYearOffset, 2002);
  const birthEvent: LifeEvent = {
    id: "life:birth",
    year: selection.birthYear,
    title: birthPlaceId === "us-las-vegas" && selection.birthYear < 1905
      ? "Родилась в долине Лас-Вегас"
      : `Родилась в городе ${placeNameAt(birthPlaceId, selection.birthYear)}`,
    text: `Начало этой сгенерированной жизни. Персонаж художественный; место и историческое название проверяются по справочнику.`,
    placeId: birthPlaceId,
    peopleIds: ["grandmother"],
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "personal",
    known: true
  };
  const familyEvent: LifeEvent = {
    id: "life:family-connection",
    year: family.familyEvent.year,
    title: family.familyEvent.title,
    text: family.familyEvent.text,
    placeId: birthPlaceId,
    peopleIds: family.familyEvent.peopleIds,
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "personal",
    known: false
  };
  const ordinaryEvent: LifeEvent = {
    id: "life:ordinary",
    year: ordinaryYear,
    title: "Обычный день, который остался",
    text: origin?.ordinaryTexts[birthPlaceId] ?? narrative.ordinaryText,
    placeId: birthPlaceId,
    peopleIds: people.filter((person) => person.id === "grandmother" || (person.birthYear <= ordinaryYear && person.id === family.relationship.familyAnchorId)).map((person) => person.id),
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "quiet",
    known: false
  };
  const draft: BiographyState = {
    people,
    relationship: family.relationship,
    narrativeThreadId: earlyThread.id,
    traits: [random.pick(traits), random.pick(traits)],
    themes: [],
    residenceHistory: annotatePartitions(worldData(), [{ placeId: birthPlaceId, fromYear: selection.birthYear, toYear: selection.conversationYear }], selection.runSeed, pack.partitionPart),
    lifeEvents: [birthEvent, ...(historical ? [historicalLifeEvent(selection, historical, flags)] : []), familyEvent, ordinaryEvent],
    branches: [],
    flags
  };
  const plan = planWithHistory(selection, draft, branch, branchYear);
  const work = planWork(selection, birthPlaceId, plan.branch, branchYear, plan.destinationPlaceId);
  const remaining = branchCatalog.filter((definition) => definition.type !== plan.branch.type);
  const branchRandom = seededRandom(`${selection.runSeed}:later-branches`);
  const coreOrder: BranchDefinition["type"][] = ["migration", "love", "marriage", "friendship", "dream"];
  const laterDefinitions: BranchDefinition[] = coreOrder
    .filter((type) => type !== plan.branch.type && !(plan.branch.type === "marriage" && type === "love"))
    .map((type) => remaining.find((definition) => definition.type === type)!)
    .filter(Boolean)
    .slice(0, 5);
  for (const definition of laterDefinitions) remaining.splice(remaining.indexOf(definition), 1);
  while (remaining.length && laterDefinitions.length < 5) {
    // The education setup explicitly follows school and belongs to the first adult turning point; never add it
    // as a late filler after an unrelated initial decision.
    const candidates = remaining.filter((definition) => definition.type !== "education");
    if (!candidates.length) break;
    const chosen = candidates[branchRandom.int(0, candidates.length - 1)]!;
    remaining.splice(remaining.indexOf(chosen), 1);
    laterDefinitions.push(chosen);
  }
  // A work-related filler used to land in the last slot (sometimes after retirement). Put it near the start
  // of adult life, then cap each such decision by its own plausible working-age window.
  laterDefinitions.sort((a, b) => Number(workDecisionTypes.has(b.type)) - Number(workDecisionTypes.has(a.type)));
  const branchPlans = [plan.branch, ...laterDefinitions].map((definition, index) => ({
    definition,
    year: reviewedChoiceYear(country, birthPlaceId, Math.min(
      branchYear + index * 10,
      selection.conversationYear - (5 - index),
      latestPlausibleBranchYear(definition.type, selection.birthYear, country)
    ), latestPlausibleBranchYear(definition.type, selection.birthYear, country)),
    destinationPlaceId: index === 0
      ? plan.destinationPlaceId
      : (definition.movesOnA || definition.movesOnB ? plan.destinationPlaceId : null),
    historicalAnchor: index === 0 ? plan.anchor : null
  }));
  branchPlans.sort((a, b) => a.year - b.year);
  // The care decision is about her mother's last illness: she lives to see it and dies before its consequence is told.
  const careYear = branchPlans.find(({ definition }) => definition.type === "familyResponsibility")?.year;
  const motherDeath = careYear === undefined ? null
    : Math.min(careYear + seededRandom(`${selection.runSeed}:mother-illness`).int(2, 7), selection.conversationYear - 1);
  return {
    ...draft,
    people: motherDeath === null ? draft.people
      : draft.people.map((person) => person.id === "grandmother_mother" ? { ...person, deathYear: motherDeath } : person),
    ...(work ? { work } : {}),
    canon: planCanon(selection, draft),
    themes: [...new Set([...branchPlans.flatMap(({ definition }) => definition.themes), "healthAgingAndIndependence", "smallJoysAndGratitude", "meaningAndLegacy"])] as BiographyState["themes"],
    branches: branchPlans.map(({ definition, year, historicalAnchor, destinationPlaceId }) => ({
      id: `branch:${definition.type}`,
      type: definition.type,
      year,
      resolved: false,
      outcome: null,
      historicalAnchor,
      destinationPlaceId
    }))
  };
}

export function generateSession(selection: StartSelection, pack: RegionPack): GameSessionState {
  const errors = validateSelection(selection);
  if (errors.length) throw new Error(errors.join(" "));
  if (pack.regionId !== selection.birthRegionId || pack.version !== selection.datasetVersion) throw new Error("Regional pack does not match selection");
  const biography = initialBiography(selection, pack);
  return {
    saveFormatVersion: 2,
    selection,
    biography,
    memories: biography.lifeEvents.map((event) => ({
      id: `memory:${event.id}`,
      lifeEventId: event.id,
      recalled: event.known,
      interpretation: event.salience === "quiet" ? "маленькая память" : "часть биографии",
      qualities: {
        pride: event.id === "life:family-connection",
        regret: false,
        gratitude: event.salience === "quiet" || event.id === "life:family-connection",
        acceptance: event.id === "life:birth"
      }
    })),
    dialogue: {
      sceneId: "timeline",
      step: 0,
      transcript: [{ speaker: "grandmother", text: earlyLifeThreadForState({ biography })!.opening }]
    },
    discovery: { facts: [{ id: "fact:birth", learnedAtStep: 0, lifeEventIds: ["life:birth"] }] },
    screen: "conversation",
    updatedAt: new Date().toISOString()
  };
}

export function commitBranch(state: GameSessionState, outcomeId: "pathA" | "pathB", branchId?: string): GameSessionState {
  const active = branchId
    ? state.biography.branches.find((branch) => branch.id === branchId)
    : state.biography.branches[0];
  if (!active) throw new Error("No active branch");
  if (active.resolved) {
    if (active.outcome?.id !== outcomeId) throw new Error("A disclosed branch cannot be rewritten");
    return state;
  }
  const lockedReason = branchOutcomeLock(state, active.id, outcomeId);
  if (lockedReason) throw new Error(`Branch outcome is unavailable: ${lockedReason}`);
  const definition = branchFor(state, active.type);
  const birthPlaceId = state.biography.residenceHistory[0]?.placeId;
  if (!birthPlaceId) throw new Error("Birth residence is missing");
  let destination = active.destinationPlaceId === undefined ? regionNarratives[narrativeRegionId(state.selection.birthRegionId)]?.destinationPlaceId ?? null : active.destinationPlaceId;
  const currentResidence = state.biography.residenceHistory.find((period) => active.year >= period.fromYear && active.year <= period.toYear)
    ?? state.biography.residenceHistory.at(-1);
  const currentPlaceId = currentResidence?.placeId ?? birthPlaceId;
  const wantsMove = outcomeId === "pathA" ? definition.movesOnA : definition.movesOnB;
  // Earlier reviewed domestic choices may already have taken her to the planned destination. Only this still
  // unresolved route is recalculated; past residences and disclosed branches remain immutable.
  if (wantsMove && recalculatesRoutes(worldData(), birthPlaceId)
      && (!destination || !checkMove(worldData(), currentPlaceId, destination, active.year).ok)) {
    destination = pickDestination(worldData(), currentPlaceId, active.year,
      seededRandom(`${state.selection.runSeed}:move:${active.id}`));
    if (!destination) throw new Error("No reviewed route for this unresolved move");
  }
  const moves = Boolean(wantsMove && destination);
  const placeId = moves && destination ? destination : currentPlaceId;
  const branchEvent: LifeEvent = {
    id: `life:${active.type}:decision`,
    year: active.year,
    title: outcomeId === "pathA" ? definition.titleA : definition.titleB,
    text: sharedLine(state, outcomeId === "pathA" ? definition.answerA : definition.answerB),
    placeId,
    peopleIds: ["grandmother"],
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "personal",
    known: true,
    ...(active.historicalAnchor ? { historicalContextIds: [active.historicalAnchor.id] } : {})
  };
  // Later branches still need a consequence after the decision, even when the conversation is close.
  const consequenceYear = Math.min(active.year + 8, state.selection.conversationYear);
  const consequenceText = sharedLine(state, outcomeId === "pathA" ? definition.consequenceA : definition.consequenceB);
  const consequenceEvent: LifeEvent = {
    id: `life:${active.type}:consequence`,
    year: consequenceYear,
    title: narrativeHeadline(consequenceText),
    text: consequenceText,
    placeId,
    peopleIds: ["grandmother"],
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "personal",
    known: false
  };
  const residenceHistory = moves && placeId !== currentPlaceId
    ? annotatePartitions(worldData(), [
        ...state.biography.residenceHistory
          .filter((period) => period.fromYear < active.year)
          .map((period) => period.toYear >= active.year ? { ...period, toYear: active.year - 1 } : period),
        { placeId, fromYear: active.year, toYear: state.selection.conversationYear }
      ], state.selection.runSeed)
    : state.biography.residenceHistory;
  // These two household events are generated before any move, with a provisional birthplace.
  // Leave already told stories and events tied to a specific historical place untouched.
  const lifeEvents = residenceHistory === state.biography.residenceHistory ? state.biography.lifeEvents
    : state.biography.lifeEvents.map(event => {
      if (event.known || event.year < active.year ||
          (event.id !== "life:family-connection" && event.id !== "life:ordinary")) return event;
      return { ...event, placeId: placeAtYear(residenceHistory, event.year) ?? event.placeId };
    });
  const work = active.type === "profession" ? workAfterProfessionChoice(state, placeId, active.year, outcomeId) : state.biography.work;
  const flags = [...state.biography.flags];
  if (active.type === "marriage") flags.push(outcomeId === "pathA" ? "married" : "chose_not_to_marry");
  return {
    ...state,
    biography: {
      ...state.biography,
      residenceHistory,
      flags,
      ...(work ? { work } : {}),
      branches: state.biography.branches.map((branch) => branch.id === active.id
        ? { ...branch, ...(moves ? { destinationPlaceId: destination } : {}), resolved: true, outcome: { id: outcomeId, committedAtStep: state.dialogue.step } }
        : branch),
      lifeEvents: [...lifeEvents, branchEvent, consequenceEvent]
    },
    memories: [
      ...state.memories,
      {
        id: `memory:${branchEvent.id}`,
        lifeEventId: branchEvent.id,
        recalled: true,
        interpretation: "решение, которым она одновременно гордится и о котором иногда жалеет",
        qualities: { pride: true, regret: true, gratitude: false, acceptance: false }
      },
      {
        id: `memory:${consequenceEvent.id}`,
        lifeEventId: consequenceEvent.id,
        recalled: false,
        interpretation: "последствие, раскрываемое позднее",
        qualities: { pride: outcomeId === "pathA", regret: outcomeId === "pathB", gratitude: true, acceptance: true }
      }
    ]
  };
}

export function biographyIssues(state: GameSessionState): string[] {
  const issues: string[] = [];
  const grandmother = state.biography.people.find((person) => person.id === "grandmother");
  const player = state.biography.people.find((person) => person.id === "player");
  const relationship = state.biography.relationship;
  if (!grandmother || !player || !relationship) return ["Неполный семейный граф"];
  const peopleById = new Map(state.biography.people.map((person) => [person.id, person]));
  for (const edge of relationship.edges) {
    const from = peopleById.get(edge.fromId);
    const to = peopleById.get(edge.toId);
    if (!from || !to) {
      issues.push("Связь указывает на отсутствующего человека");
      continue;
    }
    if ((edge.kind === "biological_parent" || edge.kind === "adoptive_parent") && to.birthYear <= from.birthYear + 14) {
      issues.push("Недопустимый возраст в связи взрослый → ребёнок");
    }
  }
  const grandmotherParentEdges = relationship.edges.filter((edge) => edge.fromId === grandmother.id && (edge.kind === "biological_parent" || edge.kind === "adoptive_parent"));
  if (!relationship.hasOwnChildren && grandmotherParentEdges.length) issues.push("Бездетной героине приписан ребёнок");
  if (relationship.hasOwnChildren && !grandmotherParentEdges.length) issues.push("Заявленный ребёнок отсутствует в семейном графе");
  if (relationship.variant === "biological_grandmother" && !grandmotherParentEdges.some((edge) => edge.kind === "biological_parent")) issues.push("Нет биологической связи с родной бабушкой");
  if (relationship.variant === "adoptive_grandmother" && !grandmotherParentEdges.some((edge) => edge.kind === "adoptive_parent")) issues.push("Нет приёмной связи");
  if (relationship.variant === "great_aunt" && !relationship.edges.some((edge) => edge.fromId === grandmother.id && edge.kind === "sibling")) issues.push("Нет боковой связи через сестру или брата");
  if (relationship.variant === "cousin_grandmother" && !relationship.edges.some((edge) => edge.fromId === grandmother.id && edge.kind === "cousin")) issues.push("Нет двоюродной связи");
  if (!relationship.edges.some((edge) => edge.toId === player.id && edge.kind === "biological_parent")) issues.push("Игрок не связан со своей родительской ветвью");
  const sorted = [...state.biography.lifeEvents].sort((a, b) => a.year - b.year);
  if (sorted.some((event) => event.year < grandmother.birthYear || event.year > state.selection.conversationYear)) issues.push("Событие вне жизни героини");
  const residences = [...state.biography.residenceHistory].sort((a, b) => a.fromYear - b.fromYear);
  for (let index = 1; index < residences.length; index += 1) {
    if ((residences[index - 1]?.toYear ?? 0) >= (residences[index]?.fromYear ?? 0)) issues.push("Пересекающиеся постоянные места жительства");
  }
  for (const residence of residences) getPlace(residence.placeId);
  return issues;
}

/** The parts she can choose between while the side of her divided city is still provisional. */
export function pendingDividedCitySide(state: GameSessionState): { parts: string[]; fromYear: number } | null {
  const pending = undecidedPartition(state.biography.residenceHistory);
  if (!pending) return null;
  const residence = state.biography.residenceHistory[pending.residenceIndex]!;
  const division = getLocation(worldData(), residence.placeId)?.partitions?.find((partition) => partition.into.includes(residence.partitions![pending.partIndex]!.placeId));
  const parts = (division?.into ?? []).filter((part) => dividedCitySides[part]);
  return parts.length ? { parts, fromYear: pending.fromYear } : null;
}

/**
 * Settles which side of a divided city she lived on (the player's question at the division). The side drawn at
 * generation was provisional, so turning points not yet told are re-planned for the chosen side: a planned move
 * that would now cross a state border, or a framing record that no longer reaches her, is replaced.
 */
export function settleDividedCitySide(state: GameSessionState, partId: string): GameSessionState {
  const pending = undecidedPartition(state.biography.residenceHistory);
  if (!pending) throw new Error("No undecided side of a divided city");
  const world = worldData();
  const residenceHistory = state.biography.residenceHistory.map((residence, index) => index !== pending.residenceIndex ? residence : {
    ...residence,
    partitions: residence.partitions!.map((part, partIndex) => partIndex === pending.partIndex ? { placeId: partId, fromYear: part.fromYear, toYear: part.toYear } : part)
  });
  const settled = { ...state.biography, residenceHistory };
  const profile = lifeProfile(state.selection.birthYear, world, settled);
  const branches = settled.branches.map((branch) => {
    if (branch.resolved || branch.year < pending.fromYear) return branch;
    const origin = placeAtYear(residenceHistory, branch.year);
    if (origin !== partId) return branch;
    const random = seededRandom(`${state.selection.runSeed}:divided-city:${branch.id}`);
    let destinationPlaceId = branch.destinationPlaceId;
    if (destinationPlaceId && !checkMove(world, origin, destinationPlaceId, branch.year).ok
        && !corridorDestinations(world, origin, branch.year, migrationCorridors).includes(destinationPlaceId)) {
      destinationPlaceId = pickDestination(world, origin, branch.year, random);
    }
    let historicalAnchor = branch.historicalAnchor;
    if (historicalAnchor) {
      const candidates = branchAnchorCandidates(world, lifeResidences(settled), profile, branch.type, branch.year);
      if (!candidates.some((candidate) => candidate.id === historicalAnchor!.id)) historicalAnchor = candidates.length ? random.pick(candidates) : null;
    }
    return { ...branch, destinationPlaceId, historicalAnchor };
  });
  const side = dividedCitySides[partId]!;
  const event: LifeEvent = {
    id: "life:divided-city-side",
    year: pending.fromYear,
    title: side.eventTitle,
    text: side.answer,
    placeId: partId,
    peopleIds: ["grandmother"],
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: "personal",
    known: true
  };
  return {
    ...state,
    biography: { ...settled, branches, lifeEvents: [...settled.lifeEvents.filter((item) => item.id !== event.id), event] },
    memories: [...state.memories.filter((memory) => memory.lifeEventId !== event.id), {
      id: `memory:${event.id}`, lifeEventId: event.id, recalled: true, interpretation: "где прошли годы разделённого города",
      qualities: { pride: false, regret: false, gratitude: false, acceptance: true }
    }]
  };
}
