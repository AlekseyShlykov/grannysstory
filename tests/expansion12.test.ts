import { describe, expect, it } from "vitest";
import type { WorldData, WorldEvent, WorldLocation } from "../src/data/worldTypes";
import { historyChainAt, sovereignAt } from "../src/engine/world/geography";
import { relevantEvents } from "../src/engine/world/events";
import { loadWholeWorld } from "./worldHelpers";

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
  const world = worldWithColony();

  it("keeps the ruling state as sovereign but does not pass its domestic history down", () => {
    expect(sovereignAt(world, "test-port", "1948-06-01")).toBe("gb");
    expect(historyChainAt(world, "test-port", "1948-06-01")).toEqual(["test-port", "test-colony", "world"]);
    expect(historyChainAt(world, "test-port", "1970-06-01")).toEqual(["test-port", "test-state", "world"]);
  });

  it("tells a colonial town's own events, never British domestic ones", () => {
    const reached = relevantEvents(world, [{ placeId: "test-port", fromYear: 1900, toYear: 2000 }], { birthYear: 1900, groups: [] }, 1900, 2000)
      .map((item) => item.event);
    expect(reached.map((event) => event.id)).toContain("test-colony-event");
    expect(reached.filter((event) => event.locationIds.includes("gb"))).toEqual([]);
    expect(world.packs.get("gb")!.events.length).toBeGreaterThan(0);
  });
});
