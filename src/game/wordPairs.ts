import type { Level } from "@/game/vocabularyData";
import type { Lang } from "@/i18n/translations";

/** Word pairs (synonyms and antonyms) for the game "Slovní páry", with levels like the rest of the vocabulary. */
export interface WordPair {
  a: string;
  b: string;
  type: "synonym" | "antonym";
  level: Level;
  trA: Record<Exclude<Lang, "de">, string>;
  trB: Record<Exclude<Lang, "de">, string>;
}

export const WORD_PAIRS: WordPair[] = [
  { a: "anfangen", b: "beginnen", type: "synonym", level: "A1", trA: { cs: "začít", ko: "시작하다", en: "to start", pl: "zaczynać", uk: "почати", sk: "začať" }, trB: { cs: "začít", ko: "시작하다", en: "to begin", pl: "rozpoczynać", uk: "розпочати", sk: "začínať" } },
  { a: "groß", b: "klein", type: "antonym", level: "A1", trA: { cs: "velký", ko: "크다", en: "big", pl: "duży", uk: "великий", sk: "veľký" }, trB: { cs: "malý", ko: "작다", en: "small", pl: "mały", uk: "малий", sk: "malý" } },
  { a: "schnell", b: "langsam", type: "antonym", level: "A1", trA: { cs: "rychlý", ko: "빠르다", en: "fast", pl: "szybki", uk: "швидкий", sk: "rýchly" }, trB: { cs: "pomalý", ko: "느리다", en: "slow", pl: "powolny", uk: "повільний", sk: "pomalý" } },
  { a: "kaufen", b: "verkaufen", type: "antonym", level: "A1", trA: { cs: "kupovat", ko: "사다", en: "to buy", pl: "kupować", uk: "купувати", sk: "kupovať" }, trB: { cs: "prodávat", ko: "팔다", en: "to sell", pl: "sprzedawać", uk: "продавати", sk: "predávať" } },
  { a: "krank", b: "gesund", type: "antonym", level: "A1", trA: { cs: "nemocný", ko: "아프다", en: "sick", pl: "chory", uk: "хворий", sk: "chorý" }, trB: { cs: "zdravý", ko: "건강하다", en: "healthy", pl: "zdrowy", uk: "здоровий", sk: "zdravý" } },
  { a: "sauber", b: "schmutzig", type: "antonym", level: "A1", trA: { cs: "čistý", ko: "깨끗하다", en: "clean", pl: "czysty", uk: "чистий", sk: "čistý" }, trB: { cs: "špinavý", ko: "더럽다", en: "dirty", pl: "brudny", uk: "брудний", sk: "špinavý" } },
  { a: "laut", b: "leise", type: "antonym", level: "A1", trA: { cs: "hlasitý", ko: "시끄럽다", en: "loud", pl: "głośny", uk: "гучний", sk: "hlasný" }, trB: { cs: "tichý", ko: "조용하다", en: "quiet", pl: "cichy", uk: "тихий", sk: "tichý" } },
  { a: "alt", b: "neu", type: "antonym", level: "A1", trA: { cs: "starý", ko: "오래된", en: "old", pl: "stary", uk: "старий", sk: "starý" }, trB: { cs: "nový", ko: "새로운", en: "new", pl: "nowy", uk: "новий", sk: "nový" } },
  { a: "öffnen", b: "schließen", type: "antonym", level: "A1", trA: { cs: "otevřít", ko: "열다", en: "to open", pl: "otwierać", uk: "відкрити", sk: "otvoriť" }, trB: { cs: "zavřít", ko: "닫다", en: "to close", pl: "zamykać", uk: "закрити", sk: "zatvoriť" } },
  { a: "stark", b: "schwach", type: "antonym", level: "A1", trA: { cs: "silný", ko: "강하다", en: "strong", pl: "silny", uk: "сильний", sk: "silný" }, trB: { cs: "slabý", ko: "약하다", en: "weak", pl: "słaby", uk: "слабкий", sk: "slabý" } },
  { a: "Antwort", b: "Frage", type: "antonym", level: "A1", trA: { cs: "odpověď", ko: "대답", en: "answer", pl: "odpowiedź", uk: "відповідь", sk: "odpoveď" }, trB: { cs: "otázka", ko: "질문", en: "question", pl: "pytanie", uk: "питання", sk: "otázka" } },
  { a: "billig", b: "teuer", type: "antonym", level: "A1", trA: { cs: "levný", ko: "싸다", en: "cheap", pl: "tani", uk: "дешевий", sk: "lacný" }, trB: { cs: "drahý", ko: "비싸다", en: "expensive", pl: "drogi", uk: "дорогий", sk: "drahý" } },
  { a: "anfangen", b: "aufhören", type: "antonym", level: "A1", trA: { cs: "začít", ko: "시작하다", en: "to start", pl: "zaczynać", uk: "почати", sk: "začať" }, trB: { cs: "skončit / přestat", ko: "그만두다", en: "to stop", pl: "kończyć", uk: "припинити", sk: "prestať" } },
  { a: "warm", b: "kalt", type: "antonym", level: "A1", trA: { cs: "teplý", ko: "따뜻하다", en: "warm", pl: "ciepły", uk: "теплий", sk: "teplý" }, trB: { cs: "studený", ko: "차갑다", en: "cold", pl: "zimny", uk: "холодний", sk: "studený" } },
  { a: "gut", b: "schlecht", type: "antonym", level: "A1", trA: { cs: "dobrý", ko: "좋다", en: "good", pl: "dobry", uk: "добрий", sk: "dobrý" }, trB: { cs: "špatný", ko: "나쁘다", en: "bad", pl: "zły", uk: "поганий", sk: "zlý" } },
  { a: "lang", b: "kurz", type: "antonym", level: "A1", trA: { cs: "dlouhý", ko: "길다", en: "long", pl: "długi", uk: "довгий", sk: "dlhý" }, trB: { cs: "krátký", ko: "짧다", en: "short", pl: "krótki", uk: "короткий", sk: "krátky" } },
  { a: "viel", b: "wenig", type: "antonym", level: "A1", trA: { cs: "hodně", ko: "많이", en: "a lot", pl: "dużo", uk: "багато", sk: "veľa" }, trB: { cs: "málo", ko: "적게", en: "little", pl: "mało", uk: "мало", sk: "málo" } },
  { a: "voll", b: "leer", type: "antonym", level: "A1", trA: { cs: "plný", ko: "가득 차다", en: "full", pl: "pełny", uk: "повний", sk: "plný" }, trB: { cs: "prázdný", ko: "비어 있다", en: "empty", pl: "pusty", uk: "порожній", sk: "prázdny" } },
  { a: "links", b: "rechts", type: "antonym", level: "A1", trA: { cs: "vlevo", ko: "왼쪽", en: "left", pl: "po lewej", uk: "ліворуч", sk: "vľavo" }, trB: { cs: "vpravo", ko: "오른쪽", en: "right", pl: "po prawej", uk: "праворуч", sk: "vpravo" } },
  { a: "Tag", b: "Nacht", type: "antonym", level: "A1", trA: { cs: "den", ko: "낮", en: "day", pl: "dzień", uk: "день", sk: "deň" }, trB: { cs: "noc", ko: "밤", en: "night", pl: "noc", uk: "ніч", sk: "noc" } },
  { a: "richtig", b: "falsch", type: "antonym", level: "A1", trA: { cs: "správně", ko: "맞다", en: "correct", pl: "dobrze", uk: "правильно", sk: "správne" }, trB: { cs: "špatně", ko: "틀리다", en: "wrong", pl: "źle", uk: "неправильно", sk: "nesprávne" } },
  { a: "oben", b: "unten", type: "antonym", level: "A1", trA: { cs: "nahoře", ko: "위에", en: "at the top", pl: "na górze", uk: "вгорі", sk: "hore" }, trB: { cs: "dole", ko: "아래에", en: "at the bottom", pl: "na dole", uk: "внизу", sk: "dole" } },
  { a: "früh", b: "spät", type: "antonym", level: "A1", trA: { cs: "brzy", ko: "일찍", en: "early", pl: "wcześnie", uk: "рано", sk: "skoro" }, trB: { cs: "pozdě", ko: "늦게", en: "late", pl: "późno", uk: "пізно", sk: "neskoro" } },
  { a: "gehen", b: "laufen", type: "synonym", level: "A1-A2", trA: { cs: "jít", ko: "가다", en: "to walk", pl: "chodzić", uk: "йти", sk: "chodiť" }, trB: { cs: "běžet / jít rychle", ko: "달리다", en: "to run", pl: "biegać", uk: "бігти", sk: "bežať" } },
  { a: "schauen", b: "sehen", type: "synonym", level: "A1-A2", trA: { cs: "dívat se", ko: "바라보다", en: "to look", pl: "patrzeć", uk: "дивитися", sk: "pozerať" }, trB: { cs: "vidět", ko: "보다", en: "to see", pl: "widzieć", uk: "бачити", sk: "vidieť" } },
  { a: "sprechen", b: "reden", type: "synonym", level: "A1-A2", trA: { cs: "mluvit", ko: "말하다", en: "to speak", pl: "mówić", uk: "говорити", sk: "hovoriť" }, trB: { cs: "hovořit", ko: "이야기하다", en: "to talk", pl: "rozmawiać", uk: "розмовляти", sk: "rozprávať" } },
  { a: "Arbeit", b: "Job", type: "synonym", level: "A1-A2", trA: { cs: "práce", ko: "일", en: "work", pl: "praca", uk: "робота", sk: "práca" }, trB: { cs: "práce/zaměstnání", ko: "직업", en: "job", pl: "praca/zajęcie", uk: "зайнятість", sk: "zamestnanie" } },
  { a: "kommen", b: "gehen", type: "antonym", level: "A1-A2", trA: { cs: "přijít", ko: "오다", en: "to come", pl: "przychodzić", uk: "приходити", sk: "prísť" }, trB: { cs: "odejít", ko: "가다", en: "to go", pl: "odchodzić", uk: "йти", sk: "ísť" } },
  { a: "fahren", b: "reisen", type: "synonym", level: "A1-A2", trA: { cs: "jet", ko: "가다", en: "to drive", pl: "jechać", uk: "їхати", sk: "jazdiť" }, trB: { cs: "cestovat", ko: "여행하다", en: "to travel", pl: "podróżować", uk: "подорожувати", sk: "cestovať" } },
  { a: "beginnen", b: "starten", type: "synonym", level: "A1-A2", trA: { cs: "začít", ko: "시작하다", en: "to begin", pl: "zaczynać", uk: "почати", sk: "začať" }, trB: { cs: "odstartovat", ko: "출발하다", en: "to start", pl: "startować", uk: "стартувати", sk: "odštartovať" } },
  { a: "lieben", b: "hassen", type: "antonym", level: "A1-A2", trA: { cs: "milovat", ko: "사랑하다", en: "to love", pl: "kochać", uk: "любити", sk: "milovať" }, trB: { cs: "nenávidět", ko: "미워하다", en: "to hate", pl: "nienawidzić", uk: "ненавидіти", sk: "nenávidieť" } },
  { a: "gewinnen", b: "verlieren", type: "antonym", level: "A1-A2", trA: { cs: "vyhrát", ko: "이기다", en: "to win", pl: "wygrywać", uk: "перемогти", sk: "vyhrať" }, trB: { cs: "prohrát", ko: "지다", en: "to lose", pl: "przegrywać", uk: "програти", sk: "prehrať" } },
  { a: "hell", b: "dunkel", type: "antonym", level: "A1-A2", trA: { cs: "světlý", ko: "밝은", en: "bright", pl: "jasny", uk: "світлий", sk: "svetlý" }, trB: { cs: "tmavý", ko: "어두운", en: "dark", pl: "ciemny", uk: "темний", sk: "tmavý" } },
  { a: "jung", b: "alt", type: "antonym", level: "A1-A2", trA: { cs: "mladý", ko: "젊다", en: "young", pl: "młody", uk: "молодий", sk: "mladý" }, trB: { cs: "starý", ko: "늙다", en: "old", pl: "stary", uk: "старий", sk: "starý" } },
  { a: "nass", b: "trocken", type: "antonym", level: "A1-A2", trA: { cs: "mokrý", ko: "젖다", en: "wet", pl: "mokry", uk: "мокрий", sk: "mokrý" }, trB: { cs: "suchý", ko: "마르다", en: "dry", pl: "suchy", uk: "сухий", sk: "suchý" } },
  { a: "schwer", b: "leicht", type: "antonym", level: "A1-A2", trA: { cs: "těžký", ko: "무겁다", en: "heavy", pl: "ciężki", uk: "важкий", sk: "ťažký" }, trB: { cs: "lehký", ko: "가볍다", en: "light", pl: "lekki", uk: "легкий", sk: "ľahký" } },
  { a: "Eingang", b: "Ausgang", type: "antonym", level: "A1-A2", trA: { cs: "vchod", ko: "입구", en: "entrance", pl: "wejście", uk: "вхід", sk: "vchod" }, trB: { cs: "východ", ko: "출구", en: "exit", pl: "wyjście", uk: "вихід", sk: "východ" } },
  { a: "Anfang", b: "Ende", type: "antonym", level: "A1-A2", trA: { cs: "začátek", ko: "시작", en: "beginning", pl: "początek", uk: "початок", sk: "začiatok" }, trB: { cs: "konec", ko: "끝", en: "end", pl: "koniec", uk: "кінець", sk: "koniec" } },
  { a: "immer", b: "nie", type: "antonym", level: "A1-A2", trA: { cs: "vždy", ko: "항상", en: "always", pl: "zawsze", uk: "завжди", sk: "vždy" }, trB: { cs: "nikdy", ko: "절대 ~ 않다", en: "never", pl: "nigdy", uk: "ніколи", sk: "nikdy" } },
  { a: "drücken", b: "ziehen", type: "antonym", level: "A1-A2", trA: { cs: "tlačit", ko: "밀다", en: "to push", pl: "pchać", uk: "штовхати", sk: "tlačiť" }, trB: { cs: "táhnout", ko: "당기다", en: "to pull", pl: "ciągnąć", uk: "тягнути", sk: "ťahať" } },
  { a: "einsteigen", b: "aussteigen", type: "antonym", level: "A1-A2", trA: { cs: "nastoupit", ko: "타다", en: "to get on", pl: "wsiadać", uk: "сідати (у транспорт)", sk: "nastúpiť" }, trB: { cs: "vystoupit", ko: "내리다", en: "to get off", pl: "wysiadać", uk: "виходити (з транспорту)", sk: "vystúpiť" } },
  { a: "suchen", b: "finden", type: "antonym", level: "A1-A2", trA: { cs: "hledat", ko: "찾다", en: "to look for", pl: "szukać", uk: "шукати", sk: "hľadať" }, trB: { cs: "najít", ko: "찾아내다", en: "to find", pl: "znaleźć", uk: "знайти", sk: "nájsť" } },
  { a: "geben", b: "nehmen", type: "antonym", level: "A1-A2", trA: { cs: "dát", ko: "주다", en: "to give", pl: "dawać", uk: "давати", sk: "dať" }, trB: { cs: "vzít", ko: "받다 / 가지다", en: "to take", pl: "brać", uk: "брати", sk: "vziať" } },
  { a: "Sommer", b: "Winter", type: "antonym", level: "A1-A2", trA: { cs: "léto", ko: "여름", en: "summer", pl: "lato", uk: "літо", sk: "leto" }, trB: { cs: "zima", ko: "겨울", en: "winter", pl: "zima", uk: "зима", sk: "zima" } },
  { a: "einpacken", b: "auspacken", type: "antonym", level: "A1-A2", trA: { cs: "zabalit", ko: "싸다 / 포장하다", en: "to pack", pl: "zapakować", uk: "запакувати", sk: "zabaliť" }, trB: { cs: "vybalit", ko: "풀다", en: "to unpack", pl: "rozpakować", uk: "розпакувати", sk: "vybaliť" } },
  { a: "schön", b: "hübsch", type: "synonym", level: "A1-A2", trA: { cs: "krásný", ko: "아름답다", en: "beautiful", pl: "piękny", uk: "гарний", sk: "krásny" }, trB: { cs: "hezký", ko: "예쁘다", en: "pretty", pl: "ładny", uk: "симпатичний", sk: "pekný" } },
  { a: "froh", b: "glücklich", type: "synonym", level: "A1-A2", trA: { cs: "rád / veselý", ko: "기쁘다", en: "glad", pl: "zadowolony", uk: "радий", sk: "rád / veselý" }, trB: { cs: "šťastný", ko: "행복하다", en: "happy", pl: "szczęśliwy", uk: "щасливий", sk: "šťastný" } },
  { a: "Auto", b: "Wagen", type: "synonym", level: "A1-A2", trA: { cs: "auto", ko: "자동차", en: "car", pl: "samochód", uk: "автомобіль", sk: "auto" }, trB: { cs: "vůz", ko: "차", en: "car", pl: "auto", uk: "машина", sk: "voz / auto" } },
  { a: "Handy", b: "Mobiltelefon", type: "synonym", level: "A1-A2", trA: { cs: "mobil", ko: "핸드폰", en: "mobile", pl: "komórka", uk: "мобільний", sk: "mobil" }, trB: { cs: "mobilní telefon", ko: "휴대 전화", en: "mobile phone", pl: "telefon komórkowy", uk: "мобільний телефон", sk: "mobilný telefón" } },
  { a: "anziehen", b: "ausziehen", type: "antonym", level: "A1-A2", trA: { cs: "obléknout", ko: "입다", en: "to put on", pl: "zakładać (ubranie)", uk: "одягати", sk: "obliecť" }, trB: { cs: "svléknout", ko: "벗다", en: "to take off", pl: "zdejmować (ubranie)", uk: "знімати (одяг)", sk: "vyzliecť" } },
  { a: "kaufen", b: "erwerben", type: "synonym", level: "B1-B2", trA: { cs: "koupit", ko: "사다", en: "to buy", pl: "kupować", uk: "купити", sk: "kupovať" }, trB: { cs: "pořídit / získat", ko: "취득하다", en: "to acquire", pl: "nabywać", uk: "придбати", sk: "nadobúdať" } },
  { a: "denken", b: "nachdenken", type: "synonym", level: "B1-B2", trA: { cs: "myslet", ko: "생각하다", en: "to think", pl: "myśleć", uk: "думати", sk: "myslieť" }, trB: { cs: "přemýšlet", ko: "숙고하다", en: "to reflect", pl: "zastanawiać się", uk: "розмірковувати", sk: "premýšľať" } },
  { a: "arbeiten", b: "jobben", type: "synonym", level: "B1-B2", trA: { cs: "pracovat", ko: "일하다", en: "to work", pl: "pracować", uk: "працювати", sk: "pracovať" }, trB: { cs: "brigádničit / pracovat", ko: "아르바이트하다", en: "to do odd jobs", pl: "dorabiać", uk: "підробляти", sk: "privyrábať si" } },
  { a: "fragen", b: "nachfragen", type: "synonym", level: "B1-B2", trA: { cs: "ptát se", ko: "묻다", en: "to ask", pl: "pytać", uk: "питати", sk: "pýtať sa" }, trB: { cs: "doptat se", ko: "다시 묻다", en: "to inquire", pl: "dopytywać się", uk: "перепитати", sk: "dopytovať sa" } },
  { a: "sagen", b: "mitteilen", type: "synonym", level: "B1-B2", trA: { cs: "říct", ko: "말하다", en: "to say", pl: "mówić", uk: "сказати", sk: "povedať" }, trB: { cs: "sdělit", ko: "전달하다", en: "to inform", pl: "powiadamiać", uk: "повідомити", sk: "oznámiť" } },
  { a: "bestellen", b: "stornieren", type: "antonym", level: "B1-B2", trA: { cs: "objednat", ko: "주문하다", en: "to order", pl: "zamawiać", uk: "замовити", sk: "objednať" }, trB: { cs: "zrušit objednávku", ko: "취소하다", en: "to cancel", pl: "anulować", uk: "скасувати замовлення", sk: "stornovať" } },
  { a: "anfangen", b: "beenden", type: "antonym", level: "B1-B2", trA: { cs: "začít", ko: "시작하다", en: "to start", pl: "zaczynać", uk: "почати", sk: "začať" }, trB: { cs: "ukončit", ko: "끝내다", en: "to finish", pl: "kończyć", uk: "закінчити", sk: "ukončiť" } },
  { a: "müde", b: "erschöpft", type: "synonym", level: "B1-B2", trA: { cs: "unavený", ko: "피곤하다", en: "tired", pl: "zmęczony", uk: "втомлений", sk: "unavený" }, trB: { cs: "vyčerpaný", ko: "지치다", en: "exhausted", pl: "wyczerpany", uk: "виснажений", sk: "vyčerpaný" } },
  { a: "Fehler", b: "Irrtum", type: "synonym", level: "B1-B2", trA: { cs: "chyba", ko: "실수", en: "mistake", pl: "błąd", uk: "помилка", sk: "chyba" }, trB: { cs: "omyl", ko: "오류", en: "error", pl: "pomyłka", uk: "хиба", sk: "omyl" } },
  { a: "helfen", b: "unterstützen", type: "synonym", level: "B1-B2", trA: { cs: "pomáhat", ko: "돕다", en: "to help", pl: "pomagać", uk: "допомагати", sk: "pomáhať" }, trB: { cs: "podporovat", ko: "지원하다", en: "to support", pl: "wspierać", uk: "підтримувати", sk: "podporovať" } },
  { a: "Weg", b: "Pfad", type: "synonym", level: "B1-B2", trA: { cs: "cesta", ko: "길", en: "way", pl: "droga", uk: "дорога", sk: "cesta" }, trB: { cs: "stezka", ko: "오솔길", en: "path", pl: "ścieżka", uk: "стежка", sk: "chodník" } },
  { a: "sprechen", b: "schweigen", type: "antonym", level: "B1-B2", trA: { cs: "mluvit", ko: "말하다", en: "to speak", pl: "mówić", uk: "говорити", sk: "hovoriť" }, trB: { cs: "mlčet", ko: "침묵하다", en: "to be silent", pl: "milczeć", uk: "мовчати", sk: "mlčať" } },
  { a: "freundlich", b: "unhöflich", type: "antonym", level: "B1-B2", trA: { cs: "přátelský", ko: "친절하다", en: "friendly", pl: "przyjazny", uk: "дружній", sk: "priateľský" }, trB: { cs: "nezdvořilý", ko: "무례하다", en: "rude", pl: "nieuprzejmy", uk: "нечемний", sk: "nezdvorilý" } },
  { a: "kaputt", b: "defekt", type: "synonym", level: "B1-B2", trA: { cs: "rozbitý", ko: "고장난", en: "broken", pl: "zepsuty", uk: "зламаний", sk: "rozbitý" }, trB: { cs: "poškozený", ko: "손상된", en: "defective", pl: "uszkodzony", uk: "несправний", sk: "poškodený" } },
  { a: "Chef", b: "Vorgesetzter", type: "synonym", level: "B1-B2", trA: { cs: "šéf", ko: "상사", en: "boss", pl: "szef", uk: "шеф", sk: "šéf" }, trB: { cs: "nadřízený", ko: "상관", en: "supervisor", pl: "przełożony", uk: "начальник", sk: "nadriadený" } },
  { a: "Pause", b: "Unterbrechung", type: "synonym", level: "B1-B2", trA: { cs: "přestávka", ko: "휴식", en: "break", pl: "przerwa", uk: "перерва", sk: "prestávka" }, trB: { cs: "přerušení", ko: "중단", en: "interruption", pl: "przerwanie", uk: "переривання", sk: "prerušenie" } },
  { a: "hochladen", b: "herunterladen", type: "antonym", level: "B1-B2", trA: { cs: "nahrát", ko: "업로드하다", en: "to upload", pl: "wgrywać", uk: "вивантажити", sk: "nahrať" }, trB: { cs: "stáhnout", ko: "다운로드하다", en: "to download", pl: "pobierać", uk: "завантажити", sk: "stiahnuť" } },
  { a: "einloggen", b: "ausloggen", type: "antonym", level: "B1-B2", trA: { cs: "přihlásit se", ko: "로그인하다", en: "to log in", pl: "logować się", uk: "увійти", sk: "prihlásiť sa" }, trB: { cs: "odhlásit se", ko: "로그아웃하다", en: "to log out", pl: "wylogowywać się", uk: "вийти", sk: "odhlásiť sa" } },
  { a: "starten", b: "stoppen", type: "antonym", level: "B1-B2", trA: { cs: "spustit", ko: "시작하다", en: "to start", pl: "uruchamiać", uk: "запустити", sk: "spustiť" }, trB: { cs: "zastavit", ko: "멈추다", en: "to stop", pl: "zatrzymywać", uk: "зупинити", sk: "zastaviť" } },
  { a: "senden", b: "empfangen", type: "antonym", level: "B1-B2", trA: { cs: "poslat", ko: "보내다", en: "to send", pl: "wysyłać", uk: "надіслати", sk: "odoslať" }, trB: { cs: "přijmout", ko: "받다", en: "to receive", pl: "odbierać", uk: "отримати", sk: "prijať" } },
  { a: "installieren", b: "einrichten", type: "synonym", level: "B1-B2", trA: { cs: "nainstalovat", ko: "설치하다", en: "to install", pl: "instalować", uk: "встановити", sk: "nainštalovať" }, trB: { cs: "nastavit / zprovoznit", ko: "설정하다", en: "to set up", pl: "konfigurować", uk: "налаштувати", sk: "nastaviť" } },
  { a: "löschen", b: "entfernen", type: "synonym", level: "B1-B2", trA: { cs: "smazat", ko: "삭제하다", en: "to delete", pl: "usuwać", uk: "видалити", sk: "vymazať" }, trB: { cs: "odstranit", ko: "제거하다", en: "to remove", pl: "kasować", uk: "прибрати", sk: "odstrániť" } },
  { a: "speichern", b: "sichern", type: "synonym", level: "B1-B2", trA: { cs: "uložit", ko: "저장하다", en: "to save", pl: "zapisywać", uk: "зберегти", sk: "uložiť" }, trB: { cs: "zálohovat / uložit", ko: "백업하다", en: "to back up", pl: "zabezpieczać", uk: "резервувати", sk: "zálohovať" } },
  { a: "aktualisieren", b: "updaten", type: "synonym", level: "B1-B2", trA: { cs: "aktualizovat", ko: "업데이트하다", en: "to update", pl: "aktualizować", uk: "оновити", sk: "aktualizovať" }, trB: { cs: "aktualizovat", ko: "업데이트하다", en: "to update", pl: "uaktualniać", uk: "оновити", sk: "updatovať" } },
  { a: "verbinden", b: "trennen", type: "antonym", level: "B1-B2", trA: { cs: "připojit", ko: "연결하다", en: "to connect", pl: "łączyć", uk: "з'єднати", sk: "pripojiť" }, trB: { cs: "odpojit", ko: "분리하다", en: "to disconnect", pl: "rozłączać", uk: "роз'єднати", sk: "odpojiť" } },
  { a: "antworten", b: "reagieren", type: "synonym", level: "B1-B2", trA: { cs: "odpovědět", ko: "대답하다", en: "to answer", pl: "odpowiadać", uk: "відповідати", sk: "odpovedať" }, trB: { cs: "reagovat", ko: "반응하다", en: "to react", pl: "reagować", uk: "реагувати", sk: "reagovať" } },
  { a: "beraten", b: "informieren", type: "synonym", level: "B1-B2", trA: { cs: "poradit", ko: "조언하다", en: "to advise", pl: "doradzać", uk: "радити", sk: "radiť" }, trB: { cs: "informovat", ko: "알리다", en: "to inform", pl: "informować", uk: "інформувати", sk: "informovať" } },
  { a: "beschweren", b: "loben", type: "antonym", level: "B1-B2", trA: { cs: "stěžovat si", ko: "불평하다", en: "to complain", pl: "skarżyć się", uk: "скаржитися", sk: "sťažovať sa" }, trB: { cs: "pochválit", ko: "칭찬하다", en: "to praise", pl: "chwalić", uk: "хвалити", sk: "chváliť" } },
  { a: "analysieren", b: "zusammenfassen", type: "synonym", level: "B1-B2", trA: { cs: "analyzovat", ko: "분석하다", en: "to analyse", pl: "analizować", uk: "аналізувати", sk: "analyzovať" }, trB: { cs: "shrnovat", ko: "요약하다", en: "to summarise", pl: "podsumowywać", uk: "підсумовувати", sk: "zhrnúť" } },
  { a: "optimieren", b: "verschlechtern", type: "antonym", level: "B1-B2", trA: { cs: "optimalizovat", ko: "최적화하다", en: "to optimise", pl: "optymalizować", uk: "оптимізувати", sk: "optimalizovať" }, trB: { cs: "zhoršit", ko: "악화시키다", en: "to worsen", pl: "pogarszać", uk: "погіршувати", sk: "zhoršiť" } },
  { a: "planen", b: "improvisieren", type: "antonym", level: "B1-B2", trA: { cs: "plánovat", ko: "계획하다", en: "to plan", pl: "planować", uk: "планувати", sk: "plánovať" }, trB: { cs: "improvizovat", ko: "즉흥적으로 하다", en: "to improvise", pl: "improwizować", uk: "імпровізувати", sk: "improvizovať" } },
  { a: "verstehen", b: "missverstehen", type: "antonym", level: "B1-B2", trA: { cs: "rozumět", ko: "이해하다", en: "to understand", pl: "rozumieć", uk: "розуміти", sk: "rozumieť" }, trB: { cs: "špatně pochopit", ko: "오해하다", en: "to misunderstand", pl: "źle rozumieć", uk: "неправильно зрозуміти", sk: "nepochopiť" } },
  { a: "vereinbaren", b: "absagen", type: "antonym", level: "B1-B2", trA: { cs: "domluvit", ko: "약속하다", en: "to arrange", pl: "uzgadniać", uk: "домовитися", sk: "dohodnúť" }, trB: { cs: "zrušit schůzku", ko: "취소하다", en: "to cancel", pl: "odwoływać", uk: "скасувати зустріч", sk: "zrušiť" } },
  { a: "prüfen", b: "ignorieren", type: "antonym", level: "B1-B2", trA: { cs: "zkontrolovat", ko: "확인하다", en: "to check", pl: "sprawdzać", uk: "перевіряти", sk: "skontrolovať" }, trB: { cs: "ignorovat", ko: "무시하다", en: "to ignore", pl: "ignorować", uk: "ігнорувати", sk: "ignorovať" } },
  { a: "Lohn", b: "Gehalt", type: "synonym", level: "B1-B2", trA: { cs: "mzda", ko: "임금", en: "wage", pl: "płaca", uk: "заробітна плата", sk: "mzda" }, trB: { cs: "plat", ko: "급여", en: "salary", pl: "pensja", uk: "оклад", sk: "plat" } },
  { a: "annehmen", b: "ablehnen", type: "antonym", level: "B1-B2", trA: { cs: "přijmout", ko: "받아들이다", en: "to accept", pl: "przyjąć", uk: "прийняти", sk: "prijať" }, trB: { cs: "odmítnout", ko: "거절하다", en: "to reject", pl: "odrzucić", uk: "відхилити", sk: "odmietnuť" } },
  { a: "Vorteil", b: "Nachteil", type: "antonym", level: "B1-B2", trA: { cs: "výhoda", ko: "장점", en: "advantage", pl: "zaleta", uk: "перевага", sk: "výhoda" }, trB: { cs: "nevýhoda", ko: "단점", en: "disadvantage", pl: "wada", uk: "недолік", sk: "nevýhoda" } },
  { a: "erlauben", b: "verbieten", type: "antonym", level: "B1-B2", trA: { cs: "dovolit", ko: "허락하다", en: "to allow", pl: "pozwalać", uk: "дозволяти", sk: "dovoliť" }, trB: { cs: "zakázat", ko: "금지하다", en: "to forbid", pl: "zabraniać", uk: "забороняти", sk: "zakázať" } },
  { a: "einstellen", b: "entlassen", type: "antonym", level: "B1-B2", trA: { cs: "přijmout do práce", ko: "고용하다", en: "to hire", pl: "zatrudnić", uk: "прийняти на роботу", sk: "prijať do práce" }, trB: { cs: "propustit", ko: "해고하다", en: "to dismiss", pl: "zwolnić", uk: "звільнити", sk: "prepustiť" } },
  { a: "Stärke", b: "Schwäche", type: "antonym", level: "B1-B2", trA: { cs: "silná stránka", ko: "강점", en: "strength", pl: "mocna strona", uk: "сильна сторона", sk: "silná stránka" }, trB: { cs: "slabá stránka", ko: "약점", en: "weakness", pl: "słaba strona", uk: "слабка сторона", sk: "slabá stránka" } },
  { a: "Einnahmen", b: "Ausgaben", type: "antonym", level: "B1-B2", trA: { cs: "příjmy", ko: "수입", en: "income", pl: "przychody", uk: "доходи", sk: "príjmy" }, trB: { cs: "výdaje", ko: "지출", en: "expenses", pl: "wydatki", uk: "витрати", sk: "výdavky" } },
  { a: "erhöhen", b: "senken", type: "antonym", level: "B1-B2", trA: { cs: "zvýšit", ko: "올리다", en: "to increase", pl: "podwyższyć", uk: "підвищити", sk: "zvýšiť" }, trB: { cs: "snížit", ko: "내리다", en: "to lower", pl: "obniżyć", uk: "знизити", sk: "znížiť" } },
  { a: "mieten", b: "vermieten", type: "antonym", level: "B1-B2", trA: { cs: "pronajmout si", ko: "임차하다", en: "to rent", pl: "wynająć (od kogoś)", uk: "орендувати", sk: "prenajať si" }, trB: { cs: "pronajmout (někomu)", ko: "임대하다", en: "to rent out", pl: "wynająć (komuś)", uk: "здавати в оренду", sk: "prenajať (niekomu)" } },
  { a: "vorsichtig", b: "leichtsinnig", type: "antonym", level: "B1-B2", trA: { cs: "opatrný", ko: "조심스럽다", en: "careful", pl: "ostrożny", uk: "обережний", sk: "opatrný" }, trB: { cs: "lehkomyslný", ko: "경솔하다", en: "careless", pl: "lekkomyślny", uk: "легковажний", sk: "ľahkomyseľný" } },
  { a: "pünktlich", b: "verspätet", type: "antonym", level: "B1-B2", trA: { cs: "dochvilný / včas", ko: "정시의", en: "on time", pl: "punktualny", uk: "вчасний", sk: "dochvíľny / načas" }, trB: { cs: "opožděný", ko: "늦은", en: "delayed", pl: "spóźniony", uk: "запізнілий", sk: "oneskorený" } },
  { a: "befestigen", b: "lösen", type: "antonym", level: "B1-B2", trA: { cs: "upevnit", ko: "고정하다", en: "to fasten", pl: "przymocować", uk: "закріпити", sk: "upevniť" }, trB: { cs: "uvolnit", ko: "풀다", en: "to loosen", pl: "poluzować", uk: "послабити", sk: "uvoľniť" } },
  { a: "reparieren", b: "ausbessern", type: "synonym", level: "B1-B2", trA: { cs: "opravit", ko: "수리하다", en: "to repair", pl: "naprawić", uk: "відремонтувати", sk: "opraviť" }, trB: { cs: "spravit / vyspravit", ko: "보수하다", en: "to mend", pl: "podreperować", uk: "полагодити", sk: "vyspraviť" } },
  { a: "notwendig", b: "erforderlich", type: "synonym", level: "B1-B2", trA: { cs: "nutný", ko: "필요하다", en: "necessary", pl: "konieczny", uk: "необхідний", sk: "nutný" }, trB: { cs: "potřebný / vyžadovaný", ko: "필수적이다", en: "required", pl: "wymagany", uk: "потрібний", sk: "potrebný / vyžadovaný" } },
  { a: "sofort", b: "umgehend", type: "synonym", level: "B1-B2", trA: { cs: "okamžitě", ko: "즉시", en: "immediately", pl: "natychmiast", uk: "негайно", sk: "okamžite" }, trB: { cs: "neprodleně", ko: "지체 없이", en: "promptly", pl: "niezwłocznie", uk: "невідкладно", sk: "bezodkladne" } },
  { a: "ausreichend", b: "genügend", type: "synonym", level: "B1-B2", trA: { cs: "dostatečný", ko: "충분한", en: "sufficient", pl: "wystarczający", uk: "достатній", sk: "dostatočný" }, trB: { cs: "dost", ko: "넉넉한", en: "enough", pl: "dość", uk: "досить", sk: "dosť" } },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Random pairs for one round. Words from different pairs never belong together
 * (e.g. "anfangen – aufhören" and "beginnen – starten"), so every word on the
 * table has exactly one right partner.
 */
export function pickPairs(pairs: WordPair[], count: number): WordPair[] {
  const picked: WordPair[] = [];
  const blocked = new Set<string>();
  for (const pair of shuffle(pairs)) {
    if (picked.length === count) break;
    if (blocked.has(pair.a) || blocked.has(pair.b)) continue;
    picked.push(pair);
    for (const other of WORD_PAIRS) {
      if ([pair.a, pair.b].some((w) => w === other.a || w === other.b)) {
        blocked.add(other.a);
        blocked.add(other.b);
      }
    }
  }
  return picked;
}
