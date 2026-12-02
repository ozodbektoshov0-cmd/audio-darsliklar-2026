import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  isValidQuiz,
  normalize,
  isFillCorrect,
  getCards,
  shuffleOptions,
  buildBookQuiz,
  classifyQuestionDifficulty,
  summarizeQuizDifficulties,
  summarizeQuestionTypes,
  filterQuestionsByType,
  prepareQuizQuestions,
} from "./util.ts";
import { GENERAL_INTELLECTUAL_QUIZ } from "./generalGamesPack.ts";
import {
  buildCrosswordGrid,
  buildJeopardyBoard,
  buildMemoryDeck,
  buildMysteryBoxes,
  buildWordChain,
  extractClozePuzzles,
  extractSentencePuzzles,
  extractWordPuzzles,
  generateWordSearch,
  toPlayableChoiceQuestions,
} from "./gameEngines.ts";
import type { Quiz } from "./types.ts";

const DATA_DIR = path.resolve(import.meta.dirname, "data");
const ADABIYOT_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-adabiyot-") && f.endsWith(".json"))
  .sort();
const ALGEBRA_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-algebra-") && f.endsWith(".json"))
  .sort();
const TARIX_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-ozbekiston-tarixi-") && f.endsWith(".json"))
  .sort();
const JAHON_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-jahon-tarixi-") && f.endsWith(".json"))
  .sort();
const BIOLOGIYA_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-biologiya-") && f.endsWith(".json"))
  .sort();
const FIZIKA_FILES = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.startsWith("g9-uz-fizika-") && f.endsWith(".json"))
  .sort();

test("utility functions normalize, isFillCorrect, shuffleOptions, getCards work accurately", () => {
  assert.equal(normalize("  Choʻlponʼning   sheʼri "), "cho'lpon'ning she'ri");
  assert.equal(
    isFillCorrect({ type: "fill", q: "test", answer: ["Qo'ng'irot", "Qongirot"] }, "qoʻngʻirot"),
    true,
  );
  assert.equal(
    isFillCorrect({ type: "fill", q: "test", answer: "O'zbekiston shaharlari" }, "Özbekiston şaharlari"),
    true,
  );
  assert.equal(
    isFillCorrect({ type: "fill", q: "test", answer: "O'zbekiston shaharlari" }, "Ўзбекистон шаҳарлари"),
    true,
  );
  assert.equal(isFillCorrect({ type: "fill", q: "test", answer: "ot" }, ""), false);

  const cq = {
    type: "choice" as const,
    q: "Test savol",
    options: ["Bir", "Ikki", "Uch", "To'rt"],
    answer: 2,
  };
  const shuffled = shuffleOptions(cq);
  assert.equal(shuffled.options[shuffled.answer], "Uch");
  assert.equal(shuffled.options.length, 4);

  const sampleQuiz: Quiz = {
    id: "t1",
    title: "T1",
    questions: [cq],
    cards: [["A", "B"]],
  };
  assert.deepEqual(getCards(sampleQuiz), [["A", "B"]]);
});

test("all 14 topics of 9-sinf Adabiyot (2025) exist and pass strict validation", () => {
  assert.equal(ADABIYOT_FILES.length, 14, `Expected 14 topic files, found ${ADABIYOT_FILES.length}`);

  const seenIds = new Set<string>();

  for (const file of ADABIYOT_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-adabiyot", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 100 && parsed.questions.length <= 200,
      `${file} should have 100..200 questions, got ${parsed.questions.length}`,
    );

    const seenQuestions = new Set<string>();
    const ansCounts = [0, 0, 0, 0];
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, q.options.length, `${file} question #${idx} has duplicate options`);
        ansCounts[q.answer]++;
      }
    }

    for (let i = 0; i < 4; i++) {
      assert.ok(ansCounts[i] >= 12, `${file} answer index ${i} under-represented: ${ansCounts[i]}`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );
  }
});

test("all 40 topics of 9-sinf Algebra (2019) exist and pass strict validation (300..500 Qs + game cards)", () => {
  assert.equal(ALGEBRA_FILES.length, 40, `Expected 40 Algebra topic files, found ${ALGEBRA_FILES.length}`);

  const seenIds = new Set<string>();
  const loadedQuizzes: Quiz[] = [];

  for (const file of ALGEBRA_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-algebra", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 300 && parsed.questions.length <= 500,
      `${file} should have 300..500 questions, got ${parsed.questions.length}`,
    );

    const seenQuestions = new Set<string>();
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        assert.equal(q.options.length, 4, `${file} choice Q#${idx} must have 4 options`);
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, 4, `${file} choice Q#${idx} has duplicate options: ${q.options.join(" | ")}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `${file} choice Q#${idx} answer out of bounds`);
      }
      assert.ok(typeof q.explain === "string" && q.explain.trim().length > 0, `${file} Q#${idx} missing explain`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );

    const words = extractWordPuzzles(parsed);
    assert.ok(words.length >= 6, `${file} extracted only ${words.length} WordPuzzles`);

    loadedQuizzes.push(parsed);
  }

  // Test game engines on sample Algebra topic and combined 40-topic book quiz
  const sampleTopic = loadedQuizzes[0];
  const bookQuiz = buildBookQuiz("g9-uz-algebra", loadedQuizzes, "Algebra", true);
  assert.ok(bookQuiz);
  assert.ok(bookQuiz.questions.length >= 12000, `Expected >= 12000 book questions, got ${bookQuiz.questions.length}`);

  const t0 = performance.now();
  const playableTopic = toPlayableChoiceQuestions(sampleTopic, true);
  const playableBook = toPlayableChoiceQuestions(bookQuiz, true);
  const wordsBook = extractWordPuzzles(bookQuiz);
  const ws = generateWordSearch(wordsBook, 10);
  const cw = buildCrosswordGrid(wordsBook, 6);
  const sentences = extractSentencePuzzles(bookQuiz);
  const cloze = extractClozePuzzles(bookQuiz);
  const boxes = buildMysteryBoxes(bookQuiz, 12, true);
  const jeopardy = buildJeopardyBoard(loadedQuizzes.slice(0, 4), bookQuiz, true);
  const deck = buildMemoryDeck(bookQuiz, sampleTopic, 6);
  const chain = buildWordChain(wordsBook, 8);
  const elapsedMs = performance.now() - t0;

  assert.ok(playableTopic.length > 0);
  assert.ok(playableBook.length > 0);
  assert.ok(ws.placements.length >= 4);
  assert.ok(cw.entries.length >= 2);
  assert.ok(sentences.length >= 5);
  assert.ok(cloze.length >= 5);
  assert.equal(boxes.length, 12);
  assert.equal(jeopardy.length, 4);
  assert.equal(deck.length, 12);
  assert.ok(chain.length >= 4);
  assert.ok(elapsedMs < 1500, `Combined game engine generation took too long: ${elapsedMs.toFixed(1)} ms`);
});

test("difficulty classification, summary, and easy/medium/hard/progressive filtering work accurately", () => {
  const algRaw = fs.readFileSync(path.join(DATA_DIR, ALGEBRA_FILES[0]), "utf8");
  const algQuiz = JSON.parse(algRaw) as Quiz;
  const algSummary = summarizeQuizDifficulties(algQuiz.questions);

  assert.equal(algSummary.easy + algSummary.medium + algSummary.hard, algQuiz.questions.length);
  assert.ok(algSummary.easy >= 30, `Expected >= 30 easy questions, got ${algSummary.easy}`);
  assert.ok(algSummary.medium >= 30, `Expected >= 30 medium questions, got ${algSummary.medium}`);
  assert.ok(algSummary.hard >= 30, `Expected >= 30 hard questions, got ${algSummary.hard}`);

  const easy20 = prepareQuizQuestions(algQuiz.questions, 20, "easy");
  assert.equal(easy20.length, 20);
  assert.ok(easy20.every((q) => q.difficulty === "easy"));

  const hard20 = prepareQuizQuestions(algQuiz.questions, 20, "hard");
  assert.equal(hard20.length, 20);
  assert.ok(hard20.every((q) => q.difficulty === "hard"));

  // Progressive mode ("osondan qiyingacha") orders easy -> medium -> hard
  const prog30 = prepareQuizQuestions(algQuiz.questions, 30, "progressive");
  assert.equal(prog30.length, 30);
  const rank = (d?: string) => (d === "easy" ? 0 : d === "medium" ? 1 : 2);
  for (let i = 1; i < prog30.length; i++) {
    assert.ok(
      rank(prog30[i].difficulty) >= rank(prog30[i - 1].difficulty),
      `Progressive order violated at index ${i}: ${prog30[i - 1].difficulty} -> ${prog30[i].difficulty}`,
    );
  }
  assert.equal(prog30[0].difficulty, "easy");
  assert.equal(prog30[prog30.length - 1].difficulty, "hard");

  // Also works when limit > single bucket size (fills gracefully to requested count)
  const easyAll = prepareQuizQuestions(algQuiz.questions, "all", "easy");
  assert.equal(easyAll.length, algQuiz.questions.length);

  // Explicit difficulty tag overrides heuristic
  const explicitQ = {
    type: "truefalse" as const,
    q: "Maxsus belgilangan qiyin savol",
    answer: true,
    difficulty: "hard" as const,
  };
  assert.equal(classifyQuestionDifficulty(explicitQ), "hard");
});

test("all 24 topics of 9-sinf O'zbekiston tarixi (2024) exist and pass strict validation (200..300 Qs + game cards)", () => {
  assert.equal(TARIX_FILES.length, 24, `Expected 24 Tarix topic files, found ${TARIX_FILES.length}`);

  const seenIds = new Set<string>();
  const loadedQuizzes: Quiz[] = [];

  for (const file of TARIX_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-ozbekiston-tarixi", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 200 && parsed.questions.length <= 300,
      `${file} should have 200..300 questions, got ${parsed.questions.length}`,
    );

    const summary = summarizeQuizDifficulties(parsed.questions);
    assert.ok(summary.easy >= 50, `${file} needs >= 50 easy questions, got ${summary.easy}`);
    assert.ok(summary.medium >= 50, `${file} needs >= 50 medium questions, got ${summary.medium}`);
    assert.ok(summary.hard >= 50, `${file} needs >= 50 hard questions, got ${summary.hard}`);

    const seenQuestions = new Set<string>();
    const ansCounts = [0, 0, 0, 0];
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        assert.equal(q.options.length, 4, `${file} choice Q#${idx} must have 4 options`);
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, 4, `${file} choice Q#${idx} has duplicate options: ${q.options.join(" | ")}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `${file} choice Q#${idx} answer out of bounds`);
        ansCounts[q.answer]++;
      }
      assert.ok(typeof q.explain === "string" && q.explain.trim().length > 0, `${file} Q#${idx} missing explain`);
    }

    for (let i = 0; i < 4; i++) {
      assert.ok(ansCounts[i] >= 12, `${file} answer index ${i} under-represented: ${ansCounts[i]}`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );

    const words = extractWordPuzzles(parsed);
    assert.ok(words.length >= 6, `${file} extracted only ${words.length} WordPuzzles`);

    loadedQuizzes.push(parsed);
  }

  // Test game engines on sample Tarix topic and combined 24-topic book quiz
  const sampleTopic = loadedQuizzes[0];
  const bookQuiz = buildBookQuiz("g9-uz-ozbekiston-tarixi", loadedQuizzes, "O'zbekiston tarixi", true);
  assert.ok(bookQuiz);
  assert.ok(bookQuiz.questions.length >= 4800, `Expected >= 4800 Tarix book questions, got ${bookQuiz.questions.length}`);

  const t0 = performance.now();
  const playableTopic = toPlayableChoiceQuestions(sampleTopic, true);
  const playableBook = toPlayableChoiceQuestions(bookQuiz, true);
  const wordsBook = extractWordPuzzles(bookQuiz);
  const ws = generateWordSearch(wordsBook, 10);
  const cw = buildCrosswordGrid(wordsBook, 6);
  const sentences = extractSentencePuzzles(bookQuiz);
  const cloze = extractClozePuzzles(bookQuiz);
  const boxes = buildMysteryBoxes(bookQuiz, 12, true);
  const jeopardy = buildJeopardyBoard(loadedQuizzes.slice(0, 4), bookQuiz, true);
  const deck = buildMemoryDeck(bookQuiz, sampleTopic, 6);
  const chain = buildWordChain(wordsBook, 8);
  const elapsedMs = performance.now() - t0;

  assert.ok(playableTopic.length > 0);
  assert.ok(playableBook.length > 0);
  assert.ok(ws.placements.length >= 4);
  assert.ok(cw.entries.length >= 2);
  assert.ok(sentences.length >= 5);
  assert.ok(cloze.length >= 5);
  assert.equal(boxes.length, 12);
  assert.equal(jeopardy.length, 4);
  assert.equal(deck.length, 12);
  assert.ok(chain.length >= 4);
  assert.ok(elapsedMs < 1500, `Combined Tarix game engine generation took too long: ${elapsedMs.toFixed(1)} ms`);
});

test("all 31 topics of 9-sinf Jahon tarixi (2024) exist and pass strict validation (200..300 Qs + game cards)", () => {
  assert.equal(JAHON_FILES.length, 31, `Expected 31 Jahon tarixi topic files, found ${JAHON_FILES.length}`);

  const seenIds = new Set<string>();
  const loadedQuizzes: Quiz[] = [];

  for (const file of JAHON_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-jahon-tarixi", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 200 && parsed.questions.length <= 300,
      `${file} should have 200..300 questions, got ${parsed.questions.length}`,
    );

    const summary = summarizeQuizDifficulties(parsed.questions);
    assert.ok(summary.easy >= 50, `${file} needs >= 50 easy questions, got ${summary.easy}`);
    assert.ok(summary.medium >= 50, `${file} needs >= 50 medium questions, got ${summary.medium}`);
    assert.ok(summary.hard >= 50, `${file} needs >= 50 hard questions, got ${summary.hard}`);

    const seenQuestions = new Set<string>();
    const ansCounts = [0, 0, 0, 0];
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        assert.equal(q.options.length, 4, `${file} choice Q#${idx} must have 4 options`);
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, 4, `${file} choice Q#${idx} has duplicate options: ${q.options.join(" | ")}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `${file} choice Q#${idx} answer out of bounds`);
        ansCounts[q.answer]++;
      }
      assert.ok(typeof q.explain === "string" && q.explain.trim().length > 0, `${file} Q#${idx} missing explain`);
    }

    for (let i = 0; i < 4; i++) {
      assert.ok(ansCounts[i] >= 12, `${file} answer index ${i} under-represented: ${ansCounts[i]}`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );

    const words = extractWordPuzzles(parsed);
    assert.ok(words.length >= 6, `${file} extracted only ${words.length} WordPuzzles`);

    loadedQuizzes.push(parsed);
  }

  // Test game engines on sample Jahon tarixi topic and combined 31-topic book quiz
  const sampleTopic = loadedQuizzes[0];
  const bookQuiz = buildBookQuiz("g9-uz-jahon-tarixi", loadedQuizzes, "Jahon tarixi", true);
  assert.ok(bookQuiz);
  assert.ok(bookQuiz.questions.length >= 6200, `Expected >= 6200 Jahon tarixi book questions, got ${bookQuiz.questions.length}`);

  const t0 = performance.now();
  const playableTopic = toPlayableChoiceQuestions(sampleTopic, true);
  const playableBook = toPlayableChoiceQuestions(bookQuiz, true);
  const wordsBook = extractWordPuzzles(bookQuiz);
  const ws = generateWordSearch(wordsBook, 10);
  const cw = buildCrosswordGrid(wordsBook, 6);
  const sentences = extractSentencePuzzles(bookQuiz);
  const cloze = extractClozePuzzles(bookQuiz);
  const boxes = buildMysteryBoxes(bookQuiz, 12, true);
  const jeopardy = buildJeopardyBoard(loadedQuizzes.slice(0, 4), bookQuiz, true);
  const deck = buildMemoryDeck(bookQuiz, sampleTopic, 6);
  const chain = buildWordChain(wordsBook, 8);
  const elapsedMs = performance.now() - t0;

  assert.ok(playableTopic.length > 0);
  assert.ok(playableBook.length > 0);
  assert.ok(ws.placements.length >= 4);
  assert.ok(cw.entries.length >= 2);
  assert.ok(sentences.length >= 5);
  assert.ok(cloze.length >= 5);
  assert.equal(boxes.length, 12);
  assert.equal(jeopardy.length, 4);
  assert.equal(deck.length, 12);
  assert.ok(chain.length >= 4);
  assert.ok(elapsedMs < 1500, `Combined Jahon tarixi game engine generation took too long: ${elapsedMs.toFixed(1)} ms`);
});

test("all 22 topics of 9-sinf Biologiya (2019) exist and pass strict validation (200..300 Qs + game cards)", () => {
  assert.equal(BIOLOGIYA_FILES.length, 22, `Expected 22 Biologiya topic files, found ${BIOLOGIYA_FILES.length}`);

  const seenIds = new Set<string>();
  const loadedQuizzes: Quiz[] = [];

  for (const file of BIOLOGIYA_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-biologiya", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 200 && parsed.questions.length <= 300,
      `${file} should have 200..300 questions, got ${parsed.questions.length}`,
    );

    const summary = summarizeQuizDifficulties(parsed.questions);
    assert.ok(summary.easy >= 50, `${file} needs >= 50 easy questions, got ${summary.easy}`);
    assert.ok(summary.medium >= 50, `${file} needs >= 50 medium questions, got ${summary.medium}`);
    assert.ok(summary.hard >= 50, `${file} needs >= 50 hard questions, got ${summary.hard}`);

    const seenQuestions = new Set<string>();
    const ansCounts = [0, 0, 0, 0];
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        assert.equal(q.options.length, 4, `${file} choice Q#${idx} must have 4 options`);
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, 4, `${file} choice Q#${idx} has duplicate options: ${q.options.join(" | ")}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `${file} choice Q#${idx} answer out of bounds`);
        ansCounts[q.answer]++;
      }
      assert.ok(typeof q.explain === "string" && q.explain.trim().length > 0, `${file} Q#${idx} missing explain`);
    }

    for (let i = 0; i < 4; i++) {
      assert.ok(ansCounts[i] >= 12, `${file} answer index ${i} under-represented: ${ansCounts[i]}`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );

    const words = extractWordPuzzles(parsed);
    assert.ok(words.length >= 6, `${file} extracted only ${words.length} WordPuzzles`);

    loadedQuizzes.push(parsed);
  }

  const sampleTopic = loadedQuizzes[0];
  const bookQuiz = buildBookQuiz("g9-uz-biologiya", loadedQuizzes, "Biologiya", true);
  assert.ok(bookQuiz);
  assert.ok(bookQuiz.questions.length >= 4400, `Expected >= 4400 Biologiya book questions, got ${bookQuiz.questions.length}`);

  const t0 = performance.now();
  const playableTopic = toPlayableChoiceQuestions(sampleTopic, true);
  const playableBook = toPlayableChoiceQuestions(bookQuiz, true);
  const wordsBook = extractWordPuzzles(bookQuiz);
  const ws = generateWordSearch(wordsBook, 10);
  const cw = buildCrosswordGrid(wordsBook, 6);
  const sentences = extractSentencePuzzles(bookQuiz);
  const cloze = extractClozePuzzles(bookQuiz);
  const boxes = buildMysteryBoxes(bookQuiz, 12, true);
  const jeopardy = buildJeopardyBoard(loadedQuizzes.slice(0, 4), bookQuiz, true);
  const deck = buildMemoryDeck(bookQuiz, sampleTopic, 6);
  const chain = buildWordChain(wordsBook, 8);
  const elapsedMs = performance.now() - t0;

  assert.ok(playableTopic.length > 0);
  assert.ok(playableBook.length > 0);
  assert.ok(ws.placements.length >= 4);
  assert.ok(cw.entries.length >= 2);
  assert.ok(sentences.length >= 5);
  assert.ok(cloze.length >= 5);
  assert.equal(boxes.length, 12);
  assert.equal(jeopardy.length, 4);
  assert.equal(deck.length, 12);
  assert.ok(chain.length >= 4);
  assert.ok(elapsedMs < 1500, `Combined Biologiya game engine generation took too long: ${elapsedMs.toFixed(1)} ms`);
});

test("all 20 topics of 9-sinf Fizika (2019) exist and pass strict validation (200..300 Qs + game cards)", () => {
  assert.equal(FIZIKA_FILES.length, 20, `Expected 20 Fizika topic files, found ${FIZIKA_FILES.length}`);

  const seenIds = new Set<string>();
  const loadedQuizzes: Quiz[] = [];

  for (const file of FIZIKA_FILES) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;

    assert.equal(isValidQuiz(parsed), true, `${file} failed isValidQuiz()`);
    assert.equal(parsed.subjectId, "g9-uz-fizika", `${file} has wrong subjectId`);
    assert.equal(parsed.grade, "9", `${file} has wrong grade`);
    assert.equal(parsed.lang, "uz", `${file} has wrong lang`);
    assert.ok(!seenIds.has(parsed.id), `Duplicate quiz id: ${parsed.id}`);
    seenIds.add(parsed.id);

    assert.ok(
      parsed.questions.length >= 200 && parsed.questions.length <= 300,
      `${file} should have 200..300 questions, got ${parsed.questions.length}`,
    );

    const summary = summarizeQuizDifficulties(parsed.questions);
    assert.ok(summary.easy >= 50, `${file} needs >= 50 easy questions, got ${summary.easy}`);
    assert.ok(summary.medium >= 50, `${file} needs >= 50 medium questions, got ${summary.medium}`);
    assert.ok(summary.hard >= 50, `${file} needs >= 50 hard questions, got ${summary.hard}`);

    const seenQuestions = new Set<string>();
    const ansCounts = [0, 0, 0, 0];
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      assert.ok(normQ.length >= 10, `${file} question #${idx} is too short: ${q.q}`);
      assert.ok(!seenQuestions.has(normQ), `${file} has duplicate question #${idx}: ${q.q}`);
      seenQuestions.add(normQ);

      if (q.type === "choice") {
        assert.equal(q.options.length, 4, `${file} choice Q#${idx} must have 4 options`);
        const distinctOpts = new Set(q.options.map(normalize));
        assert.equal(distinctOpts.size, 4, `${file} choice Q#${idx} has duplicate options: ${q.options.join(" | ")}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `${file} choice Q#${idx} answer out of bounds`);
        ansCounts[q.answer]++;
      }
      assert.ok(typeof q.explain === "string" && q.explain.trim().length > 0, `${file} Q#${idx} missing explain`);
    }

    for (let i = 0; i < 4; i++) {
      assert.ok(ansCounts[i] >= 12, `${file} answer index ${i} under-represented: ${ansCounts[i]}`);
    }

    assert.ok(Array.isArray(parsed.cards) && parsed.cards.length >= 20, `${file} needs >= 20 cards`);
    const shortCards = parsed.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    assert.ok(
      shortCards.length >= 15,
      `${file} has only ${shortCards.length} MatchGame-eligible cards (<= 70 chars)`,
    );

    const words = extractWordPuzzles(parsed);
    assert.ok(words.length >= 6, `${file} extracted only ${words.length} WordPuzzles`);

    loadedQuizzes.push(parsed);
  }

  const sampleTopic = loadedQuizzes[0];
  const bookQuiz = buildBookQuiz("g9-uz-fizika", loadedQuizzes, "Fizika", true);
  assert.ok(bookQuiz);
  assert.ok(bookQuiz.questions.length >= 4000, `Expected >= 4000 Fizika book questions, got ${bookQuiz.questions.length}`);

  const t0 = performance.now();
  const playableTopic = toPlayableChoiceQuestions(sampleTopic, true);
  const playableBook = toPlayableChoiceQuestions(bookQuiz, true);
  const wordsBook = extractWordPuzzles(bookQuiz);
  const ws = generateWordSearch(wordsBook, 10);
  const cw = buildCrosswordGrid(wordsBook, 6);
  const sentences = extractSentencePuzzles(bookQuiz);
  const cloze = extractClozePuzzles(bookQuiz);
  const boxes = buildMysteryBoxes(bookQuiz, 12, true);
  const jeopardy = buildJeopardyBoard(loadedQuizzes.slice(0, 4), bookQuiz, true);
  const deck = buildMemoryDeck(bookQuiz, sampleTopic, 6);
  const chain = buildWordChain(wordsBook, 8);
  const elapsedMs = performance.now() - t0;

  assert.ok(playableTopic.length > 0);
  assert.ok(playableBook.length > 0);
  assert.ok(ws.placements.length >= 4);
  assert.ok(cw.entries.length >= 2);
  assert.ok(sentences.length >= 5);
  assert.ok(cloze.length >= 5);
  assert.equal(boxes.length, 12);
  assert.equal(jeopardy.length, 4);
  assert.equal(deck.length, 12);
  assert.ok(chain.length >= 4);
  assert.ok(elapsedMs < 1500, `Combined Fizika game engine generation took too long: ${elapsedMs.toFixed(1)} ms`);
});

test("zero duplicate questions exist globally across ALL quiz files in src/quiz/data", () => {
  const allFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  assert.ok(allFiles.length >= 151, `Expected all subject files, found ${allFiles.length}`);

  const globalSeen = new Map<string, string>();
  const duplicates: string[] = [];

  for (const file of allFiles) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Quiz;
    for (let idx = 0; idx < parsed.questions.length; idx++) {
      const q = parsed.questions[idx];
      const normQ = normalize(q.q);
      const prev = globalSeen.get(normQ);
      if (prev) {
        duplicates.push(`"${q.q}" in ${file}#${idx} duplicates ${prev}`);
      } else {
        globalSeen.set(normQ, `${file}#${idx}`);
      }
    }
  }

  assert.equal(
    duplicates.length,
    0,
    `Found ${duplicates.length} duplicate questions across quiz data:\n${duplicates.slice(0, 10).join("\n")}`,
  );
});

test("questionType filtering and GENERAL_INTELLECTUAL_QUIZ answer balance work accurately", () => {
  const ansCounts = [0, 0, 0, 0];
  for (const q of GENERAL_INTELLECTUAL_QUIZ.questions) {
    if (q.type === "choice") ansCounts[q.answer]++;
  }
  assert.deepEqual(ansCounts, [5, 5, 5, 5]);

  const raw = fs.readFileSync(path.join(DATA_DIR, ADABIYOT_FILES[0]), "utf8");
  const parsed = JSON.parse(raw) as Quiz;
  const summary = summarizeQuestionTypes(parsed.questions);
  assert.equal(summary.choice + summary.truefalse + summary.fill, summary.total);
  assert.ok(summary.choice > 0 && summary.truefalse > 0 && summary.fill > 0);

  const onlyChoice = filterQuestionsByType(parsed.questions, "choice");
  assert.equal(onlyChoice.length, summary.choice);
  assert.ok(onlyChoice.every((q) => q.type === "choice"));

  const onlyTf = prepareQuizQuestions(parsed.questions, 10, "easy", "truefalse");
  assert.equal(onlyTf.length, Math.min(10, summary.truefalse));
  assert.ok(onlyTf.every((q) => q.type === "truefalse"));

  const onlyFill = prepareQuizQuestions(parsed.questions, 10, "medium", "fill");
  assert.equal(onlyFill.length, Math.min(10, summary.fill));
  assert.ok(onlyFill.every((q) => q.type === "fill"));
});

