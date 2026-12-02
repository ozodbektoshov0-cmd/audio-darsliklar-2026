import fs from "node:fs";
import path from "node:path";
import { loadExistingQuestionsExcluding } from "../lib/quizCore.ts";
import { extractSentencePuzzles, extractWordPuzzles } from "../../src/quiz/gameEngines.ts";
import type { Quiz } from "../../src/quiz/types.ts";
import { FIZ_TOPICS_01_06 } from "./data_01_06.ts";
import { FIZ_TOPICS_07_11 } from "./data_07_11.ts";
import { FIZ_TOPICS_12_15 } from "./data_12_15.ts";
import { FIZ_TOPICS_16_20 } from "./data_16_20.ts";
import { FIZ_EXTRA_02_10, FizExtraPack } from "./extra_facts_02_10.ts";
import { FIZ_EXTRA_11_20 } from "./extra_facts_11_20.ts";
import { FizTopicSpec, buildFizTopic } from "./helpers.ts";

const DATA_DIR = path.resolve(import.meta.dirname, "../../src/quiz/data");

const ALL_RAW_SPECS: FizTopicSpec[] = [
  ...FIZ_TOPICS_01_06,
  ...FIZ_TOPICS_07_11,
  ...FIZ_TOPICS_12_15,
  ...FIZ_TOPICS_16_20,
];

const EXTRA_MAP: Record<string, FizExtraPack> = {
  ...FIZ_EXTRA_02_10,
  ...FIZ_EXTRA_11_20,
};

const globalSeenQ = loadExistingQuestionsExcluding(DATA_DIR, ["g9-uz-fizika-"]);

let totalQuestions = 0;
let allOk = true;

for (const rawSpec of ALL_RAW_SPECS) {
  const extra = EXTRA_MAP[rawSpec.id];
  const spec: FizTopicSpec = extra
    ? {
        ...rawSpec,
        facts: [...rawSpec.facts, ...extra.facts],
        extraCards: [...(rawSpec.extraCards ?? []), ...(extra.extraCards ?? [])],
      }
    : rawSpec;
  const built = buildFizTopic(spec, globalSeenQ);
  const quizForEngine = built as unknown as Quiz;
  const words = extractWordPuzzles(quizForEngine);
  const sents = extractSentencePuzzles(quizForEngine);

  const d = { easy: 0, medium: 0, hard: 0 };
  const ansC = [0, 0, 0, 0];
  for (const q of built.questions) {
    d[q.difficulty]++;
    if (q.type === "choice") ansC[q.answer]++;
  }
  const shortCards = built.cards.filter(([a, b]) => a.length <= 70 && b.length <= 70).length;

  if (words.length < 6 || sents.length < 5) {
    console.error(`WARN ${built.id}: words=${words.length}, sents=${sents.length}`);
    allOk = false;
  }

  const outPath = path.join(DATA_DIR, `${built.id}.json`);
  fs.writeFileSync(outPath, JSON.stringify(built, null, 2) + "\n", "utf8");
  totalQuestions += built.questions.length;

  console.log(
    `${built.id}: ${built.questions.length} Qs (E=${d.easy}, M=${d.medium}, H=${d.hard}, ans=${ansC.join("/")}), cards=${built.cards.length} (short=${shortCards}), words=${words.length}, sents=${sents.length}`,
  );
}

console.log(`\nGenerated ${ALL_RAW_SPECS.length} Fizika topics with ${totalQuestions} total unique questions.`);
if (!allOk) process.exit(1);
