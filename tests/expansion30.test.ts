import { beforeAll, describe, expect, it } from "vitest";
import { loadWholeWorld, packFor, playToEnd } from "./worldHelpers";
import { selection } from "./helpers";
import { packIdsFor, worldManifest } from "../src/data/worldStore";
import { historyChainAt, getLocation, worldNameAt } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { checkMove } from "../src/engine/world/migration";
import { biographyIssues, generateSession } from "../src/engine/biography";
import { worldRegionOptions } from "../src/engine/setup";
import { atlasRoute, historicalBackdrop } from "../src/engine/atlas";
import { lifeMilestones } from "../src/engine/history/milestones";
import { parseSave, serializeSave } from "../src/engine/persistence";
import { timelineBackgrounds } from "../src/engine/lifeTimeline";
import { translateText } from "../src/i18n";
import { countryContent } from "../content/scenes/countries";
import { usCities } from "../content/scenes/usCities";
import { hasMildWinters } from "../src/engine/sharedLines";

const releases = [
  {
    code: "us", country: "united-states", day: "1959-08-21", previous: "1959-08-20",
    places: [
      ["us-honolulu", "us-hi", "us-hi", 21.30694, -157.85833, "us-honolulu-tower"],
      ["us-new-orleans", "us-la", "us-la", 29.95465, -90.07507, "us-new-orleans-band"],
      ["us-los-angeles", "us-ca", "us-ca", 34.05223, -118.24368, "us-los-angeles-games"],
      ["us-seattle", "us-wa", "us-wa", 47.60621, -122.33207, "us-seattle-fair"],
      ["us-denver", "us-co", "us-co", 39.73915, -104.9847, "us-denver-library"],
      ["us-las-vegas", "us-nv", "us-nv", 36.17497, -115.13722, "us-las-vegas-lights"],
      ["us-dallas", "us-tx", "us-tx", 32.78306, -96.80667, "us-dallas-fair"],
      ["us-miami", "us-fl", "us-fl", 25.77427, -80.19366, "us-miami-metro"]
    ]
  },
  {
    code: "nl", country: "netherlands", day: "1954-01-01", previous: "1953-12-31",
    places: [
      ["nl-amsterdam", "nl-north-holland", "nl-north-holland", 52.374, 4.89, "nl-amsterdam-games"],
      ["nl-rotterdam", "nl-south-holland", "nl-south-holland", 51.922, 4.479, "nl-rotterdam-shops"],
      ["nl-utrecht", "nl-utrecht-province", "nl-utrecht-province", 52.091, 5.122, "nl-utrecht-tram"]
    ]
  },
  {
    code: "be", country: "belgium", day: "1989-01-01", previous: "1988-12-31",
    places: [
      ["be-brussels", "be-brabant", "be-brussels-capital", 50.85, 4.349, "be-brussels-metro"],
      ["be-antwerp", "be-antwerp-province", "be-antwerp-province", 51.22, 4.4, "be-antwerp-shipping"],
      ["be-ghent", "be-east-flanders", "be-east-flanders", 51.05, 3.717, "be-ghent-closure"]
    ]
  },
  {
    code: "mx", country: "mexico", day: "2016-01-30", previous: "2016-01-29",
    places: [
      ["mx-mexico-city", "mx-federal-district", "mx-capital", 19.428, -99.128, "mx-mexico-city-metro"],
      ["mx-guadalajara", "mx-jalisco", "mx-jalisco", 20.677, -103.347, "mx-guadalajara-terminal"],
      ["mx-monterrey", "mx-nuevo-leon", "mx-nuevo-leon", 25.67507, -100.31847, "mx-monterrey-closure"]
    ]
  }
] as const;
let world: ReturnType<typeof loadWholeWorld>;
beforeAll(() => { world = loadWholeWorld(); });

for (const { code, country, places, previous, day } of releases) describe(country, () => {
  const cities = places.map(([id]) => id);

  it("uses the dated administrative chain without moving the player", () => {
    const menu = worldRegionOptions().filter(region => region.countryId === country);
    const existing = code === "us" ? ["us-chicago", "us-detroit", "us-new-york-city"] : [];
    expect(menu.map(region => region.id).sort()).toEqual([...existing, ...cities].sort());
    for (const [city, old, current, lat, lon] of places) {
      expect(worldManifest.coverage[city]?.readiness).toBe("supported");
      const location = getLocation(world, city)!;
      expect(location.coordinates?.lat).toBeCloseTo(lat, 3);
      expect(location.coordinates?.lon).toBeCloseTo(lon, 3);
      expect(historyChainAt(world, city, previous)).toEqual([city, ...(old ? [old] : []), code, "world"]);
      expect(historyChainAt(world, city, day)).toEqual([city, ...(current ? [current] : []), code, "world"]);
      expect(packIdsFor([city], 1900, 2020)).toEqual(expect.arrayContaining([code, city]));
      expect(checkMove(world, city, "nz-auckland", 1961).ok).toBe(false);
      for (const other of cities) if (other !== city) expect(checkMove(world, city, other, 1961).ok).toBe(true);
    }
  });

  it("keeps local records and work distinct for the same birth year and seed", () => {
    const localIds = places.map(p => p[5]);
    const written = code === "us" ? { ...usCities, milestones: [] } : countryContent.find(item => item.country === code.toUpperCase())!;
    const national = new Set(world.packs.get(code)!.events.map(e => e.title));
    for (const [city, , , , , eventId] of places) {
      const session = generateSession(selection(city, 1900, "same-family-seed"), packFor(city));
      const history = relevantEvents(world, session.biography.residenceHistory, { birthYear: 1900, groups: ["women"] }, 1900, 2000);
      expect(history.map(e => e.event.id).filter(k => localIds.some(id => id === k))).toEqual([eventId]);
      expect(history.filter(e => e.event.sensitive).every(e => !e.personalCandidate)).toBe(true);
      const local = world.packs.get(city)!;
      expect(local.events.every(e => e.scope === "municipal" && !national.has(e.title))).toBe(true);
      expect(local.contexts.length).toBeGreaterThanOrEqual(4);
      expect(written.occupations.some(job => job.placeIds?.length === 1 && job.placeIds[0] === city)).toBe(true);
      const ids = new Set([...local.events, ...world.packs.get(code)!.events].map(e => e.id));
      for (const key of Object.keys(written.historicalVoice ?? {})) {
        if (key.startsWith(city + "-")) expect(ids.has(key), key).toBe(true);
      }
      for (const item of written.milestones) for (const key of item.eventIds) expect(ids.has(key), key).toBe(true);
    }
  });

  it.each(cities)("generates and restores %s including both paths to the atlas", city => {
    for (let year = 1900; year <= 1940; year++) {
      const start = selection(city, year, country + "-" + year);
      const session = generateSession(start, packFor(city));
      expect(biographyIssues(session)).toEqual([]);
      expect(generateSession(start, packFor(city)).biography).toEqual(session.biography);
      if (year % 10 !== 0 && !(city === "us-honolulu" && year >= 1914 && year <= 1926)) continue;
      for (const branch of ["pathA", "pathB"] as const) {
        const game = playToEnd(parseSave(serializeSave(session))!, branch);
        expect(game.screen).toBe("atlas");
        expect(biographyIssues(game)).toEqual([]);
        expect(parseSave(serializeSave(game))?.biography).toEqual(game.biography);
        expect(lifeMilestones(game).length).toBeGreaterThanOrEqual(8);
        expect(historicalBackdrop(game).every(e => e.year >= year && e.year <= start.conversationYear)).toBe(true);
        expect(atlasRoute(game).points.map(p => p.placeId)).toEqual(game.biography.residenceHistory.map(p => p.placeId));
        const lines = game.dialogue.transcript.map(row => row.text);
        expect(lines.join(" ")).not.toMatch(/колхоз|комсомол|я голосовала за|мой (сын|муж|отец) (погиб|воевал)/i);
        expect(lines.map(line => translateText(line, "en")).filter(line => /[А-Яа-яЁё]/.test(line))).toEqual([]);
      }
    }
  }, 60000);

  it("keeps about one local record for every nine national ones", () => {
    let local = 0, total = 0;
    for (const city of cities) for (let year = 1900; year <= 1940; year += 2) {
      const session = generateSession(selection(city, year, "mix-" + year), packFor(city));
      for (const item of timelineBackgrounds(session).values()) {
        for (const entry of [item, item.companion]) if (entry) {
          if (entry.scope === "local") local++;
          total++;
        }
      }
    }
    expect(total).toBeGreaterThan(300);
    expect(local / total).toBeGreaterThan(0.06);
    expect(local / total).toBeLessThan(0.14);
  });
});

describe("US territories and domestic travel", () => {
  it("uses the historical names without adding a residence", () => {
    expect(worldNameAt(world, "us-hi", "1900-06-13")).toBe("Гавайи");
    expect(worldNameAt(world, "us-hi", "1900-06-14")).toBe("Территория Гавайи");
    expect(worldNameAt(world, "us-hi", "1959-08-20")).toBe("Территория Гавайи");
    expect(worldNameAt(world, "us-hi", "1959-08-21")).toBe("штат Гавайи");
    expect(worldNameAt(world, "us-las-vegas", "1905-05-14")).toBe("долина Лас-Вегас");
    expect(worldNameAt(world, "us-las-vegas", "1905-05-15")).toBe("Лас-Вегас");
    const start = generateSession(selection("us-las-vegas", 1904, "valley"), packFor("us-las-vegas"));
    expect(start.biography.lifeEvents.find(event => event.id === "life:birth")?.title).toBe("Родилась в долине Лас-Вегас");
  });

  it("keeps the island passage out of wartime moves and leaves mainland journeys available", () => {
    for (const year of [1940, 1941, 1944, 1945, 1946]) {
      const open = year < 1941 || year > 1945;
      expect(checkMove(world, "us-honolulu", "us-los-angeles", year).ok).toBe(open);
      expect(checkMove(world, "us-seattle", "us-honolulu", year).ok).toBe(open);
      expect(checkMove(world, "us-seattle", "us-denver", year).ok).toBe(true);
    }
    expect(hasMildWinters("US", "us-honolulu")).toBe(true);
    expect(hasMildWinters("US", "us-miami")).toBe(true);
    expect(hasMildWinters("US", "us-denver")).toBe(false);
    expect(hasMildWinters("US", "us-chicago")).toBe(false);
  });
});
