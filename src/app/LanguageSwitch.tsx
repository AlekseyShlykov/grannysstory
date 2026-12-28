import { useEffect, useRef, useState } from "react";
import { useI18n, type Locale } from "../i18n";
import { languageDirection, languageNames, languageTag, locales, phrase } from "../i18n/languages";

export function LanguageSwitch() {
  const { locale, setLocale, pending, languageError } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = locale === "ru" ? "Язык" : phrase(locale, "Language");

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function option(code: Locale) {
    return (
      <button key={code} type="button" className={locale === code ? "active" : ""}
        lang={languageTag(code)} aria-label={languageNames[code]}
        aria-pressed={locale === code} title={languageNames[code]}
        onClick={() => { setLocale(code); if (open) close(); }}>
        <span className="language-code" dir="ltr">{code.toUpperCase()}</span>
        <span className="language-name" dir={languageDirection(code)}>{languageNames[code]}</span>
      </button>
    );
  }

  return (
    <div className="language-menu" ref={root} onKeyDown={event => {
      if (event.key === "Escape" && open) { event.preventDefault(); close(); }
    }}>
      <button type="button" className="language-trigger" ref={trigger}
        aria-controls="language-switch" aria-expanded={open}
        aria-label={`${label} · ${languageNames[locale]}`} onClick={() => setOpen(!open)}>
        {locale.toUpperCase()}
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <div id="language-switch" className={`language-switch${open ? " open" : ""}`} role="group" aria-label={label}>
        {locales.map(option)}
      </div>
      {pending && <span className="language-status" role="status">
        <bdi lang={languageTag(pending)} dir={languageDirection(pending)}>{phrase(pending, "Loading language…")}</bdi>
      </span>}
      {languageError && <span className="language-status" role="alert">{locale === "ru"
        ? "Не удалось загрузить язык. Проверьте подключение и попробуйте ещё раз."
        : phrase(locale, "Could not load this language. Check your connection and try again.")}</span>}
    </div>
  );
}
