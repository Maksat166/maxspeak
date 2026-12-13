// «Практика» бөлімінің тапсырмалары: деңгей (A0/A1/A2) × дағды (listening/speaking/reading/writing).
// Тек A0, A1, A2 — B1+ материалы мұнда жоқ. Кейін Supabase `practice_tasks` кестесіне көшіріледі.
//
// Тапсырма түрлері:
//   listen   – сөзді/сөйлемді тыңдап, дұрыс нұсқаны таңда
//   dialog   – қысқа диалогты тыңдап, сұраққа жауап бер
//   lfill    – сөйлемді тыңдап, бос орынды жаз
//   choice   – оқу: сурет/сөз/мәтін бойынша таңдау
//   fill     – жазу: бос орынды толтыру
//   order    – жазу: сөздерден сөйлем құрау
//   write    – жазу: қысқа мәтін
//   repeat   – сөйлеу: фразаны қайталау (өзін-өзі белгілеу)
//   say      – сөйлеу: сұраққа ауызша жауап (өзін-өзі белгілеу)
//   ai       – AI-мен рөлдік диалог (балл есептелмейді)

export const PR_LEVELS = ['A0', 'A1', 'A2'];

export const PR_LEVEL_INFO = {
  A0: 'Әріптер, сәлемдесу, сандар, қарапайым сөздер',
  A1: 'Өзің, отбасы, күн тәртібі, үй, тағам туралы қысқа сөйлем',
  A2: 'Өткен және болашақ, саяхат, денсаулық, күнделікті жағдаят',
};

export const PR_SKILLS = {
  listening: { label: 'Listening', kk: 'Тыңдау', icon: 'headphones', text: 'Сөздерді, сөйлемдерді және қысқа диалогтарды тыңдап түсін' },
  speaking: { label: 'Speaking', kk: 'Сөйлеу', icon: 'mic', text: 'Фразаларды дауыстап қайтала, сұрақтарға ауызша жауап бер' },
  reading: { label: 'Reading', kk: 'Оқу', icon: 'bookopen', text: 'Сөздерді, сөйлемдерді және қысқа мәтіндерді оқып түсін' },
  writing: { label: 'Writing', kk: 'Жазу', icon: 'pen', text: 'Сөз жаз, бос орынды толтыр, сөйлем құра' },
};

// ---------- factories ----------
const listen = (text, options, answer, why, topic) => ({ type: 'listen', text, options, answer, why, topic });
const dialog = (lines, q, options, answer, why, topic) => ({ type: 'dialog', text: lines.join(' '), lines, q, options, answer, why, topic });
const lfill = (text, before, after, accepted, why, topic) => ({ type: 'lfill', text, before, after, accepted, why, topic });
const choice = (q, options, answer, why, topic, passage) => ({ type: 'choice', q, options, answer, why, topic, passage });
const fill = (before, after, accepted, why, topic) => ({ type: 'fill', before, after, accepted, why, topic });
const order = (sentence, why, topic) => ({ type: 'order', sentence, why, topic });
const write = (prompt, o, topic) => ({ type: 'write', prompt, topic, ...o });
const repeat = (text, tr, topic) => ({ type: 'repeat', text, tr, topic });
const say = (q, tr, model, topic) => ({ type: 'say', q, tr, model, topic });

const T = {
  // ═════════════════════════ A0 ═════════════════════════
  A0: {
    listening: [
      listen('Hello', ['Hello', 'Goodbye', 'Thanks', 'Sorry'], 0, '«Hello» — «сәлем».', 'Greetings'),
      listen('Good morning', ['Good night', 'Good morning', 'Good evening', 'Goodbye'], 1, '«Good morning» — «қайырлы таң».', 'Greetings'),
      listen('seven', ['5', '6', '7', '8'], 2, '«Seven» — 7.', 'Numbers'),
      listen('My name is Anna.', ['My name is Anna.', 'My name is Tom.', 'I am Anna.', 'Your name is Anna.'], 0, 'Сөйлем: «My name is Anna» — «Менің атым Анна».', 'My name is…'),
      dialog(['Hello! My name is Sam.', 'Hi, Sam! I am Lina.'], 'Қыздың аты кім?', ['Sam', 'Lina', 'Anna', 'Tom'], 1, 'Қыз «I am Lina» деді.', 'My name is…'),
      lfill('It is red.', 'It is ', '.', ['red'], '«Red» — қызыл түс.', 'Colors'),
    ],
    speaking: [
      repeat('Hello! Hi!', 'Сәлем!', 'Greetings'),
      repeat('Good morning!', 'Қайырлы таң!', 'Greetings'),
      repeat('My name is Aida.', 'Менің атым Айда.', 'My name is…'),
      say('What is your name?', 'Атың кім?', 'My name is Aida.', 'My name is…'),
      say('How are you?', 'Қалың қалай?', 'I am fine, thank you.', 'Greetings'),
      repeat('One, two, three, four, five.', 'Бір, екі, үш, төрт, бес.', 'Numbers'),
    ],
    reading: [
      choice('🍎 — бұл қай сөз?', ['apple', 'book', 'cat', 'dog'], 0, '🍎 — «apple» (алма).', 'Alphabet'),
      choice('«Hello» сөзі нені білдіреді?', ['Сәлем', 'Қош бол', 'Рақмет', 'Кешіріңіз'], 0, '«Hello» — «сәлем».', 'Greetings'),
      choice('Anna қайдан?', ['Astana', 'Almaty', 'Shymkent', 'Karaganda'], 1, 'Мәтінде: «I am from Almaty».', 'My name is…', 'Hello! My name is Anna. I am from Almaty.'),
      choice('«Blue» қай түс?', ['🔴', '🔵', '🟢', '🟡'], 1, '«Blue» — көк түс 🔵.', 'Colors'),
      choice('«Good evening!» нені білдіреді?', ['Қайырлы таң!', 'Қайырлы кеш!', 'Қайырлы түн!', 'Сау болыңыз!'], 1, '«Evening» — кеш.', 'Greetings'),
      choice('«This is a book.» Бұл не?', ['Кітап', 'Қалам', 'Сөмке', 'Үстел'], 0, '«Book» — кітап.', 'This / That'),
    ],
    writing: [
      fill('My name ', ' Anna.', ['is'], 'My name IS … — «менің атым …».', 'My name is…'),
      fill('I ', ' fine, thank you.', ['am'], 'I → am: «I am fine».', 'Greetings'),
      order('Nice to meet you', '«Nice to meet you» — «танысқаныма қуаныштымын».', 'Greetings'),
      fill('🐱 = c', 't', ['a'], '🐱 — «cat» (мысық).', 'Alphabet'),
      fill('One, two, ', ', four.', ['three', '3'], 'Бір, екі, ҮШ, төрт.', 'Numbers'),
      write('Өзіңді таныстыр: «My name is …» деп жаз.', { must: ['my name is'], model: 'My name is Aida.' }, 'My name is…'),
    ],
  },

  // ═════════════════════════ A1 ═════════════════════════
  A1: {
    listening: [
      listen('She has a brother.', ['She has a brother.', 'She has a sister.', 'He has a brother.', 'She has a mother.'], 0, 'She has a BROTHER — оның ағасы/інісі бар.', 'Have / Has'),
      listen('I get up at seven.', ['I get up at seven.', 'I get up at eleven.', 'I go to bed at seven.', 'I eat at seven.'], 0, '«Get up» — тұру, «seven» — 7.', 'Daily routine'),
      dialog(['Do you like pizza?', "No, I don't. I like fish."], 'Ол нені ұнатады?', ['Pizza', 'Fish', 'Chicken', 'Salad'], 1, '«I like fish» деді.', 'Food'),
      dialog(['Where is the cat?', 'It is under the table.'], 'Мысық қайда?', ['Үстелдің үстінде', 'Үстелдің астында', 'Төсекте', 'Бөлмеде'], 1, '«Under» — астында.', 'There is / There are'),
      lfill('He plays football every day.', 'He ', ' football every day.', ['plays'], 'He/she/it + етістік-s: plays.', 'Present Simple'),
      listen('There are two books on the table.', ['There is one book on the table.', 'There are two books on the table.', 'There are three books on the table.', 'There are two bags on the table.'], 1, '«Two books» — екі кітап.', 'There is / There are'),
    ],
    speaking: [
      repeat('I have a big family.', 'Менің үлкен отбасым бар.', 'Family'),
      repeat('She has two brothers.', 'Оның екі ағасы бар.', 'Have / Has'),
      say('What time do you get up?', 'Сағат нешеде тұрасың?', "I get up at seven o'clock.", 'Daily routine'),
      say('Do you have a brother or a sister?', 'Ағаң/інің немесе қарындасың бар ма?', 'I have a sister. Her name is Aida.', 'Family'),
      repeat('There is a table in my room.', 'Менің бөлмемде үстел бар.', 'There is / There are'),
      say('What do you like to eat?', 'Нені жеуді ұнатасың?', 'I like rice and chicken.', 'Food'),
    ],
    reading: [
      choice('Aigerim қанша жаста?', ['10', '11', '12', '13'], 2, '«I am 12 years old».', 'Family', 'My name is Aigerim. I am 12 years old. I live in Astana with my mother, my father and my brother. I get up at 7 o\'clock and go to school.'),
      choice('Aigerim кіммен тұрады?', ['Әжесімен', 'Анасымен, әкесімен және ағасымен/інісімен', 'Достарымен', 'Жалғыз'], 1, '«With my mother, my father and my brother».', 'Family', 'My name is Aigerim. I am 12 years old. I live in Astana with my mother, my father and my brother. I get up at 7 o\'clock and go to school.'),
      choice('Aigerim сағат нешеде тұрады?', ['6', '7', '8', '9'], 1, '«I get up at 7 o\'clock».', 'Daily routine', 'My name is Aigerim. I am 12 years old. I live in Astana with my mother, my father and my brother. I get up at 7 o\'clock and go to school.'),
      choice('Қай сөйлем дұрыс?', ['She have a cat.', 'She has a cat.', 'She haves a cat.', 'She having a cat.'], 1, 'She/he/it → has.', 'Have / Has'),
      choice('«There are three apples on the table.» Үстелде не бар?', ['Бір алма', 'Екі алма', 'Үш алма', 'Төрт алма'], 2, '«Three apples» — үш алма.', 'There is / There are'),
      choice('Cake қанша тұрады?', ['300 тг', '800 тг', '1,200 тг', '500 тг'], 1, 'Мәзірде: «Cake – 800 tenge».', 'Food', 'Menu: Tea – 300 tenge. Cake – 800 tenge. Salad – 1,200 tenge.'),
    ],
    writing: [
      fill('She ', ' a brother.', ['has'], 'She/he/it → has.', 'Have / Has'),
      fill('I ', ' up at seven.', ['get'], 'I + get (s-сіз).', 'Daily routine'),
      order('There is a book on the table', '«There is» — жекеше түрге.', 'There is / There are'),
      order('My mother works in a school', 'My mother works… — he/she/it + етістік-s.', 'Present Simple'),
      fill('He ', ' tea every morning.', ['drinks'], 'He → drinks (етістік-s).', 'Present Simple'),
      write('Өзің туралы 2 сөйлем жаз: атың және жасың.', { any: ['my name is', 'i am', "i'm"], model: 'My name is Aida. I am 12 years old.' }, 'My name is…'),
    ],
  },

  // ═════════════════════════ A2 ═════════════════════════
  A2: {
    listening: [
      listen('I visited my grandmother yesterday.', ['I visited my grandmother yesterday.', 'I visit my grandmother every day.', 'I will visit my grandmother tomorrow.', 'I visited my uncle yesterday.'], 0, '«Visited» + «yesterday» — өткен шақ.', 'Past Simple'),
      dialog(['What did you do last weekend?', 'I went to the park and played football.'], 'Ол демалыс күні не істеді?', ['Паркке барып, футбол ойнады', 'Үйде қалды', 'Кино көрді', 'Сабақ оқыды'], 0, '«Went to the park and played football».', 'Past Simple'),
      dialog(['Can I help you?', 'Yes, I would like a ticket to Almaty, please.'], 'Ол не алғысы келеді?', ['Алматыға билет', 'Қонақүй нөмірі', 'Такси', 'Су'], 0, '«A ticket to Almaty».', 'Travel'),
      lfill('We are going to travel by train.', 'We are going to travel by ', '.', ['train'], '«By train» — пойызбен.', 'Future plans'),
      dialog(['You look tired. What is the matter?', 'I have a headache.', 'You should rest and drink some water.'], 'Кеңес қандай?', ['Демалып, су ішу', 'Дәрігерге бару', 'Жұмысқа бару', 'Спортпен айналысу'], 0, '«You should rest and drink some water».', 'Health'),
      listen('The train is faster than the bus.', ['The bus is faster than the train.', 'The train is faster than the bus.', 'The train is slower than the bus.', 'The bus is cheaper than the train.'], 1, '«Faster than» — «…дан жылдамырақ».', 'Comparisons'),
    ],
    speaking: [
      repeat('Yesterday I went to the market.', 'Кеше мен базарға бардым.', 'Past Simple'),
      say('What did you do yesterday?', 'Кеше не істедің?', 'Yesterday I went to school and then I played football.', 'Past Simple'),
      say('What are you going to do tomorrow?', 'Ертең не істемексің?', 'I am going to visit my friend.', 'Future plans'),
      repeat('I would like a cup of tea, please.', 'Мен бір кесе шай алғым келеді.', 'Restaurant'),
      say('What should you do when you have a cold?', 'Тұмауратқанда не істеу керек?', 'I should stay at home and drink hot tea.', 'Health'),
      say('Which do you like more, tea or coffee?', 'Шайды немесе кофені көбірек ұнатасың ба?', 'I like tea more than coffee.', 'Comparisons'),
    ],
    reading: [
      choice('Ол өткен жазда қайда барды?', ['Астанаға', 'Алматыға', 'Шымкентке', 'Түркістанға'], 1, '«I visited my aunt in Almaty».', 'Travel', 'Last summer I visited my aunt in Almaty. We went to the mountains by bus. It was a beautiful day, but it was very cold at the top. We took many photos and had lunch in a small café. I want to go there again next year.'),
      choice('Таудың басында ауа райы қандай болды?', ['Ыстық', 'Өте суық', 'Жаңбырлы', 'Желді'], 1, '«It was very cold at the top».', 'Travel', 'Last summer I visited my aunt in Almaty. We went to the mountains by bus. It was a beautiful day, but it was very cold at the top. We took many photos and had lunch in a small café. I want to go there again next year.'),
      choice('Келесі жылға жоспары қандай?', ['Басқа қалаға бару', 'Сол жерге қайта бару', 'Үйде қалу', 'Жұмысқа орналасу'], 1, '«I want to go there again next year».', 'Future plans', 'Last summer I visited my aunt in Almaty. We went to the mountains by bus. It was a beautiful day, but it was very cold at the top. We took many photos and had lunch in a small café. I want to go there again next year.'),
      choice('Mira кешке неге бара алмайды?', ['Жұмысы көп', 'Ауырып қалған', 'Ұйықтап қалған', 'Сапарда жүр'], 1, '«I have a bad cold».', 'Health', "Hi Dana, I am sorry, I can't come to the party tonight. I have a bad cold and the doctor said I should stay in bed. See you next week! Mira"),
      choice('Дәрігер Mira-ға не кеңес берді?', ['Төсекте жату', 'Серуендеу', 'Жұмысқа бару', 'Жүзу'], 0, '«I should stay in bed».', 'Health', "Hi Dana, I am sorry, I can't come to the party tonight. I have a bad cold and the doctor said I should stay in bed. See you next week! Mira"),
      choice('Қай сөйлем дұрыс?', ['I goed to school yesterday.', 'I went to school yesterday.', 'I go to school yesterday.', 'I going to school yesterday.'], 1, 'Go → went (қате етістік).', 'Past Simple'),
    ],
    writing: [
      fill('Yesterday I ', ' to the cinema.', ['went'], 'Go → went (өткен шақ).', 'Past Simple'),
      fill('We ', ' going to visit our grandparents next week.', ['are'], 'We ARE going to… (болашақ жоспар).', 'Future plans'),
      order('Yesterday we visited our friends in the city', 'Өткен шақ: visited.', 'Past Simple'),
      fill('Tom is ', ' than Ali. (tall)', ['taller'], 'Қысқа сын есім + er: taller than.', 'Comparisons'),
      fill('You ', ' drink more water.', ['should'], '«Should» — кеңес беру.', 'Health'),
      write('Өткен демалыс туралы 2 сөйлем жаз (Past Simple).', { any: ['went', 'visited', 'played', 'watched', 'was ', 'had ', 'saw', 'met', 'did '], model: 'Last weekend I visited my friend. We played football.' }, 'Past Simple'),
    ],
  },
};

// әр тапсырмаға тұрақты id, деңгей және дағды беру
export const PRACTICE = {};
for (const level of PR_LEVELS) {
  PRACTICE[level] = {};
  for (const skill of Object.keys(PR_SKILLS)) {
    PRACTICE[level][skill] = T[level][skill].map((t, i) => ({ ...t, id: `${level.toLowerCase()}-${skill}-${i + 1}`, level, skill }));
  }
}

/** AI-мен рөлдік диалог ұсыныстары (балл есептелмейді; тек AI чатын ашады). */
export const AI_ROLEPLAY = {
  A0: [
    { title: 'Танысу', prompt: 'Менімен танысу диалогын жүргіз. Өте қарапайым сөйлемдер қолдан, бір-бір сұрақ қой. Деңгейім A0.' },
    { title: 'Сәлемдесу', prompt: 'Менімен сәлемдесу рөлін ойнайық: Hello, How are you? Деңгейім A0, өте қысқа сөйле.' },
  ],
  A1: [
    { title: 'Отбасым', prompt: 'Менің отбасым туралы қысқа диалог жүргіз. Деңгейім A1, қарапайым сөйлемдер, бір сұрақтан қой.' },
    { title: 'Кафеде', prompt: 'Кафедегі даяшы рөлін ойна, мен тапсырыс беремін. Деңгейім A1, қарапайым сөйле.' },
  ],
  A2: [
    { title: 'Саяхат', prompt: 'Вокзал кассирі рөлін ойна, мен билет аламын. Деңгейім A2, қарапайым тілмен сөйле.' },
    { title: 'Өткен демалыс', prompt: 'Менің өткен демалысым туралы сұрақтар қой. Деңгейім A2, Past Simple қолдан.' },
  ],
};
