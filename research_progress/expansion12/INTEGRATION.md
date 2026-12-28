# Как выпустить страну (проверено на Австралии)

Всё делается в рабочей копии страны на ветке `research/<cc>`, перенесённой на свежий `origin/main`.

1. **Аудит исследования.** Номера страниц archive.org сверены со скрытыми листами из scandata.xml. Каждая первичная ссылка есть в журнале открытых страниц исследователя; выборочно сверить даты, числа и имена с текстом страниц. Просмотреть список событий: главное для жителей есть, мелочи не вытесняют его, национальное не повторяется в городах.
2. **Тексты** по `docs/COUNTRY_CONTENT_BRIEF.md`: `content/scenes/countries/<cc>.ts` и `src/i18n/en/<cc>.json`. Прочитать целиком. Затем `narrative_review: "verified"` у городов.
   Если закон страны делил людей на разные жизни, общий рассказ не должен молча выбирать одну из них. Механизм выбора на старте есть (`origins`, образец `content/scenes/countries/za-origins.ts`, D-046), но включать его для новой страны решает владелец.
   Важную веху, которую заглушают соседние громкие годы, можно пометить `insistent: true`.
3. **Подключение:** `content/scenes/countries/index.ts`; палитра имён в `content/scenes/names.ts` и перевод в `src/i18n/en/names.json`; `COUNTRY_IDS` в `src/engine/setup.ts`; `countries.<slug>` в `content/historical/archiveCatalog.json` (3 источника).
4. **Климат:** если страны нет в `mildWinterCountries`, а снежных зим нет, добавить. Для Нигерии, Таиланда и Филиппин общие строки про осень, весну и пальто уже заменяются (`tropicalLines` в `content/scenes/mildClimate.ts`).
5. **Данные.** Для полного набора из 12 стран команда `npm run data:world` выполняет валидацию, сборку и проверку сохранности исходных данных по `expansion12/baseline.json`. Старый запуск без флага `--expansion12` относится к отдельному журналу шести стран.
6. **Проверки:** запись в `RELEASED` в `tests/expansion12.test.ts`; `npx tsc --noEmit`; `npx vitest run --testTimeout=120000 --hookTimeout=60000`; `npm run test:research`; `npm run build:pages`. Сыграть и прочитать две-три жизни целиком (ранний и поздний год рождения), затем собрать все реплики из 246 жизней на город и поискать чужие детали: снег и времена года, вокзалы, переезды за границу; посмотреть, какая веха ни разу не прозвучала.
   Проверить также: годы, когда все города страны заняты войсками, внести в `content/historical/migrationLimits.ts` (иначе переезд некуда выбрать); фразы «в паспорте» и «по метрике» при рождении включаются только там, где они верны (`birthVoice.ts`); у чувствительных записей `eligibility: null`.
7. **Выпуск:** `CACHE` в `public/sw.js`, город в `public/llms.txt`, `lastmod` в `public/sitemap.xml`, `python3 scripts/research/coverage12.py --write`, `STATUS.md`, `COMPLETED.md`, `tasks.py`; коммит, rebase, `git push origin HEAD:main`; дождаться Pages и проверить `sw.js` на сайте.
