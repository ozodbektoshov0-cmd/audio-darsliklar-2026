export type UzbekScript = "latn" | "latn2026" | "cyrl";
export type AppLocale = "uz-latn" | "uz-2026" | "uz-cyrl" | "ru";

const APOSTROPHE_RE = /[ʻʼ’‘`´']/g;
const APOSTROPHE_CLASS = "['ʻʼ’‘`´]";

const CYRILLIC_SINGLE: Record<string, string> = {
  a: "а",
  b: "б",
  d: "д",
  f: "ф",
  g: "г",
  h: "ҳ",
  i: "и",
  j: "ж",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  q: "қ",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  v: "в",
  w: "в",
  x: "х",
  y: "й",
  z: "з",
  c: "с",
};

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "j",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "x",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sh",
  ъ: "",
  ы: "i",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  ў: "o",
  қ: "q",
  ғ: "g",
  ҳ: "h",
};

const PROTECTED_PATTERNS: RegExp[] = [
  /https?:\/\/[^\s<>()]+/g,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  /\b(?:Audio\s+Darsliklar|YouTube|Telegram|Instagram|Google|Gemini|Jeopardy|PDF|AI|TTS|MP3|RAM|HDD|SSD|CPU|GPU|HTML|CSS|JSON|API|SEO|URL|QR|DNA|RNA|ATP|ADP|NADPH|BSB|ChSB|3D|2x|3x)\b/g,
  /(?<![A-Za-zŞÇÖĞşçöğ'ʻʼ’‘`´])(?:arcsin|arccos|arctg|sin|cos|ctg|tg|log|ln|lg|lim|const|max|min)(?![A-Za-zŞÇÖĞşçöğ'ʻʼ’‘`´])/g,
  /\b(?:H2O|CO2|O2|N2|H2|Cl2|NaCl|CaCO3|H2SO4|HNO3|HCl|NH3|CH4|C6H12O6)\b/g,
  /\b[a-zA-Z]\([a-zA-Z0-9,+\-*/.;\s]+\)/g,
  /\b[0-9]*[a-zA-Z]+[²³⁴ₙ₁₂₃₄₅₆₇₈₉]+/g,
];

function isUpperChar(ch: string): boolean {
  return ch !== ch.toLowerCase() && ch === ch.toUpperCase();
}

function isWordAllCaps(word: string): boolean {
  const letters = word.replace(/[^A-Za-zŞÇÖĞşçöğ]/g, "");
  return letters.length > 1 && letters === letters.toUpperCase();
}

function normalizeWordApostrophes(s: string): string {
  return s.replace(APOSTROPHE_RE, "'");
}

function isLatinVowel(ch: string | undefined): boolean {
  return Boolean(ch && "aeiouAEIOU".includes(ch));
}

function convertTokenTo2026(token: string): string {
  // Avval yangi 2026 belgilarini saqlagan holda 1995 apostroflarini birlashtiramiz
  const clean = normalizeWordApostrophes(token);
  const allCaps = isWordAllCaps(clean);
  let out = "";
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    const next = clean[i + 1];
    const lower = ch.toLowerCase();
    const nextLower = next?.toLowerCase();

    if (lower === "o" && next === "'") {
      out += isUpperChar(ch) ? "Ö" : "ö";
      i += 2;
      continue;
    }
    if (lower === "g" && next === "'") {
      out += isUpperChar(ch) ? "Ğ" : "ğ";
      i += 2;
      continue;
    }
    if (lower === "s" && nextLower === "h") {
      out += isUpperChar(ch) || (allCaps && isUpperChar(next!)) ? "Ş" : "ş";
      i += 2;
      continue;
    }
    if (lower === "c" && nextLower === "h") {
      out += isUpperChar(ch) || (allCaps && isUpperChar(next!)) ? "Ç" : "ç";
      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function convertTokenToCyrl(token: string): string {
  // Agar kirgan matn 2026 lotinchada bo'lsa ham (ş/ç/ö/ğ), avval 1995 lotin shakliga keltirib olamiz
  const normalized2026 = token
    .replace(/Ş/g, "Sh")
    .replace(/ş/g, "sh")
    .replace(/Ç/g, "Ch")
    .replace(/ç/g, "ch")
    .replace(/Ö/g, "O'")
    .replace(/ö/g, "o'")
    .replace(/Ğ/g, "G'")
    .replace(/ğ/g, "g'");

  const clean = normalizeWordApostrophes(normalized2026);
  const allCaps = isWordAllCaps(clean);
  let out = "";
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    const next = clean[i + 1];
    const third = clean[i + 2];
    const lower = ch.toLowerCase();
    const nextLower = next?.toLowerCase();
    const thirdLower = third?.toLowerCase();

    // s'h (Is'hoq, As'hob, mus'haf) -> сҳ
    if (lower === "s" && next === "'" && thirdLower === "h") {
      out += (isUpperChar(ch) ? "С" : "с") + (isUpperChar(third!) ? "Ҳ" : "ҳ");
      i += 3;
      continue;
    }

    // yo' (yo'l, yo'q, yo'nalish) -> йў
    if (lower === "y" && nextLower === "o" && third === "'") {
      const first = isUpperChar(ch) ? "Й" : "й";
      const second = allCaps || isUpperChar(next!) ? "Ў" : "ў";
      out += first + second;
      i += 3;
      continue;
    }

    // o' -> ў, g' -> ғ
    if (lower === "o" && next === "'") {
      out += isUpperChar(ch) ? "Ў" : "ў";
      i += 2;
      continue;
    }
    if (lower === "g" && next === "'") {
      out += isUpperChar(ch) ? "Ғ" : "ғ";
      i += 2;
      continue;
    }

    // sh -> ш, ch -> ч
    if (lower === "s" && nextLower === "h") {
      out += isUpperChar(ch) ? "Ш" : "ш";
      i += 2;
      continue;
    }
    if (lower === "c" && nextLower === "h") {
      out += isUpperChar(ch) ? "Ч" : "ч";
      i += 2;
      continue;
    }

    // ya -> я, yu -> ю, yo -> ё, ye -> е
    if (lower === "y" && nextLower === "a") {
      out += isUpperChar(ch) ? "Я" : "я";
      i += 2;
      continue;
    }
    if (lower === "y" && nextLower === "u") {
      out += isUpperChar(ch) ? "Ю" : "ю";
      i += 2;
      continue;
    }
    if (lower === "y" && nextLower === "o") {
      out += isUpperChar(ch) ? "Ё" : "ё";
      i += 2;
      continue;
    }
    if (lower === "y" && nextLower === "e") {
      out += isUpperChar(ch) ? "Е" : "е";
      i += 2;
      continue;
    }

    // ts -> ц faqat xalqaro o'zlashmalarda (tsikl, konstitutsiya, reformatsiya, sotsial), ketsa/aytsa esa тс bo'lib qoladi
    if (
      lower === "t" &&
      nextLower === "s" &&
      (i === 0 || (thirdLower === "i" && isLatinVowel(clean[i - 1])))
    ) {
      out += isUpperChar(ch) ? "Ц" : "ц";
      i += 2;
      continue;
    }

    // e -> э (so'z boshida yoki unli/tutuq belgisidan keyin) yoki е
    if (lower === "e") {
      const prev = i > 0 ? clean[i - 1] : undefined;
      const useReversedE = i === 0 || isLatinVowel(prev) || prev === "'";
      out += isUpperChar(ch) ? (useReversedE ? "Э" : "Е") : useReversedE ? "э" : "е";
      i += 1;
      continue;
    }

    // O'rtadagi tutuq belgisi (ta'lim -> таълим, she'r -> шеър, e'lon -> эълон)
    if (ch === "'") {
      if (i > 0 && i < clean.length - 1) {
        out += allCaps ? "Ъ" : "ъ";
      }
      i += 1;
      continue;
    }

    const mapped = CYRILLIC_SINGLE[lower];
    if (mapped) {
      out += isUpperChar(ch) ? mapped.toUpperCase() : mapped;
    } else {
      out += ch;
    }
    i += 1;
  }

  return out;
}

const TOKEN_RE = new RegExp(
  `[A-Za-zŞÇÖĞşçöğ]+(?:${APOSTROPHE_CLASS}[A-Za-zŞÇÖĞşçöğ]+)*${APOSTROPHE_CLASS}?`,
  "g",
);

export function convertUzbekScript(text: string, target: UzbekScript): string {
  if (!text || target === "latn") return text;

  const placeholders: string[] = [];
  let masked = text;

  for (const rx of PROTECTED_PATTERNS) {
    masked = masked.replace(rx, (match) => {
      const id = placeholders.length;
      placeholders.push(match);
      return `\uE000${id}\uE001`;
    });
  }

  // Kirill rejimida matematik tenglamalardagi bitta harfli o'zgaruvchilarni (masalan: x = 5, y = ax + b) himoya qilish
  if (target === "cyrl") {
    masked = masked.replace(
      /(?<=^|[\s(=+\-*/×÷·;,])[a-zA-Z](?=\s*[=<>≤≥+\-*/×÷]|[\s),;]|$)/g,
      (match, offset, full) => {
        const nearby = full.slice(Math.max(0, offset - 2), offset + 3);
        const hasMathContext = /[=<>≤≥+\-*/×÷²³⁴]/.test(nearby);
        if (!hasMathContext) return match;
        const id = placeholders.length;
        placeholders.push(match);
        return `\uE000${id}\uE001`;
      },
    );
  }

  const converted = masked.replace(TOKEN_RE, (rawToken) => {
    // Tashqi tirnoq bo'lib qolgan bo'lsa (masalan 'Alpomish'), oxirgi belgini faqat o'/g' bo'lmasa ajratamiz
    let token = rawToken;
    let trailing = "";
    if (APOSTROPHE_RE.test(token.slice(-1))) {
      APOSTROPHE_RE.lastIndex = 0;
      const beforeLast = token.slice(-2, -1).toLowerCase();
      if (beforeLast !== "o" && beforeLast !== "g") {
        trailing = token.slice(-1);
        token = token.slice(0, -1);
      }
    }
    APOSTROPHE_RE.lastIndex = 0;
    if (!token) return rawToken;

    const res = target === "latn2026" ? convertTokenTo2026(token) : convertTokenToCyrl(token);
    return res + trailing;
  });

  return converted.replace(/\uE000(\d+)\uE001/g, (_, idxStr) => placeholders[Number(idxStr)] ?? "");
}

/**
 * 3 ta o'zbek yozuvini (Lotin 1995, Yangi 2026, Kirill) bitta umumiy solishtirish shakliga keltiradi.
 * Qidiruv va yozma test javoblarini tekshirish uchun ishlatiladi.
 */
export function normalizeUzbekCompare(text: string): string {
  if (!text) return "";
  const lower = text.toLowerCase();

  let ascii = "";
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    if (ch === "ş") ascii += "sh";
    else if (ch === "ç") ascii += "ch";
    else if (ch === "ö") ascii += "o";
    else if (ch === "ğ") ascii += "g";
    else if (CYRILLIC_TO_LATIN[ch] !== undefined) ascii += CYRILLIC_TO_LATIN[ch];
    else ascii += ch;
  }

  return ascii
    .replace(APOSTROPHE_RE, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
