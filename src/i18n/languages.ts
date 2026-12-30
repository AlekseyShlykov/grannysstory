import phrases from "./phrases.json";

export const automaticLocales = ["fr", "es", "de", "ja", "zh", "ar"] as const;
export type AutomaticLocale = typeof automaticLocales[number];
export const locales = ["ru", "en", ...automaticLocales] as const;
export type Locale = typeof locales[number];
export const languageNames: Record<Locale, string> = {
  ru: "Русский", en: "English", fr: "Français", es: "Español", de: "Deutsch", ja: "日本語", zh: "简体中文", ar: "العربية"
};

export function isAutomatic(locale: Locale): locale is AutomaticLocale {
  return locale !== "ru" && locale !== "en";
}

export function languageTag(locale: Locale): string {
  return locale === "zh" ? "zh-Hans" : locale;
}

export const machineNotice: Record<AutomaticLocale, string> = {
  fr: "Traduction automatique par LLM",
  es: "Traducción automática con un LLM",
  de: "Automatische Übersetzung mit einem LLM",
  ja: "LLMによる自動翻訳",
  zh: "由大语言模型（LLM）自动翻译",
  ar: "ترجمة آلية بمساعدة نموذج لغوي كبير (LLM)"
};

export function languageDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function isCjk(locale: Locale): boolean {
  return locale === "ja" || locale === "zh";
}

// Keep the interface, recurring phrases and variable templates available without a network request.
// Columns follow automaticLocales. The full narrative dictionaries load only on selection.
type Row = readonly [string, string, string, string, string, string];
const copy: Record<string, Row> = {
  "Granny's Story": ["L’histoire de Mamie", "La historia de la abuela", "Omas Geschichte", "おばあちゃんの物語", "奶奶的故事", "حكاية جدّتي"],
  "Game menu": ["Menu du jeu", "Menú del juego", "Spielmenü", "ゲームメニュー", "游戏菜单", "قائمة اللعبة"],
  "Language": ["Langue", "Idioma", "Sprache", "言語", "语言", "اللغة"],
  "Loading language…": ["Chargement de la langue…", "Cargando idioma…", "Sprache wird geladen…", "言語を読み込んでいます…", "正在加载语言包…", "جارٍ تحميل اللغة…"],
  "Could not load this language. Check your connection and try again.": ["Impossible de charger cette langue. Vérifiez votre connexion et réessayez.", "No se pudo cargar el idioma. Comprueba tu conexión e inténtalo de nuevo.", "Die Sprache konnte nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.", "言語を読み込めませんでした。接続を確認して、もう一度お試しください。", "无法加载该语言。请检查网络连接后重试。", "تعذّر تحميل هذه اللغة. يُرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى."],
  "Another story": ["Une autre histoire", "Otra historia", "Andere Geschichte", "別の物語", "另一个故事", "حكاية أخرى"],
  "Skip to content": ["Aller au contenu", "Ir al contenido", "Zum Inhalt", "本文へ移動", "跳至正文", "تخطّي القائمة"],
  "Turn sound off": ["Couper le son", "Desactivar el sonido", "Ton ausschalten", "音を消す", "关闭声音", "كتم الصوت"],
  "Turn sound on": ["Activer le son", "Activar el sonido", "Ton einschalten", "音を出す", "开启声音", "تشغيل الصوت"],
  "Email Alex Shlykov": ["Écrire à Alex Shlykov", "Escribir a Alex Shlykov", "Alex Shlykov schreiben", "Alex Shlykov にメールを送る", "给 Alex Shlykov 发邮件", "مراسلة أليكس شليكوف"],
  "Created by Alex Shlykov": ["Un jeu d’Alex Shlykov", "Un juego de Alex Shlykov", "Ein Spiel von Alex Shlykov", "制作 Alex Shlykov", "作者 Alex Shlykov", "من إعداد أليكس شليكوف"],
  "A short interactive story of a long life, grounded in archival sources and people's memories.": ["Une courte histoire interactive sur une longue vie, inspirée d’archives et de souvenirs.", "Una breve historia interactiva sobre una larga vida, basada en archivos y recuerdos personales.", "Eine kurze interaktive Geschichte über ein langes Leben, gestützt auf Archivmaterial und persönliche Erinnerungen.", "記録と人々の記憶をもとに、長い人生をたどる短い対話の物語。", "一段关于漫长人生的简短互动故事，取材于档案和人们的回忆。", "حكاية تفاعلية قصيرة عن حياة طويلة، تستند إلى وثائق الأرشيف وذكريات الناس."],
  "See history through the eyes of ordinary people. Every story is generated at random. Its historical background and events are grounded in archival records and people's memories.": [
    "Découvrez l’histoire à travers le regard de gens ordinaires. Chaque récit est généré au hasard. Le contexte historique et les événements s’appuient sur des archives et des souvenirs personnels.",
    "Mira la historia a través de los ojos de la gente corriente. Cada relato se genera al azar. El contexto histórico y los acontecimientos se basan en documentos de archivo y recuerdos personales.",
    "Erlebe Geschichte aus der Sicht ganz gewöhnlicher Menschen. Jede Lebensgeschichte entsteht nach dem Zufallsprinzip. Der historische Hintergrund und die Ereignisse beruhen auf Archivmaterial und persönlichen Erinnerungen.",
    "ごく普通の人々の目を通して、歴史をたどってみましょう。物語は毎回ランダムに生成されます。時代背景や出来事は、当時の記録や人々の記憶に基づいています。",
    "透过普通人的眼睛看历史。每个故事都是随机生成的。故事中的时代背景和历史事件取材于档案和人们的回忆。",
    "كيف بدا التاريخ في عيون الناس العاديين؟ تتشكّل في كل مرة حكاية جديدة بطريقة عشوائية. وتستند أحداثها التاريخية وخلفيتها إلى وثائق الأرشيف وذكريات الناس."
  ],
  "Choose a birthplace and year of birth, or leave both to chance.": ["Choisissez un lieu et une année de naissance, ou laissez faire le hasard.", "Elige un lugar y un año de nacimiento o deja ambos al azar.", "Wähle Geburtsort und Geburtsjahr oder überlass beides dem Zufall.", "生まれた場所と年を選ぶか、両方ともおまかせにできます。", "选择出生地和出生年份，也可以让游戏随机选择。", "يمكنك اختيار مكان الولادة وسنتها أو تركهما للصدفة."],
  "Continue the conversation": ["Reprendre la conversation", "Continuar la conversación", "Gespräch fortsetzen", "話の続きを聞く", "继续交谈", "متابعة الحديث"],
  "Where was she born?": ["Où est-elle née ?", "¿Dónde nació?", "Wo wurde sie geboren?", "どこで生まれましたか？", "她出生在哪里？", "أين وُلدت؟"],
  "What year?": ["En quelle année ?", "¿En qué año?", "In welchem Jahr?", "何年に生まれましたか？", "她出生在哪一年？", "في أي سنة؟"],
  "Other places": ["Autres lieux", "Otros lugares", "Andere Orte", "その他の場所", "其他地方", "أماكن أخرى"],
  "Start with these details": ["Commencer avec ces choix", "Empezar con estos datos", "Mit dieser Auswahl beginnen", "この設定で始める", "按所选条件开始", "بدء الحكاية بهذه الاختيارات"],
  "Random story": ["Histoire au hasard", "Historia al azar", "Zufällige Geschichte", "おまかせで始める", "随机故事", "حكاية عشوائية"],
  "Loading local history…": ["Chargement de l’histoire locale…", "Cargando la historia local…", "Ortsgeschichte wird geladen…", "地域の歴史を読み込んでいます…", "正在加载当地历史…", "جارٍ تحميل تاريخ المنطقة…"],
  "The story could not be started.": ["Impossible de démarrer l’histoire.", "No se pudo iniciar la historia.", "Die Geschichte konnte nicht gestartet werden.", "物語を始められませんでした。", "无法开始故事。", "تعذّر بدء الحكاية."],
  "First choose whose story to listen to.": ["Choisissez d’abord quelle histoire écouter.", "Primero elige qué historia quieres escuchar.", "Wähle zuerst, wessen Geschichte du hören möchtest.", "まず、誰の話を聞くか選んでください。", "请先选择想听谁的故事。", "يجب أولًا اختيار الحكاية التي تريد سماعها."],
  "There is no such story for this place.": ["Cette histoire n’est pas disponible pour ce lieu.", "Esta historia no está disponible en este lugar.", "Für diesen Ort gibt es diese Geschichte nicht.", "この場所ではその物語を選べません。", "这个地方没有这样的故事。", "هذه الحكاية غير متاحة في هذا المكان."],
  "There is not enough data for a random story yet.": ["Il manque encore des données pour une histoire au hasard.", "Aún faltan datos para generar una historia al azar.", "Für eine zufällige Geschichte fehlen noch Daten.", "おまかせで始めるには、まだデータが足りません。", "暂无足够的数据生成随机故事。", "لا تتوفر بعد بيانات كافية لإنشاء حكاية عشوائية."],
  "This story is created from archival sources": ["Un récit fondé sur des archives", "Una historia basada en archivos", "Diese Geschichte beruht auf Archivquellen", "物語のもとになった記録", "本故事取材于档案资料", "تستند الحكاية إلى وثائق أرشيفية"],
  "Archives and official sources": ["Archives et sources officielles", "Archivos y fuentes oficiales", "Archive und amtliche Quellen", "公文書と公式資料", "档案和官方资料", "الأرشيف والمصادر الرسمية"],
  "country not specified": ["pays non précisé", "país sin especificar", "Land nicht angegeben", "国の指定なし", "未指定国家", "البلد غير محدد"],
  "Latest question and answer": ["Dernière question et réponse", "Última pregunta y respuesta", "Letzte Frage und Antwort", "直前の質問と答え", "最近一次问答", "آخر سؤال وجواب"],
  "What to ask": ["Que lui demander ?", "Qué preguntar", "Was möchtest du fragen?", "何を聞く？", "想问些什么？", "ماذا أسألها؟"],
  "Just a moment, let me find my glasses…": ["Un instant, je cherche mes lunettes…", "Un momento, que busco las gafas…", "Augenblick, ich suche nur meine Brille…", "ちょっと待ってね、眼鏡はどこかしら…", "等一下，我找找眼镜……", "لحظة، أين وضعت نظارتي…"],
  "Granny's strongest memory": ["Le souvenir le plus vif de Mamie", "El recuerdo más vivo de la abuela", "Omas lebhafteste Erinnerung", "おばあちゃんの心にいちばん残ったこと", "奶奶印象最深的回忆", "أكثر ما بقي في ذاكرة جدّتي"],
  "You can help improve this game. Give a thumbs-up to an event that stayed with you, or a thumbs-down to one that felt unnecessary.": ["Vous pouvez nous aider à améliorer ce jeu. Levez le pouce pour un événement qui vous a marqué, baissez-le si un événement vous a semblé superflu.", "Puedes ayudar a mejorar el juego. Pulsa el pulgar hacia arriba si recuerdas algo en especial o hacia abajo si te pareció que sobraba.", "Du kannst helfen, das Spiel zu verbessern. Gib Ereignissen, die dir im Gedächtnis geblieben sind, einen Daumen nach oben. Wirkte etwas überflüssig, gib ihm einen Daumen nach unten.", "ゲームをよりよくするため、心に残った出来事には親指を上げ、なくてもよいと感じた出来事には親指を下げてください。", "你可以帮忙改进这款游戏。对印象深刻的事件可以点个赞，觉得多余的可以点踩。", "يمكنك المساعدة في تحسين اللعبة. إذا بقي حدث في ذاكرتك، فاضغط على إشارة الإبهام لأعلى، وإذا شعرت أن حدثًا كان زائدًا فاضغط على إشارة الإبهام لأسفل."],
  "Timeline": ["Chronologie", "Cronología", "Zeitleiste", "年表", "年表", "تسلسل الأحداث"],
  "Historical context": ["Contexte historique", "Contexto histórico", "Historischer Hintergrund", "時代背景", "历史背景", "السياق التاريخي"],
  "Personal life": ["Vie personnelle", "Vida personal", "Privatleben", "暮らし", "个人生活", "الحياة الشخصية"],
  "birth": ["naissance", "nacimiento", "Geburt", "誕生", "出生", "الولادة"],
  "Birth": ["Naissance", "Nacimiento", "Geburt", "誕生", "出生", "الولادة"],
  "Her city was under occupation at the time.": ["Sa ville était alors occupée.", "Su ciudad estaba ocupada en aquel momento.", "Ihre Stadt war damals besetzt.", "当時、彼女の町は占領下にありました。", "当时她所在的城市被占领了。", "كانت مدينتها تحت الاحتلال آنذاك."],
  "She did not speak about this today.": ["Elle n’en a pas parlé aujourd’hui.", "Hoy no habló de esto.", "Davon hat sie heute nicht erzählt.", "今日はこのことを話しませんでした。", "今天她没有提起这件事。", "لم تذكر ذلك في حديثنا اليوم."],
  "Source": ["Source", "Fuente", "Quelle", "出典", "来源", "المصدر"],
  "Years later": ["Des années plus tard", "Años después", "Jahre später", "何年もたって", "多年以后", "بعد سنوات"],
  "At the same time": ["À la même époque", "En esa misma época", "Zur selben Zeit", "同じ頃", "与此同时", "في الوقت نفسه"],
  "Relevant": ["À garder", "Me pareció importante", "Behalten", "心に残った", "印象深刻", "حدث مهم"],
  "Not relevant": ["Superflu", "Me pareció innecesario", "Überflüssig", "なくてもよい", "觉得多余", "حدث زائد"],
  "Rate": ["Évaluer", "Valorar", "Bewerten", "評価", "评价", "تقييم الحدث"],
  "My other games": ["Mes autres jeux", "Mis otros juegos", "Meine anderen Spiele", "ほかの作品", "我的其他游戏", "ألعابي الأخرى"],
  "Subscribe to my updates": ["Suivre mon actualité", "Suscribirme a las novedades", "Neuigkeiten abonnieren", "新着情報を受け取る", "订阅我的动态", "الاشتراك في أخباري"],
  "Share the game": ["Partager le jeu", "Compartir el juego", "Spiel teilen", "ゲームを共有", "分享游戏", "مشاركة اللعبة"],
  "Listen to another life": ["Écouter une autre histoire", "Escuchar otra vida", "Eine andere Lebensgeschichte hören", "別の人生の話を聞く", "听听另一段人生", "الاستماع إلى حكاية أخرى"],
  "The game link has been copied to the clipboard.": ["Le lien du jeu a été copié.", "Se ha copiado el enlace al portapapeles.", "Der Link zum Spiel wurde kopiert.", "ゲームのリンクをコピーしました。", "游戏链接已复制到剪贴板。", "نُسخ رابط اللعبة إلى الحافظة."],
  "The link could not be copied.": ["Impossible de copier le lien.", "No se pudo copiar el enlace.", "Der Link konnte nicht kopiert werden.", "リンクをコピーできませんでした。", "无法复制链接。", "تعذّر نسخ الرابط."],
  "If you would like to leave feedback or point out an inaccuracy, email me at": ["Pour me faire part de vos remarques ou signaler une erreur, écrivez-moi à", "Si quieres dejar un comentario o señalar algún error, escríbeme a", "Für Rückmeldungen oder Hinweise auf Ungenauigkeiten schreib mir an", "ご意見や間違いのご指摘はこちらまで", "如有反馈或发现不准确之处，请发邮件至", "لإبداء ملاحظة أو التنبيه إلى خطأ، يمكن مراسلتي على"],
  "Actions and author links": ["Actions et liens de l’auteur", "Acciones y enlaces del autor", "Aktionen und Links zum Autor", "操作と作者のリンク", "操作和作者链接", "خيارات وروابط المطوّر"],
  "Replay this life": ["Revoir cette vie", "Volver a ver esta vida", "Dieses Leben noch einmal ansehen", "この人生を振り返る", "回顾她的一生", "استعادة شريط حياتها"],
  "Play": ["Lecture", "Reproducir", "Abspielen", "再生", "播放", "تشغيل"],
  "Pause": ["Pause", "Pausa", "Pause", "一時停止", "暂停", "إيقاف مؤقت"],
  "Speed": ["Vitesse", "Velocidad", "Tempo", "速度", "速度", "السرعة"],
  "Playback speed": ["Vitesse de lecture", "Velocidad de reproducción", "Wiedergabetempo", "再生速度", "播放速度", "سرعة العرض"],
  "Other possibility": ["Autre possibilité", "Otra posibilidad", "Andere Möglichkeit", "もう一つの可能性", "另一种可能", "احتمال آخر"],
  "The conversation ended": ["Fin de la conversation", "Terminó la conversación", "Ende des Gesprächs", "会話の終わり", "交谈结束", "انتهى الحديث"],
  "The paths this life might have taken": ["Les chemins qu’elle aurait pu prendre", "Los caminos que pudo tomar su vida", "Wie ihr Leben hätte verlaufen können", "歩んだかもしれない道", "人生可能走过的路", "كيف كان يمكن أن تسير حياتها؟"],
  "Chosen life": ["Vie choisie", "Vida elegida", "Gewähltes Leben", "選んだ人生", "选定的人生", "الحياة التي عاشتها"],
  "Another possibility": ["Autre possibilité", "Otra posibilidad", "Andere Möglichkeit", "別の可能性", "另一种可能", "احتمال آخر"],
  "All possible paths through this life": ["Tous les chemins possibles de cette vie", "Todos los caminos posibles de esta vida", "Alle möglichen Lebenswege", "すべての人生の分かれ道", "这段人生的所有可能路径", "كل المسارات الممكنة لحياتها"],
  "Her life in the conversation": ["Sa vie au fil de la conversation", "Su vida en la conversación", "Ihr Leben im Gespräch", "会話でたどる人生", "交谈中回顾的人生", "حياتها كما روتها"],
  "Period": ["Période", "Etapa", "Abschnitt", "時期", "时期", "الفترة"],
  "of": ["sur", "de", "von", "/", "/", "من"],
  "Paths {{0}}": ["Avant la première question, {{0}} vies étaient possibles. Le trait plein représente sa vie, les pointillés les autres possibilités.", "Antes de la primera pregunta había {{0}} vidas posibles. La línea continua muestra la vida elegida y las discontinuas, las demás.", "Vor der ersten Frage waren {{0}} Lebenswege möglich. Die durchgezogene Linie zeigt den gewählten Weg, die gestrichelten die anderen.", "最初の質問の前には、{{0}}通りの人生がありました。実線は選んだ人生、点線はほかの可能性を示しています。", "在第一个问题之前，人生有{{0}}种走法。实线表示选定的人生，虚线表示其他可能。", "كان عدد المسارات الممكنة لحياتها قبل السؤال الأول {{0}}. الخط المتصل يمثّل الحياة التي عاشتها، والخطوط المتقطعة تمثّل الاحتمالات الأخرى."],
  "Moved to {{0}} to study": ["Partie étudier à {{0}}", "Se mudó a {{0}} para estudiar", "Zum Studium nach {{0}} gezogen", "進学のため{{0}}に移った", "去{{0}}求学", "انتقلت إلى {{0}} للدراسة"],
  "Moved to {{0}} with the person she loved": ["Partie à {{0}} avec la personne qu’elle aimait", "Se mudó a {{0}} con la persona que amaba", "Mit ihrer Liebe nach {{0}} gezogen", "大切な人と{{0}}に移った", "和心爱的人搬到{{0}}", "انتقلت إلى {{0}} مع من أحبّت"],
  "Began a new life in {{0}}": ["Début d’une nouvelle vie à {{0}}", "Empezó una nueva vida en {{0}}", "Ein neues Leben in {{0}} begonnen", "{{0}}で新しい暮らしを始めた", "在{{0}}开始新生活", "بدأت حياة جديدة في {{0}}"],
  "Inspired by real lives": ["Des vies réelles pour inspiration", "Inspirado en vidas reales", "Von echten Lebensgeschichten inspiriert", "実際の人生から着想を得て", "灵感来自真实人生", "مستوحاة من قصص حقيقية"],
  "Where the memories come from": ["D’où viennent les souvenirs", "De dónde vienen los recuerdos", "Woher die Erinnerungen stammen", "思い出のもとになったもの", "这些回忆从何而来", "من أين أتت هذه الذكريات؟"],
  "Based on research, interviews and archives of personal histories.": ["D’après des études, des entretiens et des archives de récits de vie.", "Basado en estudios, entrevistas y archivos de historias de vida.", "Grundlage sind Studien, Interviews und archivierte Lebensgeschichten.", "研究、インタビュー、個人の体験を記録した資料に基づいています。", "资料来自研究、访谈和个人经历档案。", "استنادًا إلى أبحاث ومقابلات ومحفوظات تضمّ سيرًا شخصية."],
  "What kind of family is she from?": ["Dans quelle famille est-elle née ?", "¿En qué familia nació?", "Aus welcher Familie stammt sie?", "どんな家庭に生まれましたか？", "她出生在什么样的家庭？", "إلى أي أسرة تنتمي؟"],
  "A Black family": ["Une famille noire", "Una familia negra", "Eine Schwarze Familie", "黒人の家庭", "黑人家庭", "أسرة سوداء"],
  "A white family": ["Une famille blanche", "Una familia blanca", "Eine weiße Familie", "白人の家庭", "白人家庭", "أسرة بيضاء"],
  "Where and when were you born?": ["Où et quand es-tu née ?", "¿Dónde y cuándo naciste?", "Wo und wann bist du geboren?", "いつ、どこで生まれたの？", "你是什么时候、在哪里出生的？", "أين ومتى وُلدتِ؟"],
  "Do you remember where you were born?": ["Tu te souviens d’où tu es née ?", "¿Recuerdas dónde naciste?", "Weißt du noch, wo du geboren bist?", "生まれた場所を覚えてる？", "你还记得自己出生在哪里吗？", "أتذكرين أين وُلدتِ؟"],
  "I wasn't even a year old then.": ["Je n’avais même pas un an.", "Aún no había cumplido un año.", "Ich war noch kein Jahr alt.", "まだ一歳にもなってなかったね。", "那时我还不到一岁。", "لم أكن قد أتممت عامي الأول بعد."],
  "I was just one then.": ["Je n’avais qu’un an.", "Solo tenía un año.", "Ich war gerade ein Jahr alt.", "まだ一歳だったよ。", "那时我才一岁。", "كان عمري سنة واحدة فقط."],
  "I was {{0}} then.": ["J’avais {{0}} à l’époque.", "Entonces tenía {{0}}.", "Damals war ich {{0}} alt.", "あの頃は{{0}}だったね。", "那时我{{0}}。", "كان عمري وقتها {{0}}."],
  "Now {{0}} {{1}}": ["Nous sommes en {{0}}, tu as {{1}}.", "Estamos en {{0}} y tienes {{1}}.", "Wir haben {{0}} und du bist {{1}} alt.", "今は{{0}}年で、{{1}}だね。", "现在是{{0}}年，你{{1}}了。", "نحن الآن في عام {{0}}، وعمركِ {{1}}."],
  "Then {{0}} {{1}}": ["En {{0}}, tu avais {{1}}.", "En {{0}} tenías {{1}}.", "{{0}} warst du {{1}} alt.", "{{0}}年は{{1}}だったね。", "{{0}}年，你{{1}}。", "في عام {{0}} كان عمركِ {{1}}."],
  "under a year old": ["moins d’un an", "menos de un año", "unter einem Jahr", "1歳未満", "未满1岁", "أقل من سنة"],
  "1 year": ["1 an", "1 año", "1 Jahr", "1歳", "1岁", "سنة واحدة"],
  "{{0}} years": ["{{0}} ans", "{{0}} años", "{{0}} Jahre", "{{0}}歳", "{{0}}岁", "{{0}} سنة"],
  "I was told later that": ["On me l’a raconté plus tard.", "Me lo contaron más tarde.", "Das hat man mir später erzählt.", "あとで聞いた話だけど、", "我后来听说，", "عرفت فيما بعد ما حدث."],
  "Mum often recalled later that": ["Maman en reparlait souvent.", "Mamá lo recordaba a menudo.", "Mama hat später oft davon erzählt.", "母があとでよく話してたけど、", "妈妈后来常提起，", "كانت أمي كثيرًا ما تذكر ذلك فيما بعد."],
  "I can't remember it myself, but the grown-ups said later that": ["Je ne m’en souviens pas moi-même, les grands me l’ont raconté.", "Yo no lo recuerdo, me lo contaron los mayores.", "Ich weiß es nur aus den Erzählungen der Erwachsenen.", "私は覚えてないけど、大人たちの話ではね、", "我自己不记得了，后来听大人说，", "لا أذكر ذلك بنفسي، لكن الكبار حكوا لي عنه فيما بعد."],
  "I remember the grown-ups saying over supper that": ["Je me souviens que les grands en parlaient à table.", "Recuerdo que los mayores lo comentaban durante la cena.", "Ich weiß noch, wie die Erwachsenen beim Abendessen davon sprachen.", "夕飯のとき、大人たちが話してたのを覚えてるよ。", "我记得大人们吃晚饭时说，", "أذكر أن الكبار كانوا يتحدثون في ذلك على العشاء."],
  "I overheard the grown-ups saying under their breath that": ["J’ai entendu les grands en parler tout bas.", "Oí a los mayores hablar de eso en voz baja.", "Ich hörte die Erwachsenen leise darüber reden.", "大人たちがひそひそ話してるのが聞こえてね。", "我听见大人们悄声议论，", "سمعت الكبار يتهامسون بالأمر."],
  "I wasn't there, but everyone knew that": ["Je n’y étais pas, mais tout le monde le savait.", "No estaba allí, pero todo el mundo lo sabía.", "Ich war nicht dort, aber alle wussten es.", "その場にいなかったけど、みんな知ってたよ。", "当时我不在场，可大家都知道，", "لم أكن هناك، لكن الجميع كانوا يعرفون."],
  "The grown-ups often said back then that": ["Les grands en parlaient souvent à l’époque.", "Los mayores hablaban mucho de eso entonces.", "Damals haben die Erwachsenen oft davon gesprochen.", "あの頃、大人たちがよく話してたよ。", "那时大人们常说，", "كان الكبار يتحدثون عن ذلك كثيرًا في تلك الأيام."],
  "At home the talk kept coming back to the fact that": ["À la maison, on en revenait toujours à ça.", "En casa siempre volvíamos al mismo tema.", "Zu Hause kamen wir immer wieder darauf zurück.", "家ではいつもその話になったね。", "那时候家里总说起这件事。", "كان الحديث في البيت يعود إلى هذا كل مرة."],
};

export function phrase(locale: Locale, english: string, ...args: (string | number)[]): string {
  const pattern = authored(locale, english) ?? english;
  return pattern.replace(/\{\{(\d+)\}\}/gu, (token, n: string) => String(args[Number(n)] ?? token));
}

export function authored(locale: Locale, english: string): string | undefined {
  if (!isAutomatic(locale)) return undefined;
  const row = copy[english] ?? (phrases as Record<string, string[]>)[english];
  return row?.[automaticLocales.indexOf(locale)];
}

type Dictionary = Record<string, string>;
const dictionaries = new Map<AutomaticLocale, Dictionary>();
const loaders = import.meta.glob<Dictionary>("./machine/*.json", { import: "default" });

export function languageReady(locale: Locale): boolean {
  return !isAutomatic(locale) || dictionaries.has(locale);
}

// A player can pick a language before the first service worker takes control.
// Replay just that hashed chunk through its normal fetch handler once it does.
function cacheEarlyLanguage(locale: AutomaticLocale): void {
  const prefix = new URL(`${import.meta.env.BASE_URL}assets/${locale}-`, document.baseURI).href;
  const resource = performance.getEntriesByType?.("resource")
    .find(({ name }) => name.startsWith(prefix) && name.endsWith(".js"));
  if (!resource) return;
  const warm = () => { void fetch(resource.name, { cache: "force-cache" }).catch(() => undefined); };
  if (navigator.serviceWorker.controller) warm();
  else navigator.serviceWorker.addEventListener("controllerchange", warm, { once: true });
}

export async function loadLanguage(locale: Locale): Promise<void> {
  if (!isAutomatic(locale) || dictionaries.has(locale)) return;
  const load = loaders[`./machine/${locale}.json`];
  if (!load) throw new Error("Missing language pack");
  const early = import.meta.env.PROD && "serviceWorker" in navigator && !navigator.serviceWorker.controller;
  const entries = await load();
  if (!entries || typeof entries !== "object" || Array.isArray(entries) || !Object.keys(entries).length
    || Object.values(entries).some(text => typeof text !== "string" || !text.trim())) throw new Error("Invalid language pack");
  dictionaries.set(locale, entries);
  if (early) cacheEarlyLanguage(locale);
}

export function localizedLine(locale: Locale, english: string): string | undefined {
  if (!isAutomatic(locale)) return undefined;
  const entries = dictionaries.get(locale);
  const override = authored(locale, english);
  if (override) return override;
  if (entries && Object.hasOwn(entries, english)) return entries[english];
  // Atlas headings can be the first sentence without its punctuation.
  for (const end of [".", "?", "!", "…"]) {
    const key = english + end;
    const value = authored(locale, key) ?? entries?.[key];
    if (value) return value.replace(/[.!?…。！？؟]+$/u, "").trimEnd();
  }
  return undefined;
}
