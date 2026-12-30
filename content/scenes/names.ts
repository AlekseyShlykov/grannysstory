// Fictional name palettes by country of birth. A uniform choice among them is a game assumption, not a
// statistic about naming in any decade. Russian forms, because the game text is Russian.

export interface NamePalette {
  firstNames: readonly string[];
  /** Absent where the culture has no patronymic. */
  patronymics?: readonly string[];
  surnames: readonly string[];
  /** Family name first, as in Chinese («Ван Шулань»). */
  surnameFirst?: boolean;
  /**
   * Naming traditions within one country: the surname is drawn from the group of the first name, so a pair reads
   * naturally. Mixed families existed; this is a simplification of naming, not a statement about anyone's life.
   */
  groups?: readonly { firstNames: readonly string[]; surnames: readonly string[] }[];
  /** Birth places whose naming differs from the rest of the country (old Abuja and the Yoruba-speaking cities). */
  byPlace?: Readonly<Record<string, { firstNames: readonly string[]; surnames: readonly string[] }>>;
}

export const namePalettes: Record<string, NamePalette> = {
  // Fictional families. A local palette does not determine citizenship or the language spoken at home.
  MX: {
    firstNames: ["Ана", "Мария", "Роса", "Кармен", "Тереса", "Исабель", "Элена", "Лусия", "Хулия"],
    surnames: ["Гарсия", "Мартинес", "Лопес", "Рамирес", "Родригес", "Крус", "Моралес", "Фернандес"]
  },
  BE: {
    firstNames: ["Мари", "Луиза", "Жанна", "Анна", "Маргарет", "Алиса", "Габриэль", "Клара", "Элен", "Ирен"],
    surnames: ["Петерс", "Янсенс", "Десмет", "Мартенс", "Дюбуа", "Ламбер", "Леклерк", "Ваутерс"]
  },
  NL: {
    firstNames: ["Анна", "Мария", "Иоханна", "Элизабет", "Корнелия", "Катарина", "Виллемина", "Хендрика", "Элс"],
    surnames: ["де Врис", "Янсен", "де Йонг", "Баккер", "Смит", "Виссер", "Мейер", "де Бур"]
  },
  NZ: {
    firstNames: ["Эдит", "Элси", "Рут", "Хелен", "Грейс", "Лилиан", "Дороти", "Кэтлин", "Клара"],
    surnames: ["Уилсон", "Тейлор", "Мартин", "Фрейзер", "Кларк", "Миллер", "Хьюз", "Ли", "Грин"]
  },
  CA: {
    firstNames: ["Клара", "Эдит", "Грейс", "Мари", "Элси", "Лилиан", "Рут", "Дороти", "Кэтлин", "Хелен"],
    surnames: ["Миллер", "Хьюз", "Мартин", "Кларк", "Грин", "Ли", "Чен", "Фрейзер", "Уилсон", "Тейлор"],
    byPlace: {
      "ca-montreal": {
        firstNames: ["Люсьенна", "Жанна", "Мадлен", "Симона", "Ивонна", "Эдит", "Роза", "Мари", "Грейс", "Клара"],
        surnames: ["Трамбле", "Лавуа", "Бушар", "Ганьон", "Руа", "Морен", "Картье", "Кларк", "Мартин", "Хьюз"]
      }
    }
  },
  // Common girls' names of New South Wales registers of 1900–1940 (secondary retellings, see research notes) with
  // ordinary English-language surnames; says nothing about families that came from elsewhere or were always there.
  AU: {
    firstNames: ["Дороти", "Эдна", "Тельма", "Бетти", "Маргарет", "Кэтлин", "Айви", "Глэдис", "Элси", "Джин"],
    surnames: ["Макдональд", "Келли", "О’Брайен", "Харрис", "Уокер", "Митчелл", "Мёрфи", "Стюарт", "Уайт", "Робертсон"]
  },
  // Naming traditions met in the three cities (examples in the research notes, not a ranking). Mission and church names
  // were shared by every community, so a name alone does not tell the category the authorities wrote about a person.
  ZA: {
    firstNames: ["Альбертина", "Лилиан", "Энни", "Дора", "Грейс", "Йоханна", "Хестер", "Хендрина", "Элизабет", "Рут", "Сара", "Мэри", "Лакшми", "Кесави", "Фатима", "Амина"],
    surnames: ["Дламини", "Нкоси", "Мокоэна", "Ндлову", "Мтембу", "Корнелиус", "Бота", "Фортёйн", "Ван Вик", "Уильямс", "Адамс", "Дэвидс", "Джейкобс", "Наиду", "Говендер", "Пиллай", "Абрахамс", "Салие", "Исмаил"],
    groups: [
      { firstNames: ["Альбертина", "Лилиан", "Энни", "Дора", "Грейс"], surnames: ["Дламини", "Нкоси", "Мокоэна", "Ндлову", "Мтембу"] },
      { firstNames: ["Йоханна", "Хестер", "Хендрина"], surnames: ["Корнелиус", "Бота", "Фортёйн", "Ван Вик"] },
      { firstNames: ["Элизабет", "Рут", "Сара", "Мэри"], surnames: ["Уильямс", "Адамс", "Дэвидс", "Джейкобс"] },
      { firstNames: ["Лакшми", "Кесави"], surnames: ["Наиду", "Говендер", "Пиллай"] },
      { firstNames: ["Фатима", "Амина"], surnames: ["Абрахамс", "Салие", "Исмаил"] }
    ]
  },
  // Girls' names from Debrecen papers of 1900–1944 (research notes) with ordinary surnames. Hungarian puts the surname
  // first; the Russian narration keeps the usual Russian order. The married form in -né is not modelled.
  HU: {
    firstNames: ["Мария", "Эржебет", "Маргит", "Анна", "Юлианна", "Шаролта", "Эстер", "Роза", "Вилма", "Пирошка", "Жужанна"],
    surnames: ["Фаркаш", "Сабо", "Тот", "Варга", "Ковач", "Надь", "Молнар", "Балог", "Шаркади", "Орос"]
  },
  // Fictional Austrian palette: girls' names of these cohorts and ordinary surnames, not measured regional frequencies.
  AT: {
    firstNames: ["Герта", "Хильде", "Кристине", "Ингеборг", "Мария", "Анна", "Марта", "Грета", "Хедвиг", "Паула"],
    surnames: ["Грубер", "Хубер", "Вагнер", "Пихлер", "Штайнер", "Мозер", "Хофер", "Лайтнер", "Бергер", "Эггер"]
  },
  // Fictional Chilean palette: girls' names of these cohorts and ordinary surnames, not measured regional frequencies.
  CL: {
    firstNames: ["Мария", "Роса", "Ана", "Инес", "Эльса", "Ольга", "Тереса", "Луиса", "Эльвира", "Берта"],
    surnames: ["Гонсалес", "Муньос", "Рохас", "Диас", "Сото", "Контрерас", "Сильва", "Торрес", "Фуэнтес", "Эспиноса"]
  },
  // Fictional Argentine palette: Spanish and Italian families of these cohorts, not measured regional frequencies.
  AR: {
    firstNames: ["Мария", "Роса", "Ана", "Кармен", "Хуана", "Эльба", "Нелида", "Ирма", "Амалия", "Делия"],
    surnames: ["Гарсия", "Фернандес", "Родригес", "Гомес", "Росси", "Феррари", "Лопес", "Мартинес", "Суарес", "Бруно"]
  },
  // Fictional Philippine palette: Spanish given names and surnames common in these cohorts, not measured regional frequencies. A surname says nothing of origin.
  PH: {
    firstNames: ["Мария", "Роса", "Коразон", "Пас", "Ремедиос", "Лурдес", "Симплисия", "Консоласьон", "Пилар", "Эсперанса"],
    surnames: ["Сантос", "Рейес", "Крус", "Баутиста", "Мендоса", "Вильянуэва", "Кастильо", "Окампо", "Сальвадор", "Толентино"]
  },
  // Fictional Nigerian palettes: names in use by 1913-1921 (research notes) and ordinary second names, not measured frequencies. Names that tell of a birth (twins, the child after them) are left out. A name says nothing of origin or faith.
  NG: {
    firstNames: ["Аканке", "Асаби", "Амоке", "Абеби", "Айока", "Моренике", "Алаке", "Грейс", "Сара", "Маргарет"],
    surnames: ["Адейеми", "Огунлейе", "Акинола", "Оладипо", "Аджайи", "Балогун", "Адебайо", "Оджо"],
    byPlace: {
      "ng-suleja": { firstNames: ["Лади", "Лараба", "Амина", "Зайнабу", "Рамату", "Фацума", "Айшату"], surnames: ["Гарба", "Муса", "Ибрахим", "Шеху", "Бала", "Сани"] }
    }
  },
  // Fictional Thai palette: girls' names from pupils' lists of 1925-1930 (research notes); the surnames are ordinary words, no real family is meant, and a name says nothing of origin.
  TH: {
    firstNames: ["Сомбун", "Сомран", "Бунчу", "Прани", "Пратхин", "Сангуан", "Тхонгсук", "Буалай", "Нила", "Тхонгмуан"],
    surnames: ["Тхонгди", "Бунми", "Сисук", "Кэосай", "Интха", "Чайвонг", "Сукчай", "Пхромма"]
  },
  // Fictional Moroccan palette: given names met in the documents of these cohorts (research notes) and ordinary surnames; no family is meant, and a name says nothing of origin, language or faith.
  MA: {
    firstNames: ["Фатна", "Малика", "Саадия", "Аиша", "Фатима", "Хадиджа", "Зинеб", "Халима", "Рахма", "Рабиа"],
    surnames: ["Бенали", "Бенсаид", "Хаддад", "Наджар", "Саиди", "Дуккали", "Шауи", "Мансури", "Рашиди", "Хаджи"]
  },
  // Fictional combinations. Given names in Ettelaat, spring 1931. A later surname need not have been used at birth.
  IR: {
    firstNames: ["Рухание", "Шахрбану", "Малюк", "Малеке", "Хадидже", "Эффат", "Джамиле", "Парвине", "Ахтар"],
    surnames: ["Рахими", "Карими", "Хоссейни", "Азади", "Мохаммади", "Амини", "Нури", "Хашеми"]
  },
  // Fictional Japanese palette for the supported cohorts, not measured regional name frequencies.
  JP: {
    firstNames: ["Хару", "Фуми", "Ёси", "Сидзу", "Умэ", "Кику", "Сатико", "Тосико"],
    surnames: ["Сато", "Судзуки", "Такахаси", "Танака", "Ватанабэ", "Ито", "Ямамото", "Накамура"],
    surnameFirst: true
  },
  // Fictional palette, not a frequency table. No patronymic or marriage-driven surname replacement.
  ES: {
    firstNames: ["Мария дель Кармен", "Пилар", "Исабель", "Тереса", "Росарио", "Долорес", "Консепсьон", "Хосефа"],
    surnames: ["Гарсия Руис", "Лопес Мартин", "Перес Гомес", "Мартинес Диас", "Санчес Ромеро", "Фернандес Торрес"]
  },
  RU: {
    firstNames: ["Анна", "Валентина", "Галина", "Зоя", "Лидия", "Нина", "Раиса", "Тамара"],
    patronymics: ["Алексеевна", "Васильевна", "Ивановна", "Михайловна", "Николаевна", "Петровна", "Сергеевна"],
    surnames: ["Беляева", "Воронова", "Громова", "Крылова", "Лебедева", "Орлова", "Соколова", "Фёдорова"]
  },
  FR: {
    firstNames: ["Жанна", "Мадлен", "Сюзанна", "Симона", "Одетта", "Жермена", "Иветта", "Марсель"],
    surnames: ["Мартен", "Бернар", "Дюбуа", "Тома", "Робер", "Ришар", "Пети", "Дюран"]
  },
  US: {
    firstNames: ["Дороти", "Хелен", "Маргарет", "Рут", "Бетти", "Ширли", "Джоан", "Мэри"],
    surnames: ["Миллер", "Дэвис", "Уилсон", "Андерсон", "Тейлор", "Кларк", "Льюис", "Янг"]
  },
  GB: {
    firstNames: ["Джоан", "Айрин", "Дорис", "Эйлин", "Джойс", "Вера", "Сильвия", "Маргарет"],
    surnames: ["Тейлор", "Браун", "Ричардсон", "Хьюз", "Тёрнер", "Купер", "Уорд", "Беннет"]
  },
  PL: {
    firstNames: ["Барбара", "Кристина", "Ядвига", "Халина", "Зофья", "Ирена", "Данута", "Тереса"],
    surnames: ["Новак", "Ковальская", "Вишневская", "Домбровская", "Левандовская", "Зелиньская", "Шиманьская", "Возняк"]
  },
  // Italian women kept their own surname in documents; the surname here is hers, not a husband's.
  IT: {
    firstNames: ["Мария", "Джузеппина", "Анна", "Роза", "Кармела", "Джованна", "Тереза", "Лючия", "Анджела", "Катерина"],
    surnames: ["Росси", "Руссо", "Ферраро", "Эспозито", "Бьянки", "Романо", "Коломбо", "Риччи", "Марино", "Конти"]
  },
  DE: {
    firstNames: ["Гертруда", "Ильза", "Хильдегард", "Урсула", "Эрика", "Ирмгард", "Шарлотта", "Эльфрида", "Маргарета", "Герда"],
    surnames: ["Мюллер", "Шмидт", "Шнайдер", "Фишер", "Вебер", "Майер", "Вагнер", "Беккер", "Шульц", "Хофман"]
  },
  // Palladius transcription; family name first.
  CN: {
    firstNames: ["Сюин", "Гуйин", "Шучжэнь", "Юйлань", "Сюлань", "Фэнъин", "Шухуа", "Гуйлань", "Юйчжэнь", "Шулань"],
    surnames: ["Ван", "Ли", "Чжан", "Лю", "Чэнь", "Ян", "Чжао", "Хуан", "Чжоу", "У"],
    surnameFirst: true
  },
  FI: {
    firstNames: ["Айно", "Хельми", "Айли", "Элли", "Мартта", "Лемпи", "Сюльви", "Кертту", "Тююне", "Анна"],
    surnames: ["Виртанен", "Корхонен", "Мякинен", "Ниеминен", "Мякеля", "Хямяляйнен", "Лайне", "Хейккинен", "Койвисто", "Лехтонен"]
  },
  // Surnames became obligatory in Turkey only with the 1934 law; she carries the one her family took then.
  TR: {
    firstNames: ["Фатма", "Айше", "Эмине", "Хатидже", "Зейнеп", "Мерьем", "Шерифе", "Зехра", "Ханифе", "Хюррие"],
    surnames: ["Йылмаз", "Кая", "Демир", "Шахин", "Челик", "Йылдыз", "Арслан", "Озтюрк", "Айдын", "Доган"]
  },
  // Serbian names of women born 1900–1940; Russian transcription of the Cyrillic. Surnames do not change for women.
  RS: {
    firstNames: ["Милица", "Елена", "Любица", "Десанка", "Зорка", "Драгица", "Стана", "Ружица", "Вида", "Нада"],
    surnames: ["Петрович", "Йованович", "Николич", "Маркович", "Джорджевич", "Стоянович", "Илич", "Павлович", "Попович", "Живкович"]
  },
  // Croatian names of women born 1900–1940; surnames do not change for women.
  HR: {
    firstNames: ["Мария", "Ана", "Катарина", "Ивка", "Мира", "Вера", "Зденка", "Лерка", "Бранка", "Драгица"],
    surnames: ["Хорват", "Ковачевич", "Бабич", "Марич", "Новак", "Юрич", "Кнежевич", "Вукович", "Томич", "Краль"]
  },
  // Slovene names of women born 1900–1940; Russian transcription; surnames do not change for women.
  SI: {
    firstNames: ["Мария", "Ангела", "Франчишка", "Иванка", "Йожефа", "Милка", "Терезия", "Антония", "Зора", "Олга"],
    surnames: ["Новак", "Хорват", "Крайнц", "Котник", "Жагар", "Подобник", "Колар", "Врхунец", "Зупан", "Кос"]
  },
  // Names of women born 1900–1940 in Sarajevo, by naming tradition; Russian transcription; surnames do not change.
  BA: {
    firstNames: ["Фатима", "Хайра", "Эмина", "Зейна", "Сафия", "Милица", "Стана", "Йованка", "Ана", "Ката", "Ивка"],
    surnames: ["Хаджич", "Бегович", "Мехмедович", "Османович", "Савич", "Симич", "Деспич", "Йованович", "Перич", "Юрич", "Томич", "Марич"],
    groups: [
      { firstNames: ["Фатима", "Хайра", "Эмина", "Зейна", "Сафия"], surnames: ["Хаджич", "Бегович", "Мехмедович", "Османович"] },
      { firstNames: ["Милица", "Стана", "Йованка"], surnames: ["Савич", "Симич", "Деспич", "Йованович"] },
      { firstNames: ["Ана", "Ката", "Ивка"], surnames: ["Перич", "Юрич", "Томич", "Марич"] }
    ]
  },
  // Names of women born 1900–1940 on the Budva coast; Russian transcription; surnames do not change for women.
  ME: {
    firstNames: ["Милена", "Даница", "Мара", "Зорка", "Видосава", "Йока", "Любица", "Стана"],
    surnames: ["Зенович", "Медин", "Срзентич", "Кентера", "Любиша", "Вукчевич", "Радович", "Маркович"]
  },
  // Greek names of women born 1900–1940; Russian transcription. Surnames in the feminine genitive form she was born with.
  GR: {
    firstNames: ["Мария", "Элени", "Екатерини", "Василики", "Георгия", "Эвангелия", "Панайота", "Димитра", "Анастасия"],
    surnames: ["Пападопулу", "Георгиу", "Николау", "Иоанну", "Василиу", "Пападаки", "Атанасиу", "Константину"]
  }
};
