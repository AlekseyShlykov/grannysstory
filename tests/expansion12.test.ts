import { beforeAll, describe, expect, it } from "vitest";
import type { WorldData, WorldEvent, WorldLocation } from "../src/data/worldTypes";
import type { GameSessionState } from "../src/data/types";
import { worldManifest } from "../src/data/worldStore";
import { atlasRoute, historicalBackdrop, knownAtlasEvents } from "../src/engine/atlas";
import { biographyIssues, generateSession } from "../src/engine/biography";
import { originChoice } from "../src/engine/origin";
import { chooseOption, currentScene } from "../src/engine/dialogue";
import { lifeMilestones, milestoneByEventId } from "../src/engine/history/milestones";
import { LOCAL_SHARE, timelineBackgrounds } from "../src/engine/lifeTimeline";
import { currentOccupation } from "../src/engine/work";
import { parseSave, serializeSave } from "../src/engine/persistence";
import { menuRegions, validateSelection, worldRegionOptions } from "../src/engine/setup";
import { getLocation, historyChainAt, sovereignAt, worldNameAt } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { historyPlaceIds } from "../src/engine/world/historyLoading";
import { checkMove, plausibleDestinations } from "../src/engine/world/migration";
import { branchCatalog } from "../content/scenes/branchCatalog";
import { occupations } from "../content/scenes/occupations";
import { countryContent } from "../content/scenes/countries";
import { originById } from "../content/scenes/origins";
import { mildClimateLines, mildWinterCountries, placeCustoms, riceTableLines, seaPassageLines, tropicalCountries, tropicalLines } from "../content/scenes/mildClimate";
import { translateText } from "../src/i18n";
import { atlasPatterns } from "../content/memory/atlasPatterns";
import { earlyLifeThreads } from "../content/scenes/earlyLifeThreads";
import { lifeCourseFragments } from "../content/scenes/lifeCourse";
import { regretArchetypes } from "../content/scenes/regretArchetypes";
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
  },
  {
    code: "AT",
    cities: ["at-wien", "at-graz", "at-innsbruck"],
    sovereigns: [["1900-06-01", "at-wien", "state-at-hu"], ["1918-11-12", "at-graz", "at"], ["1938-03-12", "at-innsbruck", "at"], ["1938-03-13", "at-wien", "state-de-reich"], ["1945-04-26", "at-graz", "state-de-reich"], ["1945-04-27", "at-innsbruck", "at"], ["2020-01-01", "at-wien", "at"]],
    // 1938 is neither a rescue nor a triumph in her mouth, and the country is not only a victim.
    neverHeard: /мы прятали|я прятала|наш фюрер|воссоединени|мы были первой жертвой/i,
    coldWinters: true
  },
  {
    code: "CL",
    cities: ["cl-santiago", "cl-valparaiso", "cl-concepcion"],
    sovereigns: [["1900-01-01", "cl-santiago", "cl"], ["1925-09-18", "cl-valparaiso", "cl"], ["1973-09-11", "cl-concepcion", "cl"], ["2020-01-01", "cl-santiago", "cl"]],
    // She never says how she voted, loses nobody of her own to 1973-1990, and never excuses it.
    neverHeard: /мой сын пропал|моего сына (увели|забрали)|я голосовала (за|против)|наш генерал|значит, было за что/i
  },
  {
    code: "AR",
    cities: ["ar-buenos-aires", "ar-cordoba", "ar-rosario"],
    sovereigns: [["1900-01-01", "ar-buenos-aires", "ar"], ["1955-09-20", "ar-cordoba", "ar"], ["1976-03-24", "ar-rosario", "ar"], ["2020-01-01", "ar-buenos-aires", "ar"]],
    // She never says whom she was for, never loses a child of her own to 1976–1983, and never excuses it.
    neverHeard: /мой сын пропал|моего сына (увели|забрали)|я голосовала за|наш генерал|значит, было за что/i
  },
  {
    code: "PH",
    cities: ["ph-manila", "ph-cebu", "ph-davao"],
    // Under the United States until 3 July 1946; the Commonwealth of 1935 was not independence.
    sovereigns: [["1905-01-01", "ph-manila", "us"], ["1935-11-15", "ph-cebu", "us"], ["1946-07-03", "ph-davao", "us"], ["1946-07-04", "ph-manila", "ph"], ["1972-09-23", "ph-cebu", "ph"], ["2016-06-30", "ph-davao", "ph"]],
    // She never says whom she was for, never tells of a victim or a fighter in her own family, and never excuses a killing.
    neverHeard: /я голосовала за|мой (муж|сын|брат|отец) (погиб|воевал|партизанил)|при Маркосе был порядок|сами виноваты|значит, было за что|наш мэр/i
  },
  {
    code: "NG",
    cities: ["ng-lagos", "ng-ibadan", "ng-suleja"],
    // Under Britain until 30 September 1960; "ng-suleja" is the old town of Abuja, the capital has its own later node.
    sovereigns: [["1905-01-01", "ng-lagos", "gb"], ["1913-12-31", "ng-suleja", "gb"], ["1960-09-30", "ng-ibadan", "gb"], ["1960-10-01", "ng-lagos", "ng"], ["1968-06-01", "ng-ibadan", "ng"], ["1995-01-01", "ng-suleja", "ng"]],
    // No side in the war of 1967-1970, no victim or soldier of her own family, no people described as "like that".
    neverHeard: /я голосовала за|мой (муж|сын|брат|отец) (погиб|воевал)|сами виноваты|значит, было за что|(игбо|хауса|йоруба|фулани) (все|всегда|они)|при военных был порядок|языческ|туземн/i
  },
  {
    code: "TH",
    cities: ["th-bangkok", "th-chiang-mai", "th-phuket"],
    // Never a colony: the same state under two names (Siam, Thailand), also in 1941-1945.
    sovereigns: [["1905-01-01", "th-bangkok", "th"], ["1930-06-01", "th-chiang-mai", "th"], ["1942-06-01", "th-phuket", "th"], ["1946-06-01", "th-bangkok", "th"], ["2010-01-01", "th-chiang-mai", "th"]],
    // Kings by date and fact only; no side in 1973, 1976, 1992 and 2010; no number of the dead; the word "occupied" is not hers.
    neverHeard: /я голосовала за|мой (муж|сын|брат|отец) (погиб|воевал)|оккупац|оккупирова|сами виноваты|значит, было за что|все (китайцы|малайцы)|горные (люди|народы) (все|всегда|они)|колони/i
  },
  {
    code: "MA",
    cities: ["ma-casablanca", "ma-rabat", "ma-marrakech"],
    // One state throughout: the protectorate of 1912-1956 left the Sultan and the country's name in place.
    sovereigns: [["1905-01-01", "ma-casablanca", "ma"], ["1912-03-29", "ma-rabat", "ma"], ["1930-06-01", "ma-marrakech", "ma"], ["1956-03-02", "ma-rabat", "ma"], ["2020-01-01", "ma-casablanca", "ma"]],
    // No side in the argument over Western Sahara, no number of the dead, no people described as "like that".
    neverHeard: /я голосовала за|мой (муж|сын|брат|отец) (погиб|воевал)|сами виноваты|значит, было за что|все (евреи|арабы|амазиги|берберы)|берберск|туземн|наша Сахара|оккупац|оккупирова/i
  },
  {
    code: "IR",
    cities: ["ir-tehran", "ir-isfahan", "ir-shiraz"],
    sovereigns: [["1906-08-05", "ir-tehran", "ir"], ["1941-09-01", "ir-isfahan", "ir"], ["1979-02-11", "ir-shiraz", "ir"], ["2020-03-20", "ir-tehran", "ir"]],
    coldWinters: true,
    neverHeard: /я голосовала за|мой (муж|сын|брат|отец) (погиб|воевал)|все женщины (надели|сняли)|наш шах|сами виноваты/i
  },
  {
    code: "RU",
    cities: ["ru-tomsk", "ru-vladivostok"],
    sovereigns: [["1910-01-01", "ru-tomsk", "ru-empire"], ["1921-02-01", "ru-vladivostok", "state-far-eastern-republic"],
      ["1922-10-25", "ru-vladivostok", "state-far-eastern-republic"], ["1958-01-01", "ru-tomsk", "su"], ["2020-01-01", "ru-vladivostok", "ru"]],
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

  it("keeps the local histories apart and never repeats a national record as local", () => {
    const own = cities.map((city) => new Set(world.packs.get(city)!.events.map((event) => event.id)));
    for (const [index, ids] of own.entries()) {
      expect(ids.size, cities[index]).toBeGreaterThanOrEqual(15);
      const years = world.packs.get(cities[index]!)!.events.map((event) => Number(event.start.slice(0, 4)));
      for (const [from, to] of [[1900, 1919], [1920, 1939], [1940, 1959], [1960, 1979], [1980, 1999], [2000, 2009], [2010, 2020]] as const) {
        expect(years.some((year) => year >= from && year <= to), `${cities[index]}: ${from}–${to}`).toBe(true);
      }
      // One event in two cities is one record with both places (a ship that left Manila and landed in Davao, the telephone
      // line and the motorway between Lagos and Ibadan); it stays rare.
      for (const [other, otherIds] of own.entries()) if (other !== index) {
        const shared = world.packs.get(cities[index]!)!.events.filter((event) => otherIds.has(event.id));
        expect(shared.length, `${cities[index]}/${cities[other]}: ${shared.map((event) => event.id).join()}`).toBeLessThanOrEqual(2);
        expect(shared.every((event) => event.locationIds.includes(cities[index]!) && event.locationIds.includes(cities[other]!))).toBe(true);
      }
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
      if (code !== "RU") expect(spoken, label).not.toMatch(FOREIGN);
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

describe("what is told about the hardest Austrian years", () => {
  const spoken = (city: string, year: number, seed: string) => play(generateSession(selection(city, year, seed), packFor(city)), "pathB").dialogue.transcript.map((row) => row.text).join("\n");

  it("never tells of 1938 without the violence against the Jews, and leaves these lines to Austrian lives", () => {
    const annexation = countryContent.find((entry) => entry.country === "AT")!.milestones.find((row) => row.id === "at-1938-annexation")!.voice;
    const own = [annexation.heard, annexation.young, annexation.lived];
    let told = 0;
    for (const city of ["at-wien", "at-graz", "at-innsbruck"]) for (const year of [1902, 1913, 1924, 1931, 1936]) {
      const text = spoken(city, year, `hard-${year}`);
      if (own.some((line) => text.includes(line))) { told += 1; expect(text, `${city}/${year}`).toContain("громили синагоги и квартиры евреев"); }
    }
    expect(told).toBe(15);
    for (const city of ["de-berlin", "de-hamburg", "hu-budapest"]) for (const year of [1905, 1927]) {
      const text = spoken(city, year, `abroad-${year}`);
      expect(own.some((line) => text.includes(line)), `${city}/${year}`).toBe(false);
    }
  });

  it("puts an insistent milestone beside a war-class one of the same years, in order", () => {
    let pairs = 0;
    for (let year = 1900; year <= 1940; year += 1) for (const item of timelineBackgrounds(generateSession(selection("at-wien", year, `pair-${year}`), packFor("at-wien"))).values()) {
      if (!item.companion) continue;
      expect(item.companion.year, String(year)).toBeGreaterThanOrEqual(item.year);
      if (item.milestoneId === "at-1941-deportations" && item.companion.milestoneId === "at-1945-end") pairs += 1;
    }
    expect(pairs).toBeGreaterThan(0);
  });

  it("does not step back to an older circumstance once the same answer has told something later", () => {
    let framed = 0;
    for (const city of ["at-innsbruck", "hu-szeged", "au-sydney", "tver"]) for (let seed = 0; seed < 25; seed += 1) {
      let state = generateSession(selection(city, 1900 + (seed * 7) % 41, `order-${seed}`), packFor(city));
      const anchors = new Set(state.biography.branches.map((branch) => branch.historicalAnchor && `context:world:${branch.historicalAnchor.id}`).filter(Boolean));
      const known = () => new Map(state.biography.lifeEvents.filter((event) => event.known && event.provenance === "VERIFIED_HISTORICAL").map((event) => [event.id, event.year]));
      for (let guard = 0; guard < 80 && state.screen !== "atlas"; guard += 1) {
        const before = known();
        const options = currentScene(state).options.filter((option) => option.id !== "history-more");
        state = chooseOption(state, options[guard % options.length]!.id);
        const fresh = [...known()].filter(([id]) => !before.has(id));
        const anchor = fresh.find(([id]) => anchors.has(id));
        if (!anchor) continue;
        framed += 1;
        expect(Math.max(...fresh.map(([, year]) => year)), `${city}/${seed}`).toBeLessThanOrEqual(anchor[1]);
      }
    }
    expect(framed).toBeGreaterThan(20);
  });
});

describe("two life stories of South Africa", () => {
  const CITIES = ["za-johannesburg", "za-cape-town", "za-durban"];
  /** What only the other story may say. */
  const FOREIGN_TO: Record<string, RegExp> = {
    "za-black": /у нас работала|голосовала не первый раз|Мне оно ничем не мешало|Меня это не касалось/,
    "za-white": /носила эту книжку|первый раз в жизни|для таких, как мы, разрешили|без разрешения таким, как мы|и нам\. Я не поехала/
  };
  const life = (originId: string | undefined, city: string, year: number, seed: string) =>
    generateSession({ ...selection(city, year, seed), ...(originId ? { originId } : {}) }, packFor(city));
  function playAsking(state: GameSessionState, outcome: "pathA" | "pathB"): GameSessionState {
    for (let guard = 0; guard < 120 && state.screen !== "atlas"; guard += 1) {
      const options = currentScene(state).options;
      const next = options.find((option) => option.id === "history-more") ?? options.find((option) => option.id === outcome) ?? options[guard % options.length]!;
      state = chooseOption(state, next.id);
    }
    return state;
  }

  it("asks only where the player is born in South Africa", () => {
    expect([...originById.keys()].sort()).toEqual(["za-black", "za-white"]);
    for (const region of menuRegions()) {
      expect(originChoice(region.id as never)?.options.map((option) => option.id) ?? [], region.id)
        .toEqual(CITIES.includes(region.id) ? ["za-black", "za-white"] : []);
    }
  });

  it("accepts a save from before the choice and rejects a story of another place", () => {
    const old = selection("za-durban", 1920, "origin-old");
    expect(validateSelection(old)).toEqual([]);
    expect(validateSelection({ ...old, originId: "za-white" })).toEqual([]);
    expect(validateSelection({ ...old, originId: "nobody" })).toEqual(["Такой истории для этого места нет."]);
    expect(validateSelection({ ...selection("au-sydney", 1920, "origin-old"), originId: "za-black" })).toEqual(["Такой истории для этого места нет."]);
    const played = playAsking(life(undefined, "za-durban", 1920, "origin-old"), "pathA");
    const spoken = played.dialogue.transcript.map((row) => row.text).join("\n");
    for (const foreign of Object.values(FOREIGN_TO)) expect(spoken).not.toMatch(foreign);
  });

  it.each(["za-black", "za-white"].flatMap((origin) => CITIES.map((city) => [origin, city] as const)))("plays whole lives of %s in %s through a save", (origin, city) => {
    const story = originById.get(origin)!;
    for (const year of YEARS) for (const outcome of ["pathA", "pathB"] as const) {
      const label = `${origin}/${city}/${year}/${outcome}`;
      const start = life(origin, city, year, `origin-${year}-${outcome}`);
      expect(biographyIssues(start), label).toEqual([]);
      const ended = playAsking(parseSave(serializeSave(start))!, outcome);
      expect(ended.screen, label).toBe("atlas");
      expect(biographyIssues(ended), label).toEqual([]);
      const reloaded = parseSave(serializeSave(ended))!;
      expect(reloaded.selection.originId, label).toBe(origin);
      expect(reloaded.biography, label).toEqual(ended.biography);
      const [firstName, ...surname] = ended.biography.people[0]!.name.split(" ");
      expect(story.names.some((group) => group.firstNames.includes(firstName!) && group.surnames.includes(surname.join(" "))), `${label}: ${ended.biography.people[0]!.name}`).toBe(true);
      const job = currentOccupation(ended);
      if (job) expect(story.occupationIds, label).toContain(job.id);
      const lines = ended.dialogue.transcript.map((row) => row.text);
      const spoken = lines.join("\n");
      expect(spoken, label).not.toMatch(FOREIGN);
      expect(spoken, label).not.toMatch(SNOW);
      expect(spoken, label).not.toMatch(FOREIGN_TO[origin]!);
      expect(spoken, label).not.toMatch(/туземц|кафр|банту/i);
      expect(lines.map((line) => translateText(line, "en")).filter((line) => /[А-Яа-яЁё]/.test(line)), label).toEqual([]);
      const atlas = [...knownAtlasEvents(ended), ...historicalBackdrop(ended)];
      expect(atlas.map((row) => translateText(row.title, "en")).filter((line) => /[А-Яа-яЁё]/.test(line)), label).toEqual([]);
    }
  });

  it("tells one life in two really different ways", () => {
    for (const city of CITIES) {
      const [black, white] = ["za-black", "za-white"].map((origin) =>
        new Set(playAsking(life(origin, city, 1920, "origin-pair"), "pathA").dialogue.transcript.map((row) => row.text)));
      const shared = [...black!].filter((line) => white!.has(line));
      expect(shared.length / black!.size, city).toBeLessThan(0.8);
    }
  });

  it("brings the women's march and the removals into many lives", () => {
    const told = new Map<string, number>();
    for (const city of CITIES) for (let seed = 0; seed < 12; seed += 1) {
      const ended = playAsking(life("za-black", city, 1905 + seed * 3, `origin-told-${seed}`), seed % 2 ? "pathA" : "pathB");
      const facts = ended.discovery.facts.map((fact) => fact.id);
      if (facts.includes("fact:milestone:za-1956-womens-march")) told.set("march", (told.get("march") ?? 0) + 1);
      if (facts.some((id) => /^fact:milestone:za-black-(johannesburg-1955|cape-town-1959|durban-1958)/.test(id))) told.set("removals", (told.get("removals") ?? 0) + 1);
    }
    expect(told.get("march") ?? 0).toBeGreaterThan(8);
    expect(told.get("removals") ?? 0).toBeGreaterThan(5);
  });

  it("replaces only lines that really exist, and changes only milestones the country tells", () => {
    const said = JSON.stringify([atlasPatterns, lifeCourseFragments, earlyLifeThreads, regretArchetypes.map((row) => [String(row.summary), String(row.speech)])]);
    const shared = countryContent.find((content) => content.country === "ZA")!;
    for (const story of originById.values()) {
      for (const line of Object.keys(story.lines)) expect(said.includes(JSON.stringify(line).slice(1, -1)) || said.includes(line), `${story.id}: ${line}`).toBe(true);
      for (const id of Object.keys(story.milestoneChanges)) expect(shared.milestones.some((row) => row.id === id), id).toBe(true);
      for (const id of story.silentThreadIds) expect(earlyLifeThreads.some((thread) => thread.id === id), id).toBe(true);
      const known = new Set([...occupations, ...story.occupations].map((job) => job.id));
      for (const id of story.occupationIds) expect(known.has(id), id).toBe(true);
    }
  });

  it("speaks to the player without assuming a gender", () => {
    // The questions of the turning points are the player's: there «ты» is the grandmother.
    const hers = [...originById.values()].map((story) => ({ ...story, branches: story.branches.map(({ text }) => ({ ...text, questionA: "", questionB: "" })) }));
    expect(JSON.stringify(hers)).not.toMatch(/(^|[^а-яё])ты [а-яё]+(л|ла|лся|лась)([^а-яё]|$)/i);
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
    for (const [shared, rice] of Object.entries(riceTableLines)) {
      expect(translateText(shared, "en"), shared).not.toMatch(/[А-Яа-яЁё]/);
      expect(translateText(rice, "en"), rice).not.toMatch(/[А-Яа-яЁё]/);
      expect(rice).not.toMatch(/хлеб/i);
    }
    for (const [shared, custom] of placeCustoms.flatMap((entry) => Object.entries(entry.lines))) {
      expect(translateText(shared, "en"), shared).not.toMatch(/[А-Яа-яЁё]/);
      expect(translateText(custom, "en"), custom).not.toMatch(/[А-Яа-яЁё]/);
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

describe("what is told about Chile after the coup", () => {
  it("tells of the relatives of the disappeared in lives that lived through the coup", () => {
    const voice = countryContent.find((entry) => entry.country === "CL")!.milestones.find((row) => row.id === "cl-1977-names")!.voice;
    for (const city of ["cl-santiago", "cl-valparaiso", "cl-concepcion"]) for (const year of [1903, 1917, 1929, 1938]) {
      const text = play(generateSession(selection(city, year, `names-${year}`), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
      expect(text.includes(voice.lived), `${city}/${year}`).toBe(true);
    }
  });
});

describe("what is told about Argentina under the generals", () => {
  it("tells of the disappeared beside the coup in lives that lived through both", () => {
    const voice = countryContent.find((entry) => entry.country === "AR")!.milestones.find((row) => row.id === "ar-1977-mothers")!.voice;
    for (const city of ["ar-buenos-aires", "ar-cordoba", "ar-rosario"]) for (const year of [1903, 1917, 1929, 1938]) {
      const text = play(generateSession(selection(city, year, `mothers-${year}`), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
      expect(text.includes(voice.lived), `${city}/${year}`).toBe(true);
    }
  });
});

describe("what is told about the Philippines", () => {
  it("does not call the islands independent before July 1946 and tells of martial law in every city", () => {
    const milestones = countryContent.find((entry) => entry.country === "PH")!.milestones;
    const voice = (id: string) => milestones.find((row) => row.id === id)!.voice;
    for (const city of ["ph-manila", "ph-cebu", "ph-davao"]) for (const year of [1904, 1918, 1930, 1939]) {
      const text = play(generateSession(selection(city, year, `ph-law-${year}`), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
      expect(text.includes(voice("ph-1972-martial-law").lived), `${city}/${year}`).toBe(true);
    }
    expect(voice("ph-1935-commonwealth").lived).toMatch(/Ещё под Америкой/);
  });
  it("tells the end of the war by the city she lived in", () => {
    const told = (city: string) => play(generateSession(selection(city, 1922, "ph-1945"), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
    expect(told("ph-manila")).toMatch(/за Манилу бились целый месяц/);
    for (const city of ["ph-cebu", "ph-davao"]) {
      expect(told(city)).toMatch(/в город вошли американцы/);
      expect(told(city)).not.toMatch(/за Манилу бились/);
    }
  });
  it("never moves her to the United States as if it were the same country, and tells no American news as hers", () => {
    const world = loadWholeWorld();
    for (const year of [1920, 1930, 1939, 1946]) {
      expect(checkMove(world, "ph-cebu", "us-detroit", year).ok, String(year)).toBe(false);
      expect(plausibleDestinations(world, "ph-cebu", year === 1946 ? 1947 : year).map((place) => place.country).every((country) => country === "PH")).toBe(true);
    }
  });
  it("has wharves and ships where the shared lines have stations and trains", () => {
    for (const [shared, bySea] of Object.entries(seaPassageLines)) {
      expect(translateText(shared, "en"), shared).not.toMatch(/[А-Яа-яЁё]/);
      expect(translateText(bySea, "en"), bySea).not.toMatch(/[А-Яа-яЁё]/);
      expect(bySea).not.toMatch(/вокзал|в поездах|поезд /i);
    }
  });
});

describe("what is told about Nigeria", () => {
  const told = (city: string, year: number, seed = "ng-life") => play(generateSession(selection(city, year, seed), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
  it("offers the old town under its old name and never lets a woman be born in the capital that did not exist", () => {
    const option = worldRegionOptions().find((region) => region.id === "ng-suleja")!;
    expect(option.label).toBe("Абуджа, старый город");
    expect(translateText(option.label, "en")).toBe("Abuja, the old town");
    expect(worldRegionOptions().some((region) => region.id === "ng-abuja")).toBe(false);
    expect(validateSelection(selection("ng-abuja", 1930, "ng-no-capital")).length).toBeGreaterThan(0);
  });
  it("does not send anyone to the new Abuja before there was a city to live in", () => {
    const world = loadWholeWorld();
    for (const year of [1930, 1960, 1975, 1976, 1981]) for (const from of ["ng-lagos", "ng-ibadan", "ng-suleja"]) {
      expect(plausibleDestinations(world, from, year).some((place) => place.id === "ng-abuja"), `${from}/${year}`).toBe(false);
    }
  });
  it("preloads the new capital and preserves a late move there without merging the two cities", () => {
    const start = generateSession(selection("ng-suleja", 1940, "new-town-1"), packFor("ng-suleja"));
    expect(checkMove(world, "ng-lagos", "ng-abuja", 1982).ok).toBe(true);
    expect(historyPlaceIds(start, world)).toContain("ng-abuja");
    const ended = play(parseSave(serializeSave(start))!, "pathA");
    const saved = parseSave(serializeSave(ended))!;
    expect(saved.biography.residenceHistory.map(({ placeId, fromYear }) => [placeId, fromYear])).toEqual([
      ["ng-suleja", 1940], ["ng-lagos", 1962], ["ng-abuja", 1982]
    ]);
    expect(atlasRoute(saved).points.map((point) => point.placeId)).toEqual(["ng-suleja", "ng-lagos", "ng-abuja"]);
    expect(biographyIssues(saved)).toEqual([]);
    const alternative = play(start, "pathB");
    expect(alternative.biography.residenceHistory.some((place) => place.placeId === "ng-abuja")).toBe(false);
  });
  it("calls Nigeria independent only from October 1960 and tells the move of the capital everywhere", () => {
    const milestones = countryContent.find((entry) => entry.country === "NG")!.milestones;
    const voice = (id: string) => milestones.find((row) => row.id === id)!.voice;
    for (const city of ["ng-lagos", "ng-ibadan", "ng-suleja"]) {
      expect(told(city, 1920), city).toContain(voice("ng-1960-independence").lived);
      expect(told(city, 1930), city).toContain(voice("ng-1991-capital").lived);
    }
  });
  it("tells of the plague and of Ikeja only to those who lived in Lagos", () => {
    expect(told("ng-lagos", 1908)).toMatch(/началась чума/);
    for (const city of ["ng-ibadan", "ng-suleja"]) expect(told(city, 1908)).not.toMatch(/началась чума/);
  });
});

describe("what is told about Thailand", () => {
  const told = (city: string, year: number, seed = "th-life") => play(generateSession(selection(city, year, seed), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
  const voice = (id: string) => countryContent.find((entry) => entry.country === "TH")!.milestones.find((row) => row.id === id)!.voice;
  it("calls the country Siam until June 1939 and again after the war, and Thailand otherwise", () => {
    const world = loadWholeWorld();
    const name = (day: string) => worldNameAt(world, "th", day);
    expect([name("1939-06-23"), name("1939-06-24"), name("1945-09-07"), name("1949-05-11"), name("2020-12-31")]).toEqual(["Сиам", "Таиланд", "Сиам", "Таиланд", "Таиланд"]);
  });
  it("tells the sea of December 2004 once, by the place she lived in", () => {
    for (const year of [1910, 1920, 1930, 1939]) {
      const phuket = told("th-phuket", year);
      expect(phuket.includes(voice("th-2004-phuket").lived) && phuket.includes(voice("th-2004-south").lived), String(year)).toBe(false);
      for (const city of ["th-bangkok", "th-chiang-mai"]) expect(told(city, year)).not.toContain(voice("th-2004-phuket").lived);
    }
  });
  it("keeps the flood of 2011 and the spring of 2010 in Bangkok, and tells of October 1973 or 1976 everywhere", () => {
    for (const city of ["th-chiang-mai", "th-phuket"]) {
      expect(told(city, 1925)).not.toContain(voice("th-2011-flood").lived);
      expect(told(city, 1925)).not.toContain(voice("th-2010-bangkok").lived);
    }
    for (const city of ["th-bangkok", "th-chiang-mai", "th-phuket"]) {
      const text = told(city, 1925);
      expect(text.includes(voice("th-1973-october").lived) || text.includes(voice("th-1976-october").lived), city).toBe(true);
    }
  });
});

describe("what is told about Morocco", () => {
  const told = (city: string, year: number, seed = "ma-life") => play(generateSession(selection(city, year, seed), packFor(city)), "pathA").dialogue.transcript.map((row) => row.text).join("\n");
  const voice = (id: string) => countryContent.find((entry) => entry.country === "MA")!.milestones.find((row) => row.id === id)!.voice;
  it("is one country under one name before, during and after the protectorate", () => {
    const world = loadWholeWorld();
    for (const day of ["1905-01-01", "1912-03-30", "1940-01-01", "1956-03-02", "1957-08-20", "2020-12-31"]) expect(worldNameAt(world, "ma", day), day).toBe("Марокко");
  });
  it("tells what happened in one city only to a woman who lived there that year, and never tells 1965 twice", () => {
    const places: [string, number, string[]][] = [["ma-1952-december", 1952, ["ma-casablanca"]], ["ma-1965-march", 1965, ["ma-casablanca"]],
      ["ma-1981-june", 1981, ["ma-casablanca"]], ["ma-1984-january", 1984, ["ma-marrakech", "ma-rabat"]], ["ma-2003-may", 2003, ["ma-casablanca"]]];
    let heard = 0;
    for (const city of ["ma-casablanca", "ma-rabat", "ma-marrakech"]) for (let seed = 0; seed < 14; seed += 1) {
      const ended = play(generateSession(selection(city, 1900 + seed * 3, `ma-where-${seed}`), packFor(city)), seed % 2 ? "pathA" : "pathB");
      const text = ended.dialogue.transcript.map((row) => row.text).join("\n");
      for (const [id, year, where] of places) if (text.includes(voice(id).lived)) {
        heard += 1;
        // In the year of a move either address may be the right one.
        const homes = ended.biography.residenceHistory.filter((home, index, all) => home.fromYear <= year && (all[index + 1]?.fromYear ?? 9999) >= year).map((home) => home.placeId);
        expect(homes.some((home) => where.includes(home)), `${city}/${seed} ${id} ${homes.join()}`).toBe(true);
      }
      expect(text.includes(voice("ma-1965-march").lived) && text.includes(voice("ma-1965-emergency").lived), `${city}/${seed}`).toBe(false);
    }
    expect(heard).toBeGreaterThan(5);
  });
  it("tells every city of the exile of 1953 and of independence", () => {
    for (const city of ["ma-casablanca", "ma-rabat", "ma-marrakech"]) for (const year of [1910, 1930]) {
      const text = told(city, year);
      expect(text, `${city} ${year}`).toContain(voice("ma-1953-exile").lived);
      expect(text, `${city} ${year}`).toContain(voice("ma-1956-independence").lived);
    }
  });
});

describe("the Iranian revolution and the war", () => {
  it("keeps the war and ceasefire in separate years and does not give a foreign family these memories", () => {
    const ir = countryContent.find((country) => country.country === "IR")!;
    const war = ir.milestones.find((mark) => mark.id === "ir-1980-war")!.voice.lived;
    const peace = ir.milestones.find((mark) => mark.id === "ir-1988-ceasefire")!.voice.lived;
    let both = 0;
    for (const city of ["ir-tehran", "ir-isfahan", "ir-shiraz", "ma-rabat"]) for (const year of YEARS) {
      const session = play(generateSession(selection(city, year, "war-and-peace"), packFor(city)), "pathA");
      const lines = session.dialogue.transcript.map((row) => row.text).join("\n");
      if (city === "ma-rabat") {
        expect(lines).not.toContain(war);
        expect(lines).not.toContain(peace);
      } else if (lines.includes(war) && lines.includes(peace)) {
        expect(lines.indexOf(war)).toBeLessThan(lines.indexOf(peace));
        both++;
      }
    }
    expect(both).toBeGreaterThan(0);
  });
});

describe("Tomsk and Vladivostok", () => {
  it("uses family accounts of the war of 1904 for a child born in 1900, including in the Far East", () => {
    for (const city of ["ru-tomsk", "ru-vladivostok"]) {
      const session = generateSession(selection(city, 1900, "family-account"), packFor(city));
      const war = lifeMilestones(session).find((row) => row.definition.id === "ru-russo-japanese-war")!;
      expect(war.age).toBe(4);
      expect(war.definition.voice.heard).toContain("по рассказам");
      expect(war.definition.voice.heard + war.definition.voice.deeper).not.toMatch(/я родилась|далеко|я помню/i);
    }
  });

  it("uses the regional parent on the day of the change", () => {
    for (const [city, date, place] of [
      ["ru-tomsk", "1944-08-12", "ru-novosibirsk-oblast"],
      ["ru-tomsk", "1944-08-13", "ru-tomsk-oblast"],
      ["ru-vladivostok", "1938-10-19", "ru-far-eastern-krai"],
      ["ru-vladivostok", "1938-10-20", "ru-primorsky-krai"]
    ] as const) expect(historyChainAt(world, city, date)[1]).toBe(place);
  });

  it("requires a reviewed route in both directions during the intervention, and only for entry in the permit years", () => {
    const port = "ru-vladivostok";
    for (const year of [1918, 1920, 1922]) {
      expect(checkMove(world, port, "ru-tomsk", year, true).ok).toBe(false);
      expect(checkMove(world, "ru-tomsk", port, year, true).ok).toBe(false);
    }
    for (const year of [1945, 1952, 1971, 1991]) {
      expect(checkMove(world, "ru-tomsk", port, year, true).ok).toBe(false);
      expect(checkMove(world, port, "ru-tomsk", year).ok).toBe(true);
    }
    for (const year of [1923, 1951, 1992]) expect(checkMove(world, "ru-tomsk", port, year).ok).toBe(true);
  });
});
