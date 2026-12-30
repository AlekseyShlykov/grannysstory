// Concrete work a woman of her place and generation could plausibly have done. The occupation of a generated
// grandmother is fiction; what makes it plausible is grounded:
// - women's share of Soviet employment (47% of workers and employees by 1950, 69% in education, 85% in health care)
//   and the wages of the decades: world context `su` women_employment / wages_income;
// - Tver textile mills, «Пролетарка» among them, stopped after the USSR ended: context `ru-tver` work 1991;
// - the Tver wagon works (founded 1898, event ru-tver-1898-wagon-works) and the Tver tram (1901–2018);
// - Lille textile decline in the 1960s, the Creusot-Loire bankruptcy in 1984, Corby steelworks closure decided
//   in 1979, the collapse of Łódź textiles after 1990: events and contexts of the respective world packs.
// Workplaces are named only where those records place them; elsewhere the workplace is generic.
// `from`/`to` bound the year she could START the job there; lines are first person, original fiction.

import { usCities } from "./usCities";
import { countryContent } from "./countries";
import type { CountryOrigin } from "./countries/types";

export type WorkKind = "craft" | "office" | "service";

export interface Occupation {
  id: string;
  /** Short title for the atlas, e.g. «ткачиха на «Пролетарке»». */
  title: string;
  kind: WorkKind;
  /** Needs a college, school or courses after general school. */
  trained: boolean;
  countries: readonly string[];
  settlement: "urban" | "rural";
  from: number;
  to: number;
  /** World location ids; absent means any place in the listed countries. */
  placeIds?: readonly string[];
  start: string;
  middle: string;
  late: string;
  /** A verified closure of the workplace: which late line fits depends on whether she had retired by then. */
  closure?: { year: number; before: string; after: string };
}

const NON_SOVIET = ["FR", "GB", "PL", "US"] as const;

const baseOccupations: readonly Occupation[] = [
  // --- USSR / Russia, named places ---
  {
    id: "tver-proletarka-weaver",
    title: "ткачиха на «Пролетарке»",
    kind: "craft",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1923,
    to: 1965,
    placeIds: ["ru-tver"],
    start: "Я пошла на «Пролетарку», в ткацкий цех. Первую неделю думала, что оглохну от станков, а потом научилась разговаривать с соседкой по губам.",
    middle: "К тому времени я работала уже на нескольких станках сразу и слышала оборванную нить раньше, чем видела.",
    late: "На пенсию я ушла с «Пролетарки» в пятьдесят пять, как женщинам тогда полагалось. Подарили отрез ткани, нашей же.",
    closure: {
      year: 1992,
      before: "На пенсию я ушла с «Пролетарки» в пятьдесят пять, с грамотой и отрезом нашей ткани. А когда в девяностые фабрику остановили, ходила мимо пустых корпусов и не могла поверить, что там тихо.",
      after: "До пенсии на «Пролетарке» я не доработала: в девяностые фабрика встала. Сначала отпуска без содержания, потом стало ясно, что обратно не позовут."
    }
  },
  {
    id: "tver-wagon-works-crane",
    title: "крановщица на вагоностроительном заводе",
    kind: "craft",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1930,
    to: 1965,
    placeIds: ["ru-tver"],
    start: "Меня взяли на вагоностроительный завод, учиться на крановщицу. Сидишь в кабине под самой крышей цеха, внизу люди маленькие, и все чего-то от тебя ждут.",
    middle: "Я столько лет водила кран над сборкой вагонов, что по одному жесту стропальщика понимала, что ему нужно, и даже в каком он настроении.",
    late: "После пенсии я долго просыпалась под заводской гудок, которого не было. А вагоны с нашего завода узнаю на любом вокзале."
  },
  {
    id: "ru-tram-conductor",
    title: "кондуктор трамвая",
    kind: "service",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["ru-tver", "ru-moscow", "ru-saint-petersburg", "ru-smolensk"],
    start: "Я пошла кондуктором на трамвай. Сумка с билетами на ремне, мелочь в кармане, и каждый второй уверял, что уже заплатил.",
    middle: "Я столько лет ездила по одному маршруту, что знала, на какой остановке сядет старик с собакой, а на какой студенты без билетов.",
    late: "Когда я ушла на пенсию, ещё долго в любом трамвае машинально считала, кто вошёл и кто не взял билет."
  },
  // --- USSR / Russia, anywhere in a city ---
  {
    id: "ru-primary-teacher",
    title: "учительница начальных классов",
    kind: "service",
    trained: true,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "После педагогического училища мне дали первый класс, сорок человек. Я была старше них лет на десять и ночами переписывала планы уроков начисто.",
    middle: "Своих учеников я узнавала на улице через двадцать лет, а они меня не сразу. Я считала это хорошим знаком: значит, выросли.",
    late: "Тетради я проверяю до сих пор, мысленно. Увижу ошибку в объявлении, и рука сама тянется к красной ручке."
  },
  {
    id: "ru-nurse",
    title: "медсестра в хирургическом отделении",
    kind: "service",
    trained: true,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я выучилась на медсестру и попала в больницу, в хирургию. Первое ночное дежурство помню по минутам, а лица того больного не помню совсем.",
    middle: "Уколы я делала так, что дети не успевали заплакать. За это меня звали в соседние подъезды чаще, чем участкового врача.",
    late: "Халат я сдала, когда вышла на пенсию, а привычка мыть руки до локтя осталась. И мимо человека, которому плохо на улице, я пройти не умею."
  },
  {
    id: "ru-draughtswoman",
    title: "чертёжница в проектном институте",
    kind: "office",
    trained: true,
    countries: ["RU"],
    settlement: "urban",
    from: 1925,
    to: 1965,
    start: "После техникума я попала в проектный институт чертёжницей. Рейсфедер, тушь, калька, и одна клякса могла стоить целого дня.",
    middle: "По моим чертежам что-то строили, хотя на стройках я почти не бывала. Однажды проехала мимо дома и узнала его по лестничному окну, которое сама вычерчивала.",
    late: "Рейсфедер и линейку я храню в ящике стола. Чертить ими некому, а выбросить рука не поднимается."
  },
  {
    id: "ru-long-distance-operator",
    title: "телефонистка междугородной станции",
    kind: "service",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1925,
    to: 1965,
    start: "Я пошла телефонисткой на междугородную станцию. Наушники, коммутатор со шнурами и чужие голоса весь день: «Девушка, соедините, срочно!»",
    middle: "Я годами слышала, как люди ссорятся, мирятся и сообщают о похоронах, и ни разу не имела права вставить слово. Хорошая школа молчания.",
    late: "Потом связь становилась автоматической, и нас, телефонисток, оставалось всё меньше. Я и сейчас, набирая номер, жду, что кто-то скажет «соединяю»."
  },
  {
    id: "ru-bookkeeper",
    title: "счетовод, потом бухгалтер",
    kind: "office",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Меня взяли счетоводом в контору. Крутить арифмометр я научилась быстро, а не бояться главного бухгалтера только года через два.",
    middle: "К тому времени я сама была бухгалтером и сводила квартальный отчёт так, что ни одна копейка не терялась. Счёты у меня щёлкали, как спицы.",
    late: "На пенсию меня провожала вся контора. Подарили настольную лампу, хотя всё самое трудное я сосчитала при плохом свете."
  },
  {
    id: "ru-typist",
    title: "машинистка в учреждении",
    kind: "office",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я окончила курсы машинисток и села за машинку в учреждении. Через копирку бить надо было так, чтобы читался пятый экземпляр, и к вечеру пальцы гудели.",
    middle: "Я печатала вслепую и могла одновременно слушать, что диктуют, и думать о своём. Начальники менялись, а машинка оставалась моей.",
    late: "Стук клавиш я до сих пор слышу, когда не могу заснуть. Ровный, как поезд."
  },
  {
    id: "ru-shop-assistant",
    title: "продавщица в гастрономе",
    kind: "service",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1930,
    to: 1965,
    start: "Меня поставили за прилавок в гастрономе. Взвесить, сосчитать на счётах, завернуть в бумагу, и всё это под взглядом очереди, которая смотрит тебе в руки.",
    middle: "Постоянных покупателей я знала по именам: кому что отложить, у кого сегодня получка. Очередь была как большая семья, только сердитая.",
    late: "Того гастронома давно нет. А руки помнят, как свернуть кулёк из бумаги, я иногда так делаю для семечек."
  },
  {
    id: "ru-garment-factory",
    title: "швея на швейной фабрике",
    kind: "craft",
    trained: false,
    countries: ["RU"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я пошла на швейную фабрику, на конвейер. Строчила одну и ту же деталь, рукав или карман, и долго не видела ни одного целого пальто.",
    middle: "Потом меня поставили мастером участка. Я распределяла работу и спорила с технологом, кто виноват в браке. Чаще всего никто.",
    late: "Пальто я и сейчас покупаю, сначала вывернув наизнанку. Продавщицы обижаются, а я смотрю швы."
  },
  // --- France, Britain, Poland, USA: named places ---
  {
    id: "fr-lille-textile",
    title: "прядильщица на текстильной фабрике в Лилле",
    kind: "craft",
    trained: false,
    countries: ["FR"],
    settlement: "urban",
    from: 1918,
    to: 1958,
    placeIds: ["fr-lille"],
    start: "Я пошла на прядильную фабрику. Хлопковая пыль была везде, в волосах, в хлебе, даже в письмах, которые я писала после смены.",
    middle: "Я знала свои машины лучше, чем характер мастера, и это было полезнее.",
    late: "В шестидесятые фабрики в Лилле стали закрываться одна за другой. Каждая новость о закрытии была как известие о дальней родне."
  },
  {
    id: "fr-le-creusot-schneider",
    title: "контролёр в цехах Шнейдера в Ле-Крёзо",
    kind: "craft",
    trained: false,
    countries: ["FR"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["fr-le-creusot"],
    start: "Меня взяли на заводы Шнейдера, в контрольный отдел. В нашем городе почти все работали на один завод, так что новости цеха были новостями улицы.",
    middle: "Я проверяла детали штангенциркулем и по звуку металла иногда знала про брак раньше, чем по цифрам.",
    late: "На пенсию я ушла со своего завода, как и почти все у нас.",
    closure: {
      year: 1984,
      before: "На пенсию я ушла ещё при старом порядке. А когда в восемьдесят четвёртом Creusot-Loire обанкротился, я плакала так, будто закрыли не завод, а весь город.",
      after: "До пенсии я не доработала: в восемьдесят четвёртом Creusot-Loire обанкротился. Мы с соседками стояли у проходной и не знали, куда теперь идти утром."
    }
  },
  {
    id: "gb-manchester-cotton",
    title: "работница хлопкопрядильной фабрики в Манчестере",
    kind: "craft",
    trained: false,
    countries: ["GB"],
    settlement: "urban",
    from: 1918,
    to: 1958,
    placeIds: ["gb-manchester"],
    start: "В четырнадцать лет девочки у нас уже шли на фабрику, я пошла чуть позже. Шум стоял такой, что мы объяснялись знаками и по губам.",
    middle: "Я работала на прядильных машинах и знала, какая из них капризничает в сырую погоду.",
    late: "Хлопковые фабрики потом закрывались одна за другой. От некоторых остались только трубы, я по ним до сих пор нахожу дорогу."
  },
  {
    id: "gb-longbridge-trim",
    title: "работница отделочного цеха автозавода в Лонгбридже",
    kind: "craft",
    trained: false,
    countries: ["GB"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["gb-birmingham"],
    start: "Я устроилась на автомобильный завод в Лонгбридже, в отделочный цех. Мы шили обивку сидений, и запах кожи и клея я до сих пор узнаю с порога.",
    middle: "Машины с нашей обивкой ездили по всей стране. Я иногда заглядывала в чужие окна на стоянке и проверяла швы.",
    late: "На пенсию я ушла с завода, а в машине по-прежнему первым делом трогаю сиденье."
  },
  {
    id: "gb-corby-steel-office",
    title: "конторщица на сталелитейном заводе в Корби",
    kind: "office",
    trained: false,
    countries: ["GB"],
    settlement: "urban",
    from: 1935,
    to: 1965,
    placeIds: ["gb-corby"],
    start: "Меня взяли в контору сталелитейного завода. Весь город жил заводом, и наши ведомости были, по сути, ведомостями всего Корби.",
    middle: "Я годами печатала списки смен и знала половину города по табельным номерам.",
    late: "На пенсию я ушла из заводской конторы.",
    closure: {
      year: 1980,
      before: "На пенсию я ушла до того, как в семьдесят девятом решили закрыть сталеплавильное производство. Потом встречала бывших сварщиков в очереди на бирже и не знала, что им сказать.",
      after: "А в семьдесят девятом решили закрыть сталеплавильное производство. Я сама печатала списки тех, кто больше не выйдет на смену. Свою фамилию тоже."
    }
  },
  {
    id: "pl-lodz-weaver",
    title: "ткачиха на фабрике в Лодзи",
    kind: "craft",
    trained: false,
    countries: ["PL"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["pl-lodz"],
    start: "В Лодзи девушке путь был почти один: на ткацкую фабрику. Я пошла, как мама и тётки, и поначалу думала, что эти станки сильнее меня.",
    middle: "Я работала на нескольких станках сразу. Когда фабрика перевыполняла план, нам давали ткань, и полгорода ходило в одинаковых платьях.",
    late: "На пенсию я ушла со своей фабрики.",
    closure: {
      year: 1991,
      before: "На пенсию я ушла раньше, чем после девяностого года текстильная Лодзь рухнула. Но младшие из моей бригады остались без работы, и я до сих пор помню их растерянные лица.",
      after: "До пенсии я не доработала: после девяностого года фабрики в Лодзи остановились одна за другой. Город, который шумел станками, вдруг замолчал."
    }
  },
  {
    id: "pl-gdansk-shipyard-crane",
    title: "крановщица на Гданьской верфи",
    kind: "craft",
    trained: false,
    countries: ["PL"],
    settlement: "urban",
    from: 1947,
    to: 1965,
    placeIds: ["pl-gdansk"],
    start: "Я пошла на верфь и выучилась на крановщицу. Сверху корпус корабля был похож на скелет кита, и я поднимала ему рёбра.",
    middle: "Я так привыкла к высоте, что на земле мне иногда не хватало обзора.",
    late: "На пенсию я ушла с верфи. Корабли, которые я помогала собирать, давно разошлись по чужим портам, а я их всё равно считаю немного своими."
  },
  {
    id: "pl-nowa-huta-lab",
    title: "лаборантка комбината в Новой Гуте",
    kind: "office",
    trained: true,
    countries: ["PL"],
    settlement: "urban",
    from: 1954,
    to: 1965,
    placeIds: ["pl-krakow"],
    start: "После техникума я попала в лабораторию металлургического комбината в Новой Гуте. Город вокруг ещё достраивали, а мы уже проверяли первую сталь.",
    middle: "Я брала пробы и писала цифры, от которых зависело, пойдёт ли плавка дальше. Ошибиться было страшнее, чем обжечься.",
    late: "На пенсию я ушла из лаборатории. Новая Гута стала старым районом, а я помню её молодой и в грязи по колено."
  },
  {
    id: "pl-zalipie-farm",
    title: "хозяйство и роспись хат в Залипье",
    kind: "craft",
    trained: false,
    countries: ["PL"],
    settlement: "rural",
    from: 1918,
    to: 1965,
    placeIds: ["pl-zalipie"],
    start: "Работы в деревне хватало: корова, поле, огород. А весной женщины у нас расписывали хаты цветами, и каждая старалась, чтобы у неё было красивее, чем у соседки.",
    middle: "Мои цветы на печи перерисовывали раз пять: то копоть, то побелка, то новая мода на синий. Хозяйство при этом никто за меня не вёл.",
    late: "Расписывать я перестала, когда руки стали дрожать. А узор свой узнаю на чужих фотографиях, ведь туристы теперь всё снимают."
  },
  {
    id: "us-detroit-auto",
    title: "работница автозавода в Детройте",
    kind: "craft",
    trained: false,
    countries: ["US"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["us-detroit"],
    start: "Я пошла на автомобильный завод, на сборочную линию. Конвейер не ждёт, и первую неделю мне снились одни болты.",
    middle: "Я стала бригадиром на своём участке. Мужчины сначала проверяли за мной каждую операцию, потом перестали.",
    late: "На пенсию я ушла с завода. По шуму двигателя на улице я и сейчас примерно понимаю, какого года машина."
  },
  {
    id: "us-nyc-garment",
    title: "швея в швейном квартале Нью-Йорка",
    kind: "craft",
    trained: false,
    countries: ["US"],
    settlement: "urban",
    from: 1918,
    to: 1965,
    placeIds: ["us-new-york-city"],
    start: "Я пошла швеёй в швейный квартал. Платили со штуки, так что болтать было некогда, но мы всё равно болтали, на трёх языках сразу.",
    middle: "Я шила образцы для показов. Платья потом носили женщины, которых я никогда не увижу, а я знала каждый шов изнутри.",
    late: "На пенсию я ушла из мастерской. В витринах я до сих пор первым делом смотрю, как вшит рукав."
  },
  // --- France, Britain, Poland, USA: anywhere ---
  {
    id: "west-telephone-operator",
    title: "телефонистка",
    kind: "service",
    trained: false,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я пошла телефонисткой на станцию. Нас сажали рядами у коммутатора, и старшая ходила за спинами, слушая, как мы говорим «соединяю».",
    middle: "Я узнавала постоянных абонентов по первому слову и знала, кому сегодня лучше не попадать на занятую линию.",
    late: "Потом станции стали автоматическими, и нас становилось всё меньше. Я ушла на пенсию с одной из последних смен у коммутатора."
  },
  {
    id: "west-typist",
    title: "машинистка в конторе",
    kind: "office",
    trained: false,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я окончила курсы машинописи и стенографии и села за машинку в конторе. Шеф диктовал быстро, а я записывала ещё быстрее, закорючками, которых он не понимал.",
    middle: "Скоро я знала дела конторы лучше многих начальников. Меня это и смешило, и злило: платили-то им.",
    late: "Я ушла на пенсию из той же конторы. Стенографию помню до сих пор и иногда записываю ею список покупок, чтобы никто не прочёл."
  },
  {
    id: "west-nurse",
    title: "медсестра в городской больнице",
    kind: "service",
    trained: true,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я выучилась на медсестру и пошла в городскую больницу. Крахмальный чепец, ночные обходы и старшая сестра, которую боялись даже врачи.",
    middle: "Со временем я сама стала той старшей сестрой. Боялись ли меня, не знаю, но слушались.",
    late: "На пенсию я ушла из больницы, а руки до сих пор считают пульс сами, стоит кому-то подать мне ладонь."
  },
  {
    id: "west-teacher",
    title: "учительница в начальной школе",
    kind: "service",
    trained: true,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "После учительских курсов мне дали класс в начальной школе. В первый день я перепутала половину имён, а дети запомнили моё сразу.",
    middle: "Я учила уже детей своих первых учеников. Они смотрели на меня с подозрением: родители, оказывается, рассказывали.",
    late: "Я ушла на пенсию из школы, а голос, которым останавливают шумный класс, у меня остался. Действует до сих пор, проверено на внуках соседей."
  },
  {
    id: "west-department-store",
    title: "продавщица в универмаге",
    kind: "service",
    trained: false,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Меня взяли продавщицей в универмаг, в отдел перчаток. Нужно было весь день стоять, улыбаться и на глаз угадывать размер чужой руки.",
    middle: "Я угадывала размер перчаток так точно, что ко мне водили покупательниц из других отделов, просто посмотреть.",
    late: "На пенсию я ушла из универмага. Чужие руки я до сих пор оцениваю на глаз, привычка."
  },
  {
    id: "west-garment-factory",
    title: "швея на фабрике",
    kind: "craft",
    trained: false,
    countries: NON_SOVIET,
    settlement: "urban",
    from: 1918,
    to: 1965,
    start: "Я пошла швеёй на фабрику. Платили со штуки, и я быстро поняла, что скорость рук и есть моя зарплата.",
    middle: "Меня поставили старшей над рядом машинок. Я отвечала за чужие швы и за чужие слёзы, когда норму не успевали.",
    late: "На пенсию я ушла с фабрики. Чужую одежду я и сейчас читаю по швам, как письмо."
  },
  {
    id: "west-farm",
    title: "работа на семейной ферме",
    kind: "craft",
    trained: false,
    countries: NON_SOVIET,
    settlement: "rural",
    from: 1918,
    to: 1965,
    start: "Работа у меня была та же, что у всех женщин вокруг: коровы, птица, огород и рынок по субботам. Выходных у скотины не бывает.",
    middle: "Хозяйство держалось на мне не меньше, чем на мужчинах, только в бумагах значилось не моё имя.",
    late: "От хозяйства я отошла, когда стало тяжело. А просыпаюсь всё равно затемно, к дойке, которой больше нет."
  },
  {
    id: "ru-kolkhoz-milkmaid",
    title: "доярка в колхозе",
    kind: "craft",
    trained: false,
    countries: ["RU"],
    settlement: "rural",
    from: 1930,
    to: 1965,
    start: "Я пошла дояркой на колхозную ферму. Вставали затемно, руки к вечеру не разгибались, а коровы у каждой были свои, со своим норовом.",
    middle: "Колхозникам до середины шестидесятых платили трудоднями, деньги видели редко. Я лучше помню не цифры, а то, как мы делили их с подругами.",
    late: "Пенсии колхозникам дали только в середине шестидесятых, и сначала мы не верили, что будут платить. Коров я и сейчас вижу во сне по именам."
  }
];

// Countries added in world-1.2 bring their own jobs and say which neutral generic jobs fit them.
export const occupations: readonly Occupation[] = [
  ...baseOccupations.map((occupation) => {
    const extra = countryContent.filter((country) => country.sharedGenericJobIds.includes(occupation.id)).map((country) => country.country);
    return extra.length ? { ...occupation, countries: [...occupation.countries, ...extra] } : occupation;
  }),
  ...usCities.occupations,
  ...countryContent.flatMap((country) => country.occupations)
];

/** Every job that can stand in a save, those of the separate life stories included. */
export const occupationById: ReadonlyMap<string, Occupation> = new Map(
  [...occupations, ...countryContent.flatMap((country) => country.origins?.options.flatMap((origin) => origin.occupations) ?? [])]
    .map((occupation) => [occupation.id, occupation])
);

/** The jobs open to her: the chosen life story names them all, otherwise every shared one is considered. */
export function occupationsFor(origin: CountryOrigin | null): readonly Occupation[] {
  return origin ? origin.occupationIds.map((id) => occupationById.get(id)!) : occupations;
}

/**
 * Age at which she leaves work in the late line. Soviet and Russian women retired at 55; a general 60 for the
 * first western countries; countries added in world-1.2 give their own age with a source note.
 */
export function retirementAge(country: string): number {
  if (country === "RU") return 55;
  return countryContent.find((entry) => entry.country === country)?.retirementAge.age ?? 60;
}
