import fs from "node:fs";
import path from "node:path";

export type Difficulty = "easy" | "medium" | "hard";

export interface ChoiceQ {
  type: "choice";
  q: string;
  options: string[];
  answer: number;
  explain: string;
  difficulty: Difficulty;
}

export interface TrueFalseQ {
  type: "truefalse";
  q: string;
  answer: boolean;
  explain: string;
  difficulty: Difficulty;
}

export interface FillQ {
  type: "fill";
  q: string;
  answer: string | string[];
  explain: string;
  difficulty: Difficulty;
}

export type GenQuestion = ChoiceQ | TrueFalseQ | FillQ;

export interface QuizOutput {
  id: string;
  subjectId: string;
  grade: "9";
  lang: "uz";
  subjectName: string;
  topicTitle: string;
  title: string;
  source: string;
  questions: GenQuestion[];
  cards: [string, string][];
}

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ʻʼ’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanText(s: string): string {
  return s
    .replace(/[ʻʼ’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function loadExistingQuestionsExcluding(dataDir: string, excludePrefixes: string[]): Set<string> {
  const seen = new Set<string>();
  if (!fs.existsSync(dataDir)) return seen;
  for (const file of fs.readdirSync(dataDir)) {
    if (!file.endsWith(".json")) continue;
    if (excludePrefixes.some((p) => file.startsWith(p))) continue;
    const raw = fs.readFileSync(path.join(dataDir, file), "utf8");
    const parsed = JSON.parse(raw) as { questions?: { q?: string }[] };
    for (const q of parsed.questions ?? []) {
      if (q.q) seen.add(normalizeText(q.q));
    }
  }
  return seen;
}

export interface FactItem {
  term: string;
  detail: string;
  wrongDetails: string[];
  shortAns: string;
  shortAliases?: string[];
  shortWrong: string[];
  sentence: string;
  falseSentence: string;
  falseExplain: string;
  difficulty: Difficulty;
  fillPrompt?: string;
}

export interface RichTopicBuilderOpts {
  id: string;
  subjectId: string;
  subjectName: string;
  topicTitle: string;
  title: string;
  source: string;
  seed: number;
  globalSeenQ: Set<string>;
}

export class RichTopicBuilder {
  readonly id: string;
  readonly subjectId: string;
  readonly subjectName: string;
  readonly topicTitle: string;
  readonly title: string;
  readonly source: string;
  readonly rng: () => number;
  readonly globalSeenQ: Set<string>;

  private seenCard = new Set<string>();
  private questions: GenQuestion[] = [];
  private cards: [string, string][] = [];
  private ansCounts = [0, 0, 0, 0];

  constructor(opts: RichTopicBuilderOpts) {
    this.id = opts.id;
    this.subjectId = opts.subjectId;
    this.subjectName = opts.subjectName;
    this.topicTitle = opts.topicTitle;
    this.title = opts.title;
    this.source = opts.source;
    this.rng = mulberry32(opts.seed);
    this.globalSeenQ = opts.globalSeenQ;
  }

  get count(): number {
    return this.questions.length;
  }

  private pickBalancedOptions(correct: string, distractors: string[]): { options: string[]; answer: number } | null {
    const cleanCorrect = cleanText(correct);
    const seenOpt = new Set<string>([normalizeText(cleanCorrect)]);
    const picked: string[] = [];
    for (const d of distractors) {
      const cd = cleanText(d);
      const nd = normalizeText(cd);
      if (nd.length > 0 && !seenOpt.has(nd)) {
        seenOpt.add(nd);
        picked.push(cd);
        if (picked.length === 3) break;
      }
    }
    if (picked.length < 3) return null;

    // Pick least-used answer index (breaking ties with rng) so all 0..3 stay well balanced
    let minCount = Math.min(...this.ansCounts);
    const candidates: number[] = [];
    for (let i = 0; i < 4; i++) {
      if (this.ansCounts[i] === minCount) candidates.push(i);
    }
    const targetIdx = candidates[Math.floor(this.rng() * candidates.length)];

    // Shuffle the 3 distractors
    const dShuf = picked.slice();
    for (let i = dShuf.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [dShuf[i], dShuf[j]] = [dShuf[j], dShuf[i]];
    }

    const options = ["", "", "", ""];
    options[targetIdx] = cleanCorrect;
    let di = 0;
    for (let i = 0; i < 4; i++) {
      if (i !== targetIdx) options[i] = dShuf[di++];
    }
    this.ansCounts[targetIdx]++;
    return { options, answer: targetIdx };
  }

  addChoice(
    q: string,
    correct: string,
    distractors: string[],
    explain: string,
    difficulty: Difficulty = "medium",
  ): boolean {
    const cq = cleanText(q);
    const nq = normalizeText(cq);
    if (nq.length < 10 || this.globalSeenQ.has(nq)) return false;
    const built = this.pickBalancedOptions(correct, distractors);
    if (!built) return false;
    this.globalSeenQ.add(nq);
    this.questions.push({
      type: "choice",
      q: cq,
      options: built.options,
      answer: built.answer,
      explain: cleanText(explain),
      difficulty,
    });
    return true;
  }

  addTF(q: string, answer: boolean, explain: string, difficulty: Difficulty = "easy"): boolean {
    const cq = cleanText(q);
    const nq = normalizeText(cq);
    if (nq.length < 10 || this.globalSeenQ.has(nq)) return false;
    this.globalSeenQ.add(nq);
    this.questions.push({
      type: "truefalse",
      q: cq,
      answer,
      explain: cleanText(explain),
      difficulty,
    });
    return true;
  }

  addFill(q: string, answer: string | string[], explain: string, difficulty: Difficulty = "medium"): boolean {
    const cq = cleanText(q);
    const nq = normalizeText(cq);
    if (nq.length < 10 || this.globalSeenQ.has(nq)) return false;
    const ans = Array.isArray(answer)
      ? Array.from(new Set(answer.map(cleanText).filter(Boolean)))
      : cleanText(answer);
    if (Array.isArray(ans) ? ans.length === 0 : ans.length === 0) return false;
    this.globalSeenQ.add(nq);
    this.questions.push({
      type: "fill",
      q: cq,
      answer: ans,
      explain: cleanText(explain),
      difficulty,
    });
    return true;
  }

  addCard(front: string, back: string): void {
    const f = cleanText(front);
    const b = cleanText(back);
    const key = normalizeText(f);
    if (!f || !b || this.seenCard.has(key)) return;
    this.seenCard.add(key);
    this.cards.push([f, b]);
  }

  addCards(pairs: [string, string][]): void {
    for (const [f, b] of pairs) this.addCard(f, b);
  }

  absorbFact(fact: FactItem, termPool: string[], detailPool: string[]): void {
    const otherDetails = [...fact.wrongDetails, ...detailPool].filter(
      (d) => normalizeText(d) !== normalizeText(fact.detail),
    );
    const otherTerms = [...fact.shortWrong, ...termPool].filter(
      (t) => normalizeText(t) !== normalizeText(fact.shortAns) && normalizeText(t) !== normalizeText(fact.term),
    );

    const nextDiff = (d: Difficulty): Difficulty => (d === "easy" ? "medium" : d === "medium" ? "hard" : "easy");

    // 1. Definition / property choice (term -> detail)
    this.addChoice(
      `Darslikka ko'ra, «${fact.term}» tushunchasi yoki hodisasi nimani anglatadi?`,
      fact.detail,
      otherDetails,
      fact.sentence,
      fact.difficulty,
    );

    // 2. Reverse identification choice (detail -> shortAns/term)
    this.addChoice(
      `Quyidagi ta'rif qaysi tushuncha yoki atamaga tegishli: «${fact.detail}»?`,
      fact.shortAns,
      otherTerms,
      fact.sentence,
      nextDiff(fact.difficulty),
    );

    // 3. True statement
    this.addTF(
      fact.sentence,
      true,
      fact.sentence,
      fact.difficulty === "hard" ? "medium" : "easy",
    );

    // 4. Contrasting false statement
    this.addTF(
      fact.falseSentence,
      false,
      fact.falseExplain,
      fact.difficulty === "easy" ? "medium" : "hard",
    );

    // 5. Fill-in-the-blank
    const fillQ =
      fact.fillPrompt ??
      `Bo'sh o'rinni to'ldiring: ${fact.detail.replace(/\.$/, "")} — bu ____.`;
    const aliases = fact.shortAliases ? [fact.shortAns, ...fact.shortAliases] : fact.shortAns;
    this.addFill(fillQ, aliases, fact.sentence, fact.difficulty === "easy" ? "medium" : "hard");

    // Card for MatchGame / Memory / Word puzzles (keep back <= 70 chars cleanly)
    const compactBack = (s: string, alt: string): string => {
      if (s.length <= 70) return s;
      if (alt.length <= 70) return alt;
      const clause = s.split(/[;(]/)[0].trim();
      if (clause.length >= 12 && clause.length <= 70) return clause;
      const comma = s.split(",")[0].trim();
      if (comma.length >= 12 && comma.length <= 70) return comma;
      const words = s.split(/\s+/);
      let out = "";
      for (const w of words) {
        if ((out ? out.length + 1 : 0) + w.length > 70) break;
        out = out ? `${out} ${w}` : w;
      }
      return out || s.slice(0, 70);
    };
    this.addCard(fact.shortAns, compactBack(fact.detail, fact.sentence));
  }

  countsByDifficulty(): Record<Difficulty, number> {
    const c: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    for (const q of this.questions) c[q.difficulty]++;
    return c;
  }

  build(minCount = 200, maxCount = 290): QuizOutput {
    if (this.questions.length < minCount) {
      throw new Error(`${this.id}: only ${this.questions.length} questions (need >= ${minCount})`);
    }
    let selected = this.questions.slice();
    if (selected.length > maxCount) {
      // Keep balanced difficulty and question types when trimming
      const easy = selected.filter((q) => q.difficulty === "easy");
      const medium = selected.filter((q) => q.difficulty === "medium");
      const hard = selected.filter((q) => q.difficulty === "hard");
      const third = Math.floor(maxCount / 3);
      const takeE = easy.slice(0, Math.max(third, 60));
      const takeM = medium.slice(0, Math.max(third, 60));
      const takeH = hard.slice(0, Math.max(maxCount - takeE.length - takeM.length, 60));
      const used = new Set([...takeE, ...takeM, ...takeH]);
      selected = [...takeE, ...takeM, ...takeH];
      for (const q of this.questions) {
        if (selected.length >= maxCount) break;
        if (!used.has(q)) selected.push(q);
      }
      selected = selected.slice(0, maxCount);
    }

    const diff = { easy: 0, medium: 0, hard: 0 };
    const ansC = [0, 0, 0, 0];
    for (const q of selected) {
      diff[q.difficulty]++;
      if (q.type === "choice") ansC[q.answer]++;
    }
    if (diff.easy < 50 || diff.medium < 50 || diff.hard < 50) {
      throw new Error(`${this.id}: difficulty imbalance easy=${diff.easy}, med=${diff.medium}, hard=${diff.hard}`);
    }
    if (ansC.some((c) => c < 12)) {
      throw new Error(`${this.id}: answer index imbalance: ${ansC.join(",")}`);
    }
    if (this.cards.length < 20) {
      throw new Error(`${this.id}: only ${this.cards.length} cards (need >= 20)`);
    }
    const shortCards = this.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70);
    if (shortCards.length < 15) {
      throw new Error(`${this.id}: only ${shortCards.length} short cards (need >= 15)`);
    }

    return {
      id: this.id,
      subjectId: this.subjectId,
      grade: "9",
      lang: "uz",
      subjectName: this.subjectName,
      topicTitle: this.topicTitle,
      title: this.title,
      source: this.source,
      questions: selected,
      cards: this.cards,
    };
  }
}

export function cleanWordCount(cards: [string, string][]): number {
  const seen = new Set<string>();
  for (const [f] of cards) {
    if (f.trim().split(/\s+/).length > 2) continue;
    const clean = f
      .toUpperCase()
      .replace(/[ʻʼ’‘`´'\-\s.,!?;:«»"()]/g, "")
      .replace(/[^A-ZА-ЯЁЎҚҒҲ]/g, "");
    if (clean.length >= 4 && clean.length <= 11) seen.add(clean);
  }
  return seen.size;
}
