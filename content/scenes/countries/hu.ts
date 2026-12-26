import type { CountryContent } from "./types";

// Hungary (world-1.3). Facts come only from verified records in data/historical/hungary; every line is original
// fiction in the grandmother's voice. English: src/i18n/en/hu.json.
// One state node `hu` for the whole century: within Austria-Hungary (state-at-hu) until 1.11.1918, on its own from
// 2.11.1918. The kingdom, the two republics of 1918-1919, the kingdom without a king, the people's republic and the
// republic of 1989 are names and regimes of the same node, so every national record reaches all three cities.
// Foreign troops in the registry: Szeged French 30.12.1918 - 1.03.1920, Debrecen Romanian May 1919 - 11.03.1920,
// Budapest Romanian August - November 1919; all three German from 19.03.1944, Szeged until 11.10.1944, Debrecen until
// October 1944, Budapest until 13.02.1945. National lines therefore never say who came to "us" outside `occupied`.
// Money: korona to the end of 1926, pengő from 1927, forint from 1.08.1946; the fillér belonged to all three. Job lines
// name no money unit. No religion, party, origin or children are assigned to her anywhere.
// The conversation tells at most one ordinary milestone per five years and rests after it, wars and changes of state
// excepted. Two things follow. The occupation of March 1944 and the deportations are one milestone, otherwise the second
// would be silenced by the first; the same goes for the republic and the forint of 1946, and for the elections and the
// taxi blockade of 1990. And the match of 1953 and the spring of 2020 are rarely or never spoken, they stand in the atlas.
// Not used as milestones (20 is the limit): the strikes of 1904 and 1907, Franz Joseph's death and the last coronation
// (between two wars-and-revolutions they would never be told), Spanish flu (named inside 1918), women's first vote 1920,
// the great cold of 1929, the bank holiday of 1931 (it would nearly always silence the laws of 1938), the Vienna awards,
// nationalisation 1948, the end of ration cards 1949-1951 (named inside 1946), the amnesty of 1963, the reform of 1968,
// the pension act of 1975 (see retirementAge), price rises 1979, NATO, Schengen, the Fundamental Law of 2012.
// The expulsion of the Germans (hu-1946-germans-expulsion, by government decree) and the evictions from Budapest in 1951
// (by the Ministry of the Interior) are sensitive and stay in the atlas as they are.
// Sensitive milestones (D-019, await an editor): hu-1914-war, hu-1920-trianon, hu-1938-anti-jewish-laws, hu-1941-war,
// hu-1944-occupation, hu-1945-armistice, hu-1956-october, hu-1956-november, hu-2020-spring; hu-1989-republic for its
// `deeper` line on the reburial of Imre Nagy. No sensitive record is voiced in historicalVoice.
// Names: a Hungarian name palette is not part of CountryContent; the coordinator adds it.

export const content: CountryContent = {
  country: "HU",
  regionNarratives: {
    "hu-budapest": {
      openingObject: "чёрный шахматный конь",
      openingText: "Это шахматный конь, чёрный. Доски давно нет, а коня я однажды спрятала, потому что проигрывала, и так и не призналась.",
      // Bridges: hu-bud-1947-margaret-bridge, hu-bud-1949-chain-bridge, hu-bud-1964-new-elisabeth-bridge. Metro under the
      // Danube: hu-bud-1972-metro-deli.
      historyPrompt: "Будапешт я помню по мостам: какой стоит, какой ещё строят и какой дорогой теперь ехать в Буду. После войны их поднимали один за другим, а потом и под самим Дунаем прокопали метро, и первое время я на том перегоне задерживала дыхание.",
      ordinaryYearOffset: 47,
      ordinaryText: "Однажды перед самым кино у меня отлетел каблук, и подруга отдала мне свои туфли, а сама пошла в моих, держась за стену. Фильма я не помню совсем. Помню, как мы потом шли домой вдоль Дуная босиком, обе, чтобы никому не было обидно.",
      // An ordinary move inside the country; no direct flow between the cities is documented (research notes).
      destinationPlaceId: "hu-szeged",
      destinationText: "Сегед"
    },
    "hu-debrecen": {
      openingObject: "складной метр без последнего колена",
      openingText: "Вот складной метр, только последнего колена у него нет. Я им так и меряю и всегда прибавляю в уме, а один раз забыла, и с тех пор у меня одна полка короче, чем надо.",
      // hu-deb-1911-electric-tram, hu-deb-1932-university-main-building, hu-deb-1966-flower-carnival,
      // hu-deb-1970-housing-factory, hu-deb-1976-market-hall (107 buses).
      historyPrompt: "В Дебрецене всё шло вдоль трамвая, от ратуши до леса Надьэрдё. Сначала в лес ездили гулять, потом там открыли университет, потом мимо поехали повозки с карнавала цветов, а на окраинах собрали дома из панелей, и одного трамвая уже не хватало.",
      ordinaryYearOffset: 49,
      ordinaryText: "Однажды в сентябре мы с соседкой варили сливовое варенье, мешать его надо полдня, и мы, чтобы не скучать, по очереди читали вслух один роман. Пригорело оно на самом интересном месте. Банки мы так и подписали, номером главы.",
      destinationPlaceId: "hu-budapest",
      destinationText: "Будапешт"
    },
    "hu-szeged": {
      openingObject: "салфетка, розовая от паприки",
      openingText: "Вот салфетка, она была белая. Я просыпала на неё паприку, стирала раз десять и в конце концов решила, что розовая даже наряднее.",
      // hu-sze-1970-flood, hu-sze-1921-university, hu-sze-1933-open-air-festival, hu-sze-1959-festival-again, hu-sze-1973-flats.
      historyPrompt: "В Сегеде первым делом спрашивали, как там Тиса. А между паводками к нам переехал целый университет, на Соборной площади стали играть под открытым небом, в Тарьяне и за рекой выросли новые дома, и каждый раз казалось, что вот теперь город достроен.",
      ordinaryYearOffset: 46,
      ordinaryText: "Как-то летом мы собрались варить уху на берегу Тисы, рыбу обещал сосед. К вечеру он поймал одну, с палец, и попросил её отпустить, потому что они уже познакомились. Сварили картошку, и соседу досталось больше всех, за доброту.",
      destinationPlaceId: "hu-budapest",
      destinationText: "Будапешт"
    }
  },
  occupations: [
    {
      id: "hu-tobacco-factory",
      title: "работница табачной фабрики",
      kind: "craft",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // State factories, mostly women, in all three cities in 1911: hu-ctx-bud-1911-tobacco-women, hu-ctx-deb-1911-tobacco-women,
      // hu-ctx-sze-1911-tobacco-women; a tobacco worker sits in the county council in 1950 (hu-hb-1950-county-council).
      // No closure record, and the products differed, so the lines name neither.
      from: 1918,
      to: 1950,
      placeIds: ["hu-budapest", "hu-debrecen", "hu-szeged"],
      start: "Меня взяли на табачную фабрику, в цеху были почти одни женщины. Первую неделю я чихала так, что старшая отсаживала меня подальше, чтобы товар не улетел.",
      middle: "Руки работали сами, а разговаривали мы весь день, хоть старшая этого и не любила. В лавке меня узнавали с закрытыми глазами, по запаху, и сразу спрашивали, что нового на фабрике.",
      late: "На пенсию я ушла с табачной фабрики. Пальто, в котором я туда ходила, пахло ещё много лет, и моль его обходила стороной."
    },
    {
      id: "hu-budapest-tram-conductor",
      title: "кондуктор трамвая в Будапеште",
      kind: "service",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // Trams ran again from May 1945 (hu-bud-1945-trams-and-gas), over the Margaret Bridge from 1947. No record tells when
      // conductors disappeared, hence the early end of the starting years and a late line that names no last run.
      from: 1945,
      to: 1955,
      placeIds: ["hu-budapest"],
      start: "Меня взяли кондуктором на трамвай. В первый день я протискивалась через вагон с сумкой на животе и объявляла остановки так тихо, что пассажиры подсказывали мне хором.",
      middle: "Сдачу я отсчитывала не глядя, а безбилетных узнавала по тому, как внимательно они смотрели в окно. Если кто-то уж очень любовался Дунаем, я шла сначала к нему.",
      late: "На пенсию я ушла из трамвайного хозяйства. Ещё долго потом на поворотах я стояла, ни за что не держась, просто проверяла, не разучилась ли."
    },
    {
      id: "hu-debrecen-hairdresser",
      title: "парикмахер в дебреценском кооперативе",
      kind: "service",
      trained: true,
      countries: ["HU"],
      settlement: "urban",
      // hu-deb-1982-hairdressers-week records the cooperative in 1982. Only the late line names it, and with these starting
      // years that line (at 55) never falls before 1982.
      from: 1954,
      to: 1965,
      placeIds: ["hu-debrecen"],
      start: "Я выучилась на парикмахера, и меня взяли в салон. Первой клиентке я так старалась угодить, что причёсывала её два часа, и она, бедная, заснула.",
      middle: "Перед праздниками очередь сидела с самого утра, и каждая была уверена, что её-то я успею. Полгорода я знала по затылкам, а на улице здоровалась не сразу, ждала, пока человек отвернётся.",
      late: "На пенсию я ушла из парикмахерского кооператива, а ножницы оставила себе. Соседки ещё долго приходили с полотенцем под мышкой, только чёлку подровнять."
    },
    {
      id: "hu-debrecen-clinic-registry",
      title: "регистраторша в университетской клинике",
      kind: "office",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // The university clinics opened in 1918 (hu-deb-1918-royal-visit); 4,500 people worked at the medical university in 1981.
      from: 1920,
      to: 1965,
      placeIds: ["hu-debrecen"],
      start: "Меня взяли в регистратуру университетской клиники. В окошко спрашивали обо всём, от глазного врача до того, где тут можно поесть, и я неделю отвечала «сейчас узнаю» и бегала по коридорам.",
      middle: "Студенты терялись у нас чаще больных, и я рисовала им план на обороте старых бланков. Один такой план, говорят, потом висел у них в общежитии.",
      late: "На пенсию я ушла из клиники. Дорогу я до сих пор объясняю так, что человек доходит с первого раза, и обижаюсь, если он всё-таки спросит ещё кого-нибудь."
    },
    {
      id: "hu-szeged-paprika",
      title: "работница на переработке паприки",
      kind: "craft",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // hu-sze-1957-looking-for-work: seasonal contracts in paprika processing ended on 31 December 1956.
      from: 1945,
      to: 1965,
      placeIds: ["hu-szeged"],
      start: "Меня взяли на переработку паприки, по договору, до конца года. Домой я приходила вся красная, и чесалось у меня даже там, куда паприка попасть никак не могла.",
      middle: "Сколько раз договор кончался тридцать первого декабря, и я не знала, позовут ли опять, а потом меня оставили насовсем. По цвету я уже видела, какая паприка сладкая, а какая злая, и спорить со мной перестали.",
      late: "На пенсию я ушла оттуда же, с паприки. В магазине я сначала прошу понюхать, и продавщицы меня за это не любят."
    },
    {
      id: "hu-szeged-salami-office",
      title: "учётчица в конторе колбасной фабрики",
      kind: "office",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // The factory was being rebuilt in 1961 (hu-sze-1961-savings). Works of a hundred people and more belonged to the state
      // from 1948 (hu-1948-nationalisation); the lines name no owner.
      from: 1950,
      to: 1965,
      placeIds: ["hu-szeged"],
      start: "Меня взяли в контору колбасной фабрики, считать, сколько палок пришло и сколько ушло. Пахло там так, что на обед я шла голодная и возвращалась голодная.",
      middle: "Цифры у меня сходились всегда, а вот в то, что домой я ничего не ношу, никто не верил. Спрашивали шёпотом, и я так же шёпотом отвечала, что нет.",
      late: "На пенсию я ушла из заводской конторы. Колбасу я режу так тонко, что сквозь неё видно тарелку, и гости сначала думают, что я жалею."
    },
    {
      id: "hu-szeged-main-post",
      title: "сортировщица на главной почте Сегеда",
      kind: "office",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // hu-sze-1967-christmas-post. Starting years after the act that opened every public post to women
      // (hu-1948-women-public-service); no record speaks of women sorters before it.
      from: 1949,
      to: 1965,
      placeIds: ["hu-szeged"],
      start: "Меня взяли на главную почту, разбирать письма. После первой смены я и во сне искала дом, которого на той улице нет.",
      middle: "Перед Рождеством мешки стояли до самой двери, и каждый год говорили, что столько ещё не было. По почеркам я знала, кто с кем помирился, но никому, конечно, не рассказывала. Почти никому.",
      late: "На пенсию я ушла с почты. Адрес на конверте я пишу печатными буквами, из жалости к тем, кому его читать."
    },
    {
      id: "hu-szeged-university-library",
      title: "библиотекарь в университетской библиотеке",
      kind: "office",
      trained: true,
      countries: ["HU"],
      settlement: "urban",
      // The university came from Kolozsvár in 1921 (hu-sze-1921-university); its library moved in 2004 (hu-sze-2004-study-centre).
      // Many students rented rooms: hu-ctx-sze-1930-women-students.
      from: 1922,
      to: 1965,
      placeIds: ["hu-szeged"],
      start: "После учёбы меня взяли в университетскую библиотеку. Я ходила там на цыпочках, пока один профессор не попросил меня топать: я каждый раз возникала у него за плечом, и он пугался.",
      middle: "Я знала, кто приходит читать, а кто греться, потому что дома у него не топлено. Вторых я тоже записывала читателями, для порядка.",
      late: "На пенсию я ушла из библиотеки. Свои книги у меня стоят как попало, и это, честно говоря, большое облегчение."
    },
    {
      id: "hu-dressmaker",
      title: "портниха в мастерской",
      kind: "craft",
      trained: true,
      countries: ["HU"],
      settlement: "urban",
      // Generic; the research notes call the dressmaker's apprentice plausible but give no terms, so no sums and no years of training.
      from: 1918,
      to: 1965,
      start: "Я выучилась у портнихи и осталась у неё в мастерской. Она порола за мной каждый второй шов и говорила, что пороть тоже надо уметь.",
      middle: "Приносили отцовское пальто, мамину юбку, занавеску, и я по одному узелку видела, на что это ещё годится. Из одной занавески вышли два нарядных платья, и обе хозяйки договорились в них никогда не встречаться.",
      late: "На пенсию я ушла из мастерской. Пуговицы и молнии со старых вещей я спарываю до сих пор, хватит на всю улицу."
    },
    {
      id: "hu-cinema-cashier",
      title: "кассирша в кинотеатре",
      kind: "service",
      trained: false,
      countries: ["HU"],
      settlement: "urban",
      // Generic; cinemas are recorded in all three cities (hu-bud-1929-sound-film, hu-deb-1983-new-year-et,
      // hu-ctx-sze-1922-cinema: four shows on Sundays). The start line holds for silent films too.
      from: 1922,
      to: 1965,
      start: "Меня взяли кассиршей в кинотеатр. Картины я знала по музыке из-за двери и по тому, какие люди выходили, заплаканные или голодные.",
      middle: "По воскресеньям сеансов было больше, и к вечеру я уже сама не помнила, кому что продала. Последний ряд я предлагала не спрашивая, такие пары и сами стеснялись попросить.",
      late: "На пенсию я ушла из кассы. В кино я сажусь с краю и смотрю не столько на экран, сколько на зал, полный он или нет."
    },
    {
      id: "hu-building-draughtswoman",
      title: "чертёжница в строительной конторе",
      kind: "office",
      trained: true,
      countries: ["HU"],
      settlement: "urban",
      // Generic, no named enterprise; panel housing in the records: hu-deb-1970-housing-factory, hu-sze-1969-tarjan-tower,
      // hu-sze-1973-flats.
      from: 1950,
      to: 1965,
      start: "После чертёжных курсов меня взяли в строительную контору. Квартиры я чертила одну за другой, а сама жила тогда так, что шкаф обходила боком.",
      middle: "Я знала, где в новом доме окажется каждая розетка. Знакомые, когда получали ключи, звали меня не праздновать, а сказать, встанет ли диван.",
      late: "На пенсию я ушла из строительной конторы. В гостях я сначала нахожу глазами несущую стену, а потом уже здороваюсь."
    }
  ],
  // Left out: the telephone exchange (its late line says the exchanges went automatic, which no record gives for these
  // cities) and the department store (none is recorded). west-farm is generic and reachable only if a rural place enters the menu.
  sharedGenericJobIds: ["west-typist", "west-nurse", "west-teacher", "west-garment-factory", "west-farm"],
  retirementAge: {
    age: 55,
    note: "Возраст, с которого женщина получала право на пенсию по старости: 55 лет (мужчины с 60) по закону 1975 года о социальном страховании, действовал с 1 июля 1975 года. Источник, прочитанный исследователем в декабре 2026 года: 1975. évi II. törvény, §39 и 41, https://njt.jog.gov.hu/jogszabaly/1975-2-00-00; записи hu-1975-pension-law и hu-ctx-1975-retirement. Это возраст права на пенсию, а не обязательный уход с работы. До 1975 года было иначе: закон 1928 года называл старостью 65 лет (https://net.jogtar.hu/ezer-ev-torveny?docid=92800040.TV), а возраст для работниц между 1945 и 1975 годами документом не подтверждён. После 1996 года тоже иначе: закон 1997 года установил 62 года для всех (https://mkogy.jogtar.hu/jogszabaly?docid=99700081.TV), но женщина, которой 55 исполнилось до 1991 года, сохраняла прежнее право. Для членов сельских кооперативов возраст был на пять лет выше и сравнялся к 1980 году. Упрощение: игра берёт 55 лет для всех; у родившихся после 1935 года он на деле мог быть больше, поэтому реплики говорят только «на пенсию я ушла», без числа."
  },
  milestones: [
    {
      // Sensitive (D-019): no front, no casualties. Hungary was then a kingdom within Austria-Hungary. The clocks: hu-1916-summer-time.
      id: "hu-1914-war",
      country: "HU",
      eventIds: ["hu-1914-war-declared", "hu-1914-general-mobilisation"],
      kind: "war",
      voice: {
        heard: "Когда началась та большая война, я была совсем маленькая. Мне рассказывали, что газету с объявлением читали вслух прямо на улице, а я сидела у кого-то на руках и тянула её в рот.",
        young: "В конце июля четырнадцатого Австро-Венгрия объявила войну Сербии, а мы были с Австрией одно государство, значит, и мы. Через три дня объявили мобилизацию, на сборы дали сутки, и за весь тот вечер мне никто не сделал ни одного замечания.",
        lived: "В конце июля четырнадцатого Австро-Венгрия объявила войну Сербии, и в газетах напечатали манифест короля «К моим народам». А в последний день месяца объявили всеобщую мобилизацию, и на сборы давали одни сутки.",
        change: "Через два года даже часы велели перевести на час вперёд, чтобы день начинался раньше, и на нашей улице ещё долго переспрашивали, по-старому это или по-новому.",
        deeper: "Рассказывали, что на вокзале было шумно, пели, а одна женщина всё застёгивала сыну пуговицу, которая и так была застёгнута. Дома про ту войну говорили мало и почему-то всегда на ходу, по дороге из комнаты в кухню."
      }
    },
    {
      // 1918 and 1919 are told together: as two urgent milestones they would push Trianon out of most lives. A woman born in 1919
      // reaches it through the last record, so the `heard` line names no autumn of hers. Szeged was in French hands and Debrecen
      // later in Romanian ones, hence "объявили", never "у нас была". Flu: hu-1918-spanish-flu.
      id: "hu-1918-republics",
      country: "HU",
      eventIds: ["hu-1918-national-council-government", "hu-bud-1918-garrison-oath", "hu-1918-peoples-republic", "hu-1919-republic-of-councils"],
      kind: "revolution",
      voice: {
        heard: "Про те месяцы я знаю только со слов взрослых: с осени до весны объявили сначала одну республику, потом другую, советскую. Спросишь, кто тогда был главный, а тебе отвечают: смотря в каком месяце.",
        young: "Осенью восемнадцатого власть в Будапеште взял Национальный совет, и в ноябре объявили республику. А в марте объявили уже новую, советскую, и учительница на всякий случай проходила с нами одни реки и горы.",
        lived: "В последний день октября восемнадцатого власть в Будапеште взял Национальный совет, премьером стал граф Каройи, и скоро Венгрию объявили народной республикой. А в марте Каройи ушёл, социал-демократы с коммунистами провозгласили Советскую Республику, и она продержалась до августа.",
        change: "Печати на казённых бумагах менялись быстрее, чем на них просыхали чернила.",
        deeper: "В ту же осень по всей стране болели испанкой, закрывали школы, и в рассказах у нас это всегда шло вместе, грипп и республика. А потом на востоке стояли румынские войска, на юге французские, и об одном и том же дне в разных городах вспоминают совсем разное."
      }
    },
    {
      // Sensitive (D-019): grief is not mocked, nobody is called back "home", and the neighbours are people too.
      id: "hu-1920-trianon",
      country: "HU",
      eventIds: ["hu-1920-trianon-signed"],
      kind: "state_change",
      voice: {
        heard: "Я была совсем маленькая, когда в Трианоне подписали мирный договор и у Венгрии стали другие границы. Сколько себя помню, взрослые говорили про какие-то города «раньше у нас», и я думала, что города тоже переезжают.",
        young: "В июне двадцатого в Трианонском дворце подписали мирный договор, и большие земли прежнего королевства отошли соседним странам. Реки и горы, которые я только что выучила, к осени оказались за границей.",
        lived: "Четвёртого июня двадцатого в Трианонском дворце подписали мирный договор, и большие земли прежнего королевства отошли соседним странам. Граница прошла между многими семьями: у кого брат, у кого тётка вдруг жили за границей, никуда не уезжая.",
        change: "К родне по ту сторону теперь надо было ехать с бумагами.",
        deeper: "Горевали об этом по-настоящему, одна наша знакомая до старости хранила расписание поездов, по которому к сестре можно было доехать без паспорта. Только за той границей и раньше жили не одни венгры, рядом жили румыны, словаки, сербы, и для них это тоже был дом. Об этом у нас вслух говорили редко."
      }
    },
    {
      // The police on the Szeged market are in both records.
      id: "hu-1927-pengo",
      country: "HU",
      eventIds: ["hu-1927-pengo", "hu-sze-1927-pengo"],
      kind: "economic_crisis",
      voice: {
        heard: "Когда я была совсем маленькая, кроны поменяли на пенгё. Старые бумажки мне отдали играть в магазин, и я была страшно богатая.",
        young: "С января двадцать седьмого вместо крон стали пенгё. Накануне у меня в копилке были тысячи, а когда их пересчитали, вышло, кажется, на один леденец.",
        lived: "С первого января двадцать седьмого считать стали в пенгё, кроны к тому времени совсем обесценились. В Сегеде полиция даже ходила по рынку и смотрела, чтобы никого не обманули при пересчёте, да и везде сдачу считали вслух.",
        change: "Филлеры так и остались филлерами, и это почему-то всех утешало.",
        deeper: "Пересчитывали в уме, на пальцах, на полях газеты, и у всех выходило по-разному. Пожилая соседка ещё год спрашивала, сколько это по-настоящему, а по-настоящему у неё было в кронах."
      }
    },
    {
      // Sensitive (D-019). Laws of the Hungarian parliament, years before the German occupation; said as such. The titles name
      // laws, hence includeLegalMilestone. Holds whoever she is; no claim about her family, no figures of people.
      id: "hu-1938-anti-jewish-laws",
      country: "HU",
      eventIds: ["hu-1938-first-anti-jewish-law", "hu-1939-second-anti-jewish-law", "hu-1941-marriage-ban"],
      kind: "repression",
      includeLegalMilestone: true,
      voice: {
        heard: "Я была совсем маленькая, когда наш парламент принимал законы против евреев, один за другим. Рассказали мне об этом не сразу и неохотно.",
        young: "Тогда парламент принял первый закон против евреев, а через год второй, ещё жёстче. Взрослые при мне говорили обиняками, а когда я спросила прямо, мне сказали: не на улице.",
        lived: "В тридцать восьмом наш парламент принял первый закон против евреев, а через год второй: сколько их может служить в конторах, писать в газетах, быть врачами и адвокатами. Не слух, не чья-то выходка, а закон, его обсудили и напечатали, и люди начали терять места.",
        change: "За знакомым прилавком или столом вдруг оказывался другой человек, и покупатели чаще всего ни о чём не спрашивали.",
        deeper: "Говорили об этом больше цифрами, проценты да проценты. Про людей, которых этими процентами считали, говорили меньше, а спросить, что с кем стало, я собралась очень не скоро."
      }
    },
    {
      // Sensitive (D-019): no front, no losses; the air raid stays what the record says, a claim of the government.
      id: "hu-1941-war",
      country: "HU",
      eventIds: ["hu-1941-war-with-soviet-union"],
      kind: "war",
      voice: {
        heard: "Я была совсем маленькая, когда Венгрия вступила в войну с Советским Союзом. Начала я не помню, мне долго казалось, что война просто была всегда, как шкаф в комнате.",
        young: "В конце июня сорок первого объявили, что мы теперь воюем с Советским Союзом. На улице было лето, а взрослые сидели в комнате, и я никак не могла соединить одно с другим.",
        lived: "Двадцать седьмого июня сорок первого премьер-министр Бардоши объявил в парламенте, что Венгрия воюет с Советским Союзом. Говорили про воздушный налёт и что налёт был советский, а кто это проверял, не говорили.",
        change: "Хлеб пошёл по карточкам, и карточки эти потом пережили саму войну.",
        deeper: "Фронт был далеко, и поначалу многие жили почти как раньше, только к приёмнику садились прежде, чем к ужину. А кто ждал писем, тех узнавали сразу, они первыми здоровались с почтальоном."
      }
    },
    {
      // Sensitive (D-019), the milestone that needs an editor most. Who did it is said plainly: the German occupiers and the
      // Hungarian ministry and gendarmerie (hu-1944-deportations; research notes). The records do not document the railways, so the
      // lines do not name them. No graphic detail, no loss, rescue or guilt of her own, no word on whether her family was persecuted.
      // From Budapest nobody was deported in these weeks, hence "из провинции".
      id: "hu-1944-occupation",
      country: "HU",
      eventIds: ["hu-1944-german-occupation", "hu-1944-yellow-star", "hu-1944-deportations", "hu-bud-1944-yellow-star-houses", "hu-deb-1944-ghetto", "hu-sze-1944-deportation"],
      kind: "occupation",
      voice: {
        heard: "Я была маленькая, когда в Венгрию вошли немецкие войска, а потом из провинции увезли евреев, сотни тысяч людей. Увозили их венгерские жандармы вместе с немцами, и узнала я это гораздо позже и не из домашних разговоров.",
        young: "В марте сорок четвёртого в страну вошли немецкие войска. Весной евреям приказали носить на одежде жёлтую звезду, а с мая по июль их увозили из всей провинции, венгерские жандармы вместе с немцами, сотни тысяч человек. Я спрашивала куда, и взрослые отвечали, что не знают, и смотрели мимо.",
        lived: "Девятнадцатого марта сорок четвёртого в страну вошли немецкие войска, и скоро поставили новое правительство. С апреля евреям приказали носить жёлтую звезду, а с мая по июль венгерская жандармерия вместе с немцами вывезла из провинции больше четырёхсот тысяч человек, большинство в Аушвиц.",
        occupied: "Немецкие солдаты стояли и в нашем городе, а приказы были по-венгерски и с венгерскими подписями.",
        change: "И началось это не с немцев: первый закон против евреев наш парламент принял ещё в тридцать восьмом.",
        deeper: "После войны об этом долго говорили одними глаголами: увезли, забрали, не вернулись. Кто увёз, не договаривали, а увозили наши жандармы, по приказам нашего министерства и немцев. Я тоже долго не спрашивала, а когда стала спрашивать, многие отвечали, что ничего не помнят."
      }
    },
    {
      // Sensitive (D-019). There is no record of the last day of the war in the country, so the lines hold to the armistice and to
      // the end of the fighting in Buda; Szeged and Debrecen had been taken in October 1944. `occupied` can be reached only in
      // Budapest (German until 13.02.1945) and is written for it. The children: hu-sze-1945-budapest-children.
      id: "hu-1945-armistice",
      country: "HU",
      eventIds: ["hu-1945-armistice", "hu-bud-1945-siege-ends"],
      kind: "war_end",
      voice: {
        heard: "Война кончилась, когда я была маленькая. Мне рассказывали, что уходила она по частям: в одном городе уже искали стекло для окон, а в другом ещё стреляли.",
        young: "В январе сорок пятого в Москве подписали перемирие. Я решила, что теперь сразу станет как раньше, и всё спрашивала у взрослых, как это, раньше, а они отвечали каждый своё.",
        lived: "В январе сорок пятого в Москве подписали перемирие, с Германией страна порвала. Только кончалась война у каждого в свой день: где-то было тихо уже с осени, а в Буде стреляли до середины февраля.",
        occupied: "У нас в Будапеште в те дни ещё шли бои, и про перемирие мы узнали не сразу.",
        change: "Радовались потом самым простым вещам: трамваю, свету, целому стеклу в окне.",
        deeper: "Советские войска остались, и говорили об этом по-разному: кто произносил «освободили», а кто понижал голос и переводил разговор. А в Сегеде той зимой просили брать в семьи голодных детей из Будапешта, и записывали желающих даже на хуторах."
      }
    },
    {
      // One year, one story: the republic in February, the forint in August. Told apart, the forint would always be silenced by the
      // end of the war. Barter: hu-sze-1946-barter-market. The last ration cards went in December 1951: hu-1951-end-of-rationing.
      id: "hu-1946-republic-and-forint",
      country: "HU",
      eventIds: ["hu-1946-republic", "hu-sze-1946-republic", "hu-1946-forint", "hu-sze-1946-barter-market"],
      kind: "state_change",
      voice: {
        heard: "Когда я была маленькая, Венгрию объявили республикой, а потом поменяли деньги. Рассказывали, что про республику поговорили день, а про форинт целый год.",
        young: "В феврале сорок шестого объявили республику, а в августе вместо пенгё появился форинт. Про республику нам рассказали в школе, а форинт мне дали подержать дома, и он мне понравился больше.",
        lived: "В феврале сорок шестого Венгрию провозгласили республикой, президентом выбрали Золтана Тилди. А запомнили все август, когда ввели форинт: до него деньги портились быстрее молока, и люди просто меняли вещи на еду, а еду на вещи.",
        change: "Цена на ценнике теперь и назавтра была та же самая, и к этому ещё надо было привыкнуть.",
        deeper: "Соседка как-то выменяла примус на гуся, а потом сидела и думала, на чём теперь этого гуся готовить. С форинтом такие обмены кончились, а карточки на еду остались, с ними мы жили ещё пять лет."
      }
    },
    {
      // Rarely spoken: 1945-1946 and 1956 take the years around it (the match comes up again in hu-1956-october).
      id: "hu-1953-six-three",
      country: "HU",
      eventIds: ["hu-1953-wembley", "hu-sze-1953-radio-match"],
      kind: "social_transformation",
      voice: {
        heard: "Я была маленькая, когда наши обыграли англичан на «Уэмбли», шесть–три. Футбола я ещё не понимала, а счёт, говорят, повторяла раньше, чем выучила свой адрес.",
        young: "В ноябре пятьдесят третьего наши играли с Англией в Лондоне и выиграли, шесть–три. Уроков в тот день, по-моему, никто не учил, все сидели у приёмника, и я тоже, хотя понимала одно слово «гол».",
        lived: "В ноябре пятьдесят третьего наша сборная обыграла англичан на «Уэмбли», шесть–три. Собирались у приёмников, кто где, а в Сегеде на швейной фабрике матч пустили по громкоговорителям прямо в цеха.",
        change: "С неделю после этого люди здоровались счётом.",
        deeper: "Я в футболе понимала мало, но когда кричали все, кричала и я, и один раз, говорят, совсем не вовремя. А потом столько народу рассказывало, как они слушали этот матч, что приёмников на всех, боюсь, не хватило бы."
      }
    },
    {
      // Sensitive (D-019): no part of hers in it, no slogans of either side. The record's own word is "revolution". Curfews:
      // hu-sze-1956-curfew, hu-deb-1956-curfew.
      id: "hu-1956-october",
      country: "HU",
      eventIds: ["hu-1956-revolution", "hu-bud-1956-student-march", "hu-deb-1956-student-march"],
      kind: "revolution",
      voice: {
        heard: "Когда я была маленькая, в октябре пятьдесят шестого, в стране была революция. Взрослые потом говорили просто «тогда, осенью», и все понимали, какой осенью.",
        young: "В октябре пятьдесят шестого студенты вышли на улицы, а к ночи уже стреляли. Меня не пускали дальше двора, и я слушала, как в подъезде хлопают двери и кто-то пересказывает новости.",
        lived: "Двадцать третьего октября пятьдесят шестого в Будапеште студенты пошли шествием, к ним присоединялись и присоединялись люди, а к ночи уже стреляли. За несколько дней демонстрации и забастовки начались по всей стране, премьером стал Имре Надь.",
        change: "В городах объявляли комендантский час, и жили мы от одной новости до другой.",
        deeper: "Приёмник включали на весь двор, как три года назад на матч с англичанами, только теперь никто не кричал. Одни говорили «наконец-то», другие «чем это кончится», и часто это был один и тот же человек. В Дебрецене студенты вышли в тот же день, утром, и вечером там тоже стреляли."
      }
    },
    {
      // Sensitive (D-019): the record's words are "Soviet offensive" and "a new government of János Kádár". The kind is "war" for
      // the offensive. No arrests, nobody close to her leaves.
      id: "hu-1956-november",
      country: "HU",
      eventIds: ["hu-1956-soviet-intervention", "hu-1956-refugees"],
      kind: "war",
      voice: {
        heard: "Я была маленькая, когда в ноябре пятьдесят шестого советские войска вошли в Будапешт и в другие города. Если об этом заходила речь, взрослые сначала смотрели на дверь.",
        young: "Четвёртого ноября на рассвете по радио говорил Имре Надь: советские войска наступали на Будапешт. Меня этот голос разбудил, и в тот день мне никто не ответил ни на один вопрос.",
        lived: "Четвёртого ноября на рассвете советские войска начали наступление на Будапешт и другие города, об этом сказал по радио сам Имре Надь. К вечеру объявили новое правительство, Яноша Кадара. А через австрийскую границу той осенью ушли тысячи людей, часто с детьми и без вещей.",
        change: "То у одних, то у других по вечерам больше не зажигали свет, и спрашивать об этом не стоило.",
        deeper: "От тех, кто ушёл, потом приходили открытки, коротенькие, про погоду и здоровье. Отвечали им тоже про погоду. А про саму осень каждый помнил своё и рассказывал только тому, кому верил."
      }
    },
    {
      // The title calls it an allowance (paperwork for the register), hence includeLegalMilestone. Nothing about children of her own.
      id: "hu-1967-child-care-allowance",
      country: "HU",
      eventIds: ["hu-1967-child-care-allowance"],
      kind: "social_transformation",
      includeLegalMilestone: true,
      voice: {
        heard: "Когда я была маленькая, работающим матерям разрешили два года сидеть дома с ребёнком и платили за это пособие. Рассказывали мне об этом так, будто раньше дети росли сами.",
        young: "Тогда матерям, которые работали, разрешили два года сидеть дома с малышом и получать пособие. Я удивилась, что за это, оказывается, можно платить.",
        lived: "К началу шестьдесят седьмого женщина, которая работала, могла два года оставаться дома с малышом и получать пособие. Обсуждали это все: и те, у кого дети, и те, у кого внуки, и те, у кого ни тех, ни других.",
        change: "Колясок на улице днём стало больше, это даже я заметила.",
        deeper: "Женщины просили, чтобы такой отпуск можно было прервать и вернуться на работу без потерь, об этом и в парламенте говорили. Одной моей знакомой два года показались подарком, а другая через полгода скучала по своей бухгалтерии и стеснялась в этом признаться."
      }
    },
    {
      id: "hu-1978-crown",
      country: "HU",
      eventIds: ["hu-1978-holy-crown-returned"],
      kind: "social_transformation",
      voice: {
        heard: "Когда я была маленькая, американцы вернули нам королевскую корону. Мне это рассказывали как сказку, только без короля.",
        young: "В январе семьдесят восьмого американцы вернули нам корону святого Стефана. Я всё ждала, кто её наденет, а её никто не надел.",
        lived: "В январе семьдесят восьмого американцы вернули корону святого Стефана, она лежала у них с конца войны. Передавали её в парламенте народной республики, где короля давно и в помине не было, и всё равно вышло торжественно.",
        change: "Историю королей тогда вдруг вспомнили даже те, кто в школе её прогуливал.",
        deeper: "Одна моя подруга расчувствовалась, другая сказала, что лучше бы прислали кофе. А я думала о том, что вещь больше тридцати лет пролежала у чужих людей и вернулась целая. С моими зонтиками так не бывает."
      }
    },
    {
      id: "hu-1980-farkas",
      country: "HU",
      eventIds: ["hu-1980-first-hungarian-astronaut"],
      kind: "social_transformation",
      voice: {
        heard: "Когда я была маленькая, в космос полетел первый венгр, Берталан Фаркаш. Мне показывали на небо и говорили, что он вон там, хотя он уже давно вернулся.",
        young: "В мае восьмидесятого в космос полетел первый венгр, Берталан Фаркаш. Мы спорили, говорит ли он там по-венгерски, если рядом один Кубасов.",
        lived: "В мае восьмидесятого полетел в космос Берталан Фаркаш, первый венгр, вместе с Валерием Кубасовым. Назавтра об этом писали все газеты, и все знакомые Фаркаши ходили именинниками.",
        change: "Несколько дней подряд на небо смотрели не только из-за погоды.",
        deeper: "Подруга всё беспокоилась, чем его там кормят. Успокоилась, только когда прочла, что он вернулся, и тут же сказала, что он наверняка похудел."
      }
    },
    {
      // The reburial of Imre Nagy (hu-1989-nagy-reburial) is a sensitive record; `deeper` keeps to the names read aloud. One milestone for the year, otherwise the elections of 1990 would be lost in most lives.
      id: "hu-1989-republic",
      country: "HU",
      eventIds: ["hu-1989-republic-proclaimed", "hu-1989-border-opened", "hu-1989-nagy-reburial"],
      kind: "state_change",
      voice: {
        heard: "Когда я была маленькая, страну снова объявили просто республикой, без слова «народная». Слово одно, а разговоров, рассказывали, хватило на целый год.",
        young: "Осенью восемьдесят девятого у нас открыли границу для немцев из ГДР, а в октябре объявили новую республику. Взрослые всё время включали новости, и мультфильмов я в ту осень почти не видела.",
        lived: "Восемьдесят девятый год я помню по месяцам. В сентябре открыли границу для немцев из ГДР, которые ждали у нас, и они уехали на Запад, а двадцать третьего октября у парламента объявили, что мы больше не народная республика, а просто республика.",
        change: "Вслух стали говорить то, что раньше говорили на кухне, и на кухне сразу стало тише.",
        deeper: "А в июне заново похоронили Имре Надя и его товарищей, через тридцать один год после казни, и на площади Героев вслух читали имена. Столько лет это имя при чужих не называли, а тут его слышала вся площадь. Я тоже слушала, и суп у меня выкипел."
      }
    },
    {
      // Elections and blockade in one milestone for the same reason. Not how she voted. The chicks: hu-deb-1990-taxi-blockade.
      id: "hu-1990-elections-and-blockade",
      country: "HU",
      eventIds: ["hu-1990-free-elections", "hu-1990-taxi-blockade", "hu-deb-1990-taxi-blockade", "hu-sze-1990-taxi-blockade"],
      kind: "state_change",
      voice: {
        heard: "Когда я была маленькая, прошли первые свободные выборы, а осенью таксисты перекрыли дороги. Запомнили все почему-то таксистов.",
        young: "Весной девяностого взрослые пошли на свободные выборы, а осенью таксисты перекрыли дороги, потому что подорожал бензин. Выборы мне показались скучными, а таксисты нет.",
        lived: "Весной девяностого прошли свободные выборы, и партий было столько, что я взяла с собой карандаш и очки. А в октябре резко подорожал бензин, и таксисты перекрыли дороги и мосты по всей стране: скорую пропускали, а остальные шли пешком.",
        change: "В те дни многие впервые узнали, сколько от них до работы, если ногами.",
        deeper: "В Дебрецене, писала газета, в хвосте застрял водитель с грузом цыплят, и соседка переживала за цыплят больше, чем за правительство. А про выборы мы с ней заговорили и обнаружили, что столько лет живём дверь в дверь и ничего друг про друга не знаем."
      }
    },
    {
      // 45.62 per cent turned out in 2003 (hu-2003-eu-referendum). Not whether or how she voted.
      id: "hu-2004-european-union",
      country: "HU",
      eventIds: ["hu-2004-eu-membership", "hu-sze-2004-eu", "hu-2003-eu-referendum"],
      kind: "social_transformation",
      voice: {
        heard: "Когда я была маленькая, Венгрия вступила в Европейский союз. Рассказывали, что ночью был праздник, а утром все пошли по своим делам.",
        young: "Первого мая две тысячи четвёртого Венгрия вступила в Европейский союз. Мне разрешили не спать до полуночи, и в полночь, по-моему, ничего не изменилось.",
        lived: "Первого мая две тысячи четвёртого мы вошли в Европейский союз, вместе с ещё девятью странами. Во многих городах праздновали, а я легла вовремя: заснула в одной стране, проснулась в Европейском союзе, и подушка была та же самая.",
        change: "Флагов на праздники с тех пор вывешивали по два.",
        deeper: "За год до того был референдум, и пришло меньше половины. Меня спрашивали, рада ли я. Я отвечала, что за мою жизнь нас принимали уже в столько всего, что я сначала посмотрю."
      }
    },
    {
      id: "hu-2008-doctor-fees",
      country: "HU",
      eventIds: ["hu-2008-fees-referendum"],
      kind: "social_transformation",
      voice: {
        heard: "Когда я была маленькая, на референдуме решили, что за визит к врачу платить не надо. Взрослые рассказывали, что до этого в очереди звенели мелочью.",
        young: "Тогда был референдум, платить ли за визит к врачу, и решили, что не платить. Я была за то, чтобы к врачу вообще не ходить.",
        lived: "В марте восьмого года на референдуме спросили, платить ли за визит к врачу, за день в больнице и за учёбу в вузе. Больше трёх миллионов человек ответили, что не надо, и с апреля эти сборы отменили.",
        change: "Кошелёк в очереди к врачу больше доставать не приходилось, только очки.",
        deeper: "Пока платили, одна моя приятельница копила болячки и шла сразу с тремя, чтобы вышло выгоднее. Спорили об этом горячо: одни говорили, что деньги небольшие, другие, что дело не в деньгах, а потом те и другие сидели рядом у одного кабинета."
      }
    },
    {
      // Sensitive (D-019): no illness, no deaths. Shops from nine to twelve only for those over 65:
      // hu-2020-shopping-hours-for-elderly. Never a spoken interval for conversations held in 2020; it stands in the atlas.
      id: "hu-2020-spring",
      country: "HU",
      eventIds: ["hu-2020-state-of-danger", "hu-2020-digital-schooling", "hu-2020-shopping-hours-for-elderly"],
      kind: "pandemic",
      voice: {
        heard: "Когда я была маленькая, из-за коронавируса объявили чрезвычайное положение. Это я знаю по рассказам.",
        young: "Весной двадцатого из-за коронавируса закрыли школы, и уроки шли через интернет. Я выяснила, что если учительницу плохо слышно, то и меня тоже.",
        lived: "В марте двадцатого из-за коронавируса объявили чрезвычайное положение, дети учились через интернет, а выходить просили только по делу. С девяти до двенадцати в магазин пускали одних пожилых, так что у нас впервые в жизни были свои приёмные часы.",
        change: "Здоровались издали, за полтора метра, и всё равно оглядывались, не слишком ли близко.",
        deeper: "Звонили мне той весной чаще, чем за весь прошлый год, и каждый раз спрашивали, не выхожу ли я из дома. Выхожу, говорила я, с девяти до двенадцати."
      }
    }
  ],
  historicalVoice: {
    "hu-bud-1929-sound-film": {
      lived: "В Будапеште кино заговорило, и кинотеатры наперегонки ставили новые аппараты, кто раньше. Меня повели смотреть, вернее, уже слушать, и в первую же тихую минуту я услышала, как громко, оказывается, весь зал шуршит бумажками.",
      heard: "Кино заговорило, когда я была совсем маленькая. Взрослые вспоминали, что раньше в зале можно было болтать сколько угодно, а тут стали шикать."
    },
    "hu-bud-1964-new-elisabeth-bridge": {
      lived: "Открыли новый мост Эржебет, шире старого, и вечером на нём было столько народу, будто всем срочно понадобилось в Буду. Я дошла до середины, постояла под фонарями и повернула обратно, мне в Буду было не надо.",
      heard: "Новый мост Эржебет открыли, когда я была маленькая. Рассказывали, что в первый вечер по нему просто гуляли туда и обратно, потому что он весь светился."
    },
    "hu-bud-1970-metro-east-west": {
      lived: "Пустили метро, которое начали копать ещё в пятидесятом, потом бросили, потом взялись опять. Я поехала просто так, от площади Деак до Фехер ут и обратно, вышла там же, где вошла, и осталась очень довольна.",
      heard: "Новую линию метро пустили, когда я была маленькая. Говорили, что её копали так долго, что некоторые уже и не верили."
    },
    "hu-bud-2014-bubi": {
      lived: "По Будапешту расставили зелёные велосипеды: берёшь на одной стоянке, оставляешь на другой. Пробовать мне было уже поздновато, но в звонок я позвонила.",
      heard: "Зелёные велосипеды появились в городе, когда я была маленькая. Мне говорили, что они ничьи, и я очень хотела себе один."
    },
    "hu-deb-1911-electric-tram": {
      lived: "По Дебрецену пустили электрический трамвай, от ратуши до самого леса Надьэрдё. Меня прокатили один раз туда и один раз обратно, и я потом неделю ходила по комнате и звенела.",
      heard: "Электрический трамвай в Дебрецене пустили, когда я была совсем маленькая. Рассказывали, что кататься я согласилась сразу, а выходить отказалась."
    },
    "hu-deb-1958-new-year-taxis": {
      lived: "На Новый год по Дебрецену ездили двадцать пять такси, новые «Москвичи» и «Варшавы», об этом даже газета написала. Мы с подругой решили один раз шикануть, прождали машину полчаса и пришли в гости пешком, зато всем сказали, что ждали такси.",
      heard: "Когда я была маленькая, на Новый год по Дебрецену ездили двадцать пять такси. Взрослые называли это число с таким уважением, что я считала его самым большим."
    },
    "hu-deb-1966-flower-carnival": {
      lived: "Двадцатого августа по Дебрецену в первый раз пустили карнавал цветов, украшенные повозки ехали до самого стадиона, а люди стояли вдоль всей дороги. Садовники из Будапешта привезли мост Эржебет, целиком из цветов, и женщина рядом со мной сказала, что по такому она бы в Буду пошла.",
      heard: "Карнавал цветов у нас в Дебрецене начался, когда я была маленькая. Говорили, что в первый раз народу было столько, что дети видели одни спины и лепестки."
    },
    "hu-deb-1982-hairdressers-week": {
      lived: "Дебреценские парикмахерские перешли на пятидневку, и по вторникам теперь открывались только в полдень, зато до девяти вечера. Я два вторника подряд приходила с утра к закрытой двери и оба раза встречала там одну и ту же женщину, так мы и познакомились.",
      heard: "Когда я была маленькая, парикмахерские стали работать по-новому, пять дней. Взрослые запоминали расписание, как стишок."
    },
    "hu-sze-1933-open-air-festival": {
      lived: "На Соборной площади в Сегеде играли «Трагедию человека», прямо под звёздами, и кончили в полночь. Народу были тысячи, половину слов уносило ветром, а когда на сцене замолкали, было слышно, как за домами лает собака.",
      heard: "Когда я была совсем маленькая, на Соборной площади в Сегеде стали играть спектакли под открытым небом. Взрослые возвращались за полночь и утром ходили на цыпочках сами, а не из-за меня."
    },
    "hu-sze-1967-christmas-post": {
      lived: "Перед Рождеством на главную почту Сегеда приходило чуть не по сто мешков писем в день, и почтальонов взяли вчетверо больше обычного. Наш новый путал этажи, и мы с соседями ходили друг к другу меняться открытками, за вечер всех обошли.",
      heard: "Когда я была маленькая, под Рождество на почту в Сегеде привозили письма мешками. Мне говорили, что один мешок, наверное, наш, и я ждала его целиком."
    },
    "hu-sze-1969-tarjan-tower": {
      lived: "В Тарьяне собрали первый в Сегеде десятиэтажный панельный дом, стены поставили за месяц. Мы ходили смотреть и считали этажи вслух, а один старик пересчитал ещё раз, потому что не поверил.",
      heard: "Первый десятиэтажный дом в Тарьяне поставили, когда я была маленькая. Взрослые спорили, как туда заносить шкаф."
    },
    "hu-sze-1995-roundabout": {
      lived: "На площади Чиллаг сделали первый в Сегеде перекрёсток с кругом, сначала просто обвели его пластиковой лентой. Я полчаса стояла и смотрела, как водители соображают, кто кому уступает, и всё-таки едут, и это было не хуже театра.",
      heard: "Когда я была маленькая, на площади Чиллаг появился первый в Сегеде круг. Говорили, что некоторые объезжали его дважды, на всякий случай."
    }
  }
};
