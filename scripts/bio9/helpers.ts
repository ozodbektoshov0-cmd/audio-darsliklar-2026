import { Difficulty, FactItem, RichTopicBuilder, cleanText, normalizeText } from "../lib/quizCore.ts";

export interface ScientistFact {
  who: string;
  yearOrPeriod: string;
  discovery: string;
  wrongWho: string[];
  wrongDiscovery: string[];
  wrongYear?: string[];
  difficulty?: Difficulty;
}

export interface StatFact {
  subject: string;
  metric: string;
  value: string;
  aliases?: string[];
  wrongValues: string[];
  sentence: string;
  falseSentence: string;
  falseExplain: string;
  difficulty?: Difficulty;
}

export interface ComparePair {
  a: string;
  b: string;
  shared: string;
  onlyA: string;
  onlyB: string;
  wrongShared: string[];
  wrongDiff: string[];
}

export interface CustomMCQ {
  q: string;
  correct: string;
  distractors: string[];
  explain: string;
  difficulty: Difficulty;
}

export interface CustomTF {
  q: string;
  answer: boolean;
  explain: string;
  difficulty: Difficulty;
}

export interface CustomFill {
  q: string;
  answer: string | string[];
  explain: string;
  difficulty: Difficulty;
}

export interface BioTopicSpec {
  id: string;
  topicTitle: string;
  source: string;
  seed: number;
  facts: FactItem[];
  scientists?: ScientistFact[];
  stats?: StatFact[];
  compares?: ComparePair[];
  extraMCQ?: CustomMCQ[];
  extraTF?: CustomTF[];
  extraFill?: CustomFill[];
  extraCards?: [string, string][];
}

export function buildBioTopic(spec: BioTopicSpec, globalSeenQ: Set<string>) {
  const b = new RichTopicBuilder({
    id: spec.id,
    subjectId: "g9-uz-biologiya",
    subjectName: "Biologiya",
    topicTitle: spec.topicTitle,
    title: spec.topicTitle,
    source: spec.source,
    seed: spec.seed,
    globalSeenQ,
  });

  const lowerFirst = (s: string) => (s.length > 0 ? s[0].toLowerCase() + s.slice(1) : s);

  const facts = spec.facts;
  const termPool = facts.map((f) => f.shortAns);
  const detailPool = facts.map((f) => f.detail);

  // 1. Absorb core facts (each produces up to 5 Qs + 1 compact card)
  for (const fact of facts) {
    b.absorbFact(fact, termPool, detailPool);
  }

  // 1b. Nuanced cross-fact error spotting, true-statement verification & contextual sentence cloze
  for (let i = 0; i < facts.length; i++) {
    const f = facts[i];
    if (facts.length >= 4) {
      const o1 = facts[(i + 1) % facts.length];
      const o2 = facts[(i + 2) % facts.length];
      const o3 = facts[(i + 3) % facts.length];
      b.addChoice(
        `«${f.term}» mavzusiga oid quyidagi hukmlardan qaysi biri NOTO'G'RI?`,
        f.falseSentence,
        [o1.sentence, o2.sentence, o3.sentence],
        f.falseExplain,
        "hard",
      );
      b.addChoice(
        `«${f.term}» bo'yicha quyidagi mulohazalardan qaysi biri darslikka ko'ra TO'G'RI?`,
        f.sentence,
        [f.falseSentence, o1.falseSentence, o2.falseSentence],
        f.sentence,
        "medium",
      );
    }
    // Contextual cloze when shortAns cleanly appears as a standalone phrase inside sentence
    const esc = f.shortAns.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|\\s)${esc}(?=[\\s.,;:!?])`, "i");
    if (f.shortAns.length >= 4 && !/[()^]/.test(f.shortAns) && re.test(f.sentence)) {
      const masked = f.sentence.replace(re, "$1____");
      if (masked !== f.sentence && masked.includes("____")) {
        const aliases = f.shortAliases ? [f.shortAns, ...f.shortAliases] : f.shortAns;
        b.addFill(
          `Darslik jumlasini to'ldiring: ${masked}`,
          aliases,
          f.sentence,
          f.difficulty === "hard" ? "hard" : "medium",
        );
      }
    }
  }

  // 2. Absorb scientist milestones
  const allScientists = (spec.scientists ?? []).map((s) => s.who);
  const allDiscoveries = (spec.scientists ?? []).map((s) => s.discovery);
  for (const s of spec.scientists ?? []) {
    const d = s.difficulty ?? "medium";
    b.addChoice(
      `Biologiya tarixida «${s.discovery}» kimning nomi bilan bog'liq?`,
      s.who,
      [...s.wrongWho, ...allScientists],
      `${s.who} (${s.yearOrPeriod}) — ${s.discovery}.`,
      "easy",
    );
    b.addChoice(
      `${s.who} (${s.yearOrPeriod}) qaysi ilmiy yutug'i bilan mashhur?`,
      s.discovery,
      [...s.wrongDiscovery, ...allDiscoveries],
      `${s.who} (${s.yearOrPeriod}) ${lowerFirst(s.discovery)} bilan tanilgan.`,
      d,
    );
    if (s.wrongYear && s.wrongYear.length >= 3 && /\d{4}/.test(s.yearOrPeriod)) {
      b.addChoice(
        `${s.who} tomonidan ${lowerFirst(s.discovery)} qachon amalga oshirilgan?`,
        s.yearOrPeriod,
        s.wrongYear,
        `${s.who} ${s.yearOrPeriod}da bu kashfiyotni qilgan.`,
        "hard",
      );
      b.addFill(
        `${s.who} ____ davrida ${lowerFirst(s.discovery)}ni amalga oshirgan.`,
        [s.yearOrPeriod, s.yearOrPeriod.replace(/-yil/g, "")],
        `${s.who} (${s.yearOrPeriod}) — ${s.discovery}.`,
        "hard",
      );
    } else {
      b.addFill(
        `«${s.discovery}» kashfiyoti yoki tadqiqoti muallifi — ____.`,
        s.who,
        `${s.who} (${s.yearOrPeriod}) — ${s.discovery}.`,
        "medium",
      );
    }
    b.addTF(
      `${s.who} (${s.yearOrPeriod}) ${lowerFirst(s.discovery)}ni amalga oshirgan.`,
      true,
      `${s.who} (${s.yearOrPeriod}) — ${s.discovery}.`,
      "easy",
    );
    const wrongPerson = s.wrongWho[0] ?? "G. Mendel";
    b.addTF(
      `Darslikka ko'ra, ${wrongPerson} «${s.discovery}» muallifi hisoblanadi.`,
      false,
      `Noto'g'ri: bu kashfiyot ${s.who} (${s.yearOrPeriod}) nomi bilan bog'liq.`,
      "medium",
    );
    const shortCardBack = `${s.yearOrPeriod}: ${s.discovery}`.slice(0, 70);
    b.addCard(s.who, shortCardBack);
  }

  // 3. Absorb numerical / quantitative textbook statistics
  for (let si = 0; si < (spec.stats ?? []).length; si++) {
    const st = spec.stats![si];
    const diff = st.difficulty ?? "medium";
    b.addChoice(
      `Darslik ma'lumotiga ko'ra, ${st.subject}ning ${st.metric} nechaga teng?`,
      st.value,
      st.wrongValues,
      st.sentence,
      diff,
    );
    b.addFill(
      `${st.subject} uchun ${st.metric} — ____.`,
      st.aliases ? [st.value, ...st.aliases] : st.value,
      st.sentence,
      diff === "easy" ? "medium" : "hard",
    );
    b.addTF(st.sentence, true, st.sentence, "easy");
    b.addTF(st.falseSentence, false, st.falseExplain, "medium");
    if (facts.length >= 3) {
      b.addChoice(
        `«${st.subject}» ko'rsatkichiga oid NOTO'G'RI raqamli ma'lumotni aniqlang:`,
        st.falseSentence,
        [
          facts[si % facts.length].sentence,
          facts[(si + 1) % facts.length].sentence,
          facts[(si + 2) % facts.length].sentence,
        ],
        st.falseExplain,
        "hard",
      );
    }
    if (st.subject.length <= 70 && st.value.length <= 70) {
      b.addCard(st.subject, st.value);
    }
  }

  // 4. Absorb pairwise comparisons
  for (const cp of spec.compares ?? []) {
    b.addChoice(
      `${cp.a} va ${cp.b} o'rtasidagi umumiy belgi qaysi?`,
      cp.shared,
      cp.wrongShared,
      `${cp.a} va ${cp.b} uchun umumiy belgi: ${lowerFirst(cp.shared)}.`,
      "medium",
    );
    b.addChoice(
      `Quyidagilardan qaysi belgi ${cp.b}dan farqli ravishda aynan ${cp.a}ga xos?`,
      cp.onlyA,
      [cp.onlyB, ...cp.wrongDiff],
      `${cp.a}ga xos xususiyat: ${lowerFirst(cp.onlyA)}.`,
      "hard",
    );
    b.addChoice(
      `Quyidagilardan qaysi xususiyat ${cp.a}dan farqli ravishda ${cp.b}ga xos?`,
      cp.onlyB,
      [cp.onlyA, ...cp.wrongDiff],
      `${cp.b}ga xos xususiyat: ${lowerFirst(cp.onlyB)}.`,
      "hard",
    );
    b.addChoice(
      `«${cp.a}» va «${cp.b}» juftligiga TEGISHLI BO'LMAGAN fikr qaysi?`,
      cp.wrongShared[0],
      [cp.shared, `${cp.a}: ${lowerFirst(cp.onlyA)}`, `${cp.b}: ${lowerFirst(cp.onlyB)}`],
      `Noto'g'ri fikr: «${cp.wrongShared[0]}» ularning hech biriga mos emas.`,
      "hard",
    );
    b.addTF(
      `${cp.a} uchun xos xususiyat: ${lowerFirst(cp.onlyA)}.`,
      true,
      `${cp.a} — ${lowerFirst(cp.onlyA)}.`,
      "easy",
    );
    b.addTF(
      `${cp.b} uchun xos xususiyat: ${lowerFirst(cp.onlyB)}.`,
      true,
      `${cp.b} — ${lowerFirst(cp.onlyB)}.`,
      "easy",
    );
    b.addTF(
      `${cp.b} uchun xos belgi aynan «${lowerFirst(cp.onlyA)}» hisoblanadi.`,
      false,
      `Noto'g'ri: bu xususiyat ${cp.a}ga xos, ${cp.b}ga esa «${lowerFirst(cp.onlyB)}» xos.`,
      "hard",
    );
  }

  // 5. Extra custom handcrafted questions (calculations, lab conditions, analytical)
  for (const mcq of spec.extraMCQ ?? []) {
    b.addChoice(mcq.q, mcq.correct, mcq.distractors, mcq.explain, mcq.difficulty);
  }
  for (const tf of spec.extraTF ?? []) {
    b.addTF(tf.q, tf.answer, tf.explain, tf.difficulty);
  }
  for (const fl of spec.extraFill ?? []) {
    b.addFill(fl.q, fl.answer, fl.explain, fl.difficulty);
  }

  // 6. Extra cards + card-based reinforcement questions
  if (spec.extraCards && spec.extraCards.length >= 4) {
    b.addCards(spec.extraCards);
    const cards = spec.extraCards;
    for (let i = 0; i < cards.length; i++) {
      const [front, back] = cards[i];
      const otherBacks = cards.filter((_, idx) => idx !== i).map((c) => c[1]);
      const otherFronts = cards.filter((_, idx) => idx !== i).map((c) => c[0]);
      b.addChoice(
        `Qisqa atamalar: «${front}» tushunchasi qaysi izohga mos keladi?`,
        back,
        otherBacks,
        `${front} — ${lowerFirst(back)}.`,
        "easy",
      );
      b.addChoice(
        `«${back}» izohi qaysi atama yoki ko'rsatkichga tegishli?`,
        front,
        otherFronts,
        `${front} — ${lowerFirst(back)}.`,
        "medium",
      );
      b.addTF(
        `Darslik atamasi: «${front}» — ${lowerFirst(back.replace(/\.$/, ""))}.`,
        true,
        `${front} — ${lowerFirst(back)}.`,
        "easy",
      );
    }
  } else if (spec.extraCards) {
    b.addCards(spec.extraCards);
  }

  // 7. Nuanced comparative & exclusion choice questions across topic facts if still below 225
  if (b.count < 220 && facts.length >= 6) {
    for (let i = 0; i < facts.length && b.count < 235; i++) {
      const target = facts[i];
      const others = [
        facts[(i + 1) % facts.length],
        facts[(i + 2) % facts.length],
        facts[(i + 3) % facts.length],
      ];
      b.addChoice(
        `Quyidagi ta'riflardan qaysi biri «${others[0].term}», «${others[1].term}» yoki «${others[2].term}»ga emas, balki «${target.term}»ga tegishli?`,
        target.detail,
        others.map((o) => o.detail),
        target.sentence,
        "hard",
      );
      b.addChoice(
        `«${spec.topicTitle.replace(/^\d+(?:–\d+)?-§\.\s*/, "")}» mavzusida qaysi tushuncha «${lowerFirst(target.detail)}» mazmunini ifodalaydi?`,
        target.term,
        others.map((o) => o.term),
        target.sentence,
        "medium",
      );
    }
  }

  // 8. Ensure balanced easy/medium/hard >= 55 if any bucket is slightly short
  const counts = b.countsByDifficulty();
  if (counts.easy < 55 || counts.medium < 55 || counts.hard < 55) {
    for (let i = 0; i < facts.length; i++) {
      const f = facts[i];
      const dPool = facts.filter((x) => normalizeText(x.detail) !== normalizeText(f.detail)).map((x) => x.detail);
      const tPool = facts.filter((x) => normalizeText(x.shortAns) !== normalizeText(f.shortAns)).map((x) => x.shortAns);
      if (b.countsByDifficulty().easy < 58) {
        b.addTF(
          `${cleanText(f.term)} haqida darslikda «${cleanText(lowerFirst(f.detail))}» deyiladi.`,
          true,
          f.sentence,
          "easy",
        );
      }
      if (b.countsByDifficulty().medium < 58) {
        b.addChoice(
          `Mavzu yuzasidan «${f.term}»ga mos eng to'g'ri izoh qaysi?`,
          f.detail,
          [...f.wrongDetails, ...dPool],
          f.sentence,
          "medium",
        );
      }
      if (b.countsByDifficulty().hard < 58) {
        b.addChoice(
          `«${f.detail}» xususiyati qaysi atama bilan bog'liq?`,
          f.term,
          [...f.shortWrong, ...tPool],
          f.sentence,
          "hard",
        );
      }
    }
  }

  return b.build(200, 260);
}
