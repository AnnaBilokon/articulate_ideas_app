# My Self Journey (Learning Coach) — Product & Build Plan

Oct 1, 2026 · @Anna

## Overview

The app is a personal learning coach: it teaches a topic in short chunks, makes you recall and explain it, pushes you to think critically about it, grades you, and schedules reviews so you keep what you learn. Features are chosen by the strength of the research behind them (see "Research-backed feature map"). Everything you learn is saved in a searchable, tagged knowledge base you return to.

**Who it's for:** only you. There is no sign-in or user accounts; the app is built around one person's daily habit.

**Core goals**

1. Understand a topic deeply, not just read about it.
2. Remember it for months, through spaced recall.
3. Explain it clearly in your own words (articulation).
4. Keep everything in one knowledge base, organized by tags.
5. Discover what to learn next, either close to your interests or deliberately new.
6. Think critically about what you learn: question assumptions, weigh evidence, and argue the other side.

**The key design idea:** the app owns all state (topics, answers, scores, schedules). Claude is a stateless teacher and grader the app calls. This removes the "Claude can't remember past chats" problem from your original prompt.

## Learning principles

Every feature should make you recall or explain more. If it doesn't, it's decoration.

| Principle | What it means | How the app uses it |
| --- | --- | --- |
| Retrieval practice | Testing yourself beats rereading | Brain dump, quiz and explain are the core loop; the dump is required before the card unlocks |
| Spaced repetition | Reviews at growing intervals | Day 1/3/7/14/30/60 by default, adaptive per question, FSRS later |
| Generation effect | Writing an answer beats recognizing it | Free-text answers, not multiple choice |
| Chunking | Small pieces prevent overload | Lessons in 3-5 chunks of 150-250 words, one idea each with a "because" and an example; after each, recall its main idea and get quick feedback before the next opens |
| Self-explanation | Explaining builds understanding | Teach-back (Explain mode) graded on Claim, Why, Example, Limit, So what; Claude then asks 1-2 follow-up questions about the gaps (protégé effect) |
| Pretesting | Guessing first makes answers stick | 2-3 questions before the lesson starts |
| Interleaving | Mixing topics improves retention | Daily review mixes questions from several topics |
| Calibration | Knowing what you know | Confidence rating (1-3) before each answer; calibration chart over time |
| Hypercorrection | Confident mistakes are corrected best | A wrong answer given with confidence 3 is flagged, the correct answer shown clearly, and the question re-asked sooner |
| Elaboration | Linking new ideas to old ones | "Connects to" on each card, related-topic links, synthesis prompts |
| Sleep consolidation | Memory is stabilized during sleep | Optional bedtime review of today's topic and a recall check the next morning |
| Critical thinking | Reasoning skills improve with structured practice | Think deeper questions; weekly drill: pre-mortem, argument map, steelman, bias spotting |
| Try first, then hint | Tools that think for you weaken retention | You always answer, guess or attempt before Claude explains; hints are opt-in and come after an attempt |

## Research-backed feature map

The features come from learning science and cognitive psychology, grouped by strength of evidence. Build the strongest first.

| Tier | Feature | Evidence | Where it lives |
| --- | --- | --- | --- |
| 1 | Spaced repetition | Ebbinghaus; Cepeda et al., 2006 | Phase 3 step ladder, FSRS later |
| 1 | Active recall, "answer first, then reveal" | Testing effect (Roediger & Karpicke, 2006) | Brain dump, quiz, reviews; the card stays locked until the dump |
| 1 | Interleaving | Rohrer; Bjork | Mixed daily reviews (Phase 3) |
| 1 | Interpolated testing | Szpunar, Khan & Schacter, 2013 | Recall after each lesson part (added) |
| 1 | Self-explanation and "why" questions | Dunlosky et al., 2013 | "Why" recall questions; teach-back |
| 1 | Teach-back (Feynman technique) | Generation and protégé effects | Explain mode with follow-up questions (Phase 2) |
| 1 | Confidence ratings and calibration | Metacognition research; hypercorrection effect | Confidence 1-3 (Phase 2), confident misses re-asked sooner (Phase 3), calibration chart (V2) |
| 2 | Sleep-aware scheduling | Diekelmann & Born, 2010; Walker | Bedtime review and morning check (V2) |
| 2 | Pretesting | Kornell et al. | Before the lesson (Phase 1, still to build) |
| 2 | Method of loci and visual mnemonics | Dresler et al., 2017 | Mnemonic and memory-palace helper for hard questions (Later) |
| 2 | Argument mapping | van Gelder; Harrell | Weekly drill (V2) |
| 2 | Consider-the-opposite and steelmanning | Lord et al. | Devil's advocate on Think deeper answers (V2) |
| 2 | Calibrated forecasting | Tetlock; Brier scores | Predictions journal (Later) |
| 2 | Bias spotting | Modest transfer, so tie it to your own decisions | Weekly drill plus a decision journal (V2) |
| 2 | Pre-mortems | Gary Klein | Weekly drill (V2) |
| 3 | Exercise prompts | Erickson et al., 2011; modest effects | Optional nudge (Later) |
| 3 | Focus sessions | Moderate evidence, mixed study quality | Optional focus timer before a session (Later) |
| 3 | Daily free-recall journal | Retrieval + generation + metacognition | "What did I learn today?" (V2) |
| 3 | Light gamification | Helps adherence | Streaks that reward recall quality, not volume (V2 dashboard) |

**Deliberately not building**

- Generic "brain training" games (n-back, puzzles): gains rarely transfer (Melby-Lervåg & Hulme).
- Learning styles (visual vs. auditory learners): largely debunked.
- AI that does the thinking for you: cognitive offloading weakens retention. Claude asks and guides; you attempt first, and hints come after (see "Try first, then hint").

## What to start with

Start with the full loop for one topic: create, learn, recall, save, review. A plain app that makes you recall on schedule beats a pretty one that doesn't.

**MVP (build first, about 5-6 weeks part-time)**

- [x] Simple password lock on the deployed app (one password in an environment variable) so strangers can't use your API key or see your notes
- [x] Create a topic: title, your questions, level, tags
- [x] Research with web search, with sources saved
- [x] Learn from your own material: paste notes, an article or a transcript instead of web research; doubtful statements are flagged (pulled forward from V2)
- [x] Edit your material later: update the lesson only (keeps card and history) or rebuild everything (added)
- [x] Chunked lesson with "Ready for next?"
- [x] Lighter day 1 (2026-11-08, the user found recalling each part and then the whole lesson boring and repetitive): recall after a part is optional ("Check myself", never a gate), and the brain dump became a "Quick recall" of 3 things remembered, graded lightly (at most 3 "also worth remembering"); the next-day review does the real recall
- [x] Recall after each lesson part: write its main idea from memory, get quick feedback, then the next part opens (interpolated testing; added)
- [ ] Pretest: 2-3 guesses before the lesson
- [x] Brain dump with feedback (got right, missed, got wrong)
- [x] Topic Card generated and saved, including recall questions with key points
- [x] Think deeper: 5-6 open critical-thinking questions per topic with things to consider (added)
- [x] Glossary: hard terms and abbreviations with plain definitions, explained inside the lesson on hover or tap; add your own terms (added)
- [x] Delete a topic (added)
- [x] Quiz: one question at a time, confidence 1-3, score out of 5, re-ask misses at the end
- [x] Teach-back (Explain mode) with the Claim/Why/Example/Limit/So what feedback and 1-2 follow-up questions on the gaps
- [x] Per-question review schedule and a "Today" screen; confident misses come back sooner
- [x] A topic split across days: day 1 is the lesson, part recalls, brain dump and card (about 15 minutes); the questions come back in the next day's review; quiz, teach-back and think deeper are optional, with time estimates; a light-day button and a warm-up in reviews; progress shown as what you can now answer (added)
- [x] Vocabulary: save words while reading (select any word, or from a glossary explanation) or add your own; each gets a plain definition, how to use it, examples and a Ukrainian translation; separate word practice ("what does it mean? use it in a sentence") on its own spaced schedule (added)
- [x] Colours: light, dark or system mode, and three colour palettes (Orchard, Lagoon, Rose mist), picked from the header menu or Settings; every text colour passes a WCAG AA contrast check (`npm run check:contrast`) (added)
- [x] Day streak on Today: days in a row with any recall (reviews, quiz, word practice, part recalls, brain dump, teach-back, Think deeper answers); best streak on hover (pulled forward from the V2 dashboard)
- [x] "I don't know: show me the answer" on the first screen of reviews, quizzes and word practice: score 0, answer shown, back sooner (added)
- [x] Quick facts (a "Short on time?" link on the Learning Today page; not in the top bar): pick a favourite area, "Surprise me" or any topic; Haiku suggests 6 curious questions (none already read or shown); Sonnet answers one in 3-5 sentences with why it's interesting. Every fact read is saved (quick_facts) and listed, searchable, under Library > Quick facts; "Add to my reviews" adds the drafted review question (recall_questions now belong to a topic or a quick fact; reviews group them by area); "Learn it properly later" saves it as an idea (added)
- [x] Ask while you learn: under each lesson part, ask a question (Sonnet) or have it explained simpler, with an example or an analogy (Haiku); up to 3 follow-ups; "Your questions" on the Topic Card lists them and takes new ones. "Add to my reviews" turns an answer into a recall question (drafted with the answer, no names or years); a question that opens a subject of its own can be saved as an idea (added)
- [x] Your own ideas in Discover: type an idea or question; Claude labels it with a favourite area (or a new one) and a short topic title; "Learn this" starts it (added)
- [ ] Library: topic pages, tags, and search by keyword and by meaning (an embedding saved with each card). Done so far: the Library page lists every topic with its stage, score (average of the latest answer to each question), "can answer X of Y" and next review; keyword search, tag and status filters, sorting by newest, weakest or next review. A topic counts as learned once day 1 (lesson and brain dump) is done. Each topic has a "How you're doing" page: questions to work on (latest score under 4, confident misses first, with what was missed and why), the key points missed most often, and every question's score history, step on the review ladder and next review. Still to do: search by meaning, related topics
- [x] Simple suggestions, by favourite area: keep a list of favourite areas (on Discover, shown on Today); pick one to get 4 topic ideas that build on what you've studied, each a "Next step", "Fill a gap" or "New corner", with why, what it builds on, a level and starter questions; "Start this topic" opens the New topic form filled in. Not cached yet; dismissing and the topic inbox are still to do

**Version 2 (after you've used the MVP for 2-3 weeks)**

- Weekly critical-thinking drill, rotating: pre-mortem, argument map (claim, reasons, evidence, objections, rebuttals), steelman, bias spotting; Claude critiques your work
- Think deeper answers: write an answer, get feedback, then Claude argues the other side (consider-the-opposite)
- Decision journal: log real decisions; bias-spotting drills and pre-mortems use them
- Daily free-recall journal: "What did I learn today?" written without notes, compared with your cards
- Sleep-aware reviews: optional bedtime review of today's topic, recall check the next morning
- Dashboard: streak, retention per topic, weak spots, calibration chart (over- and underconfidence), review calendar, and what you learn: the tags and subjects you choose most, topics started and finished per month, most-reviewed topics, time spent learning
- Smarter suggestions using the stored embeddings and your scores
- Voice input for dumps and explanations
- Constraint drills: one sentence, 60 seconds, explain to a 12-year-old, to a skeptic
- Simpler and Deeper buttons on lesson chunks
- Markdown export

**Later**

- FSRS scheduling, leech detection, mistake journal
- Mnemonics and a guided memory-palace builder for questions you keep missing
- Predictions journal: forecasts with probabilities, scored with Brier scores when they resolve
- Topic map (knowledge graph), synthesis prompts
- Debate mode, clarity metrics over time, phrase bank
- Optional wellbeing nudges: a short focus timer before sessions, an exercise reminder (weaker evidence, keep light)
- Reminders, PWA install, audio review mode, Anki export
- "Ask my library" chat

**Why this order:** the MVP proves the habit works. Dashboards and smart features only matter once you have weeks of real data.

## Knowledge base, tags and topic suggestions

The knowledge base is your database with a good interface on top. Every finished topic becomes a permanent page you can browse, search and test yourself on. Each card also gets an embedding when it's saved, so search by meaning works from day one and grows with your library; nothing needs migrating later.

### Topic page

- Topic Card: one-sentence summary, paragraph, analogy, common mistake or counterpoint, connects to
- Your questions and their answers
- Sources and the "researched on" date, with a "refresh facts" button
- Your best explanation so far, plus earlier versions
- Your own notes (editable)
- Recall questions with score history
- Tags, related topics, mastery level, next review date
- Buttons: Test me now, Hide-and-reveal view, Explain, Simpler, Deeper, Connect

### Tags

- Claude suggests 3-5 tags when you create a topic; you confirm or edit them.
- Keep tags flat (e.g. `psychology`, `economics`, `decision-making`). Group them into optional collections later.
- Show existing tags first when suggesting, so you don't get `psychology` and `psych` as duplicates. Add a merge-tags action.
- Each tag has a page: its topics, average retention, and questions due.
- Tags feed the suggestion engine and the dashboard ("you're strong in economics, weak in statistics").

### Topic suggestions

Suggestions come in four modes, so you choose between comfort and exploration.

| Mode | What it suggests | Signals used |
| --- | --- | --- |
| More like this | Topics close to what you enjoyed | Tags with high interest ratings, "connects to" fields, your own questions |
| Fill the gaps | Prerequisites or foundations behind your weak spots | Low quiz scores, missed key points, topics you struggled with |
| Bridge | A topic that links two you already know | Pairs of learned topics from different tags |
| Try something new | Topics outside your usual areas | Tags you have never used, fields far from your history |

**Signals to collect from day one**

- Interest rating after each topic: "How interesting was this? 1-3"
- Tags and mastery per topic
- Quiz scores and missed key points
- Dismissed suggestions, with an optional reason ("not interested", "already know it", "too hard")
- Your stated interests from a short onboarding (5-10 areas)

**Version 1 (no embeddings):** send Claude a compact profile with each topic's title, tags, interest rating and mastery, plus dismissed suggestions and the chosen mode. Ask for 5 suggestions as JSON: title, why it fits, mode, tags, difficulty, 3 starter questions. Cache the results for a day to save cost.

**Version 2 (embeddings):** use the card embeddings already stored since Phase 4. "More like this" picks the nearest unlearned ideas; "Try something new" picks the farthest. Add an exploration slider (e.g. 80% familiar, 20% new) that sets the daily mix.

**Topic inbox:** accepted suggestions and your own ideas go to a "Want to learn" list, so nothing gets lost. Starting a topic from the inbox prefills its title, tags and starter questions.

## User flows and screens

The app has two main flows: learning a new topic and reviewing old ones. The home screen always opens on what's due today.

### Learn flow

1. **Start:** type a topic, or pick one from suggestions or your inbox. Add your questions, level and tags.
2. **Pretest:** answer 2-3 quick questions before learning (guessing is fine).
3. **Research or your material:** Claude searches the web and builds the lesson (sources shown), or builds it from the notes, article or transcript you pasted, flagging doubtful statements in a "Worth double-checking" part.
4. **Lesson:** answers to your questions plus up to 3 "Suggested" questions, in 300-400 word chunks. After each chunk, "Before you move on": the chunk is hidden, you write its main idea in a sentence or a few, and get quick feedback (got it, partly, not yet; what you missed; the main idea in one sentence). "Show me again" and "Skip" keep it from blocking you. Simpler and Deeper buttons on each chunk (V2).
5. **Brain dump:** the lesson is hidden. Put the whole topic together: write everything you remember and how the parts connect. Stuck? Ask for a nudge: a cue (main idea, a lesson part's title, why, example, where it applies, what confused you), never an answer; the nudges used are saved. Get feedback: right, missed, wrong.
6. **Topic Card:** unlocks after the dump. Read it once. **Day 1 ends here** (about 15 minutes): the recall questions go into the next day's review, and the steps below are optional.
7. **Quiz (optional):** at most 10 recall questions (unanswered ones first), one at a time, short answers are enough, confidence 1-3 before answering, score out of 5, misses re-asked at the end. A confident miss is flagged and shown clearly.
8. **Teach-back (optional):** explain the whole topic as if to a learner. Get structured feedback, a tighter version, and 1-2 follow-up questions about the gaps; answer them.
9. **Think deeper (optional):** open questions on assumptions, evidence, counterarguments, implications, perspectives and transfer. Think first, then open the hints. (V2: write an answer, get feedback, and Claude argues the other side.)
10. **Finish:** rate interest 1-3, confirm tags, see your next review date.

### Review flow

1. Home shows "N questions due" across topics.
2. Start review: questions come one at a time, mixed across topics.
3. Each answer is graded against key points; the schedule updates.
4. End screen: score, weak spots, next review date.

### Screens

| Screen | Purpose | Phase |
| --- | --- | --- |
| Today (home) | Reviews due, continue unfinished topic, suggestions | MVP |
| New topic | Title, research or your own material, questions, level, tags | MVP |
| Learning session | Pretest, lesson chunks, dump, card, quiz, teach-back, think deeper | MVP |
| Review session | Mixed due questions | MVP |
| Vocabulary | Your words, add a word, word practice | MVP (added) |
| Library | Browse and search topics, filter by tag and mastery | MVP |
| Topic page | Card, notes, history, test me now | MVP |
| Discover | Favourite areas and suggestions per area (MVP, done); topic inbox, dismissing | MVP (simple), V2 (smart) |
| Weekly drill | Pre-mortem, argument map, steelman, bias spotting, with Claude's critique | V2 |
| Journal | Daily "What did I learn today?" recall, decision log | V2 |
| Dashboard | Stats (what you learn most, time spent), progress, calibration | V2 |
| Settings | Mode and colours (MVP, added); daily cap, reminders, bedtime review, export, interests | V2 |

## Tech stack and architecture

Use one TypeScript web app, one Postgres database, and the Claude API called only from your server. This keeps costs near zero at personal scale.

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend + backend | Next.js (App Router) + TypeScript | One codebase, server routes for API calls |
| UI | Tailwind CSS + shadcn/ui | Fast, clean components |
| Database | Supabase (Postgres) | Hosted database you can reach from any computer, cron jobs, pgvector later; no auth needed |
| AI | Claude API (Anthropic SDK) | Teaching, grading, suggestions; web search tool for research |
| Validation | Zod | Check every JSON response from Claude before saving |
| Scheduling | Simple intervals first, then `ts-fsrs` | Adaptive spaced repetition |
| Charts | Recharts | Dashboard graphs |
| Hosting | Vercel | Free tier is enough for one user |
| Email reminders | Resend (V2) | One daily "reviews due" email |

### Architecture rules

1. **The app owns state; Claude owns language.** Claude never stores or calculates schedules. Each call gets exactly the context it needs.
2. **Structured output only.** Every Claude call returns JSON matching a Zod schema. Invalid JSON gets one automatic retry.
3. **Answer keys at creation.** Each recall question gets 2-5 key points when the card is made. Grading compares your answer with those points.
4. **Research once, review many times.** Web search runs only when creating or refreshing a topic. Reviews use the saved card.
5. **Right model per job.** Sonnet for research, lessons, cards and the bigger grading jobs, and Opus for those jobs on topics at "Know it well"; Haiku for short, low-stakes jobs. Quiz and review grading stays on Sonnet until Haiku passes the grader test. Cache the long system prompts.
6. **Keep the API key on the server.** Never call Claude from the browser.
7. **Save every attempt.** Raw answers, scores, confidence, feedback and timestamps power the dashboard and suggestions.
8. **Stream long responses.** Lessons stream into the page so you aren't staring at a spinner.
9. **Try first, then hint.** Claude asks and guides rather than answers. Every exercise takes your attempt before showing feedback, model answers or hints.

**Embeddings:** Anthropic doesn't offer an embeddings model, so use Voyage AI or Supabase's built-in model (runs in a Supabase Edge Function, no extra account). Vectors are stored in Postgres with the pgvector extension, so there's no separate vector database. Cost is a fraction of a cent per topic.

**Request path:** browser → Next.js server route → loads data from Supabase → calls Claude → validates JSON → saves to Supabase → returns to the page.

## Data model

These tables cover the MVP, V2 and later. Every table also has `id` and `created_at`; no `user_id` is needed. Keep the Supabase secret key on the server only, and leave row-level security on with no public policies so nobody can read the tables from outside.

| Table | Key fields | Phase |
| --- | --- | --- |
| settings | one row: interests\[\], daily\_review\_cap, exploration\_ratio | MVP |
| topics | title, level, status (inbox, learning, learned), interest\_rating, mastery\_level, researched\_at, source\_text (your pasted material) | MVP |
| pretest\_answers | topic\_id, position, question, answer | MVP |
| critical\_questions | topic\_id, position, text, kind (assumptions, evidence, counterargument, implications, perspectives, transfer), considerations\[\] | MVP |
| glossary\_terms | topic\_id, term (unique per topic, any case), full\_form (for abbreviations), definition, example, source (claude or user) | MVP |
| tags | name (unique) | MVP |
| topic\_tags | topic\_id, tag\_id | MVP |
| user\_questions | topic\_id, text, is\_suggested, answer | MVP |
| sources | topic\_id, url, title | MVP |
| lesson\_chunks | topic\_id, position, content | MVP |
| topic\_cards | topic\_id, one\_sentence, paragraph, analogy, counterpoint, connects\_to\[\], notes, embedding (vector) | MVP |
| recall\_questions | topic\_id, text, key\_points\[\], type (why, how, compare, apply) | MVP |
| review\_state | question\_id, due\_at, interval\_days, step, stability, difficulty, last\_score | MVP |
| attempts | question\_id, mode (quiz, review), answer, confidence, score, feedback (json), duration\_sec | MVP |
| dumps | topic\_id, text, feedback (json) | MVP |
| chunk\_recalls | chunk\_id, text, feedback (json: verdict, feedback, missed\[\], main\_idea) | MVP (added) |
| explanations | topic\_id, text, drill\_type, feedback (json, includes the follow-up questions, your answers and the replies), score | MVP |
| vocabulary\_words | word (unique, any case), part\_of\_speech, definition, usage\_note, examples\[\], translation (Ukrainian), topic\_id and context (where it was saved from), due\_at, interval\_days, step, last\_score | MVP (added) |
| vocabulary\_attempts | word\_id, answer, confidence, score, feedback (json), duration\_sec | MVP (added) |
| suggestions | title, mode, reason, tags\[\], starter\_questions\[\], status (shown, accepted, dismissed), dismiss\_reason | MVP |
| topic\_links | topic\_a, topic\_b, relation, source (user or claude) | V2 |
| critical\_answers | critical\_question\_id, answer, feedback (json), counterargument | V2 |
| drills | type (pre\_mortem, argument\_map, steelman, bias\_spotting), topic\_id or decision\_id, input (json), feedback (json) | V2 |
| journal\_entries | date, kind (daily\_recall, decision), text, feedback (json) | V2 |
| predictions | claim, probability, resolve\_by, outcome, brier\_score | Later |

**V2 additions:** a `mistake_cause` column on `attempts` and a full-text `tsvector` index across cards, notes and answers (this one is cheap enough to add in the MVP). A confident miss needs no new column: it's an attempt with confidence 3 and a score of 0-2.

## AI pipeline

A small set of Claude calls runs the whole app. Each one has its own short system prompt, a fixed input, and a JSON output schema.

| Call | When | Input | Output (JSON) | Model tier |
| --- | --- | --- | --- | --- |
| research\_and\_lesson | New topic | Title, your questions, level | Answers, up to 3 suggested questions, lesson chunks, sources | Strong + web search |
| lesson\_from\_material | New topic with pasted material | Your material, questions, level | Same as above, plus doubtful statements (shown as a "Worth double-checking" chunk) | Strong |
| pretest | Before lesson | Title, level | 2-3 questions | Small |
| build\_card | After lesson | Lesson, answers | Topic Card, 1-2 recall questions per chunk (about 5-8) with key points (core answer first, then details), 3-5 tags | Strong |
| build\_critical | After the card | Card, lesson | 5-6 Think deeper questions with kind and things to consider | Strong |
| build\_glossary | After the lesson, alongside the card | Lesson, level | Up to 15 terms: term, full form, plain definition, example | Strong |
| define\_term | You add a term | Lesson, your term | One glossary entry | Strong |
| define\_word | You save or add a vocabulary word | The word, the sentence it was in | Dictionary form, part of speech, plain definition, how to use it, 3 examples, Ukrainian translation (or "not a word") | Small |
| grade\_chunk\_recall | After each lesson part | The part, your recall of its main idea | Verdict (got it, partly, not yet), 1-2 sentences of feedback, up to 2 missed ideas, the main idea in one sentence | Small |
| grade\_dump | After brain dump | Card + key points, your dump | right\[\], missed\[\], wrong\[\], short summary | Strong |
| grade\_answer | Each quiz or review answer | Question, key points, your answer | score 0-5, points hit, points missed, feedback, mistake cause | Small |
| grade\_explain | Teach-back | Card, your explanation, drill type | Claim/Why/Example/Limit/So what notes, vague parts, tighter version, score, 1-2 follow-up questions | Strong |
| critique\_critical (V2) | Think deeper answer | Question, considerations, your answer | Strengths, gaps, the strongest counterargument | Strong |
| grade\_drill (V2) | Weekly drill, journal | Drill type, your work, related cards | Feedback specific to the drill (missed failure modes, weak links in the argument, biases spotted or missed) | Strong |
| simpler / deeper | Button on a chunk | Chunk, card | Rewritten chunk | Small / Strong |
| connect | Connect button | Two cards | How they link, one bridge question | Small |
| suggest\_topics | Discover screen, daily | Learning profile, mode, dismissed list | 5 suggestions with reason, tags, starter questions | Small |
| refresh\_facts | Refresh button | Card, sources | Changes found, updated card | Strong + web search |

**Model tiers:** Strong is Sonnet 5.5, or Opus 5.5 when the topic's level is "Know it well". Small is Haiku 5.5, except grade\_answer, which stays on Sonnet 5.5 until Haiku passes the grader test on 20 sample answers.

One extra non-Claude call, embed\_card, runs whenever a card is created or edited: it sends the one-sentence summary, paragraph and tags to the embedding model and saves the vector. Search by meaning embeds your query the same way and asks Postgres for the closest cards.

### Prompt rules (carry over from your original coach prompt)

- Plain language, short sentences, concrete examples.
- Say when something is uncertain or debated.
- Warm and direct; no flattery.
- Feedback is specific: quote the part of your answer that is wrong or vague.

### Grading rubric for answers (0-5)

The grader judges whether the answer does what the question asks. Key points describe a complete answer: some are the core the question asks for, the rest are details and examples. Leaving out details never costs points; they're shown as "Also worth knowing". For a "why" or "how" question, the reason or mechanism is the answer; when a question asks for several separate things ("name two", "color and taste", "use it in a sentence"), each is required.

- **5:** answers what the question asks, correctly and clearly; short is fine
- **4:** correct, but a little vague or with a small gap in what was asked
- **3:** on the right track, but vague, or covers only part of what was asked
- **2:** mostly misses what was asked, or partly wrong
- **1:** attempted but wrong
- **0:** blank or "I don't know"

Give the grader the rubric and the key points every time. Test it on 20 sample answers you write yourself before trusting it.

## Scheduling

Each recall question has its own schedule. A topic review is just the set of that topic's questions due today.

**MVP rule (simple adaptive ladder):** the steps are 1, 3, 7, 14, 30 and 60 days, then every 120 days.

| Score | What happens |
| --- | --- |
| 3-5 | Move up one step (a half-remembered answer no longer comes back every day) |
| 4-5, sure, after a gap at least twice the planned one | Move up two steps (it stuck through a long break) |
| 0-2 | Down two steps, and back tomorrow to relearn; a right answer then climbs on from the lower step |
| 0-2 with confidence 3 (confident miss) | As above, shown with the correct answer side by side with yours and re-asked at the end of the session (hypercorrection) |
| Any score before the question is due (quiz again, a re-ask) | No change, except a miss on a question not already back by tomorrow |

Changed 2026-11-04 (gentler reviews): misses used to reset to step 1 and a 3 kept the step, so weak questions came back daily and the same topic kept repeating.

**Daily cap:** show at most 5 questions a day by default (about five minutes), changeable in Settings (5, 10, 15, 20 or 30), and at most 2 a day from one topic, so no topic fills a day. "Too much?" makes today a light day of 3, until midnight. Each review starts with up to two questions answered well last time, as a warm-up. Overflow moves to the next days, oldest first, so a missed week doesn't create an 80-question wall. When reviews are already waiting past the limit, the New topic page says so (a nudge, not a block).

**Questions ask about ideas, not trivia:** no names of people, years, dates, numbers or who did a study, unless they are important to the topic (as in history); the grader requires them only when the question asks for them. Changed 2026-11-08 at the user's request (it was "never").

**Review load grows for months.** Questions never leave the ladder, so the daily load keeps rising as topics add up. Simulated at about 80% recall with 6 questions per topic, the reviews needed per day (month 2 → 4 → 6) are: 1 topic a week 5 → 7 → 10; 2 a week 10 → 16 → 20; 3 a week 16 → 25 → 30. So 10 a day keeps up with 1-2 new topics a week. Fewer questions for "New to it" topics, and FSRS (longer gaps for well-known questions), both lower it.

**Levels shape each topic** (src/lib/levels.ts): "New to it" gets 3 lesson parts, 3-4 mostly why/how questions, 3 Think deeper questions and lenient grading (the core idea in plain words gets 5); "Know the basics" gets 4 parts and 5-6 mixed questions; "Know it well" gets 4-5 deeper parts, 6-8 mostly apply/compare questions, 6 Think deeper questions and stricter grading (the mechanism and precise terms). Web searches: 3 / 5 / 8. Glossary: up to 15 / 10 / 8 terms.

**Interleaving:** when building today's review, mix topics instead of grouping them.

**Sleep-aware reviews (V2):** after you learn a topic, offer an optional 5-minute bedtime review of its hardest questions, then a short recall check the next morning before the normal schedule takes over. Both are opt-in in settings.

**Mastery level per topic:** Seen (lesson done) → Recalled (quiz average 3+) → Explained (explain score 4+) → Applied (you logged a real use).

**V2: switch to FSRS** with the `ts-fsrs` library. Map scores to its ratings (0-2 = Again, 3 = Hard, 4 = Good, 5 = Easy). It adapts intervals to how fast you forget each question. Keep the step ladder as a fallback until you trust it.

**Leech rule (later):** 4+ failures on one question triggers "rewrite, split, or add a mnemonic."

## Roadmap

The MVP takes about 6 weeks part-time (10-15 hours a week), then 2-3 weeks of real use before building V2. Each phase ends with a "done when" test.

### Phase 0: Setup and validation (days 1-3)

- [x] Create accounts: GitHub, Supabase, Vercel, Anthropic Console (API key, spending limit), Voyage AI if you won't use Supabase's built-in embedding model
- [x] Create the Next.js + TypeScript project with Tailwind and shadcn/ui; deploy a blank page
- [ ] Learn 2-3 topics using your coach prompt in Claude chat; note what annoys you
- [x] Write the JSON schemas for the lesson, card and grading outputs

**Done when:** a blank app is live on Vercel and you have tested your prompts by hand.

### Phase 1: Learn flow (weeks 1-2)

- [x] MVP tables in Supabase and the password lock
- [x] New topic form: title, questions, level, tags
- [x] research\_and\_lesson call with web search; save chunks and sources
- [x] lesson\_from\_material: build the lesson from pasted notes, an article or a transcript (added)
- [x] Lesson screen with chunks and "Ready for next?"
- [ ] Simpler and Deeper buttons on chunks (moved to V2)
- [ ] Pretest before the lesson
- [x] build\_card call; save the card, recall questions, key points and tags
- [x] build\_critical: Think deeper questions after the card (added)
- [x] Delete a topic (added)

**Done when:** you can create a topic, read the lesson and see a saved Topic Card. **Done**, except the pretest.

### Phase 2: Recall and grading (week 3)

- [x] Brain dump screen and grade\_dump; the card unlocks after the dump
- [x] Quiz screen: one question, confidence 1-3, grade\_answer, re-ask misses; confident misses flagged
- [x] Teach-back screen and grade\_explain, with 1-2 follow-up questions on the gaps; answers get a short reply, and the tighter version opens after them
- [x] Save every attempt
- [ ] Test the grader on 20 of your own sample answers

**Done when:** you finish a full session and the scores feel fair.

### Phase 3: Scheduling and Today (week 4)

- [x] review\_state per question with the step ladder, including the confident-miss rule; reviews fall due at midnight (Stockholm time), and answering before a question is due never moves it up the ladder
- [ ] Optional: turn a few key glossary terms into review questions ("What does X mean, and why does it matter here?")
- [x] Term quiz (added): read a glossary explanation and name the term, per topic or mixed across topics (10 at a time, from Today). Clear matches (case, punctuation, plural, small typo, abbreviation or full form) are checked for free; anything else by Haiku, which accepts other names for the same idea; "Count it as right" overrides. Practice only: nothing saved or scheduled
- [x] Today screen: due count, start review, continue unfinished topic (with each topic's next step)
- [x] Review session with interleaving and the daily cap; weak spots on the end screen
- [x] Next review date shown at the end of every session (quiz and review)
- [x] Vocabulary screen and word practice, with define\_word; word answers graded with grade\_answer and scheduled on the same ladder (added)

**Done when:** questions come back on the right days and you've used it 5 days in a row.

### Phase 4: Library, semantic search and suggestions v1 (weeks 5-6)

- [x] Library with tag filters and keyword search (titles, summaries, tags)
- [ ] Enable pgvector; add the embedding column to topic\_cards
- [ ] embed\_card on every card save and edit; backfill topics made in Phases 1-3
- [ ] One search box that combines keyword and meaning results
- [ ] "Related topics" on each topic page (closest cards by meaning)
- [ ] Topic page with notes, history and Test me now
- [ ] Tag pages and merge tags
- [ ] Interest rating at the end of each topic; onboarding interests
- [ ] Discover screen: four suggestion modes and the topic inbox

**Done when:** you can find any past topic in seconds, even with words that aren't in it, and accept a suggestion into a new session.

### Use it (2-3 weeks)

- [ ] Learn at least 8 topics and do daily reviews
- [ ] Keep a list of friction points and wishes

### Phase 5: V2 (weeks 9-13)

Critical thinking and metacognition first, since they build on what you'll already have:

- [ ] Weekly critical-thinking drill: pre-mortem, argument map, steelman, bias spotting, with grade\_drill feedback
- [x] Think deeper answers with critique\_critical feedback and Claude's strongest counterargument, plus a fuller answer (pulled forward)
- [x] Saved questions: save a Think deeper question (or type one in) to learn later; a Library tab lists them, and "Learn this" starts a topic from one (pulled forward, in place of the topic inbox)
- [ ] Decision journal; bias-spotting drills and pre-mortems draw on it
- [ ] Daily free-recall journal ("What did I learn today?")
- [ ] Dashboard: streak, retention per topic and tag, weak spots, calibration chart (over- and underconfidence), review calendar, learning statistics (tags and subjects you choose most, topics started and finished per month, most-reviewed topics, time spent); all from data already saved
- [ ] Sleep-aware reviews: bedtime review and next-morning check

Then the rest:

- [ ] Voice input for dumps and explanations
- [ ] Constraint drills in teach-back
- [ ] Simpler and Deeper buttons on lesson chunks
- [ ] Smarter suggestions from the stored embeddings, with the exploration slider
- [ ] Markdown export; daily reminder email

### Phase 6: Later

- [ ] FSRS, leech detection, mistake journal
- [ ] Mnemonics and a memory-palace builder for leeches
- [ ] Predictions journal with Brier scores
- [ ] Topic map and weekly synthesis prompts
- [ ] Debate mode, clarity metrics, phrase bank
- [ ] Optional focus timer and exercise nudge
- [ ] PWA install, audio review, Anki export, "Ask my library"

### Engagement: varied ways to learn (October 2026)

Every topic followed the same track in the same format, which made learning feel repetitive. These batches change *how* you recall, never *whether* you recall; critical thinking runs through several of them. One pull request per batch.

- [x] 1. Challenges: spot the mistake, two truths and a lie (judging claims); scored from an answer key, counted in the streak
- [x] 2. Lesson styles (story, problem first, debate where you judge what holds up, and "Surprise me"), and a Socratic dialogue tutor ("Talk it through")
- [ ] 3. More recall formats: put in order, match pairs, predict then reveal, constraint drills (one sentence, 60 seconds, to a 12-year-old, to a skeptic)
- [ ] 4. Sessions: "Surprise me" (10 minutes, mixed formats) and a weekly boss round across topics
- [ ] 5. Growth: a learning tree on Today (done: a leaf for every learning day, a fruit for every learned topic, today's leaf animates in), weekly recap, light milestones
- [ ] 6. Real life: "Apply it" missions (the Applied stage) and bridge questions between two topics
- [ ] 7. Critical-thinking drills: steelman, pre-mortem, bias spotting, argument map, "what would change your mind?"

### Explore: learning from curiosity (November 2026)

Recalling the same things every day felt tough, and nothing pulled you back to learn something new: every path started with the app's lesson and ended in recall. Explore turns it around. You start from your own question, Claude explains, and recall is opt-in, only on what you chose to keep.

- [x] "What are you curious about?" at the top of Learning Today: type a question (or tap an example); a short intro of 80-140 words with one example, a title and an area (a favourite area when one fits). Recent chats under it
- [x] The chat (Sonnet): ask anything, follow-ups to tap after every reply (an example, deeper, compare, in practice, what goes wrong); about every 4 messages Claude may offer a light "Want to check yourself?" question, which you can answer (brief feedback) or skip. Up to 30 of your messages a chat
- [x] "Save to my knowledge": Claude writes a note (summary, key ideas from what you asked about, examples) and drafts 2-3 review questions; you tick the ones to keep (or none) and they come back from tomorrow, grouped by chat. Keep chatting and "Update my note"
- [x] In reviews, "Remind me what we talked about" shows the chat's note summary as a hint
- [x] Library > Chats: every chat, searchable over chats and notes; "Learn it as a full topic" opens the New topic form filled in; delete a chat. A chat counts as a learning day for the streak and tree

### Simpler learning (December 2026)

The learning side had grown too many screens, choices and extras; opening a topic didn't say where to start. The core stays (ask or learn, save, recall on a schedule) and what adds friction goes. Removed screens keep their data. One pull request per step.

- [x] 1. Today: the streak as one line (no stat tiles, no tree), no Light day button, no vocabulary, term practice, quick facts or areas blocks; "Save for later" next to Explore saves a question instantly (labelled afterwards), the 3 newest saved ones sit on Today with "Explore" (a chat replaces the saved idea) and remove
- [x] 2. Reviews: no confidence step, no second try in the same session, Got it / Partly / Missed instead of a 0-5 score
- [x] 3. Topic page: clear what it is about and the one next step; lesson, quick recall and card only, with one "Talk it through" chat in place of teach-back, the tutor and Think deeper; no quiz, pretest, per-topic challenges or term practice. New topic: one field, plus your own material if you have it
- [x] 4. Library: Topics, Chats and Saved; Quick facts, Discover and Challenges removed
- [x] 5. A map of your knowledge (Library > Map): topics, chats and saved ideas as dots, tied to the subjects (tags, areas) they share; it blooms out, floats gently, dots can be dragged, hover lights up ties, a tap opens one
- [x] 6. Chats are how you learn: topics hidden for now (no New topic, Topics tab or Continue learning; their code and /library/topics stay). A saved chat has "Quiz me": its questions answered and graded now, practice only (nothing saved, reviews keep their days), with the shaky ones offered for the reviews. Selecting a word in a chat explains it and saves it to the vocabulary

### Speaking coach (October 2026)

A Speaking tab for English articulation, active vocabulary and thinking on the spot at work and in social talk.

- [x] Profile: goals, challenges, level in plain words, situations, and topics; the first is "AI engineering": questions AI engineers get asked today, or AI engineering problems to talk through, rotating through current areas (RAG, evals, agents, cost, security, ...)
- [x] 14 practice days that repeat in rounds, each round more demanding: finding words (days 1-3), organising thoughts (4-6), spontaneous answers (7-9), conversation skills (10-12), real situations (13-14); three exercises a day, and the plan waits rather than penalising missed days
- [x] One exercise at a time: a realistic scene and question, answered by voice (browser speech-to-text, free) or typing, with an optional timer that's off by default
- [x] Feedback on clarity, structure, vocabulary and grammar, a natural improved version, 2-3 expressions to save to the Speaking tab's own list (kept apart from Vocabulary and its schedule), then a follow-up question to use them
- [x] Saved expressions come back in later exercises, and using them again is noticed; progress is counted with no scores or streak penalties, and finished exercises count as learning days

### My Self Journey: workspaces (October 2026)

The app becomes "My Self Journey", a personal app with workspaces. The learning coach is one of them; a Growth workspace holds goals, habits, beliefs and strengths. One pull request per step.

- [x] 1. Rename and Journey home: `/` shows each workspace at a glance (greeting, learning streak and what's due); Learning's Today moves to `/learn`; the logo opens a workspace menu, and each workspace has its own tabs
- [x] 2. Goals and achievements: steps checklist, number targets, progress notes, an optional target year (no "overdue" warnings); finished goals and logged wins become achievements, which can be edited, and a reached goal's date can be changed
- [x] 3. Habits: daily, on chosen days, or X times a week; check in on Journey home, a calendar of the days done, no penalties for missed days
- [x] Cleanup: drop `goals.target_date` (replaced by `target_year`; kept so the migration could run before the new code deployed)
- [x] "AI helps" on a goal: Claude (Sonnet) drafts 3-8 concrete steps from the goal, its why, number, target year, steps and notes; if the goal is too vague it asks up to 4 questions first (answers can be skipped and saved as a note), then you pick the steps to add
- [x] Calendar (Growth tab, standalone, no Google sync): week and day views like Google Calendar; drag on empty time to block it (click for an hour), drag a block to move it across times and days, drag its edge to resize; to-dos with no time above the hours; colours, notes, tick off; overlapping blocks side by side; a line at the current time; day view by default on a phone, tap instead of drag on touch. Later: repeating events, month view, goal steps, habits and learning time in the calendar
- [x] Calendar reminders: a push notification 5 minutes before each timed block, even with the app closed (iPhone: from the home-screen app). Web app manifest and service worker (public/sw.js); devices in push_subscriptions; Supabase pg_cron calls /api/reminders every minute (secret in Vault), which claims due blocks once (reminded_at, cleared when a block moves) and sends with web-push
- [x] Goals: edit a note in place; a checklist inside any step (goal_step_items), worked through one by one with the next item marked; ticking the last item ticks the step, a new or unticked item unticks it, ticking the step ticks its list
- [x] "For me": motivation notes at the top of Goals, shown every time Growth opens; add, change, remove (motivation_notes)
- [x] 4. Limiting beliefs and strengths: a guided reframe (evidence against, a kinder belief, "working on it" or "let go"), with an optional "Help me reframe" from Claude; strengths with examples, linked to achievements

### Money workspace (October 2026)

Income, spending and savings per pay period, replacing the budget spreadsheet. Monthly totals, not single purchases.

- [x] Categories by kind: income, bills and spending (actual and expected), pots (in, spent, left; carried over) and savings (in, balance); one-offs per month
- [x] Months: fill in a pay period with live totals; start the next one with last month's expected amounts
- [x] Overview, Trends (income/spending/savings, where the money goes, free cash, every bill by month) and Savings (balances over time, savings rate, pots); SVG charts with a validated colour order, legend, tooltips and a table view
- [x] Import of Feb–Mar to Okt–Nov 2026 from the sheet (bill totals and free cash checked against it)
- [x] Its own palette (pacific blue, sky blue, rose kiss, powder blush, soft peach) and a wider dashboard layout; workspaces can now each have their own look
- [x] Colour any amount, like highlighting a cell, with colours you name ("to check", "paused"...)
- [x] Spending tracker (like Spendee), separate from the budget: categories with icons and colours, every purchase logged per pay period (payday setting), by category, month by month, purchases list
- [x] Saved counts only what's really saved (Emergency fund, Save); investments and Tomas are shown apart. Savings goals with progress, what's left and months to go (Emergency fund 60,000, Save 100,000)
- [x] Spending categories can be linked to a pot; adding a purchase asks whether to take it from the pot, and the pot counts it as spent and shows what's left
- [x] Wishlist: things to buy later in lists of your own, each with a photo or screenshot (private storage), price, link and note; tick off when bought; a "Want to buy" shortcut on Journey home
- [x] Any purchase can come off any pot (Transport from Entertainment); a category's own pot is the one it asks about. Months can start fresh: "Started with" per pot and saving replaces what was carried over, from that month on. Each pot says in words where it started, what went in and out, what's left, whether you spent less (it carries over) or more than you put in, and what took from it in Spending; warnings when a typed "Left" doesn't add up, when the Spent box and Spending both count, and when purchases in a pot's category weren't taken from it
- [x] Palettes per workspace: each workspace has its own list to choose from and remembers its choice (Money: Pacific; home, Learning, Growth: Orchard, Lagoon, Rose mist)

### Fitness workspace (November 2026)

Track workouts and food, and get a workout that fits the day. Built in stages, each usable on its own. Later: other people using Money only, with their own accounts and data (invite links, email and password), so the app tells people apart first.

- [x] 1. Exercise library (about 70 to start: strength with bodyweight, dumbbells, bands, kettlebell or gym; cardio, steady or intervals; stretching), which you can change, hide from ideas or add to. Today: pick the time (10-60 min), the kind and what you have, and get three ideas from rules (free, instant): they fit the time, let muscles worked in the last two days rest, balance the week, and skip exercises done lately; "Other ideas" shuffles. "Ask AI" (Sonnet, about 2 cents) suggests from your library after your last two weeks, with an optional wish. A started workout: tick exercises off one by one, note weights, swap or remove one, finish with minutes and how it felt. Log a sport, class or anything else as done. Week strip, and a Fitness line on Journey home. Start and end photos for 53 starter exercises from the public-domain Free Exercise DB, taking turns like a slow GIF (in public/exercise-pictures, about 1.5 MB); a "Watch a video" search for every exercise
- [x] 1b. Your own workouts first: My workouts on Today (exercises you like, each with sets, reps or seconds, and a starting weight; reorder, start with a tap), an empty workout to add to as you go, and "Save as my workout" for any workout done; the suggestions became "Need an idea?". Every set logged (Set · Last time · kg · Reps · ✓): what you really did is kept (7 of a planned 12 stays 7), weights start from last time's, add or remove sets, a rest timer after each set, the time so far and Finish always at the bottom. Search exercises by name and filter by muscle, kind and equipment, on Exercises and when adding. Its own palette, Amethyst (pearl aqua, pacific blue, dusty grape, dark amethyst, midnight violet), with a dark hero
- [x] 1c. Plan today from your own workouts: each fitted to the time (fewer sets, then fewer exercises), or a mix of their exercises for the muscle groups trained least this week; bigger pictures. 147 more exercises from the Free Exercise DB (218 in all, 200 with photos, step-by-step instructions shown under How); moves you can do holding dumbbells are tagged so. Suggestions for what a workout is missing, in a workout and in your own: a warm-up (a pulse raiser and moves for today's muscles), a muscle group that keeps it balanced (e.g. no back with all the pushing), and stretching at the end; each added with a tap. Other exercise sources checked (Nov 2026): wger (per-exercise CC-BY-SA), ExerciseDB GIFs (unclear rights), RepDB (illustrations, attribution; to check), MuscleWiki (500 calls/month); kept to the public-domain Free Exercise DB
- [x] 2. History and a weekly view (History tab: stats, 12-week tracker, every workout by week); progression per exercise: "last time" while logging, an exercise page with personal bests (heaviest, best set, most reps, longest), a chart of the top set over time and every session; 🏆 on a set that beats a best and best counts in History; "Try 14 kg?" after a session with every planned rep
- [ ] 3. Meals: log by photo or text (Claude tags protein, veggies, home-cooked or takeaway; patterns, not calories), then meal suggestions
- [ ] 4. Weekly plan on Sunday and a check of plan against what happened (and a grocery list from the meal plan); an AI weekly coach: what went well, where it slipped, one suggestion
- [ ] 5. Chat input ("30 min run, then oatmeal with berries" becomes entries), minimum versions of routines (a 10-minute fallback still counts), polish

## Best practices and pitfalls

The biggest risk is building features instead of using the app. Ship the MVP, use it daily, and let real friction decide what comes next.

| Pitfall | Fix |
| --- | --- |
| Lessons too long; you skim | Hard limit of 400 words per chunk, gated |
| Skipping the brain dump | Card stays locked until the dump is done |
| Inconsistent AI grades | Key points saved at creation, fixed rubric, test on sample answers |
| Wrong facts from AI | Show sources, "flag as wrong" button, refresh facts, editable cards |
| Review backlog after a break | Daily cap and spread-out overflow |
| Library becomes a graveyard | Home opens on Today, topic pages open in recall view |
| Suggestions get repetitive | Track dismissals, keep a "Try something new" share in the mix |
| Tag chaos | Suggest existing tags first, limit to 5, merge tool |
| API cost creep | Small model for grading, prompt caching, research only once, spending limit in the console |
| Gamification over learning | Reward recall quality and mastery, not speed or volume |
| AI does the thinking for you | Try first, then hint: every exercise takes your attempt before feedback or model answers |
| Wrong facts in your own material | "Worth double-checking" part in the lesson; check flagged statements before drilling them |
| Features without evidence creep in | Check new ideas against the research-backed feature map; no brain-training games, no learning styles |
| Lock-in | Markdown export so your knowledge is always yours |

### Working with AI coding tools

- Give the coding assistant this plan plus one phase at a time, not the whole roadmap.
- Ask for the database migration first, then server routes, then screens.
- Commit to Git after every working step so you can roll back.

### Moving this plan to another computer

- Download this doc as Markdown, Word or PDF, or open its link on the other computer.
- Keep a copy as `PLAN.md` in your project repository so it travels with the code and your coding tools can read it.
- Tick off the checkboxes in the roadmap as you go.
