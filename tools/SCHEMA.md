# MaxSpeak lesson JSON schema (one file per lesson: /home/claude/maxspeak/content/lessons/<id>.json)

Audience: Kazakh speakers learning English. Explanations, titles of rules, `why`, `kk`, tr = KAZAKH (Cyrillic). Examples/dialogs/exercise sentences = ENGLISH, level-appropriate (A0/A1 = very simple present, ≤8 words per sentence; A2 = simple + past/future, ≤14 words). Natural, correct, culturally neutral or Kazakhstan-flavoured English (names: Aida, Ali, Dana, Nurlan, Sara, Tom, Anna; places: Almaty, Astana, Shymkent).
Only use grammar the learner already met (see spec order in tools/spec.mjs) — do not require later grammar.
Do NOT invent facts about real organisations. Never claim the platform checks pronunciation.

```json
{
  "id": "a0-pronouns",                 // exactly the id you were assigned
  "title": "Subject pronouns",          // English title (from spec)
  "kk": "Subject pronouns: I, you…",     // Kazakh title (from spec, may refine)
  "minutes": 40,
  "skills": ["listening","speaking","reading","writing"],   // 2-4 of these
  "intro": "Қазақша 1-2 сөйлем: «Бүгін не үйренесің?» — бір нақты мақсат.",
  "theory": [                            // 5-8 blocks
    {"type":"p","text":"Қазақша қысқа түсіндірме"},
    {"type":"rule","title":"Ереже атауы","text":"Қазақша ереже; ==ағылшынша мысал== (== == арасы бөлектеледі)"},
    {"type":"table","head":["Ағылшынша","Қазақша"],"rows":[["I","мен"],["you","сен / сіз"]]},
    {"type":"cmp","wrong":"He go to school.","right":"He goes to school.","why":"Қазақша: қатенің себебі"},   // REQUIRED at least 1: correct vs incorrect model
    {"type":"dialog","title":"At the café","lines":[{"who":"Aida","en":"Hello, Ali!","kk":"Сәлем, Әли!"}]},    // REQUIRED 1 (A0-A1: 4-6 lines; A2: 6-8 lines)
    {"type":"tip","text":"Қазақ тілінен келетін типтік қате / кеңес"}
  ],
  "vocab": [["apple","алма","/ˈæp.əl/"]],   // 12-16 items [en, kk, ipa]; ipa may be "" for phrases; no duplicates; words relevant to the lesson theme
  "examples": [["He is a doctor.","Ол — дәрігер."]],   // 5-6 pairs [en, kk]
  "exercises": [                          // 10-12 items, mixed, ordered easy→hard
    {"type":"choice","skill":"reading","q":"She ___ a teacher.","options":["am","is","are","be"],"answer":1,"why":"Қазақша түсіндірме","topic":"To be","passage":"(optional short text for reading comprehension)"},
    {"type":"fill","skill":"writing","before":"He ","after":" (go) to school.","accepted":["goes"],"why":"…","topic":"…"},
    {"type":"order","skill":"writing","sentence":"She likes tea","why":"…","topic":"…"},     // sentence ≤ 8 words, words separated by single spaces; learner re-orders words; punctuation is ignored in checking, so give NO final punctuation
    {"type":"listen","skill":"listening","text":"He goes to work","options":["He goes to work","He go to work","She goes to work","He works"],"answer":0,"why":"…","topic":"…"},  // 4 options, similar-sounding distractors
    {"type":"speak","skill":"speaking","text":"I get up at seven.","tr":"Мен жетіде тұрамын","topic":"…"},   // self-check shadowing/repeat; never graded
    {"type":"write","skill":"writing","prompt":"Қазақша тапсырма: өзің туралы 2 сөйлем жаз.","any":["i am","i'm"],"model":"I am Aida. I am 20.","why":"…","topic":"…"}   // `any` = lowercase substrings, ANY one present = accepted; make them lenient, apostrophes as ' (straight)
  ]
}
```

## Hard requirements (validator enforces)
- JSON valid, no comments. `answer` is a 0-based index of the right option; exactly ONE option is correct; the 4 options distinct.
- choice/listen have exactly 4 options; fill.accepted lowercase list of ALL acceptable answers (incl. contractions); listen.text must equal the correct option's text.
- Exercises: 10-12 total; ≥4 choice (≥1 with `passage` for reading), ≥2 fill, ≥1 order, ≥2 listen, ≥2 speak, ≥1 write; every exercise has `skill` and `topic` (short Kazakh or English topic name).
- Theory contains ≥1 `cmp`, ≥1 `dialog`, ≥1 `rule` or `table`.
- vocab 12-16 unique; examples 5-6.
- Every Kazakh text must be natural, correct Kazakh (not Russian calques). If unsure, simplify.
- Skill workshops (ids a1-ws-*): 12-14 exercises concentrated in the named skill (≥8 of that skill), still satisfy the minimums above.
- Fill sentences: `before`+blank+`after` must be a correct English sentence once filled; blank is ONE word (or a contraction).
- Check every English sentence for correctness (3rd person -s, articles, spelling).
