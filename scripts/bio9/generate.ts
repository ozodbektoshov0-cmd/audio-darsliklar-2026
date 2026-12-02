import fs from "node:fs";
import path from "node:path";
import { loadExistingQuestionsExcluding } from "../lib/quizCore.ts";
import { extractSentencePuzzles, extractWordPuzzles } from "../../src/quiz/gameEngines.ts";
import type { Quiz } from "../../src/quiz/types.ts";
import { BIO_TOPICS_01_05 } from "./data_01_05.ts";
import { BIO_TOPICS_06_11 } from "./data_06_11.ts";
import { BIO_TOPICS_12_16 } from "./data_12_16.ts";
import { BIO_TOPICS_17_22 } from "./data_17_22.ts";
import { BIO_EXTRA_09_21 } from "./extra_facts_09_21.ts";
import { BioTopicSpec, buildBioTopic } from "./helpers.ts";

const DATA_DIR = path.resolve(import.meta.dirname, "../../src/quiz/data");

const ALL_RAW_SPECS: BioTopicSpec[] = [
  ...BIO_TOPICS_01_05,
  ...BIO_TOPICS_06_11,
  ...BIO_TOPICS_12_16,
  ...BIO_TOPICS_17_22,
];

const globalSeenQ = loadExistingQuestionsExcluding(DATA_DIR, ["g9-uz-biologiya-"]);

let totalQuestions = 0;
let allOk = true;

for (const rawSpec of ALL_RAW_SPECS) {
  const extra = BIO_EXTRA_09_21[rawSpec.id];
  const spec: BioTopicSpec = extra
    ? {
        ...rawSpec,
        facts: [...rawSpec.facts, ...extra.facts],
        extraCards: [...(rawSpec.extraCards ?? []), ...(extra.extraCards ?? [])],
      }
    : rawSpec;

  const built = buildBioTopic(spec, globalSeenQ);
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

console.log(`\nGenerated ${ALL_RAW_SPECS.length} Biologiya topics with ${totalQuestions} total unique questions.`);
if (!allOk) process.exit(1);
