import { beforeAll, describe, expect, it } from "vitest";
import { loadWholeWorld, packFor } from "./worldHelpers";
import { selection } from "./helpers";
import { worldManifest, packIdsFor } from "../src/data/worldStore";
import { historyChainAt, getLocation } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { contextsAt } from "../src/engine/world/contexts";
import { checkMove } from "../src/engine/world/migration";
import { biographyIssues, commitBranch, generateSession } from "../src/engine/biography";
import { worldRegionOptions } from "../src/engine/setup";
import { currentScene, chooseOption } from "../src/engine/dialogue";
import { atlasRoute, historicalBackdrop } from "../src/engine/atlas";
import { lifeMilestones } from "../src/engine/history/milestones";
import { parseSave, serializeSave } from "../src/engine/persistence";
import { timelineBackgrounds } from "../src/engine/lifeTimeline";
import { translateText } from "../src/i18n";

const cities = ["nz-auckland", "nz-wellington", "nz-christchurch"];
let world: ReturnType<typeof loadWholeWorld>;
beforeAll(() => { world = loadWholeWorld(); });

describe("New Zealand, 1900–2020", () => {
  it("uses the historical regional councils and only exports verified material", () => {
    const menu = worldRegionOptions().filter(region => region.countryId === "new-zealand");
    expect(menu.map(region => region.id).sort()).toEqual([...cities].sort());
    for (const [city, region, early, lat, lon] of [
      ["nz-auckland", "nz-auckland-region", 1963, -36.849, 174.763],
      ["nz-wellington", "nz-wellington-region", 1980, -41.287, 174.776],
      ["nz-christchurch", "nz-canterbury-region", 1989, -43.533, 172.633]
    ] as const) {
      expect(worldManifest.coverage[city]?.readiness).toBe("supported");
      const location = getLocation(world, city)!;
      expect(location.coordinates?.lat).toBeCloseTo(lat);
      expect(location.coordinates?.lon).toBeCloseTo(lon);
      expect(historyChainAt(world, city, (early-1) + "-12-31")).toEqual([city, "nz", "world"]);
      const previous = early === 1989 ? [] : [region + "-early"];
      expect(historyChainAt(world, city, "1989-10-31")).toEqual([city, ...previous, "nz", "world"]);
      expect(historyChainAt(world, city, "1989-11-01")).toEqual([city, region, "nz", "world"]);
      expect(packIdsFor([city], 1900, 2020)).toEqual(expect.arrayContaining(["nz", city]));
      const local = world.packs.get(city)!;
      const national = new Set(world.packs.get("nz")!.events.map(e => e.title));
      expect(local.events.every(e => e.scope === "municipal" && !national.has(e.title))).toBe(true);
      expect(local.events.length).toBeGreaterThanOrEqual(10);
      expect(local.contexts.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("applies Canterbury events only after a move there and never presumes personal loss", () => {
    const all = cities.map(city => contextsAt(world, city, 1989, "housing").map(row => row.context.id));
    expect(new Set(all.map(ids => ids[0])).size).toBe(3);
    const histories = cities.map(city => relevantEvents(world,
      generateSession(selection(city, 1920, "same-family-seed"), packFor(city)).biography.residenceHistory,
      { birthYear: 1920, groups: ["women"] }, 1920, 2020));
    const ids = histories.map(items => items.map(e => e.event.id));
    expect(ids[0]).toContain("nz-auckland-bridge");
    expect(ids[1]).toContain("nz-wellington-te-papa");
    expect(ids[2]).toContain("nz-christchurch-february-quake");
    expect(ids.filter(set => set.includes("nz-canterbury-region-recovery"))).toHaveLength(1);
    expect(histories.flat().filter(e => e.event.sensitive).every(e => !e.personalCandidate)).toBe(true);
    expect(checkMove(world, "nz-wellington", "nz-christchurch", 1961).ok).toBe(true);
    expect(checkMove(world, "nz-auckland", "au-sydney", 1961).ok).toBe(false);
    const moved = relevantEvents(world, [
      { placeId: "nz-wellington", fromYear: 1920, toYear: 2010 },
      { placeId: "nz-christchurch", fromYear: 2011, toYear: 2020 }
    ], { birthYear: 1920, groups: ["women"] }, 1920, 2020).map(e => e.event.id);
    expect(moved).toContain("nz-wellington-station");
    expect(moved).not.toContain("nz-christchurch-september-quake");
    expect(moved).toContain("nz-christchurch-february-quake");
    expect(moved).toContain("nz-canterbury-region-safety");
    expect(moved).not.toContain("nz-wellington-pukeahu");
  });

  it("places undisclosed family and ordinary episodes at the new home, preserving disclosed facts", () => {
    const city = "nz-auckland";
    const pack = packFor(city);
    for (let i = 0; i < 160; i++) {
      const session = generateSession(selection(city, 1932, "relocation-" + i), pack);
      const { branches, relationship, lifeEvents } = session.biography;
      if (branches[0]?.type !== "migration" || relationship.hasOwnChildren) continue;
      const moved = commitBranch(session, "pathA");
      const stayed = commitBranch(session, "pathB");
      const destination = moved.biography.residenceHistory[1]!.placeId;
      expect(destination).not.toBe(city);
      for (const id of ["life:ordinary", "life:family-connection"]) {
        const original = lifeEvents.find(event => event.id === id)!;
        expect(original.year).toBeGreaterThan(branches[0].year);
        expect(original.placeId).toBe(city);
        expect(stayed.biography.lifeEvents.find(event => event.id === id)).toEqual(original);
        expect(moved.biography.lifeEvents.find(event => event.id === id)?.placeId).toBe(destination);
      }
      const disclosed = { ...session, biography: { ...session.biography,
        lifeEvents: lifeEvents.map(event => ({ ...event, known: true })) } };
      expect(commitBranch(disclosed, "pathA").biography.lifeEvents.slice(0, lifeEvents.length))
        .toEqual(disclosed.biography.lifeEvents);
      expect(parseSave(serializeSave(moved))?.biography).toEqual(moved.biography);
      return;
    }
    throw new Error("Missing childless migration fixture");
  });

  it.each(cities)("generates and restores %s, including both paths to the atlas", city => {
    for (let year = 1900; year <= 1940; year++) {
      const start = selection(city, year, "new-zealand-" + year);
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
