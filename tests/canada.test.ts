import { beforeAll, describe, expect, it } from "vitest";
import { loadWholeWorld, packFor } from "./worldHelpers";
import { selection } from "./helpers";
import { worldManifest, packIdsFor } from "../src/data/worldStore";
import { historyChainAt, getLocation } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { contextsAt } from "../src/engine/world/contexts";
import { checkMove } from "../src/engine/world/migration";
import { biographyIssues, generateSession } from "../src/engine/biography";
import { worldRegionOptions } from "../src/engine/setup";
import { currentScene, chooseOption } from "../src/engine/dialogue";
import { atlasRoute, historicalBackdrop } from "../src/engine/atlas";
import { lifeMilestones } from "../src/engine/history/milestones";
import { parseSave, serializeSave } from "../src/engine/persistence";
import { timelineBackgrounds } from "../src/engine/lifeTimeline";
import { translateText } from "../src/i18n";

const cities = ["ca-montreal", "ca-toronto", "ca-vancouver"];
let world: ReturnType<typeof loadWholeWorld>;
beforeAll(() => { world = loadWholeWorld(); });

describe("Canada, 1900–2020", () => {
  it("uses the historical province and loads only the necessary packs", () => {
    const menu = worldRegionOptions().filter(region => region.countryId === "canada");
    expect(menu.map(region => region.id).sort()).toEqual(cities);
    for (const [city, province, lat, lon] of [
      ["ca-montreal", "ca-quebec", 45.51, -73.59],
      ["ca-toronto", "ca-ontario", 43.65, -79.38],
      ["ca-vancouver", "ca-bc", 49.25, -123.12]
    ] as const) {
      expect(worldManifest.coverage[city]?.readiness).toBe("supported");
      const location = getLocation(world, city)!;
      expect(location.coordinates?.lat).toBeCloseTo(lat, 1);
      expect(location.coordinates?.lon).toBeCloseTo(lon, 1);
      for (const year of [1900, 1931, 2020]) {
        expect(historyChainAt(world, city, year + "-01-01")).toEqual([city, province, "ca", "world"]);
      }
      expect(packIdsFor([city], 1900, 2020).filter(id => id.startsWith("ca")).sort()).toEqual(["ca", province, city].sort());
      const pack = world.packs.get(city)!;
      const national = new Set(world.packs.get("ca")!.events.map(e => e.title));
      expect(pack.events.every(e => e.scope === "municipal" && !national.has(e.title))).toBe(true);
      expect(pack.events.length).toBeGreaterThanOrEqual(15);
      expect(pack.contexts.length).toBeGreaterThanOrEqual(6);
      for (const [lo, hi] of [[1900,1919],[1920,1939],[1940,1959],[1960,1979],[1980,1999],[2000,2009],[2010,2020]] as const) {
        expect(pack.events.some(e => Number(e.start.slice(0, 4)) >= lo && Number(e.start.slice(0, 4)) <= hi)).toBe(true);
      }
    }
  });

  it("keeps local work, housing and provincial law separate across a move", () => {
    const all = cities.map(city => contextsAt(world, city, 1961, "housing").map(row => row.context.id));
    expect(new Set(all.map(ids => ids[0])).size).toBe(3);
    const born = (city: string) => generateSession(selection(city, 1910, "same-family-seed"), packFor(city));
    const histories = cities.map(city => relevantEvents(world, born(city).biography.residenceHistory,
      { birthYear: 1910, groups: ["women"] }, 1910, 2010));
    const ids = histories.map(items => items.map(e => e.event.id));
    expect(ids[0]).toContain("ca-quebec-french-1977");
    expect(ids[1]).toContain("ca-toronto-subway-1954");
    expect(ids[2]).toContain("ca-vancouver-expo-1986");
    expect(ids.filter(set => set.includes("ca-quebec-french-1977"))).toHaveLength(1);
    expect(histories.flat().filter(e => e.event.sensitive).every(e => !e.personalCandidate)).toBe(true);
    expect(checkMove(world, "ca-montreal", "ca-vancouver", 1961).ok).toBe(true);
    expect(checkMove(world, "ca-toronto", "us-new-york-city", 1961).ok).toBe(false);
    const moved = relevantEvents(world, [
      { placeId: "ca-montreal", fromYear: 1910, toYear: 1960 },
      { placeId: "ca-vancouver", fromYear: 1961, toYear: 2010 }
    ], { birthYear: 1910, groups: ["women"] }, 1910, 2010).map(e => e.event.id);
    expect(moved).toContain("ca-quebec-vote-1940");
    expect(moved).not.toContain("ca-quebec-french-1977");
    expect(moved).not.toContain("ca-vancouver-flight-1955");
    expect(moved).toContain("ca-vancouver-expo-1986");
  });

  it.each(cities)("generates and restores %s, including both paths to the atlas", city => {
    for (let year = 1900; year <= 1940; year++) {
      const start = selection(city, year, "canada-" + year);
      const session = generateSession(start, packFor(city));
      expect(biographyIssues(session)).toEqual([]);
      expect(generateSession(start, packFor(city)).biography).toEqual(session.biography);
      if (![1900, 1910, 1920, 1930, 1940].includes(year)) continue;
      for (const branch of ["pathA", "pathB"]) {
        let game = parseSave(serializeSave(session))!;
        for (let turn = 0; turn < 100 && game.screen !== "atlas"; turn++) {
          const options = currentScene(game).options;
          const option = options.find(o => o.id === "history-more") ?? options.find(o => o.id === branch) ?? options[turn % options.length]!;
          game = chooseOption(game, option.id);
        }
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

  it("retains the spoken national and local balance", () => {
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
