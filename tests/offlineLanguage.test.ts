import { afterEach, expect, it, vi } from "vitest";
import { loadLanguage } from "../src/i18n/languages";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("caches only the selected dictionary if the first worker takes control after the language switch", async () => {
  const worker = Object.assign(new EventTarget(), { controller: null as object | null });
  const fetch = vi.fn().mockResolvedValue(undefined);
  const french = new URL("assets/fr-HaSh.js", document.baseURI).href;
  vi.stubEnv("PROD", true);
  vi.stubEnv("BASE_URL", "./");
  vi.stubGlobal("navigator", { serviceWorker: worker });
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("performance", { now: performance.now.bind(performance), getEntriesByType: () => [
    { name: "https://example.org/assets/fr-unrelated.js" },
    { name: new URL("assets/de-test.js", document.baseURI).href },
    { name: french }
  ] });
  await loadLanguage("fr");
  expect(fetch).not.toHaveBeenCalled();
  worker.controller = {};
  worker.dispatchEvent(new Event("controllerchange"));
  worker.dispatchEvent(new Event("controllerchange"));
  await loadLanguage("de");
  expect(fetch).toHaveBeenCalledExactlyOnceWith(french, { cache: "force-cache" });
});
