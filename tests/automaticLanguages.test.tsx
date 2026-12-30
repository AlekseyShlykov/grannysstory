import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../src/app/App";
import { I18nProvider, translateText, yearsLabel } from "../src/i18n";
import { automaticLocales, languageNames, languageTag, loadLanguage, machineNotice } from "../src/i18n/languages";
import * as languages from "../src/i18n/languages";
import phrases from "../src/i18n/phrases.json";
import { birthStatements } from "../content/scenes/birthVoice";
import type { WorldPack } from "../src/data/worldTypes";
import { content } from "../content/scenes/countries/ca";
import english from "../src/i18n/en/ca.json";
import { content as mxContent } from "../content/scenes/countries/mx";
import mxEnglish from "../src/i18n/en/mx.json";
import { content as beContent } from "../content/scenes/countries/be";
import beEnglish from "../src/i18n/en/be.json";
import { content as nlContent } from "../content/scenes/countries/nl";
import nlEnglish from "../src/i18n/en/nl.json";
import { usCities as usContent } from "../content/scenes/usCities";
import usEnglish from "../src/i18n/en/us.json";
import { content as nzContent } from "../content/scenes/countries/nz";
import nzEnglish from "../src/i18n/en/nz.json";

const examples = {
  fr: ["L’histoire de Mamie", "Espagne", "24 ans", "Où et quand"],
  es: ["La historia de la abuela", "España", "24 años", "¿Dónde y cuándo"],
  de: ["Omas Geschichte", "Spanien", "24 Jahre", "Wo und wann"],
  ja: ["おばあちゃんの物語", "スペイン", "24歳", "いつ、どこ"],
  zh: ["奶奶的故事", "西班牙", "24岁", "什么时候"],
  ar: ["حكاية جدّتي", "إسبانيا", "24 سنة", "أين ومتى"]
} as const;

describe("additional language editions", () => {
  it("lists all eight languages together without a notice and returns focus on Escape", () => {
    localStorage.setItem("babushka.locale", "ru");
    render(<I18nProvider><App /></I18nProvider>);
    const trigger = screen.getByRole("button", { name: /Язык · Русский/ });
    fireEvent.click(trigger);
    const group = screen.getByRole("group", { name: "Язык" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map(button => button.getAttribute("aria-label"))).toEqual([
      "Русский", "English", "Français", "Español", "Deutsch", "日本語", "简体中文", "العربية"
    ]);
    expect(group.children).toHaveLength(buttons.length);
    expect(screen.queryByText(/LLM/)).toBeNull();
    fireEvent.keyDown(group, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("keeps the previous edition if a language pack fails to load", async () => {
    localStorage.setItem("babushka.locale", "ru");
    vi.spyOn(languages, "languageReady").mockImplementation(locale => locale !== "zh");
    vi.spyOn(languages, "loadLanguage").mockRejectedValue(new Error("offline"));
    render(<I18nProvider><App /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: "简体中文" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось загрузить язык");
    expect(localStorage.getItem("babushka.locale")).toBe("ru");
    expect(document.documentElement.lang).toBe("ru");
  });

  it("does not apply an earlier request after the player switches back", async () => {
    let finish!: () => void;
    const delayed = new Promise<void>(resolve => { finish = resolve; });
    vi.spyOn(languages, "languageReady").mockImplementation(locale => locale !== "es");
    vi.spyOn(languages, "loadLanguage").mockReturnValue(delayed);
    render(<I18nProvider><App /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Español" }));
    expect(screen.getByRole("status")).toHaveTextContent("Cargando idioma");
    fireEvent.click(screen.getByRole("button", { name: "Русский" }));
    finish();
    await delayed;
    expect(screen.queryByRole("status")).toBeNull();
    expect(document.documentElement.lang).toBe("ru");
    expect(localStorage.getItem("babushka.locale")).toBe("ru");
  });

  it("ships matching dictionaries without broken model output or placeholder fragments", async () => {
    const packs = import.meta.glob<Record<string, string>>("../src/i18n/machine/*.json", { import: "default" });
    let baseline: Set<string> | undefined;
    for (const locale of automaticLocales) {
      const entries = await packs[`../src/i18n/machine/${locale}.json`]!();
      const keys = Object.keys(entries);
      baseline ??= new Set(keys);
      expect(keys.length).toBe(baseline.size);
      expect(keys.filter(key => !baseline!.has(key))).toEqual([]);
      expect(keys.filter(key => !entries[key]?.trim() || /[А-Яа-яЁё▁]|<unk>|[{}]/u.test(entries[key]!)).slice(0, 5)).toEqual([]);
    }
  }, 90000);

  it("preserves explicit years in Arabic narrative and historical entries", async () => {
    const { default: entries } = await import("../src/i18n/machine/ar.json");
    // Archive credits use the source label as their key. Decades can be written out in Arabic.
    const years = (line: string) => line.match(/(?<!\d)(?:18|19|20)\d{2}(?![\ds])/gu) ?? [];
    const altered = Object.entries(entries).filter(([english, arabic]) => {
      if (/[А-Яа-яЁё]/u.test(english)) return false;
      const translated = new Set(years(arabic));
      return years(english).some(year => !translated.has(year));
    });
    expect(altered).toEqual([]);
  });

  it("ignores an unknown language in storage", () => {
    localStorage.setItem("babushka.locale", "constructor");
    render(<I18nProvider><App /></I18nProvider>);
    expect(document.documentElement.lang).toBe("en");
  });

  it("uses Arabic age forms, including the dual, without changing year digits", () => {
    expect([0, 1, 2, 3, 10, 11, 100].map(age => yearsLabel(age, "ar"))).toEqual([
      "أقل من سنة", "سنة واحدة", "سنتان", "3 سنوات", "10 سنوات", "11 سنة", "100 سنة"
    ]);
    expect(translateText("1932–1940", "ar")).toBe("\u20661932–1940\u2069");
    expect(translateText("1932–1940", "en")).toBe("1932–1940");
    expect(translateText("В 1932 году тебе было 3 года.", "ar")).toBe("في عام 1932 كان عمركِ 3 سنوات.");
  });

  it("keeps every template variable in each translation", () => {
    const tokens = (s: string) => s.match(/\{\{?\w+\}?\}/gu)?.sort() ?? [];
    for (const [source, row] of Object.entries(phrases)) {
      expect(row).toHaveLength(automaticLocales.length);
      for (const line of row) expect(tokens(line), source).toEqual(tokens(source));
    }
  });

  it.each(automaticLocales)("switches to %s, remembers it and preserves the selected city and year", async locale => {
    const [title, country, age, question] = examples[locale];
    const view = render(<I18nProvider><App /></I18nProvider>);
    const region = screen.getByLabelText("Where was she born?");
    const year = screen.getByLabelText("What year?");
    fireEvent.change(region, { target: { value: "es-madrid" } });
    fireEvent.change(year, { target: { value: "1932" } });
    fireEvent.click(screen.getByRole("button", { name: languageNames[locale] }));
    await waitFor(() => expect(document.documentElement.lang).toBe(languageTag(locale)), { timeout: 15000 });
    expect(screen.getByRole("heading", { name: title })).toBeVisible();
    expect(document.title).toBe(title);
    expect(document.documentElement.dir).toBe(locale === "ar" ? "rtl" : "ltr");
    expect(region).toHaveValue("es-madrid");
    expect(year).toHaveValue("1932");
    expect(screen.getByRole("group", { name: country }).querySelectorAll("option")).toHaveLength(4);
    const notice = screen.getByText(machineNotice[locale]);
    expect(screen.getByRole("main")).toContainElement(notice);
    const actions = notice.nextElementSibling as HTMLElement;
    const startButtons = within(actions).getAllByRole("button");
    expect(startButtons).toHaveLength(2);
    for (const button of startButtons) expect(button).toHaveAccessibleDescription(machineNotice[locale]);
    expect(localStorage.getItem("babushka.locale")).toBe(locale);
    expect(yearsLabel(24, locale)).toBe(age);
    expect(translateText("Где и когда ты родилась?", locale)).toContain(question);
    view.unmount();
    render(<I18nProvider><App /></I18nProvider>);
    expect(screen.getByRole("heading", { name: title })).toBeVisible();
    expect(screen.getByText(machineNotice[locale])).toBeVisible();
    expect(document.documentElement.dir).toBe(locale === "ar" ? "rtl" : "ltr");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.queryByText(/LLM/)).toBeNull();
    expect(document.documentElement.dir).toBe("ltr");
  });

  it.each(automaticLocales)("translates the spoken story, optional text, memories and dates in %s", async locale => {
    await loadLanguage(locale);
    for (const birth of birthStatements) {
      const text = translateText(birth(1932, "в Калинине"), locale);
      expect(text).toContain("1932");
      expect(text).toContain(translateText("Калинин", locale));
      expect(text).not.toMatch(/[{}А-Яа-яЁё]|\b(I was|born|Dad|Mum|in my)\b/u);
    }
    const spoken = translateText("Мне тогда было 24 года.\n\nТогда не стало папы. Помню, как завесили зеркало и как я не понимала, куда мне теперь деть руки.", locale);
    expect(spoken).toContain("\n\n");
    expect(spoken).toContain("24");
    expect(spoken).not.toMatch(/[{}А-Яа-яЁё]|\b(years old|my dad|mirror)\b/u);
    const opening = "Видишь синюю чашку? Трещина на ней старше многих людей, которых я знала. Пить из неё давно нельзя, а выбросить жалко.";
    expect(translateText(opening, locale)).not.toMatch(/[А-Яа-яЁё]|\b(cup|people|drink)\b/u);
    const memory = "Я помню белую ложку с синей точкой. Если давали другую, я отворачивалась от еды.";
    const reply = birthStatements[0]!(1932, "в Калинине") + " Что помню сама, то помню странно. " + memory;
    expect(translateText(reply, locale)).toContain(translateText(memory, locale));
    expect(translateText("Муниципальное метро Киото открылось участком Китаодзи–Киото.", locale)).not.toMatch(/[А-Яа-яЁё]|Kyoto Municipal Subway/u);
    expect(translateText("Польша стала членом НАТО.", locale)).not.toMatch(/[А-Яа-яЁё]|\b(Poland|became)\b/u);
  });

  it.each([
    { code: "ca", story: content, translation: english, cities: ["в Монреале", "в Ванкувере", "в Торонто"] },
    { code: "mx", story: mxContent, translation: mxEnglish, cities: ["в Мехико","в Гвадалахаре","в Монтеррее"] },
    { code: "be", story: beContent, translation: beEnglish, cities: ["в Брюсселе","в Антверпене","в Генте"] },
    { code: "nl", story: nlContent, translation: nlEnglish, cities: ["в Амстердаме","в Роттердаме","в Утрехте"] },
    { code: "us", story: usContent, translation: usEnglish, cities: ["в Гонолулу","в Новом Орлеане","в Лос-Анджелесе","в Сиэтле","в Денвере","в Лас-Вегасе","в Далласе","в Майами","в долине Лас-Вегас"] },
    { code: "nz", story: nzContent, translation: nzEnglish, cities: ["в Окленде", "в Веллингтоне", "в Крайстчерче"] }
  ])("translates the $code story, archive and menu in each automatic edition", async ({code, story, translation, cities}) => {
    const lines = new Set<string>(Object.values(translation.exact));
    const packs = import.meta.glob<WorldPack>(
      ["../public/data/world/packs/ca.json", "../public/data/world/packs/ca-*.json",
        "../public/data/world/packs/mx.json", "../public/data/world/packs/mx-*.json",
        "../public/data/world/packs/be.json", "../public/data/world/packs/be-*.json",
        "../public/data/world/packs/nl.json", "../public/data/world/packs/nl-*.json",
        "../public/data/world/packs/us.json", "../public/data/world/packs/us-*.json",
        "../public/data/world/packs/nz.json", "../public/data/world/packs/nz-*.json"],
      { eager: true, import: "default" }
    );
    const local = Object.values(packs).filter(p => p.locationId === code || p.locationId.startsWith(code + "-"));
    expect(local.length).toBeGreaterThanOrEqual(7);
    for (const pack of local) {
      for (const item of Object.values(pack.translations ?? {})) lines.add(item);
    }
    expect(lines.size).toBeGreaterThan(code === 'ca' ? 400 : 275);
    for (const locale of automaticLocales) {
      await loadLanguage(locale);
      expect([...lines].filter(line => !languages.localizedLine(locale, line)), locale).toEqual([]);
      if (code === "nz") {
        // The game can prepend a personal memory or append her age to a job vignette.
        const job = "В Окленде меня взяли в переплётную мастерскую. Первое время я складывала листы, а глазами всё пыталась прочесть, чем кончится.";
        const translated = translateText(job, locale);
        const extended = translateText(job + " Мне тогда было 18 лет.", locale);
        expect(extended).toContain(translated);
        expect(extended).toContain("18");
        expect(translateText("Забота не обязана быть безотказной. Я это поняла поздно, зато на всю жизнь.", locale)).not.toContain("Caring");
      }
      for (const place of cities) {
        for (const statement of birthStatements) {
          const birth = translateText(statement(1932, place), locale);
          expect(birth).toContain("1932");
          expect(birth).not.toMatch(/[А-Яа-яЁё]|でで|在在/);
        }
      }
      for (const narrative of Object.values(story.regionNarratives)) {
        const line = translateText(narrative.openingText, locale);
        expect(line).not.toMatch(/[А-Яа-яЁё]/);
        expect(line).not.toEqual(translateText(narrative.openingText, "en"));
        expect(translateText(`Родилась ${cities[0]}, в 1932 году. ` + narrative.openingText, locale)).toContain(line);
      }
    }
  });
});
