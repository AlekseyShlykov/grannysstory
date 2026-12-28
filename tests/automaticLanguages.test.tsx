import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../src/app/App";
import { I18nProvider, translateText, yearsLabel } from "../src/i18n";
import { automaticLocales, languageNames, languageTag, loadLanguage, machineNotice } from "../src/i18n/languages";
import * as languages from "../src/i18n/languages";
import phrases from "../src/i18n/phrases.json";
import { birthStatements } from "../content/scenes/birthVoice";

const examples = {
  fr: ["L’histoire de Mamie", "Espagne", "24 ans", "Où et quand"],
  es: ["La historia de la abuela", "España", "24 años", "¿Dónde y cuándo"],
  de: ["Omas Geschichte", "Spanien", "24 Jahre", "Wo und wann"],
  ja: ["おばあちゃんの物語", "スペイン", "24歳", "いつ、どこ"],
  zh: ["奶奶的故事", "西班牙", "24岁", "什么时候"]
} as const;

describe("additional language editions", () => {
  it("lists all seven languages together without a notice and returns focus on Escape", () => {
    localStorage.setItem("babushka.locale", "ru");
    render(<I18nProvider><App /></I18nProvider>);
    const trigger = screen.getByRole("button", { name: /Язык · Русский/ });
    fireEvent.click(trigger);
    const group = screen.getByRole("group", { name: "Язык" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map(button => button.getAttribute("aria-label"))).toEqual([
      "Русский", "English", "Français", "Español", "Deutsch", "日本語", "简体中文"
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

  it("ignores an unknown language in storage", () => {
    localStorage.setItem("babushka.locale", "constructor");
    render(<I18nProvider><App /></I18nProvider>);
    expect(document.documentElement.lang).toBe("en");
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
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.queryByText(/LLM/)).toBeNull();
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
});
