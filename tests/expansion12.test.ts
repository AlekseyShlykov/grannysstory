import { beforeAll, describe, expect, it } from "vitest";
import type { WorldData, WorldEvent, WorldLocation } from "../src/data/worldTypes";
import type { GameSessionState } from "../src/data/types";
import { worldManifest } from "../src/data/worldStore";
import { atlasRoute, historicalBackdrop, knownAtlasEvents } from "../src/engine/atlas";
import { biographyIssues, generateSession } from "../src/engine/biography";
import { chooseOption, currentScene } from "../src/engine/dialogue";
import { lifeMilestones, milestoneByEventId } from "../src/engine/history/milestones";
import { LOCAL_SHARE, timelineBackgrounds } from "../src/engine/lifeTimeline";
import { currentOccupation } from "../src/engine/work";
import { parseSave, serializeSave } from "../src/engine/persistence";
import { worldRegionOptions } from "../src/engine/setup";
import { getLocation, historyChainAt, sovereignAt } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { checkMove } from "../src/engine/world/migration";
import { branchCatalog } from "../content/scenes/branchCatalog";
import { occupations } from "../content/scenes/occupations";
import { countryContent } from "../content/scenes/countries";
import { mildClimateLines, mildWinterCountries, tropicalCountries, tropicalLines } from "../content/scenes/mildClimate";
import { translateText } from "../src/i18n";
import { selection } from "./helpers";
import { loadWholeWorld, packFor } from "./worldHelpers";

/** Published countries of the 12-country expansion. A new country adds one entry here. */
const RELEASED: { code: string; cities: string[]; sovereigns: [day: string, city: string, state: string][]; neverHeard?: RegExp; coldWinters?: true }[] = [
  {
    code: "AU",
    cities: ["au-sydney", "au-melbourne", "au-brisbane"],
    sovereigns: [["1900-06-01", "au-sydney", "gb"], ["1901-01-01", "au-sydney", "au"], ["1900-12-31", "au-brisbane", "gb"], ["1950-06-01", "au-melbourne", "au"]]
  },
  {
    code: "ZA",
    cities: ["za-johannesburg", "za-cape-town", "za-durban"],
    sovereigns: [["1900-06-30", "za-johannesburg", "state-za-transvaal"], ["1905-01-01", "za-johannesburg", "gb"], ["1910-05-30", "za-durban", "gb"], ["1910-05-31", "za-cape-town", "za"], ["2000-01-01", "za-durban", "za"]],
    // Rights depended on the recorded category, which the game leaves unsaid: these claims would silently decide it.
    neverHeard: /ходила с пропуском|меня не останавливали|мы голосовали|туземц|кафр|банту/i
  },
  {
    code: "HU",
    cities: ["hu-budapest", "hu-debrecen", "hu-szeged"],
    sovereigns: [["1900-06-01", "hu-budapest", "state-at-hu"], ["1918-11-01", "hu-szeged", "state-at-hu"], ["1918-11-02", "hu-debrecen", "hu"], ["1956-11-04", "hu-budapest", "hu"], ["2020-01-01", "hu-szeged", "hu"]],
    // Nobody "returns home" across the borders of 1920, and the rescue or guilt of 1944 is never hers.
    neverHeard: /исконн|вернули наши земли|мы прятали|я прятала/i,
    coldWinters: true
  }
];
const YEARS = [1900, 1908, 1920, 1931, 1940];
const FOREIGN = /колхоз|комсомол|райком|Алексеевн|В паспорте|в паспорте записано/;
const SNOW = /варежк|метель|печк/;

let world: WorldData;
beforeAll(() => { world = loadWholeWorld(); });

function play(state: GameSessionState, outcome: "pathA" | "pathB"): GameSessionState {
  for (let guard = 0; guard < 80 && state.screen !== "atlas"; guard += 1) {
    const options = currentScene(state).options.filter((option) => option.id !== "history-more");
    state = chooseOption(state, options.find((option) => option.id === outcome)?.id ?? options[guard % options.length]!.id);
  }
  return state;
}

describe.each(RELEASED)("release of $code", ({ code, cities, sovereigns, neverHeard, coldWinters }) => {
  it("offers every city in the menu with verified geography and at least 55% primary documents", () => {
    for (const city of cities) {
      expect(worldManifest.coverage[city]?.readiness, city).toBe("supported");
      expect(worldRegionOptions().some((option) => option.id === city), city).toBe(true);
      expect(getLocation(world, city)!.coordinates, city).not.toBeNull();
    }
    for (const [day, city, state] of sovereigns) expect(sovereignAt(world, city, day), `${city} ${day}`).toBe(state);
  });

  it("keeps the three local histories apart and never repeats a national record as local", () => {
    const own = cities.map((city) => new Set(world.packs.get(city)!.events.map((event) => event.id)));
    for (const [index, ids] of own.entries()) {
      expect(ids.size, cities[index]).toBeGreaterThanOrEqual(15);
      for (const [other, otherIds] of own.entries()) if (other !== index) expect([...ids].filter((id) => otherIds.has(id))).toEqual([]);
    }
    const titles = new Set((world.packs.get(code.toLowerCase())?.events ?? []).map((event) => event.title));
    for (const city of cities) for (const event of world.packs.get(city)!.events) expect(titles.has(event.title), event.id).toBe(false);
  });

  it.each(cities)("plays whole lives in %s for every cohort, on both paths, through a save", (city) => {
    for (const year of YEARS) for (const outcome of ["pathA", "pathB"] as const) {
      const label = `${city}/${year}/${outcome}`;
      const start = generateSession(selection(city, year, `expansion-${year}-${outcome}`), packFor(city));
      expect(biographyIssues(start), label).toEqual([]);
      const ended = play(parseSave(serializeSave(start))!, outcome);
      expect(ended.screen, label).toBe("atlas");
      expect(biographyIssues(ended), label).toEqual([]);
      expect(parseSave(serializeSave(ended))!.biography, label).toEqual(ended.biography);
      const homes = ended.biography.residenceHistory;
      for (let index = 1; index < homes.length; index += 1) {
        expect(checkMove(world, homes[index - 1]!.placeId, homes[index]!.placeId, homes[index]!.fromYear, true).ok, label).toBe(true);
      }
      expect(atlasRoute(ended).points.map((point) => point.placeId), label).toEqual(homes.map((home) => home.placeId));
      expect(lifeMilestones(ended).length, label).toBeGreaterThanOrEqual(8);
      const atlas = [...knownAtlasEvents(ended), ...historicalBackdrop(ended)];
      expect(atlas.every((row) => row.year >= 1900 && row.year <= 2020), label).toBe(true);
      const lines = ended.dialogue.transcript.map((row) => row.text);
      const spoken = lines.join("\n");
      expect(spoken, label).not.toMatch(FOREIGN);
      if (!coldWinters) expect(spoken, label).not.toMatch(SNOW);
      if (neverHeard) expect(spoken, label).not.toMatch(neverHeard);
      const untranslated = lines.map((line) => translateText(line, "en")).filter((line) => /[А-Яа-яЁё]/.test(line));
      expect(untranslated, label).toEqual([]);
    }
  });

  it("tells about nine national records for one local", () => {
    let local = 0, national = 0;
    for (const city of cities) for (let seed = 0; seed < 14; seed += 1) {
      const state = generateSession(selection(city, 1900 + seed * 3, `share-${seed}`), packFor(city));
      for (const item of timelineBackgrounds(state).values()) for (const entry of [item, ...(item.companion ? [item.companion] : [])]) {
        if (entry.scope === "national") national += 1;
        if (entry.scope === "local") local += 1;
      }
    }
    expect(national + local).toBeGreaterThan(150);
    expect(local / (local + national)).toBeGreaterThan(LOCAL_SHARE - 0.05);
    expect(local / (local + national)).toBeLessThan(LOCAL_SHARE + 0.05);
  });

  it("does not turn sensitive history into her own misfortune", () => {
    for (const city of cities) for (let year = 1900; year <= 1940; year += 8) {
      const reached = relevantEvents(world, [{ placeId: city, fromYear: year, toYear: 2020 }], { birthYear: year, groups: ["women", "all_residents"] }, year, 2020);
      expect(reached.filter((item) => item.event.sensitive).every((item) => !item.personalCandidate), city).toBe(true);
    }
  });

  it("speaks to the player without assuming a gender", () => {
    const content = countryContent.find((entry) => entry.country === code)!;
    const text = JSON.stringify([content.regionNarratives, content.occupations, content.milestones.map((row) => row.voice), content.historicalVoice]);
    expect(text).not.toMatch(/(^|[^а-яё])ты [а-яё]+(л|ла|лся|лась)([^а-яё]|$)/i);
  });
});

describe("shared lines where winters have no snow", () => {
  it("replaces every line that really exists and translates the replacement", () => {
    for (const [cold, mild] of Object.entries(mildClimateLines)) {
      expect(translateText(cold, "en"), cold).not.toMatch(/[А-Яа-яЁё]/);
      expect(translateText(mild, "en"), mild).not.toMatch(/[А-Яа-яЁё]/);
    }
    for (const [shared, tropical] of Object.entries(tropicalLines)) {
      expect(translateText(shared, "en"), shared).not.toMatch(/[А-Яа-яЁё]/);
      expect(translateText(tropical, "en"), tropical).not.toMatch(/[А-Яа-яЁё]/);
      expect(tropical).not.toMatch(/осен|весн|зим|пальто|лето|шерст|яблок/i);
    }
    expect([...tropicalCountries].every((country) => mildWinterCountries.has(country))).toBe(true);
    expect(mildWinterCountries.has("RU")).toBe(false);
  });
});

describe("one life stays consistent across its turning points", () => {
  it("never lets her mother speak after her death, and tells one milestone once", () => {
    const withoutMother = branchCatalog.flatMap((branch) => branch.setupWithoutMother ? [branch.setupWithoutMother] : []);
    let gone = 0;
    for (const city of ["au-sydney", "tver", "es-madrid"]) for (let seed = 0; seed < 24; seed += 1) {
      const label = `${city}/${seed}`;
      const start = generateSession(selection(city, 1900 + (seed * 7) % 41, `mother-${seed}`), packFor(city));
      const ended = play(start, seed % 2 ? "pathA" : "pathB");
      const lines = ended.dialogue.transcript.map((row) => row.text);
      const last = (pattern: RegExp) => lines.map((line) => pattern.test(line)).lastIndexOf(true);
      const death = lines.findIndex((line) => line.includes("После смерти мамы"));
      if (death >= 0) expect(last(/Мама сказала: решай сама|и мама, оставшаяся одна|Когда мама заболела/), label).toBeLessThan(death);
      if (withoutMother.some((line) => lines.some((spoken) => spoken.includes(line)))) gone += 1;
      const care = ended.biography.branches.find((branch) => branch.type === "familyResponsibility");
      const mother = ended.biography.people.find((person) => person.id === "grandmother_mother");
      if (care) expect(mother!.deathYear!, label).toBeGreaterThanOrEqual(care.year);

      const told = ended.biography.lifeEvents.filter((event) => event.known && event.id.startsWith("context:"))
        .map((event) => milestoneByEventId.get(event.id.replace(/^context:(national:|world:)?/, ""))?.id).filter(Boolean);
      expect(new Set(told).size, `${label}: ${told.join(", ")}`).toBe(told.length);
    }
    expect(gone).toBeGreaterThan(0);
  });

  it("retires her from the work she chose, and keeps her mother in the town where she left her", () => {
    let workshop = 0;
    for (const city of ["au-melbourne", "za-johannesburg", "hu-debrecen", "tver"]) for (let seed = 0; seed < 40; seed += 1) {
      const label = `${city}/${seed}`;
      const outcome = seed % 2 ? "pathA" : "pathB";
      const ended = play(generateSession(selection(city, 1900 + (seed * 7) % 41, `work-${seed}`), packFor(city)), outcome);
      const lines = ended.dialogue.transcript.map((row) => row.text);
      const profession = ended.biography.branches.find((branch) => branch.type === "profession");
      const job = currentOccupation(ended);
      if (profession && job) {
        expect(job.kind, label).toBe(outcome === "pathA" ? "craft" : "office");
        if (outcome === "pathA" && ended.biography.branches[0] !== profession) workshop += 1;
        const others = occupations.filter((row) => row.id !== job.id && row.late !== job.late);
        expect(others.filter((row) => lines.some((line) => line.includes(row.late))).map((row) => row.id), label).toEqual([]);
      }
      const love = lines.findIndex((line) => line.includes("и мама, оставшаяся одна"));
      const left = lines.findIndex((line) => /Уехала\. В дороге всё казалось|Поехала\. Чемодан был чужой/.test(line));
      if (love >= 0 && left >= 0) expect(love, label).toBeLessThan(left);
    }
    expect(workshop).toBeGreaterThan(0);
  });
});

/** A governed territory placed into the real world data: the ruling state's own records stay outside it. */
function worldWithColony(): WorldData {
  const real = loadWholeWorld();
  const template = real.locations.get("gb")!;
  const node = (id: string, type: string, level: string, parents: WorldLocation["parents"]) =>
    ({ ...template, id, type, level, parents, validFrom: null, validTo: null }) as WorldLocation;
  const locations = new Map(real.locations);
  locations.set("test-colony", node("test-colony", "colony", "constituent", [{ id: "gb", from: null, to: "1960-09-30" }]));
  locations.set("test-state", node("test-state", "state", "national", [{ id: "world", from: "1960-10-01", to: null }]));
  locations.set("test-port", node("test-port", "city", "municipal", [
    { id: "test-colony", from: null, to: "1960-09-30" }, { id: "test-state", from: "1960-10-01", to: null }]));
  const packs = new Map(real.packs);
  const sample = real.packs.get("gb")!;
  const event = { ...sample.events[0]!, id: "test-colony-event", locationIds: ["test-colony"], start: "1948-05-01", end: null } as WorldEvent;
  packs.set("test-colony", { ...sample, events: [event], contexts: [] });
  return { ...real, locations, packs };
}

describe("history of colonies and protectorates", () => {
  it("keeps the ruling state as sovereign but does not pass its domestic history down", () => {
    const colonial = worldWithColony();
    expect(sovereignAt(colonial, "test-port", "1948-06-01")).toBe("gb");
    expect(historyChainAt(colonial, "test-port", "1948-06-01")).toEqual(["test-port", "test-colony", "world"]);
    expect(historyChainAt(colonial, "test-port", "1970-06-01")).toEqual(["test-port", "test-state", "world"]);
  });

  it("tells a colonial town's own events, never British domestic ones", () => {
    const colonial = worldWithColony();
    const reached = relevantEvents(colonial, [{ placeId: "test-port", fromYear: 1900, toYear: 2000 }], { birthYear: 1900, groups: [] }, 1900, 2000)
      .map((item) => item.event);
    expect(reached.map((event) => event.id)).toContain("test-colony-event");
    expect(reached.filter((event) => event.locationIds.includes("gb"))).toEqual([]);
    expect(colonial.packs.get("gb")!.events.length).toBeGreaterThan(0);
  });
});
