// A0–A1 curriculum (demo content). Later this moves to Supabase tables:
// levels, modules, lessons, exercises. Shape is kept flat for that reason.

import CONTENT from './content.json';
import { SPEC, MODULES as MOD_SPEC } from '../../tools/spec.mjs';

export const LEVELS = ['A0', 'A1', 'A2'];

export const LEVEL_INFO = {
  A0: { title: 'A0 — Бастау деңгейі', text: 'Алфавит, сәлемдесу, to be, артикль, сандар, иелік: алғашқы сөйлемдер.' },
  A1: { title: 'A1 — Базалық деңгей', text: 'Present Simple, can, there is/are, some/any; төрт дағды шеберханасы және A1 емтиханы.' },
  A2: { title: 'A2 — Бастапқы-орта деңгей', text: 'Өткен шақ, болашақ жоспар, салыстыру, сауда, саяхат, жұмыс: күнделікті өмірде еркін қарым-қатынас.' },
};

export const MODULES = MOD_SPEC.map(([id, level, title]) => ({ id, level, title }));

// exercise factories
const ch = (q, options, answer, why, o = {}) => ({ type: 'choice', skill: o.skill || 'reading', q, options, answer, why, passage: o.passage, topic: o.topic });
const fill = (before, after, accepted, why, topic) => ({ type: 'fill', skill: 'writing', before, after, accepted, why, topic });
const order = (sentence, why, topic) => ({ type: 'order', skill: 'writing', sentence, why, topic });
const listen = (text, options, answer, why, topic) => ({ type: 'listen', skill: 'listening', text, options, answer, why, topic });
const speak = (text, tr, topic) => ({ type: 'speak', skill: 'speaking', text, tr, topic });
const write = (prompt, o) => ({ type: 'write', skill: 'writing', prompt, ...o });

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const BASE = [
  // ───────────── A0 · Бастапқы қадамдар ─────────────
  {
    id: 'a0-alphabet', level: 'A0', module: 'a0-m1', title: 'The Alphabet', kk: 'Ағылшын алфавиті', minutes: 12,
    skills: ['listening', 'speaking'],
    intro: 'Ағылшын алфавитінде 26 әріп бар: 5 дауысты (vowels) және 21 дауыссыз (consonants).',
    video: { title: 'Алфавит: A-дан Z-ке дейін', duration: '4:20', chapters: ['Әріптер мен дыбыстар', 'Дауысты әріптер', 'Әріптеп айту (spelling)'] },
    theory: [
      { type: 'p', text: 'Ағылшын тілінде әріптің аты мен дыбысы әрқашан бірдей емес. Мысалы, B әрпі «би» деп аталады, ал сөз ішінде «б» дыбысын береді.' },
      { type: 'letters', items: LETTERS },
      { type: 'rule', title: 'Дауысты әріптер', text: 'A, E, I, O, U — 5 дауысты әріп. Қалған 21 әріп — дауыссыз.' },
      { type: 'tip', text: 'Атыңды әріптеп айтуды үйрен: «My name is Aida — A-I-D-A».' },
    ],
    vocab: [['apple', 'алма', '/ˈæp.əl/'], ['book', 'кітап', '/bʊk/'], ['cat', 'мысық', '/kæt/'], ['dog', 'ит', '/dɒɡ/'], ['egg', 'жұмыртқа', '/eɡ/'], ['name', 'есім', '/neɪm/']],
    examples: [['A is for apple.', 'A — apple сөзінде.'], ['How do you spell your name?', 'Атыңды қалай әріптейсің?'], ['B-O-O-K spells book.', 'B-O-O-K — book сөзі.']],
    exercises: [
      ch('Ағылшын алфавитінде неше әріп бар?', ['24', '26', '28', '30'], 1, 'Ағылшын алфавитінде 26 әріп бар: A-дан Z-ке дейін.', { topic: 'Алфавит' }),
      ch('Төмендегі әріптердің қайсысы дауысты?', ['B', 'K', 'E', 'T'], 2, 'Дауысты әріптер: A, E, I, O, U.', { topic: 'Алфавит' }),
      listen('bee', ['B', 'D', 'P', 'V'], 0, '«Bee» — B әрпінің аты.', 'Алфавит'),
      fill('The first letter of "book" is ', '.', ['b'], '«book» сөзі B әрпінен басталады.', 'Алфавит'),
      speak('A, B, C, D, E', 'Бес әріпті дауыстап айт', 'Алфавит'),
    ],
  },
  {
    id: 'a0-greetings', level: 'A0', module: 'a0-m1', title: 'Hello! Greetings', kk: 'Сәлемдесу', minutes: 15,
    skills: ['listening', 'speaking'],
    intro: 'Сәлемдесу, қоштасу және рақмет айту — кез келген әңгіменің басы.',
    video: { title: 'Сәлемдесу фразалары', duration: '5:10', chapters: ['Hello / Hi', 'Күннің уақытына қарай сәлем', 'Кешірім және рақмет'] },
    theory: [
      { type: 'p', text: 'Ағылшын тілінде сәлемдесу күннің уақытына және ресмилікке байланысты өзгереді.' },
      { type: 'table', head: ['Жағдай', 'Фраза'], rows: [['Таңертең', 'Good morning'], ['Түстен кейін', 'Good afternoon'], ['Кешке', 'Good evening'], ['Бейресми', 'Hi / Hey'], ['Қоштасу', 'Goodbye / Bye']] },
      { type: 'rule', title: 'How are you?', text: 'Жауабы: «I’m fine, thank you. And you?» — «Жақсымын, рақмет. Ал сен?»' },
      { type: 'tip', text: '«Good night» — сәлемдесу емес, ұйықтар алдындағы қоштасу.' },
    ],
    vocab: [['hello', 'сәлем', '/həˈləʊ/'], ['good morning', 'қайырлы таң', ''], ['good evening', 'қайырлы кеш', ''], ['goodbye', 'сау бол', '/ɡʊdˈbaɪ/'], ['thank you', 'рақмет', '/θæŋk juː/'], ['please', 'өтінемін', '/pliːz/'], ['sorry', 'кешіріңіз', '/ˈsɒri/']],
    examples: [['Hello! How are you?', 'Сәлем! Қалың қалай?'], ['I’m fine, thank you.', 'Жақсымын, рақмет.'], ['Good morning, teacher!', 'Қайырлы таң, мұғалім!']],
    exercises: [
      ch('Таңертең сәлемдесу үшін қай фраза қолданылады?', ['Good night', 'Good morning', 'Goodbye', 'Sorry'], 1, 'Таңертең «Good morning» дейміз.', { topic: 'Сәлемдесу' }),
      listen('Thank you', ['Please', 'Sorry', 'Thank you', 'Goodbye'], 2, 'Тыңдалған фраза — «Thank you» (рақмет).', 'Сәлемдесу'),
      order('Nice to meet you', '«Nice to meet you» — танысқанда айтылатын тұрақты тіркес.', 'Сәлемдесу'),
      fill('— How are you? — I am ', ', thank you.', ['fine', 'good', 'well', 'great'], 'Жауап ретінде fine / good / well қолданамыз.', 'Сәлемдесу'),
      speak('Hello! Nice to meet you.', 'Сәлем! Танысқаныма қуаныштымын.', 'Сәлемдесу'),
    ],
  },
  {
    id: 'a0-introduce', level: 'A0', module: 'a0-m1', title: 'My name is…', kk: 'Өзіңді таныстыру', minutes: 15,
    skills: ['reading', 'writing'],
    intro: 'Атыңды, жасыңды және қай елденсің екенін айтуды үйренеміз.',
    video: { title: 'Өзіңді таныстыру', duration: '4:45', chapters: ['My name is…', 'I am… years old', 'I am from…'] },
    theory: [
      { type: 'p', text: 'Таныстырудың үш негізгі моделі бар. Олардың барлығы I am / My name is құрылымына негізделген.' },
      { type: 'table', head: ['Ағылшынша', 'Қазақша'], rows: [['My name is Aida.', 'Менің атым Айда.'], ['I am 20 years old.', 'Мен жиырма жастамын.'], ['I am from Kazakhstan.', 'Мен Қазақстаннанмын.'], ['I am a student.', 'Мен студентпін.']] },
      { type: 'rule', title: 'Қысқарту', text: 'I am = ==I’m==. Ауызекі тілде әрқашан қысқа түрін қолданамыз: I’m Aida.' },
    ],
    vocab: [['name', 'есім', '/neɪm/'], ['student', 'студент', '/ˈstjuːdənt/'], ['teacher', 'мұғалім', '/ˈtiːtʃə/'], ['from', '…нан/-нен', '/frɒm/'], ['years old', 'жаста', ''], ['country', 'ел', '/ˈkʌntri/']],
    examples: [['My name is Dana.', 'Менің атым Дана.'], ['I’m from Almaty.', 'Мен Алматыданмын.'], ['I’m a student.', 'Мен студентпін.']],
    exercises: [
      ch('Where is Dana from?', ['Russia', 'Kazakhstan', 'Turkey', 'USA'], 1, 'Мәтінде: «I am from Kazakhstan».', { skill: 'reading', topic: 'Өзін таныстыру', passage: 'Hi! My name is Dana. I am 20 years old. I am from Kazakhstan. I am a student.' }),
      ch('How old is Dana?', ['18', '20', '22', '25'], 1, 'Мәтінде: «I am 20 years old».', { skill: 'reading', topic: 'Өзін таныстыру', passage: 'Hi! My name is Dana. I am 20 years old. I am from Kazakhstan. I am a student.' }),
      order('My name is Aida', 'Реті: My name is + есім.', 'Өзін таныстыру'),
      fill('I am ', ' Kazakhstan.', ['from'], '«…нан» мағынасын from береді.', 'Өзін таныстыру'),
      write('Өзің туралы жаз: атың және қай елденсің. (Мысалы: My name is … I am from …)', { must: ['my name is', 'from'], model: 'My name is Aida. I am from Kazakhstan.', why: 'Сөйлемде «My name is» және «from» болуы керек.', topic: 'Өзін таныстыру' }),
    ],
  },
  // ───────────── A0 · Сандар мен заттар ─────────────
  {
    id: 'a0-numbers', level: 'A0', module: 'a0-m2', title: 'Numbers 1–20', kk: 'Сандар 1–20', minutes: 15,
    skills: ['listening', 'speaking'],
    intro: 'Бірден жиырмаға дейінгі сандар: күнделікті өмірде жасты, уақытты және бағаны айту үшін қажет.',
    video: { title: 'Сандар 1–20', duration: '5:00', chapters: ['1–10', '11–20', '-teen және -ty айырмасы'] },
    theory: [
      { type: 'table', head: ['Сан', 'Ағылшынша'], rows: [['1–5', 'one, two, three, four, five'], ['6–10', 'six, seven, eight, nine, ten'], ['11–12', 'eleven, twelve'], ['13–19', 'thirteen … nineteen (-teen)'], ['20', 'twenty']] },
      { type: 'rule', title: '-teen және -ty', text: '13–19 сандары -teen қосымшасымен келеді. Екпін соңғы буында: thir**teen**. -ty (30, 40…) екпіні бірінші буында.' },
      { type: 'tip', text: 'fifteen (15) пен fifty (50) ұқсас естіледі — екпінге назар аудар.' },
    ],
    vocab: [['one', '1', ''], ['five', '5', ''], ['seven', '7', ''], ['ten', '10', ''], ['twelve', '12', ''], ['fifteen', '15', ''], ['twenty', '20', '']],
    examples: [['I am seventeen.', 'Мен он жеті жастамын.'], ['It is ten o’clock.', 'Сағат он.'], ['Twelve and eight is twenty.', 'Он екі мен сегіз — жиырма.']],
    exercises: [
      ch('«7» ағылшынша қалай?', ['six', 'seven', 'eight', 'nine'], 1, '7 = seven.', { topic: 'Сандар' }),
      listen('fifteen', ['fifty', 'fifteen', 'five', 'sixteen'], 1, 'Естілген сан — fifteen (15).', 'Сандар'),
      fill('3 = ', '', ['three'], '3 = three.', 'Сандар'),
      speak('One, two, three, four, five', 'Бестен санап шық', 'Сандар'),
      write('Ағылшынша жаз: 8 және 20 (мысалы: eight, ...)', { must: ['eight', 'twenty'], model: 'eight, twenty', why: '8 = eight, 20 = twenty.', topic: 'Сандар' }),
    ],
  },
  {
    id: 'a0-colors', level: 'A0', module: 'a0-m2', title: 'Colors & Things', kk: 'Түстер мен заттар', minutes: 15,
    skills: ['reading', 'writing'],
    intro: 'Түстер мен күнделікті заттардың аттары және a / an артиклі.',
    video: { title: 'Түстер және заттар', duration: '4:30', chapters: ['Түстер', 'Заттар', 'a / an'] },
    theory: [
      { type: 'p', text: 'Ағылшын тілінде зат есімнің алдында жиі артикль тұрады: a немесе an («бір»).' },
      { type: 'rule', title: 'a / an', text: 'Дауыссыз дыбыстан басталса — ==a== (a pen). Дауысты дыбыстан басталса — ==an== (an apple).' },
      { type: 'tip', text: 'Ереже әріпке емес, дыбысқа қарайды: an hour, a university.' },
    ],
    vocab: [['red', 'қызыл', ''], ['blue', 'көк', ''], ['green', 'жасыл', ''], ['yellow', 'сары', ''], ['black', 'қара', ''], ['white', 'ақ', ''], ['bag', 'сөмке', ''], ['pen', 'қалам', ''], ['phone', 'телефон', '']],
    examples: [['It is a red pen.', 'Бұл — қызыл қалам.'], ['I have an apple.', 'Менде алма бар.'], ['The bag is black.', 'Сөмке қара.']],
    exercises: [
      ch('«Қызыл» түс ағылшынша қалай?', ['blue', 'red', 'green', 'black'], 1, 'Қызыл = red.', { topic: 'Түстер' }),
      ch('Дұрыс нұсқаны таңда: ___ apple', ['a', 'an', 'the', 'two'], 1, 'apple дауысты дыбыстан басталады, сондықтан an apple.', { topic: 'a / an' }),
      fill('It is ', ' blue pen.', ['a'], 'blue дауыссыз дыбыстан басталады → a.', 'a / an'),
      listen('yellow', ['yellow', 'hello', 'fellow', 'yell'], 0, 'Естілген сөз — yellow (сары).', 'Түстер'),
      order('The bag is black', 'Реті: The + зат + is + түс.', 'Түстер'),
    ],
  },
  {
    id: 'a0-this-that', level: 'A0', module: 'a0-m2', title: 'This / That', kk: 'Бұл / Анау', minutes: 12,
    skills: ['speaking', 'writing'],
    intro: 'Жақын және алыс заттарға сілтеу: this, that, these, those.',
    video: { title: 'This, That, These, Those', duration: '3:50', chapters: ['Жақын зат', 'Алыс зат', 'Көпше түрі'] },
    theory: [
      { type: 'table', head: ['', 'Жақын', 'Алыс'], rows: [['Жекеше', 'this (бұл)', 'that (анау)'], ['Көпше', 'these (мыналар)', 'those (анау-лар)']] },
      { type: 'rule', title: 'Ереже', text: 'Жақын зат — this / these. Алыс зат — that / those. Көпше болса, етістік те көпше: These ==are== books.' },
    ],
    vocab: [['this', 'бұл', ''], ['that', 'анау', ''], ['these', 'мыналар', ''], ['those', 'анау-лар', ''], ['car', 'көлік', ''], ['house', 'үй', '']],
    examples: [['This is my book.', 'Бұл — менің кітабым.'], ['That is a big house.', 'Анау — үлкен үй.'], ['These are my friends.', 'Бұлар — менің достарым.']],
    exercises: [
      ch('Алыстағы затқа қалай сілтейміз? ___ is a car.', ['This', 'That', 'These', 'Those'], 1, 'Алыс жекеше зат үшін that қолданылады.', { topic: 'This / That' }),
      fill('', ' is my book. (қолымдағы зат)', ['this'], 'Қолдағы, жақын зат — this.', 'This / That'),
      order('That is my phone', 'Реті: That + is + my + зат.', 'This / That'),
      speak('This is my book.', 'Бұл — менің кітабым', 'This / That'),
      ch('These ___ my friends.', ['is', 'am', 'are', 'be'], 2, 'These — көпше, сондықтан are.', { topic: 'This / That' }),
    ],
  },
  // ───────────── A1 · Негізгі грамматика ─────────────
  {
    id: 'a1-to-be', level: 'A1', module: 'a1-m1', title: 'Verb to be', kk: 'To be етістігі: am / is / are', minutes: 18,
    skills: ['reading', 'writing'],
    intro: 'To be — ағылшын тіліндегі ең маңызды етістік. Қазақшада оған «болу» ұғымы сәйкес келеді.',
    video: { title: 'To be: am, is, are', duration: '6:15', chapters: ['Болымды түрі', 'Болымсыз түрі', 'Сұрақ құру'] },
    theory: [
      { type: 'table', head: ['Тұлға', 'To be', 'Мысал'], rows: [['I', 'am', 'I am a student.'], ['you / we / they', 'are', 'They are friends.'], ['he / she / it', 'is', 'She is a teacher.']] },
      { type: 'rule', title: 'Болымсыз және сұрақ', text: 'Болымсыз: ==He is not (isn’t) here.== Сұрақ: етістік алдыға шығады — ==Are you a student?==' },
      { type: 'tip', text: 'Қазақшада «Мен студентпін» дейміз, ал ағылшынша «I am a student» — етістік міндетті.' },
    ],
    vocab: [['am', '(мен) …пін', ''], ['is', '(ол) …', ''], ['are', '(сен/біз/олар) …', ''], ['happy', 'бақытты', ''], ['tired', 'шаршаған', ''], ['at home', 'үйде', '']],
    examples: [['I am happy.', 'Мен бақыттымын.'], ['She is at home.', 'Ол үйде.'], ['Are you tired?', 'Сен шаршадың ба?']],
    exercises: [
      ch('She ___ a teacher.', ['am', 'is', 'are', 'be'], 1, 'she → is.', { topic: 'To be' }),
      ch('They ___ students.', ['is', 'am', 'are', 'be'], 2, 'they → are.', { topic: 'To be' }),
      fill('I ', ' from Almaty.', ['am'], 'I → am.', 'To be'),
      order('Are you a student', 'Сұрақта етістік (Are) бірінші тұрады.', 'To be'),
      write('To be етістігін қолданып өзің туралы бір сөйлем жаз.', { any: ['i am', "i'm", 'my name is'], model: 'I am a student.', why: 'Сөйлемде I am / I’m болуы керек.', topic: 'To be' }),
    ],
  },
  {
    id: 'a1-have-has', level: 'A1', module: 'a1-m1', title: 'Have / Has', kk: 'Have / Has — ие болу', minutes: 18,
    skills: ['reading', 'writing', 'speaking'],
    intro: 'Have / has — «бар», «ие болу» мағынасын береді. Қайсысын қашан қолдану тұлғаға байланысты.',
    video: { title: 'Have және Has', duration: '5:40', chapters: ['Тұлғаға байланысты таңдау', 'Болымсыз түрі', 'Сұрақ құру'] },
    theory: [
      { type: 'table', head: ['Тұлға', 'Етістік', 'Мысал'], rows: [['I / you / we / they', 'have', 'We have a car.'], ['he / she / it', 'has', 'She has a brother.']] },
      { type: 'rule', title: 'Болымсыз түрі', text: 'I don’t have a car. ==She doesn’t have a car.== Doesn’t-тан кейін әрқашан have тұрады.' },
      { type: 'tip', text: 'Has — тек he / she / it үшін. «I has» деген қате — жиі кездеседі!' },
    ],
    vocab: [['have', 'ие болу, бар', ''], ['has', 'ие болу (ол)', ''], ['brother', 'аға/іні', ''], ['sister', 'апа/қарындас', ''], ['car', 'көлік', ''], ['phone', 'телефон', '']],
    examples: [['I have a new phone.', 'Менде жаңа телефон бар.'], ['She has two brothers.', 'Оның екі ағасы бар.'], ['They have a big house.', 'Олардың үлкен үйі бар.']],
    exercises: [
      ch('She ___ a book.', ['have', 'has', 'haves', 'having'], 1, 'she → has.', { topic: 'Have / Has' }),
      ch('They ___ two cats.', ['has', 'have', 'having', 'haves'], 1, 'they → have.', { topic: 'Have / Has' }),
      fill('My brother ', ' a new phone.', ['has'], 'My brother = he → has.', 'Have / Has'),
      fill('We ', ' a big family.', ['have'], 'we → have.', 'Have / Has'),
      order('She has a red bag', 'Реті: she + has + a + түс + зат.', 'Have / Has'),
      write('Have немесе has қолданып отбасың / заттарың туралы сөйлем жаз.', { any: ['have', 'has'], model: 'I have a sister. She has a red bag.', why: 'Сөйлемде have немесе has болуы керек.', topic: 'Have / Has' }),
    ],
  },
  {
    id: 'a1-present-simple', level: 'A1', module: 'a1-m1', title: 'Present Simple', kk: 'Present Simple: әдеттегі әрекет', minutes: 20,
    skills: ['reading', 'speaking'],
    intro: 'Present Simple — әдеттегі, жиі қайталанатын әрекеттерді айту үшін қолданылады.',
    video: { title: 'Present Simple', duration: '7:00', chapters: ['Болымды түрі', 'Don’t / doesn’t', 'Жиілік сөздері'] },
    theory: [
      { type: 'p', text: 'I / you / we / they үшін етістік өзгермейді: I work. He / she / it үшін етістікке -s немесе -es жалғанады: he works, she goes.' },
      { type: 'table', head: ['Түрі', 'Мысал'], rows: [['Болымды', 'He works in an office.'], ['Болымсыз', 'She doesn’t like coffee.'], ['Сұрақ', 'Do you speak English?']] },
      { type: 'rule', title: 'Жиілік сөздері', text: 'always, usually, often, sometimes, never, every day — әдетте етістік алдында тұрады.' },
    ],
    vocab: [['always', 'әрқашан', ''], ['usually', 'әдетте', ''], ['sometimes', 'кейде', ''], ['never', 'ешқашан', ''], ['every day', 'күн сайын', ''], ['work', 'жұмыс істеу', '']],
    examples: [['I get up at seven every day.', 'Мен күн сайын жетіде тұрамын.'], ['He goes to school by bus.', 'Ол мектепке автобуспен барады.'], ['She doesn’t drink coffee.', 'Ол кофе ішпейді.']],
    exercises: [
      ch('He ___ to school every day.', ['go', 'goes', 'going', 'gos'], 1, 'he → goes (go + es).', { topic: 'Present Simple' }),
      ch('She ___ like coffee.', ["don't", "doesn't", 'not', 'no'], 1, 'she → doesn’t.', { topic: 'Present Simple' }),
      fill('I ', ' (work) in an office.', ['work'], 'I → етістік өзгермейді.', 'Present Simple'),
      order('I get up at seven', 'Реті: I + get up + at + уақыт.', 'Present Simple'),
      ch('What time does Ali get up?', ['6', '7', '8', '5'], 1, 'Мәтінде: «Ali gets up at 7».', { skill: 'reading', topic: 'Present Simple', passage: 'Ali gets up at 7. He drinks tea and goes to work at 8. He works until 5. In the evening he reads books.' }),
      speak('I get up at seven every day.', 'Мен күн сайын жетіде тұрамын', 'Present Simple'),
    ],
  },
  // ───────────── A1 · Күнделікті өмір ─────────────
  {
    id: 'a1-family', level: 'A1', module: 'a1-m2', title: 'Family & Daily Routine', kk: 'Отбасы және күн тәртібі', minutes: 18,
    skills: ['reading', 'listening', 'writing'],
    intro: 'Отбасы мүшелері және күн тәртібі туралы әңгімелесуді үйренеміз.',
    video: { title: 'Отбасым және менің күнім', duration: '5:30', chapters: ['Отбасы мүшелері', 'Күн тәртібі', 'Өзің туралы әңгіме'] },
    theory: [
      { type: 'table', head: ['Ағылшынша', 'Қазақша'], rows: [['mother / father', 'ана / әке'], ['brother / sister', 'аға-іні / апа-қарындас'], ['parents', 'ата-ана'], ['grandmother', 'әже']] },
      { type: 'rule', title: 'Менің / оның', text: 'my (менің), your (сенің), his (оның — ер), her (оның — әйел): ==my mother==, ==her brother==.' },
    ],
    vocab: [['mother', 'ана', ''], ['father', 'әке', ''], ['parents', 'ата-ана', ''], ['wake up', 'ояну', ''], ['have breakfast', 'таңғы ас ішу', ''], ['go to work', 'жұмысқа бару', '']],
    examples: [['This is my family.', 'Бұл — менің отбасым.'], ['My father is a doctor.', 'Әкем — дәрігер.'], ['We live in Astana.', 'Біз Астанада тұрамыз.']],
    exercises: [
      ch('What is the father’s job?', ['teacher', 'doctor', 'driver', 'student'], 1, 'Мәтінде: «My father is a doctor».', { skill: 'reading', topic: 'Отбасы', passage: 'This is my family. I have a mother, a father and one sister. My father is a doctor. My mother is a teacher. My sister is ten years old. We live in Astana.' }),
      ch('How old is the sister?', ['8', '10', '12', '20'], 1, 'Мәтінде: «My sister is ten years old».', { skill: 'reading', topic: 'Отбасы', passage: 'This is my family. I have a mother, a father and one sister. My father is a doctor. My mother is a teacher. My sister is ten years old. We live in Astana.' }),
      listen('This is my mother', ['This is my mother', 'This is my brother', 'That is my father', 'This is my sister'], 0, 'Естілген сөйлем — «This is my mother».', 'Отбасы'),
      order('My father is a doctor', 'Реті: My + father + is + a + doctor.', 'Отбасы'),
      write('Отбасың туралы 1–2 сөйлем жаз. (Мысалы: I have a sister.)', { any: ['my ', 'i have'], model: 'I have a mother and a father. My sister is ten.', why: 'my немесе I have қолданып жаз.', topic: 'Отбасы' }),
    ],
  },
  {
    id: 'a1-there-is', level: 'A1', module: 'a1-m2', title: 'There is / There are', kk: 'Бар екенін айту', minutes: 15,
    skills: ['listening', 'writing'],
    intro: 'Бір нәрсенің бір жерде бар екенін айту үшін there is / there are қолданылады.',
    video: { title: 'There is / There are', duration: '4:40', chapters: ['Жекеше және көпше', 'Болымсыз түрі', 'Сұрақ'] },
    theory: [
      { type: 'table', head: ['Түрі', 'Мысал'], rows: [['Жекеше', 'There is a book on the table.'], ['Көпше', 'There are three chairs in the room.'], ['Болымсыз', 'There isn’t a park here.'], ['Сұрақ', 'Is there a bank near here?']] },
      { type: 'rule', title: 'Ереже', text: 'Бір зат — ==There is==. Бірнеше зат — ==There are==. Орыс/қазақ тіліндегі «бар» сөзінің орнына жүреді.' },
    ],
    vocab: [['table', 'үстел', ''], ['chair', 'орындық', ''], ['room', 'бөлме', ''], ['window', 'терезе', ''], ['park', 'саябақ', ''], ['near', 'жақын', '']],
    examples: [['There is a park near my house.', 'Менің үйімнің жанында саябақ бар.'], ['There are two windows.', 'Екі терезе бар.']],
    exercises: [
      ch('___ a book on the table.', ['There is', 'There are', 'It is', 'They are'], 0, 'Жекеше зат — there is.', { topic: 'There is / are' }),
      ch('___ three chairs in the room.', ['There is', 'There are', 'Is there', 'Have'], 1, 'Көпше зат — there are.', { topic: 'There is / are' }),
      fill('There ', ' two windows.', ['are'], 'two windows — көпше → are.', 'There is / are'),
      order('There is a park near my house', 'There is + зат + орын.', 'There is / are'),
      listen('There are five students', ['There is a student', 'There are five students', 'There are four students', 'They are students'], 1, 'Естілген: «There are five students».', 'There is / are'),
    ],
  },
  {
    id: 'a1-food', level: 'A1', module: 'a1-m2', title: 'Food & Ordering', kk: 'Тағам және тапсырыс беру', minutes: 18,
    skills: ['speaking', 'writing'],
    intro: 'Кафеде тапсырыс беру және тағам туралы қарапайым диалог.',
    video: { title: 'Кафеде тапсырыс беру', duration: '5:20', chapters: ['Тағам атаулары', 'I’d like…', 'Can I have…?'] },
    theory: [
      { type: 'table', head: ['Мақсат', 'Фраза'], rows: [['Тапсырыс беру', 'I’d like a coffee, please.'], ['Сұрау', 'Can I have the menu, please?'], ['Шот сұрау', 'Can I have the bill, please?']] },
      { type: 'rule', title: 'I’d like', text: '==I’d like== = I would like. «Мен ... алғым келеді» — әдепті түрде тапсырыс беру.' },
      { type: 'tip', text: 'Please және thank you сөздерін ұмытпа — олар сөйлемді әдепті етеді.' },
    ],
    vocab: [['water', 'су', ''], ['tea', 'шай', ''], ['coffee', 'кофе', ''], ['bread', 'нан', ''], ['soup', 'сорпа', ''], ['menu', 'мәзір', ''], ['bill', 'шот', '']],
    examples: [['I’d like a cup of tea, please.', 'Мен бір кесе шай алғым келеді.'], ['Can I have the menu, please?', 'Мәзірді берсеңіз бола ма?']],
    exercises: [
      ch('Кафеде тапсырыс беру: "___ like a coffee, please."', ["I'd", "I'm", 'I has', 'I am'], 0, 'I’d like — әдепті тапсырыс.', { topic: 'Тапсырыс беру' }),
      order('Can I have a tea please', 'Can I have + зат + please.', 'Тапсырыс беру'),
      speak('I would like a cup of tea, please.', 'Бір кесе шай алғым келеді', 'Тапсырыс беру'),
      fill('Can I have the ', ', please? (шот)', ['bill', 'check'], 'Шот = bill.', 'Тапсырыс беру'),
      write('Кафеде тапсырыс беретін сөйлем жаз.', { any: ['i would like', "i'd like", 'can i have'], model: 'I’d like a coffee, please.', why: 'I’d like немесе Can I have қолдан.', topic: 'Тапсырыс беру' }),
    ],
  },
];


// ───────────── compose the roadmap: existing + authored + generated ─────────────
const modLevel = Object.fromEntries(MOD_SPEC.map(([id, lv]) => [id, lv]));
const byId = new Map([...BASE, ...CONTENT].map((l) => [l.id, l]));
const pick = (arr, n) => arr.filter((_, i) => i % Math.max(1, Math.floor(arr.length / n)) === 0).slice(0, n);
const REVIEWABLE = ['choice', 'fill', 'order', 'listen'];

function genReview(sp, pool, perLesson, cap) {
  const src = pool.filter(Boolean);
  let ex = src.flatMap((l) => pick(l.exercises.filter((e) => REVIEWABLE.includes(e.type)), perLesson).map((e) => ({ ...e, topic: e.topic || l.title })));
  ex = pick(ex, cap);
  const sp1 = src.flatMap((l) => l.exercises.filter((e) => e.type === 'speak').slice(0, 1));
  const wr = src.flatMap((l) => l.exercises.filter((e) => e.type === 'write').slice(0, 1));
  ex = [...ex, ...pick(sp1, 2), ...pick(wr, 1)];
  const vocab = src.flatMap((l) => l.vocab.slice(0, 3));
  return {
    id: sp.id, level: modLevel[sp.module], module: sp.module, title: sp.title, kk: sp.kk, minutes: sp.minutes, kind: sp.kind,
    skills: ['reading', 'listening', 'speaking', 'writing'],
    intro: sp.kind === 'exam'
      ? (sp.final ? `${sp.final} қорытынды бағалау: Listening, Reading, Grammar, Speaking және Writing. Бұл — MaxSpeak-тің ішкі бағалауы, ресми CEFR сертификаты емес.` : 'Сынақ емтиханы: нақты емтихан форматына дайындық. Нәтиже қателерді көрсетіп, қайталау ұсынады.')
      : 'Қайталау сабағы: алдыңғы тақырыптардан таңдалған тапсырмалар. Қате кеткен тақырыпты Қате дәптеріне түсіреді.',
    theory: [
      { type: 'p', text: 'Бұл сабақта жаңа ереже жоқ — **бұрынғы материалды** еске түсіресің. Қиналсаң, төмендегі сабақтарға оралып, теорияны қайта оқы.' },
      { type: 'table', head: ['Қайталанатын сабақ', 'Тақырып'], rows: src.map((l) => [l.title, l.kk]) },
      { type: 'tip', text: sp.kind === 'exam' ? 'Speaking тапсырмасында айтылымды жүйе бағаламайды: өзіңді үлгімен салыстыр. Нақты сөйлеу бағасы үшін мұғаліммен тексеруді ұсынамыз.' : 'Бір аптадан кейін осы тақырыптарды басқа контексте қайта тексер.' },
    ],
    vocab: vocab.slice(0, 40), examples: src.flatMap((l) => l.examples.slice(0, 1)).slice(0, 6), exercises: ex,
  };
}

const lessonsOfLevel = (lv) => SPEC.filter((x) => modLevel[x.module] === lv && x.kind !== 'review' && x.kind !== 'exam').map((x) => byId.get(x.id)).filter(Boolean);

export const LESSONS = [];
const GEN = {};
for (const sp of SPEC) {
  let l;
  if (sp.kind === 'exist' || sp.kind === 'author') {
    const b = byId.get(sp.id);
    if (!b) continue; // authored content not delivered yet
    l = { ...b, level: modLevel[sp.module], module: sp.module, kind: sp.kind };
  } else if (sp.kind === 'review') {
    const srcs = sp.from.map((id) => byId.get(id)).filter(Boolean);
    if (srcs.length < 2) continue;
    l = genReview(sp, srcs, 2, 14);
  } else {
    const lv = sp.from;
    const srcs = lessonsOfLevel(lv);
    if (srcs.length < 6) continue;
    l = genReview(sp, srcs, sp.final ? 2 : 1, sp.final ? 26 : 20);
    if (sp.final) {
      l.exercises.push({ type: 'speak', skill: 'speaking', text: lv === 'A1' ? 'My name is Aida. I am twenty. I live in Almaty.' : 'Last weekend I visited my friend. We cooked dinner and watched a film.', tr: 'Өзің туралы 5–7 сөйлем айт (үлгіні қайтала, содан кейін өз нұсқаңды)', topic: 'Speaking' });
      l.exercises.push({ type: 'write', skill: 'writing', prompt: lv === 'A1' ? 'Өзің туралы 5–7 сөйлем жаз (атың, жасың, қала, отбасы, күн тәртібі).' : 'Өткен демалысың немесе болашақ жоспарың туралы 60–100 сөз жаз.', any: lv === 'A1' ? ['i am', "i'm", 'i live', 'my '] : ['i ', 'we '], model: lv === 'A1' ? 'I am Aida. I am twenty. I live in Almaty. I have a sister. I get up at seven.' : 'Last summer I went to Turkistan with my family. We stayed in a small hotel. I am going to visit it again next year.', why: 'Жазбаңды үлгімен және AI мұғаліммен салыстыр.', topic: 'Writing' });
    }
  }
  LESSONS.push(l);
  GEN[l.id] = true;
}
export const lessonById = (id) => LESSONS.find((l) => l.id === id);
export const lessonsOfModule = (mid) => LESSONS.filter((l) => l.module === mid);
export const lessonIndex = (id) => LESSONS.findIndex((l) => l.id === id);

// word → translation index, used by the demo AI teacher
export const VOCAB_INDEX = (() => {
  const m = [];
  LESSONS.forEach((l) => l.vocab.forEach(([en, kk]) => m.push({ en: en.toLowerCase(), kk: kk.toLowerCase(), lesson: l.id })));
  return m;
})();

export const SKILLS = {
  reading: { label: 'Reading', kk: 'Оқу', icon: 'bookopen' },
  listening: { label: 'Listening', kk: 'Тыңдау', icon: 'headphones' },
  speaking: { label: 'Speaking', kk: 'Сөйлеу', icon: 'mic' },
  writing: { label: 'Writing', kk: 'Жазу', icon: 'pen' },
};
