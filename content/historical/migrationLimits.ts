/** Conservative limits of the authored travel model, not claims that historical migration was impossible. */
export const unreviewedMigrationWindows = [
  {
    country: "ES", fromYear: 1936, toYear: 1939,
    eventIds: ["es-1936-civil-war", "es-1939-dictatorship"],
    note: "Civil War front-line passages between the four cities are not reviewed. Do not generate a route through a front from a shared ES country code. Whole-year restriction matches residence precision."
  },
  {
    country: "JP", fromYear: 1944, toYear: 1951,
    eventIds: ["jp-1941-pacific-war", "jp-1945-allied-occupation", "jp-1952-occupation-ends"],
    note: "Late-war and occupation-era routes are not reviewed. A conservative authored-model window, not a historical ban on domestic travel. New choices move outside it; existing disclosed residences are preserved."
  },
  {
    country: "HU", fromYear: 1919, toYear: 1919,
    eventIds: ["hu-sze-1918-french-troops", "hu-deb-1919-occupied-city", "hu-bud-1919-romanian-troops-leave"],
    note: "All three cities were under foreign troops for part of the year, each behind its own line. Routes between them are not reviewed."
  },
  {
    country: "HU", fromYear: 1944, toYear: 1944,
    eventIds: ["hu-1944-german-occupation", "hu-1944-deportations"],
    note: "German occupation from March and the front from the autumn. No ordinary move for work or love is generated in this year."
  },
  {
    country: "AT", fromYear: 1944, toYear: 1955,
    eventIds: ["at-graz-1944-03-19-bombing", "at-1945-04-27-independence", "at-1955-10-26-neutrality"],
    note: "The last year of the war, then four zones with their own rules until October 1955. People did travel between them; the permits and dates are not reviewed, so new choices move outside this window."
  },
  {
    country: "PH", fromYear: 1941, toYear: 1945,
    eventIds: ["ph-colony-1941-attack", "ph-manila-1942-occupation", "ph-manila-1945-battle", "ph-cebu-1945-liberation", "ph-davao-1945-liberation"],
    note: "All three cities were under Japanese occupation until the spring of 1945 and lie on different islands. Wartime passages between them are not reviewed, so no move for work or love is generated in these years."
  }
] as const;

// Year-precision biographies cannot establish the date of a crossing during the intervention.
// Entry permits and postings are not generated. These are limits on fictional moves, not a ban on departures.
export const localMigrationWindows = [
  // The civilian Pacific passage is not reviewed for wartime travel. Do not assume a permit.
  { placeId: "us-honolulu", fromYear: 1941, toYear: 1945, entryOnly: false,
    eventIds: ["us-hi-martial", "us-hi-civil", "us-nat-1941-pearl-harbor-war"] },
  { placeId: "ru-vladivostok", fromYear: 1918, toYear: 1922, entryOnly: false,
    eventIds: ["ru-vladivostok-1918-landing", "ru-vladivostok-1922-port"] },
  { placeId: "ru-vladivostok", fromYear: 1945, toYear: 1945, entryOnly: true,
    eventIds: ["ru-vladivostok-1945-passes"] },
  { placeId: "ru-vladivostok", fromYear: 1952, toYear: 1991, entryOnly: true,
    eventIds: ["ru-vladivostok-1952-entry", "ru-vladivostok-1991-opening"] }
];
