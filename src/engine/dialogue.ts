import { birthAfterwords, birthStatementsForCountry } from "../../content/scenes/birthVoice";
import { dividedCitySides } from "../../content/scenes/dividedCity";
import { secondMemoryLeads, withoutRepeatedStockLines } from "./stockLines";
import { placeAtYear } from "./world/partition";
import { milestoneFollowUpQuestionAt, narrateFraming, narrateMilestone, narrateRecord } from "../../content/scenes/historicalNarration";
import { reflectionQuestions } from "../../content/scenes/regretArchetypes";
import { spokenChildren, spokenRelationship } from "../../content/scenes/kinshipVoice";
import type { Sex } from "../../content/scenes/kinshipVoice";
import type { ReflectionAngle } from "../../content/scenes/lifeCourse";
import { placeLocative } from "../../content/scenes/regions";
import { placeLocativeAt, placeNameAt } from "../data/world";
import type { EmotionalQualities, GameSessionState, LifeEvent, MemoryState } from "../data/types";
import { hasWorldPacks, worldData } from "../data/worldStore";
import { activeBranchDefinition, anchorAsLifeEvent, branchOutcomeLock, commitBranch, nextUnresolvedBranch, pendingDividedCitySide, settleDividedCitySide } from "./biography";
import {
  backgroundAsLifeEvent,
  fragmentForPoint,
  lifeTimelinePoints,
  personalAnswer,
  phaseAtAge,
  questionFormAt,
  questionsForPoint,
  timelineBackgrounds
} from "./lifeTimeline";
import { followUpAnswerBridges, timelineAnswerBridges } from "../../content/scenes/answerBridges";
import type { TimelineBackground } from "./lifeTimeline";
import { earlyBeatForState, threadClosingFor, threadEchoFor } from "./earlyLifeThread";
import { narrativeHeadline } from "./eventTitles";
import { milestoneBook, occupiedAfter } from "./history/milestones";
import { branchFor, originOf } from "./origin";
import { atlasMemoriesForBand, atlasMemorySpeech } from "./memory/atlas";
import type { AtlasMemory } from "./memory/atlas";
import { motherAliveIn } from "./memory/lifeFacts";
import { isReflectionPoint, tellReflection } from "./regrets";
import { getLocation, resolveLocationId } from "./world/geography";
import { seededRandom } from "./random";
import { currentOccupation, nextWorkStage, workFactId, workLifeEvent, workLine } from "./work";
import type { WorkStage } from "./work";
import { sharedLine } from "./sharedLines";

export interface DialogueOption {
  id: string;
  text: string;
}

export interface DialogueSceneView {
  options: DialogueOption[];
}

function activePoint(state: GameSessionState) {
  const points = lifeTimelinePoints(state.selection);
  return points[Math.min(state.dialogue.step, points.length - 1)]!;
}

function hasBranchInPoint(state: GameSessionState): boolean {
  const branch = nextUnresolvedBranch(state);
  const point = activePoint(state);
  return Boolean(branch && !branch.resolved && branch.year >= point.year && branch.year <= point.endYear);
}

function branchSetupFactId(state: GameSessionState): string {
  const branch = nextUnresolvedBranch(state);
  return `fact:branch-setup:${branch?.id ?? "unknown"}:${branch?.year ?? 0}`;
}

/** In a divided city, the side is asked at the first five years that reach the division, before anything else. */
function sideChoiceAt(state: GameSessionState, point: { year: number; endYear: number }): string[] | null {
  const pending = pendingDividedCitySide(state);
  return pending && point.endYear >= pending.fromYear ? pending.parts : null;
}

function isBranchChoiceReady(state: GameSessionState): boolean {
  return hasBranchInPoint(state) && state.discovery.facts.some((fact) => fact.id === branchSetupFactId(state));
}

function revealBranchSetup(state: GameSessionState): GameSessionState {
  const id = branchSetupFactId(state);
  if (state.discovery.facts.some((fact) => fact.id === id)) return state;
  return {
    ...state,
    discovery: {
      facts: [...state.discovery.facts, { id, learnedAtStep: state.dialogue.step + 1, lifeEventIds: [] }]
    }
  };
}

function residenceAt(state: GameSessionState, year: number): string {
  return placeAtYear(state.biography.residenceHistory, year) ?? "tver";
}

function qualitiesFor(angle: ReflectionAngle): EmotionalQualities {
  return {
    pride: angle === "detail",
    regret: angle === "feeling",
    gratitude: angle !== "feeling",
    acceptance: angle === "meaning"
  };
}

function addKnownEvent(state: GameSessionState, event: LifeEvent, qualities: EmotionalQualities): GameSessionState {
  const existing = state.biography.lifeEvents.some((candidate) => candidate.id === event.id);
  const lifeEvents = existing
    ? state.biography.lifeEvents.map((candidate) => candidate.id === event.id ? { ...candidate, known: true } : candidate)
    : [...state.biography.lifeEvents, event];
  const memoryExists = state.memories.some((memory) => memory.lifeEventId === event.id);
  const memories = memoryExists
    ? state.memories.map((memory) => memory.lifeEventId === event.id ? { ...memory, recalled: true } : memory)
    : [...state.memories, {
        id: `memory:${event.id}`,
        lifeEventId: event.id,
        recalled: true,
        interpretation: event.text,
        qualities
      }];
  const factId = `fact:${event.id}`;
  const factExists = state.discovery.facts.some((fact) => fact.id === factId || fact.lifeEventIds.includes(event.id));
  return {
    ...state,
    biography: { ...state.biography, lifeEvents },
    memories,
    discovery: {
      facts: factExists
        ? state.discovery.facts
        : [...state.discovery.facts, { id: factId, learnedAtStep: state.dialogue.step + 1, lifeEventIds: [event.id] }]
    }
  };
}

function withTurn(
  state: GameSessionState,
  playerText: string,
  answer: string,
  finished: boolean,
  advanceTimeline = true
): GameSessionState {
  return {
    ...state,
    dialogue: {
      sceneId: "timeline",
      step: finished || !advanceTimeline ? state.dialogue.step : state.dialogue.step + 1,
      answeredStep: state.dialogue.step,
      transcript: [
        ...state.dialogue.transcript,
        { speaker: "player", text: playerText },
        { speaker: "grandmother", text: withoutRepeatedStockLines(answer, state.dialogue.transcript.filter((line) => line.speaker === "grandmother").map((line) => line.text)) }
      ]
    },
    screen: finished ? "atlas" : "conversation",
    updatedAt: new Date().toISOString()
  };
}

function familySexes(state: GameSessionState): { bridge: Sex; parent: Sex } {
  const people = state.biography.people;
  const anchorId = state.biography.relationship.familyAnchorId;
  return {
    bridge: anchorId === "parent" ? undefined : people.find((person) => person.id === anchorId)?.sex,
    parent: people.find((person) => person.id === "parent")?.sex
  };
}

function specialEventsInPoint(state: GameSessionState): LifeEvent[] {
  const point = activePoint(state);
  return state.biography.lifeEvents.filter((event) =>
    event.provenance === "FICTIONAL_PERSONAL"
    && !event.known
    && event.year >= point.year
    && event.year <= point.endYear
    && !event.id.startsWith("life:timeline:")
    // Atlas memories she keeps to herself stay untold; they are not announcements of the interval.
    && !event.id.startsWith("life:memory:")
  );
}

function specialSpeech(state: GameSessionState, events: LifeEvent[]): string[] {
  const speech: string[] = [];
  if (events.some((event) => event.id === "life:family-connection")) {
    const { bridge, parent } = familySexes(state);
    speech.push(
      spokenRelationship(state.biography.relationship.variant, bridge, parent),
      spokenChildren(state.biography.relationship.childrenStatus, parent)
    );
  }
  for (const event of events) if (event.id !== "life:family-connection") speech.push(event.text);
  return speech;
}

const birthAngles: ReflectionAngle[] = ["detail", "feeling", "meaning"];

/**
 * Year and place are canon; who told her and the small detail around them vary by run and by the question,
 * so the passport is only one of many possible sources, and sometimes there is no source at all.
 */
function birthAnswer(state: GameSessionState, angle: ReflectionAngle): string {
  const year = state.selection.birthYear;
  const placeId = state.biography.residenceHistory[0]?.placeId ?? "tver";
  const where = placeLocativeAt(placeId, year) ?? placeLocative(placeNameAt(placeId, year));
  const random = seededRandom(`${state.selection.runSeed}:birth-voice`);
  const statements = birthStatementsForCountry(getLocation(worldData(), placeId)?.country ?? null, placeId);
  const base = random.int(0, statements.length - 1);
  const offset = Math.max(birthAngles.indexOf(angle), 0) * 5;
  const statement = statements[(base + offset) % statements.length]!(year, where);
  const afterword = birthAfterwords[random.int(0, birthAfterwords.length - 1)]!;
  return [statement, afterword].filter(Boolean).join(" ");
}

/** Says one stage of her working life and records it; the first stage also enters the atlas. */
function tellWork(state: GameSessionState, stage: WorkStage): { state: GameSessionState; line: string | null } {
  const occupation = currentOccupation(state);
  if (!occupation) return { state, line: null };
  let next: GameSessionState = {
    ...state,
    discovery: { facts: [...state.discovery.facts, { id: workFactId(stage), learnedAtStep: state.dialogue.step + 1, lifeEventIds: stage === "start" ? ["life:work"] : [] }] }
  };
  if (stage === "start") {
    const year = next.biography.work?.startYear ?? next.selection.birthYear + 18;
    next = addKnownEvent(next, workLifeEvent(next, occupation, residenceAt(next, year)), { pride: true, regret: false, gratitude: true, acceptance: false });
  }
  return { state: next, line: workLine(next, occupation, stage) };
}

/** Her first words to the question actually asked; the seed and the moment pick one of two openings. */
function answerBridge(state: GameSessionState, bridges: Readonly<Record<string, readonly [string, string]>>, question: string | null, salt: string): string | null {
  const pair = question ? bridges[question] : undefined;
  return pair ? sharedLine(state, pair[seededRandom(`${state.selection.runSeed}:bridge:${salt}`).int(0, 1)]!) : null;
}

function withBridge(bridge: string | null, answer: string): string {
  return bridge ? `${bridge} ${answer}` : answer;
}

function isPointBeforeBranch(state: GameSessionState): boolean {
  const branch = nextUnresolvedBranch(state);
  const point = activePoint(state);
  return Boolean(branch && !branch.resolved && branch.year > point.endYear && branch.year <= point.endYear + 5);
}

export function currentScene(state: GameSessionState): DialogueSceneView {
  const point = activePoint(state);
  const side = sideChoiceAt(state, point);
  if (side) return { options: side.map((part) => ({ id: `side:${part}`, text: dividedCitySides[part]!.question })) };
  if (isBranchChoiceReady(state)) {
    const active = nextUnresolvedBranch(state)!;
    const branch = branchFor(state, active.type);
    return {
      options: [
        { id: "pathA", text: branch.questionA },
        { id: "pathB", text: branch.questionB }
      ].filter((option) => !branchOutcomeLock(state, active.id, option.id as "pathA" | "pathB"))
    };
  }
  if (isReflectionPoint(state, point)) {
    return { options: reflectionQuestions.map((text, index) => ({ id: `reflect-${index}`, text })) };
  }
  const followUp = pendingMilestoneFollowUp(state);
  const followUpOrder = state.discovery.facts.filter((fact) => fact.id.startsWith("fact:milestone-more:")).length;
  return { options: [...questionsForPoint(state, point), ...(followUp ? [{ id: "history-more", text: milestoneFollowUpQuestionAt(followUpOrder, toldAsAdult(state, followUp)) }] : [])] };
}

const milestoneFactPrefix = "fact:milestone:";

/** A milestone voiced in her last answer can be explored once more before the conversation moves on. */
function pendingMilestoneFollowUp(state: GameSessionState): string | null {
  const fact = state.discovery.facts.find((candidate) => candidate.id.startsWith(milestoneFactPrefix) && candidate.learnedAtStep === state.dialogue.step);
  const id = fact?.id.slice(milestoneFactPrefix.length);
  if (!id || state.discovery.facts.some((candidate) => candidate.id === `fact:milestone-more:${id}`)) return null;
  const voice = milestoneBook(state.selection).byId.get(id)?.voice;
  const lastAnswer = state.dialogue.transcript.at(-1)?.text ?? "";
  return voice && [voice.heard, voice.young, voice.lived].some((line) => lastAnswer.includes(line)) ? id : null;
}

/** She has just told the milestone as someone who lived it grown up, not as a child or from hearsay. */
function toldAsAdult(state: GameSessionState, milestoneId: string): boolean {
  const lived = milestoneBook(state.selection).byId.get(milestoneId)?.voice.lived;
  return Boolean(lived && state.dialogue.transcript.at(-1)?.text.includes(lived));
}

function addAtlasMemory(state: GameSessionState, memory: AtlasMemory, year: number, told: boolean): { state: GameSessionState; eventId: string } {
  const eventId = `life:memory:${memory.properties.patternKey}`;
  const ordinary = memory.properties.lifeImpact === "slight" || memory.properties.lifeImpact === "notable";
  const event: LifeEvent = {
    id: eventId,
    year,
    title: narrativeHeadline(memory.scene),
    text: memory.scene,
    placeId: residenceAt(state, year),
    peopleIds: ["grandmother", ...memory.properties.relatedPeople],
    provenance: "FICTIONAL_PERSONAL",
    sourceIds: [],
    salience: ordinary ? "quiet" : "personal",
    known: told
  };
  const tones = memory.properties.emotionalTone.join(" ");
  const qualities: EmotionalQualities = {
    pride: /гордост|признани|смелост|достоинств|значимост/.test(tones),
    regret: /сожален|вин|стыд|печал/.test(tones),
    gratitude: /благодарн|тепл|радост|нежност|полнот/.test(tones),
    acceptance: /принят|ясност|спокойств|облегчен/.test(tones)
  };
  const stored: MemoryState = { id: `memory:${eventId}`, lifeEventId: eventId, recalled: told, interpretation: memory.now, qualities, atlas: memory.properties };
  let next: GameSessionState = {
    ...state,
    biography: { ...state.biography, lifeEvents: [...state.biography.lifeEvents.filter((candidate) => candidate.id !== eventId), event] },
    memories: [...state.memories.filter((candidate) => candidate.lifeEventId !== eventId), stored]
  };
  if (told) next = { ...next, discovery: { facts: [...next.discovery.facts, { id: `fact:${eventId}`, learnedAtStep: state.dialogue.step + 1, lifeEventIds: [eventId] }] } };
  return { state: next, eventId };
}

export { secondMemoryLeads } from "./stockLines";

function placeOccupied(state: GameSessionState, background: TimelineBackground): boolean {
  if (!hasWorldPacks()) return false;
  const world = worldData();
  const id = resolveLocationId(world, residenceAt(state, background.year));
  const eventId = background.id.replace(/^context:(national:|world:)?/, "");
  const start = [...world.packs.values()].flatMap((pack) => pack.events).find((event) => event.id === eventId)?.start ?? String(background.year);
  return Boolean(id && occupiedAfter(world, id, start));
}

/** One historical passage: a milestone in her own words, or a composed passage around a verified record. */
function historySpeech(state: GameSessionState, background: TimelineBackground, wasPresent: boolean, order: number): string | null {
  const age = Math.max(0, background.year - state.selection.birthYear);
  const ctx = { age, wasPresent, placeOccupied: placeOccupied(state, background), runSeed: state.selection.runSeed, order };
  const milestone = background.milestoneId ? milestoneBook(state.selection).byId.get(background.milestoneId) : undefined;
  if (milestone) return narrateMilestone(milestone, ctx);
  const eventId = background.id.replace(/^context:(national:|world:)?/, "");
  return narrateRecord({ eventId, summary: background.text, category: background.category, voice: originOf(state.selection)?.historicalVoice[eventId] }, ctx);
}

export function chooseOption(state: GameSessionState, optionId: string): GameSessionState {
  const scene = currentScene(state);
  const option = scene.options.find((candidate) => candidate.id === optionId);
  if (!option) throw new Error(`Option ${optionId} is not available at timeline step ${state.dialogue.step}`);

  const point = activePoint(state);
  if (optionId.startsWith("side:")) {
    const part = optionId.slice(5);
    return withTurn(settleDividedCitySide(state, part), option.text, dividedCitySides[part]!.answer, false, false);
  }
  if (optionId === "history-more") {
    const milestoneId = pendingMilestoneFollowUp(state)!;
    const answered: GameSessionState = {
      ...state,
      discovery: { facts: [...state.discovery.facts, { id: `fact:milestone-more:${milestoneId}`, learnedAtStep: state.dialogue.step, lifeEventIds: [] }] }
    };
    const bridge = answerBridge(state, followUpAnswerBridges, option.text, milestoneId);
    return withTurn(answered, option.text, withBridge(bridge, milestoneBook(state.selection).byId.get(milestoneId)!.voice.deeper), false, false);
  }
  if (optionId.startsWith("reflect-")) {
    const told = tellReflection(state, Number(optionId.slice(8)), point);
    let next = told.state;
    const speech = [told.speech];
    const specials = specialEventsInPoint(next);
    speech.push(...specialSpeech(next, specials));
    for (const event of specials) next = addKnownEvent(next, { ...event, known: true }, { pride: false, regret: false, gratitude: true, acceptance: true });
    if (point.final) speech.push(`Вот и дошли до ${point.year} года. Давай лучше поставим чайник.`);
    return withTurn(next, option.text, speech.filter(Boolean).join("\n\n"), point.final);
  }
  const fragment = fragmentForPoint(state, point);
  const branchChoice = isBranchChoiceReady(state);
  const introducesBranch = hasBranchInPoint(state) && !branchChoice;
  const choosingBranch = branchChoice ? nextUnresolvedBranch(state) : undefined;
  const choosingDefinition = choosingBranch ? branchFor(state, choosingBranch.type) : undefined;
  let next = branchChoice && choosingBranch ? commitBranch(state, optionId as "pathA" | "pathB", choosingBranch.id) : state;

  if (branchChoice && choosingBranch && choosingDefinition) {
    const branch = choosingDefinition;
    const answer = sharedLine(state, optionId === "pathA" ? branch.answerA : branch.answerB);
    const decision = next.biography.lifeEvents.find((event) => event.id === `life:${branch.type}:decision`);
    if (decision) next = addKnownEvent(next, decision, { pride: true, regret: true, gratitude: false, acceptance: false });
    // When the turning point decides her work, the concrete job follows the decision in the same answer.
    const work = nextWorkStage(next, point.age, Math.max(point.endYear, choosingBranch.year)) === "start" ? tellWork(next, "start") : null;
    if (work?.line) next = work.state;
    return withTurn(next, option.text, [answer, work?.line].filter(Boolean).join(" "), point.final);
  }

  const angle = optionId as ReflectionAngle;
  // Atlas memories of this band: the plan gives most bands none, a few bands several. The coherent childhood
  // thread keeps the first answers; there an atlas memory follows it instead of replacing it.
  const atlasMemories = point.age % 5 === 0 && !point.final ? atlasMemoriesForBand(next, point.age) : [];
  const keepsFragment = point.age === 0 || Boolean(earlyBeatForState(next, point.age)) || !atlasMemories.length;
  const primaryAtlas = keepsFragment ? undefined : atlasMemories[0];
  const mainAnswer = point.age === 0
    ? `${birthAnswer(next, angle)} ${fragment.detail}`
    : primaryAtlas ? atlasMemorySpeech(primaryAtlas, angle, state.selection.runSeed) : personalAnswer(fragment, angle);
  const echo = threadEchoFor(next, point.age, phaseAtAge(point.age));
  const threadEcho = echo && sharedLine(next, echo);
  const linkedAnswer = threadEcho ? `${threadEcho} ${mainAnswer}` : mainAnswer;

  if (primaryAtlas) {
    next = addAtlasMemory(next, primaryAtlas, point.year, true).state;
  } else {
    const personalEvent: LifeEvent = {
      id: `life:timeline:${point.year}`,
      year: point.year,
      title: fragment.title,
      text: linkedAnswer,
      placeId: residenceAt(next, point.year),
      peopleIds: ["grandmother"],
      provenance: "FICTIONAL_PERSONAL",
      sourceIds: [],
      salience: fragment.salience,
      known: true
    };
    next = addKnownEvent(next, personalEvent, qualitiesFor(angle));
  }
  // The opening answers the question asked; the atlas keeps only the memory itself.
  const speech = [withBridge(answerBridge(state, timelineAnswerBridges, questionFormAt(state, point, angle), String(point.year)), linkedAnswer)];
  // One more memory of the band may be told briefly; the rest stays in her memory, untold (characterMemory).
  const rest = atlasMemories.filter((memory) => memory !== primaryAtlas);
  rest.forEach((memory, index) => {
    const told = index === 0;
    next = addAtlasMemory(next, memory, point.year, told).state;
    if (told) speech.push(`${secondMemoryLeads[point.age % secondMemoryLeads.length]} ${atlasMemorySpeech(memory, "detail", state.selection.runSeed)}`);
  });

  const specials = specialEventsInPoint(next);
  speech.push(...specialSpeech(next, specials));
  for (const event of specials) next = addKnownEvent(next, { ...event, known: true }, { pride: false, regret: false, gratitude: true, acceptance: true });

  const workStage = nextWorkStage(next, point.age, point.endYear);
  if (workStage) {
    const work = tellWork(next, workStage);
    next = work.state;
    if (work.line) speech.push(work.line);
  }

  const backgrounds = timelineBackgrounds(next);
  const background = backgrounds.get(point.year);
  // The order of this aside among all asides of the life keeps phrases from repeating.
  const order = [...backgrounds.keys()].sort((a, b) => a - b).indexOf(point.year);
  for (const item of background ? [background, background.companion].filter((entry): entry is TimelineBackground => Boolean(entry)) : []) {
    const historicalEvent = item.existingLifeEventId
      ? next.biography.lifeEvents.find((event) => event.id === item.existingLifeEventId)
      : backgroundAsLifeEvent(item);
    const wasPresent = !item.existingLifeEventId || Boolean(historicalEvent?.peopleIds.includes("grandmother"));
    const passage = historySpeech(state, item, wasPresent, order * 2 + (item === background ? 0 : 1));
    if (!passage) continue;
    if (historicalEvent) next = addKnownEvent(next, { ...historicalEvent, known: true }, { pride: false, regret: false, gratitude: false, acceptance: false });
    if (item.milestoneId) {
      next = { ...next, discovery: { facts: [...next.discovery.facts, { id: `${milestoneFactPrefix}${item.milestoneId}`, learnedAtStep: next.dialogue.step + 1, lifeEventIds: [] }] } };
    }
    speech.push(passage);
  }

  if (isPointBeforeBranch(next)) {
    speech.push(activeBranchDefinition(next).foreshadow);
  }

  if (introducesBranch) {
    const branch = activeBranchDefinition(next);
    const anchor = nextUnresolvedBranch(next)?.historicalAnchor;
    // The circumstance may be up to four years older than the decision. She does not go back to it once this very
    // answer has told something later.
    const toldLater = background && [background, background.companion].some((item) => item && item.year > (anchor?.year ?? item.year));
    if (anchor && !toldLater) {
      next = addKnownEvent(next, anchorAsLifeEvent(anchor, residenceAt(next, anchor.year)), { pride: false, regret: false, gratitude: false, acceptance: false });
      const framing = narrateFraming(anchor.year - state.selection.birthYear, anchor.summary, state.selection.runSeed);
      if (framing) speech.push(framing);
    }
    const setupYear = nextUnresolvedBranch(next)?.year ?? point.year;
    const movedAway = residenceAt(next, setupYear) !== next.biography.residenceHistory[0]?.placeId;
    const withoutMother = !motherAliveIn(next, setupYear) || (branch.motherNearby && movedAway);
    speech.push(withoutMother && branch.setupWithoutMother ? branch.setupWithoutMother : branch.setup);
    next = revealBranchSetup(next);
    return withTurn(next, option.text, speech.filter(Boolean).join("\n\n"), false, false);
  }

  if (point.final) {
    const resolved = [...next.biography.branches].filter((branch) => branch.resolved && branch.outcome).sort((a, b) => b.year - a.year);
    const remembered = [next.biography.branches[0], resolved[0]]
      .filter((branch): branch is NonNullable<typeof branch> => Boolean(branch?.resolved && branch.outcome))
      .filter((branch, index, all) => all.findIndex((candidate) => candidate.id === branch.id) === index);
    for (const branch of remembered) {
      const definition = branchFor(state, branch.type);
      speech.push(sharedLine(state, branch.outcome!.id === "pathA" ? definition.lateA : definition.lateB));
    }
    const closing = threadClosingFor(next);
    if (closing) speech.push(closing);
    const hundred = point.age === 100 ? " Сто лет, подумать только." : "";
    speech.push(`Вот и дошли до ${point.year} года.${hundred} Я пока здесь, так что не делай из моей жизни законченную книгу. Давай лучше поставим чайник.`);
  }

  return withTurn(next, option.text, speech.filter(Boolean).join("\n\n"), point.final);
}
