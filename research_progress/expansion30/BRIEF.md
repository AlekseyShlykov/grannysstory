# Granny's Story — Historical Expansion: Mexico, Canada, Belgium, Netherlands, New Zealand, Hawaii, Kenya, Uganda, Ireland, Switzerland

You are working on the existing Granny's Story game, an interactive narrative experience about an elderly woman remembering her life in the context of real historical events.

Your task is to research, verify, implement, and integrate historical datasets for **9 countries and the US state of Hawaii, covering 30 locations**.

This is a full research and implementation task, not just a planning assignment.

## CORE REQUIREMENTS

1. Historical period: **1900–2020 inclusive**.
2. At least **55% of verified historical event records** must be supported by genuine primary archival evidence. Target 70%.
3. Prioritize authentic local history over large quantities of generic national events.
4. Research ordinary people's lives, not only politics and wars.
5. Integrate all new historical data into the existing biography, migration, dialogue, and timeline systems.
6. Reuse existing infrastructure, avoid duplicate records, and preserve verified historical information.
7. Make the task safely resumable across Codex sessions and usage-limit resets.
8. Do not fabricate events, citations, statistics, or historical details.

**One hundred genuine city-specific events with reliable evidence are more valuable than one thousand generic national events duplicated across cities.**

---

# PART I — UNDERSTAND THE EXISTING PROJECT

## 1. Repository inspection

Before changing anything, read:

- `AGENTS.md`
- `PROJECT.md`
- `DIALOGUE_BIBLE.md`
- Existing historical research documentation
- Source and location registries
- Historical event datasets
- Everyday-life context datasets
- Existing research and extraction scripts

Inspect the implementation of:

- Biography generation
- Historical event selection
- National, regional, and local inheritance
- Migration and changes of residence
- Dialogue generation
- Memory and regret systems
- Final life timeline and map
- Offline-first data loading
- SQLite and JSON exports
- Existing automated tests

Preserve the current architecture and all verified data.

Do not create a second historical engine.

### Existing locations

Some requested locations may already exist, particularly in Canada and Ireland.

For every requested location:

1. Check whether it already exists.
2. Evaluate its current data coverage.
3. Identify missing decades and archival evidence.
4. Extend or improve the existing dataset.
5. Deduplicate events and sources.
6. Preserve stable IDs and saved-game compatibility.

Do not mark a city complete simply because its name is available in the location selector.

---

# PART II — NEW COUNTRIES AND LOCATIONS

## 2. Mexico

Add:

- Mexico City (Ciudad de México)
- Guadalajara, Jalisco
- Monterrey, Nuevo León

### National history

Research:

- Porfiriato
- Mexican Revolution
- Constitution of 1917
- Agrarian reforms
- Industrialization
- PRI political dominance
- Urbanization
- Migration to the United States
- Economic crises
- Democratization
- Education
- Women's rights and family life

### Local history

**Mexico City**
- Mexican Revolution and its effects on the capital
- Urban expansion
- Public transportation
- 1985 earthquake
- Housing and migration
- Employment and cultural institutions

**Guadalajara**
- Regional industry and trade
- Education
- Urban expansion
- Cultural and religious life
- Manufacturing and technology sectors

**Monterrey**
- Steel and manufacturing industries
- Industrial labor
- Economic development
- Migration
- Business and educational institutions

### Research sources

Investigate:

- Archivo General de la Nación
- Hemeroteca Nacional de México
- Biblioteca Nacional de México
- INEGI historical statistics
- State archives of Jalisco and Nuevo León
- Municipal archival collections
- Historical newspapers

Search in Spanish and preserve original source titles.

---

## 3. Canada

Add or improve:

- Montreal, Quebec
- Toronto, Ontario
- Vancouver, British Columbia

### National history

Research:

- World War I and World War II
- Great Depression
- Immigration
- Industrialization
- Indigenous peoples and government policies
- Women's rights
- Public healthcare
- Changes in education
- Postwar urbanization
- Multiculturalism
- Economic and demographic transformation

### Local history

**Montreal**
- French- and English-speaking communities
- Industrialization
- Quiet Revolution
- Language policy
- Immigration
- Urban development
- Employment and housing

**Toronto**
- Manufacturing and finance
- Immigration
- Neighborhood change
- Public transportation
- Housing
- Cultural and demographic transformation

**Vancouver**
- Pacific trade
- Immigration from Asia
- Port development
- Housing
- Regional economy
- Indigenous history
- Urban expansion

### Research sources

- Library and Archives Canada
- Bibliothèque et Archives nationales du Québec
- Archives de Montréal
- City of Toronto Archives
- City of Vancouver Archives
- Provincial archives
- Statistics Canada historical publications
- Historical newspaper collections

Search in both French and English.

Do not apply Quebec's specific language and political history uniformly to all Canadian cities.

---

## 4. Belgium

Add:

- Brussels
- Antwerp
- Ghent

### National history

Research:

- World War I
- German occupation
- Interwar Belgium
- World War II
- Postwar reconstruction
- Industrial decline
- Social welfare development
- Flemish and Francophone language politics
- Federalization
- European integration
- Migration
- Women's changing rights and opportunities

### Local history

**Brussels**
- Capital city development
- Government and European institutions
- Urban redevelopment
- Migration
- Housing and neighborhoods
- Multilingual urban life

**Antwerp**
- Port and maritime trade
- Diamond industry
- Wartime occupation
- Industrial and commercial development
- Migration

**Ghent**
- Textile industry
- Labor movements
- Education
- University history
- Industrial decline and transformation

### Research sources

Investigate:

- State Archives of Belgium
- KBR, Royal Library of Belgium
- BelgicaPress
- Brussels municipal archives
- Antwerp City Archives
- Ghent City Archives
- Regional statistical offices
- Historical newspapers

Search in Dutch and French, and in German where relevant.

Model Belgium's changing political and linguistic arrangements accurately.

---

## 5. Netherlands

Add:

- Amsterdam
- Rotterdam
- Utrecht

### National history

Research:

- World War I neutrality
- Interwar society
- World War II occupation
- Holocaust
- Postwar reconstruction
- Indonesian decolonization
- Migration
- Social housing
- Welfare state
- Women's rights
- Urbanization
- Economic and social change

### Local history

**Amsterdam**
- Port and commerce
- Working-class districts
- Wartime occupation and persecution
- Housing
- Cultural life
- Migration
- Urban redevelopment

**Rotterdam**
- Port industries
- 1940 bombing
- Postwar reconstruction
- Labor migration
- Architecture
- Transport and trade

**Utrecht**
- Railway development
- Education
- University and student life
- Residential expansion
- Regional economy
- Public transport

### Research sources

Investigate:

- Nationaal Archief
- Delpher historical newspapers
- Stadsarchief Amsterdam
- Stadsarchief Rotterdam
- Het Utrechts Archief
- CBS historical statistics
- Regional and university archives

Search primarily in Dutch.

---

## 6. New Zealand

Add:

- Auckland
- Wellington
- Christchurch

### National history

Research:

- British colonial legacy
- Māori communities and rights
- Treaty of Waitangi and twentieth-century developments
- World War I and World War II
- Great Depression
- Social welfare policies
- Urbanization
- Immigration
- Economic reforms
- Women's employment
- Education and family life

### Local history

**Auckland**
- Port economy
- Migration
- Manufacturing
- Suburban growth
- Housing
- Transport
- Māori and Pacific communities

**Wellington**
- Government and public administration
- Port development
- Cultural institutions
- Urban housing
- Employment and transport

**Christchurch**
- Agriculture-related commerce
- Manufacturing
- Education
- Urban development
- Canterbury earthquakes of 2010–2011
- Reconstruction

### Research sources

- Archives New Zealand
- National Library of New Zealand
- Papers Past historical newspapers
- Auckland Council Archives
- Wellington City Archives
- Christchurch City Council Archives
- Stats NZ historical publications
- Regional museums and research libraries

Use Māori-language sources where relevant.

Represent Māori experiences and historical legal conditions accurately without treating Māori communities as culturally uniform.

---

## 7. Hawaii, United States

Add Hawaii as a supported US state/region.

Locations:

- Honolulu, Oʻahu
- Hilo, Hawaiʻi Island
- Lahaina, Maui

Do not create Hawaii as an independent modern country in the location registry.

Correctly represent historical sovereignty and changes in political status.

### Historical context

Research:

- Overthrow of the Hawaiian Kingdom and the historical aftermath
- Annexation by the United States
- US territorial period
- Plantation economy
- Migration from Asia and elsewhere
- Indigenous Hawaiian cultural and political history
- World War II
- Attack on Pearl Harbor
- Hawaii statehood in 1959
- Tourism development
- Housing and land-use change
- Economic and cultural transformation

### Local history

**Honolulu**
- Territorial government
- Pearl Harbor and wartime experiences
- Trade and port economy
- Urbanization
- Tourism
- Education and migration

**Hilo**
- Plantation and agricultural economy
- Tsunamis and natural disasters
- Local commerce
- Regional infrastructure
- Community development

**Lahaina**
- Historical Hawaiian capital
- Whaling-era legacy
- Plantation economy
- Local maritime history
- Tourism
- Community transformation through 2020

### Research sources

Investigate:

- Hawaiʻi State Archives
- Hawaiian Historical Society
- University of Hawaiʻi collections
- Hawaiian-language historical newspapers
- US National Archives
- US Census historical publications
- Local municipal and county archives
- Hawaiian cultural heritage collections

**Do not include the 2023 Lahaina wildfire. The dataset ends in 2020.**

Use accurate Hawaiian place names and diacritics where supported.

---

## 8. Kenya

Add:

- Nairobi
- Mombasa
- Kisumu

### National history

Research:

- British colonial rule
- Railway and colonial economic development
- Land dispossession
- Independence movements
- Mau Mau uprising and Emergency
- Kenyan independence in 1963
- Post-independence political changes
- Agricultural and industrial development
- Education
- Urban migration
- Women's social and economic opportunities

### Local history

**Nairobi**
- Railway origins
- Colonial urban planning
- Segregation and housing
- Independence-era developments
- Industry and service economy
- Migration and urbanization

**Mombasa**
- Indian Ocean trade
- Port economy
- Swahili culture
- Colonial developments
- Tourism and regional migration

**Kisumu**
- Lake Victoria trade
- Railway and transport
- Regional agriculture
- Fishing
- Education
- Local social and economic change

### Research sources

Investigate:

- Kenya National Archives
- National Museums of Kenya collections
- Kenya National Library Service
- Kenya National Bureau of Statistics
- British colonial records
- University archives
- Regional historical newspapers

Search in English and Swahili, including other relevant regional languages when sources exist.

Account for colonial archival bias.

---

## 9. Uganda

Add:

- Kampala
- Entebbe
- Jinja

### National history

Research:

- British protectorate period
- Buganda and other historical kingdoms
- Independence in 1962
- Political changes after independence
- Idi Amin's dictatorship
- Subsequent conflicts and political transformations
- Economic reforms
- Education
- Healthcare
- Rural-to-urban migration
- Family and social change

### Local history

**Kampala**
- Political and commercial center
- Urban growth
- Education
- Trade
- Housing and neighborhoods
- Migration

**Entebbe**
- Colonial administrative history
- Aviation and airport development
- Government institutions
- Lake Victoria regional economy
- Local employment

**Jinja**
- Industrial development
- Hydroelectric infrastructure
- Nile-related transport and trade
- Manufacturing
- Regional economic transformations

### Research sources

Investigate:

- Uganda National Archives
- Makerere University archival collections
- Uganda Bureau of Statistics
- Historical colonial administrative reports
- British archival collections
- Historical newspapers
- Local research institutions

Use original Ugandan sources wherever available rather than relying solely on foreign colonial perspectives.

---

## 10. Ireland

Add or improve:

- Dublin
- Cork
- Galway

### National history

Research:

- Irish independence movement
- Easter Rising
- War of Independence
- Irish Civil War
- Formation of the Irish Free State
- Economic and social transformations
- Emigration
- Religious and educational institutions
- Women's rights
- European integration
- Economic growth and crises
- Family and community life

### Local history

**Dublin**
- 1916 Easter Rising
- Political history
- Industry and commerce
- Housing and urban development
- Education
- Cultural life

**Cork**
- War of Independence and Civil War
- Port and trade
- Industry
- Migration
- Local cultural institutions

**Galway**
- Western Irish regional history
- Rural-to-urban migration
- Fishing and trade
- Education
- Irish language and culture
- Tourism and community life

### Research sources

Investigate:

- National Archives of Ireland
- National Library of Ireland
- Irish Newspaper Archives, subject to access and licensing
- Dublin City Archives
- Cork City and County Archives
- Galway municipal and regional collections
- Central Statistics Office Ireland
- University archives

Where relevant, distinguish the Irish Free State, the later Republic of Ireland, and the historical relationship with Northern Ireland.

---

## 11. Switzerland

Add:

- Zurich
- Geneva
- Bern

### National history

Research:

- Swiss neutrality during the World Wars
- Industrialization
- Banking and manufacturing
- Migration
- Labor movements
- Women's suffrage
- Social welfare
- Changing family structures
- Education
- International organizations
- Urban development
- Economic and political changes

### Local history

**Zurich**
- Finance and industry
- Manufacturing
- Labor movements
- Education and research
- Urban transformation
- Immigration

**Geneva**
- International organizations
- Diplomacy
- Refugee history
- Watchmaking and services
- Housing and migration
- Multilingual cultural life

**Bern**
- Federal government
- Public administration
- Regional industry
- Education
- Urban expansion
- Local social history

### Research sources

Investigate:

- Swiss Federal Archives
- Swiss National Library
- e-newspaperarchives.ch
- Zurich municipal and cantonal archives
- Geneva State Archives
- Bern State Archives
- Federal Statistical Office
- University historical collections

Search in German and French and use other Swiss national languages where historically relevant.

Pay attention to differences between cantonal laws, including the gradual introduction of women's suffrage.

---

# PART III — HISTORICAL RESEARCH STANDARDS

## 12. Chronological coverage

Strictly cover 1900–2020 inclusive.

Research all periods:

- 1900–1919
- 1920–1939
- 1940–1959
- 1960–1979
- 1980–1999
- 2000–2009
- 2010–2020

Do not concentrate all records on wars, revolutions, or disasters.

Balance historical events with ordinary social, cultural, and economic change.

Report missing chronological coverage honestly.

## 13. Archival evidence

**Minimum 55% of verified historical event records must have direct primary archival evidence. Target 70% or higher.**

Calculate this separately for:

- Each city
- Each country
- The whole expansion

For city-level reporting, use distinct city-specific events rather than inherited national events.

Accepted primary evidence includes:

- Contemporary newspapers
- Original municipal records
- Historical government publications
- Census documents
- Official statistical yearbooks
- Original historical maps
- Contemporary legal publications
- Dated administrative reports
- Personal diaries and correspondence for claims they directly support
- Archival photographs with verified metadata

Modern historical scholarship is valid secondary evidence but does not count as primary archival evidence.

### Wikipedia rules

- Wikipedia may be used for discovering topics and references.
- Never use Wikipedia as the sole source for a verified event.
- Never count Wikipedia toward archival coverage.
- Never copy Wikipedia text into the game.
- Verify underlying historical claims independently.

### Citation requirements

Every historical record must include traceable sources.

Store:

- Repository
- Original document title
- Publication or record date
- Direct record URL or archival identifier
- Source type
- Primary or secondary classification
- Language
- Explanation of what the source establishes
- Access or license restrictions
- Verification status

An archive homepage is not sufficient evidence for a specific event.

Never invent sources, quotations, links, or dates.

Do not mark an event as primary-source verified if its supporting document was not actually inspected.

---

# PART IV — LOCAL HISTORY AND EVERYDAY LIFE

## 14. Genuine city-specific events

Collect events involving:

- Local industries
- Employment and labor movements
- Housing
- Schools and universities
- Healthcare
- Transportation
- Neighborhood development
- Natural disasters
- Wartime experiences
- Local political movements
- Migration
- Cultural institutions
- Regional infrastructure
- Economic transformations

Avoid duplicate national events.

For example, World War II belongs in the national historical context.

A documented bombing, evacuation, occupation, or local reconstruction project may be a separate city event.

## 15. Everyday-life context

Research:

- Common occupations
- Wages and purchasing power
- Housing and living conditions
- Education
- Healthcare
- Marriage and divorce
- Women's rights and opportunities
- Childlessness
- Family structures
- Food and household spending
- Public transportation
- Communication technology
- Migration
- Retirement and aging
- Leisure and cultural life

Historical conditions should be relevant to the specific location and period.

Do not present national averages as exact local statistics.

Do not treat cultural traditions as universal behavior.

## 16. Research targets

For each city, aim for:

- 40 verified local historical events
- 25 regional historical events
- 25 everyday-life context records
- Relevant essential national historical milestones

These are targets, not quotas.

Quality is more important than quantity.

Never fabricate events or duplicate national history to inflate counts.

---

# PART V — HISTORICAL GEOGRAPHY

## 17. Time-aware location system

Every location must have:

- Stable ID
- Current name
- Historical names
- Country and region
- Historical administrative divisions
- Coordinates
- Validity periods
- Available source references
- Historical coverage metadata

Correctly represent changing sovereignty and administration.

Examples:

- Mexican political transformations
- Canadian provincial and federal structures
- Belgian linguistic and federal reforms
- Dutch wartime occupation
- New Zealand's colonial and modern institutions
- Hawaii's transition from US territory to statehood
- Kenya and Uganda before and after independence
- Irish independence
- Swiss cantonal differences

Do not project modern administrative boundaries or political conditions backward in time.

---

# PART VI — GAME INTEGRATION

## 18. Biography generation

New historical events must influence the grandmother's life plausibly.

Check:

- Birth year
- Age
- Residence
- Historical period
- Education
- Occupation
- Family circumstances
- Relationships
- Migration
- Prior player decisions
- Previously established biography facts

Examples:

- Industrial decline creates pressure to change employment.
- University expansion creates educational opportunities.
- A railway improves travel possibilities.
- A political transition changes legal opportunities.
- Housing shortages affect living arrangements.
- Migration changes family relationships.

These are possible consequences, not deterministic outcomes.

Never assume every resident personally experienced every disaster or political event.

## 19. Historical narration

Follow `DIALOGUE_BIBLE.md`.

Preserve the existing rule:

- Approximately 90% nationally significant spoken historical context.
- Approximately 10% relevant regional and local spoken historical context.

This ratio applies to historical-context narration, not the research database.

Maintain substantial local historical coverage.

Major relevant historical events must be available to the historical timeline even when not discussed explicitly.

The grandmother must speak naturally, not recite historical event names.

Historical narration should:

- Be coherent
- Respect chronology
- Reflect the character's age and location
- Connect historical changes to ordinary life
- Avoid encyclopedic lectures
- Remain emotionally restrained and believable

Preserve the game's existing personal memory and regret systems.

## 20. Final life timeline and map

Ensure new cities and regions work with:

- Birthplace
- Residence changes
- Migration
- Important life decisions
- Relationships
- Family events
- Personal memories
- Historical milestones
- Final geographic timeline

Do not confuse places where the grandmother lived with places she only visited.

---

# PART VII — TECHNICAL IMPLEMENTATION

## 21. Offline-first architecture

Use the existing pipeline:

Archives → Research collection → Normalization → Verification → SQLite → Static JSON exports → Browser game.

Do not depend on archive websites or remote historical APIs during gameplay.

Avoid loading all historical datasets at once.

Maintain compatibility with existing saved games.

## 22. Checkpointing and resumption

This is a long-running task.

Create or reuse:

- `research_progress/STATUS.md`
- `research_progress/tasks.json`
- `research_progress/COMPLETED.md`
- `research_progress/ERRORS.md`

After every research batch:

1. Save collected records.
2. Validate sources.
3. Update task statuses.
4. Record completed work.
5. Record the next unfinished task.

The process must be idempotent and safe to resume.

### Usage-limit recovery

If Codex reaches its usage limit:

- Preserve progress immediately where possible.
- Resume using supported Codex session commands after availability returns.
- If an authorized external supervisor is supported, it may implement automatic resumption.
- Never bypass account limits.
- Never switch accounts or use paid API credentials without authorization.
- Never claim automatic continuation is running unless a real supervisor has been configured and tested.

If automation is unavailable, provide a documented one-command resumption method.

## 23. Parallel research

If subagents are available, divide the work by country or region.

Suggested groups:

1. Mexico
2. Canada
3. Belgium and Netherlands
4. New Zealand and Hawaii
5. Kenya and Uganda
6. Ireland and Switzerland
7. Data integration and validation

Use consistent schemas and separate output directories.

Avoid concurrent modifications to shared datasets without coordination.

---

# PART VIII — TESTING

## 24. Automated tests

Verify:

- All 30 requested locations exist.
- Existing cities were not duplicated.
- Historical names and coordinates are correct.
- Administrative relationships are time-aware.
- Events are geographically relevant.
- National events are not falsely duplicated as local events.
- Citations are traceable.
- Primary-source coverage is calculated correctly.
- No verified records rely solely on Wikipedia.
- No events after 2020 are included in new exports.
- Migration and historical context selection work.
- Biography generation remains consistent.
- Offline loading works.
- Existing saves remain compatible.

### Comparative biography tests

Generate deterministic biographies comparing:

- Mexico City vs Guadalajara vs Monterrey
- Montreal vs Toronto vs Vancouver
- Brussels vs Antwerp vs Ghent
- Amsterdam vs Rotterdam vs Utrecht
- Auckland vs Wellington vs Christchurch
- Honolulu vs Hilo vs Lahaina
- Nairobi vs Mombasa vs Kisumu
- Kampala vs Entebbe vs Jinja
- Dublin vs Cork vs Galway
- Zurich vs Geneva vs Bern

The resulting historical circumstances must be meaningfully different.

Do not accept identical stories with substituted city names.

---

# PART IX — COVERAGE AND ACCEPTANCE

## 25. City readiness

Track:

- `registered`
- `researching`
- `partially_supported`
- `supported`
- `needs_review`

A city can be marked supported only when:

1. Its geographical records are correct.
2. Its historical administrative context is represented.
3. Genuine local historical events exist.
4. Multiple historical periods have verified coverage.
5. Everyday-life records are available.
6. At least 55% of its verified local events have directly supporting archival primary evidence.
7. Its local historical context affects gameplay.
8. Automated tests pass.

Do not mark a city fully supported merely because it appears in a dropdown.

## 26. Final research report

For every city, provide:

- Verified local events
- Verified regional events
- Everyday-life records
- Archival primary-source coverage percentage
- Historical periods covered
- Missing decades
- Unverified records
- Archive access limitations
- Licensing issues
- Implementation status
- Test results
- Remaining research tasks

Calculate:

`archival_coverage = verified_events_with_primary_archival_evidence / total_verified_events * 100`

At city level, count only distinct city-specific events, not inherited national events.

Minimum 55%, target 70%.

Never fabricate counts or claim incomplete research is complete.

---

# PART X — EXECUTION PLAN

## 27. Execute the full task

Proceed in this order:

1. Inspect the repository and existing historical datasets.
2. Identify existing coverage for the requested locations.
3. Establish persistent task checkpoints.
4. Add missing geographic records.
5. Discover and verify primary archival collections.
6. Research local historical events.
7. Research everyday-life conditions.
8. Normalize, deduplicate, and validate records.
9. Integrate data into SQLite and static JSON.
10. Update biography and historical event selection.
11. Verify migration and final life timeline integration.
12. Run automated tests.
13. Produce country and city coverage reports.
14. Review unfinished tasks and continue where possible.

Do not stop after registering locations or writing documentation.

The goal is working historical data integrated into the game.

If the entire task cannot be completed in one execution, finish a coherent verified subset and preserve a detailed checkpoint for resumption.

---

# FINAL CREATIVE PRINCIPLE

Granny's Story is about memory, relationships, choices, and what gives a human life meaning.

Historical archives provide the circumstances for each grandmother's life, but personal choices, relationships, and ordinary memories remain central.

A grandmother born in Mexico City, Vancouver, Rotterdam, Honolulu, Nairobi, Kampala, Galway, or Geneva may experience very different historical circumstances.

But the most meaningful memory of her life might still be a friendship, a difficult decision, a letter, an ordinary family dinner, or a quiet afternoon.

**History shapes the circumstances. Choices shape the life. Memories reveal what truly mattered.**

Prioritize historical accuracy, local specificity, reliable archival sources, and emotionally authentic storytelling.

Begin by inspecting the repository, evaluating existing coverage, and establishing resumable progress tracking. Then perform the research and implementation.