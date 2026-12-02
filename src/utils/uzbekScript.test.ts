import test from "node:test";
import assert from "node:assert/strict";
import { convertUzbekScript, normalizeUzbekCompare } from "./uzbekScript.ts";

test("convertUzbekScript handles all required 2026 alphabet letters and examples", () => {
  assert.equal(convertUzbekScript("shahar", "latn2026"), "şahar");
  assert.equal(convertUzbekScript("Shahar", "latn2026"), "Şahar");
  assert.equal(convertUzbekScript("SHAHAR", "latn2026"), "ŞAHAR");

  assert.equal(convertUzbekScript("choy", "latn2026"), "çoy");
  assert.equal(convertUzbekScript("Choy", "latn2026"), "Çoy");

  assert.equal(convertUzbekScript("O‘zbekiston", "latn2026"), "Özbekiston");
  assert.equal(convertUzbekScript("O'zbekiston", "latn2026"), "Özbekiston");
  assert.equal(convertUzbekScript("o‘quvchi", "latn2026"), "öquvçi");

  assert.equal(convertUzbekScript("g‘alaba", "latn2026"), "ğalaba");
  assert.equal(convertUzbekScript("G'alaba", "latn2026"), "Ğalaba");

  // Keeps glottal apostrophes (tutuq belgisi) untouched in 2026
  assert.equal(convertUzbekScript("ta'lim va ma'naviyat", "latn2026"), "ta'lim va ma'naviyat");
  // Does not turn Is'hoq into Işoq
  assert.equal(convertUzbekScript("Is'hoq", "latn2026"), "Is'hoq");
});

test("convertUzbekScript converts accurately to Cyrillic", () => {
  assert.equal(convertUzbekScript("shahar", "cyrl"), "шаҳар");
  assert.equal(convertUzbekScript("choy", "cyrl"), "чой");
  assert.equal(convertUzbekScript("O‘zbekiston", "cyrl"), "Ўзбекистон");
  assert.equal(convertUzbekScript("g‘alaba", "cyrl"), "ғалаба");

  // yo'l vs yomg'ir, e vs э, ye vs е, tutuq belgisi, s'h
  assert.equal(convertUzbekScript("yo'l va yo'q", "cyrl"), "йўл ва йўқ");
  assert.equal(convertUzbekScript("yomg'ir", "cyrl"), "ёмғир");
  assert.equal(convertUzbekScript("erkin va e'lon", "cyrl"), "эркин ва эълон");
  assert.equal(convertUzbekScript("yer va yetti", "cyrl"), "ер ва етти");
  assert.equal(convertUzbekScript("ta'lim va she'r", "cyrl"), "таълим ва шеър");
  assert.equal(convertUzbekScript("Is'hoq", "cyrl"), "Исҳоқ");
  assert.equal(convertUzbekScript("Konstitutsiya va ketsa", "cyrl"), "Конституция ва кетса");
});

test("convertUzbekScript preserves technical tokens, formulas, brands, and URLs", () => {
  assert.equal(
    convertUzbekScript("Audio Darsliklar 2026 PDF va AI TTS MP3 YouTube", "cyrl"),
    "Audio Darsliklar 2026 PDF ва AI TTS MP3 YouTube",
  );
  assert.equal(
    convertUzbekScript("Suv formulasi H2O va f(x) = x² + 2x", "cyrl"),
    "Сув формуласи H2O ва f(x) = x² + 2x",
  );
  assert.equal(
    convertUzbekScript("https://example.com/shahar?q=choy", "latn2026"),
    "https://example.com/shahar?q=choy",
  );
});

test("normalizeUzbekCompare equates Lotin 1995, Yangi 2026, and Kirill spellings", () => {
  assert.equal(normalizeUzbekCompare("O‘zbekiston"), normalizeUzbekCompare("Özbekiston"));
  assert.equal(normalizeUzbekCompare("Özbekiston"), normalizeUzbekCompare("Ўзбекистон"));

  assert.equal(normalizeUzbekCompare("shahar"), normalizeUzbekCompare("şahar"));
  assert.equal(normalizeUzbekCompare("şahar"), normalizeUzbekCompare("шаҳар"));

  assert.equal(normalizeUzbekCompare("choy"), normalizeUzbekCompare("çoy"));
  assert.equal(normalizeUzbekCompare("çoy"), normalizeUzbekCompare("чой"));

  assert.equal(normalizeUzbekCompare("g'alaba"), normalizeUzbekCompare("ğalaba"));
  assert.equal(normalizeUzbekCompare("ğalaba"), normalizeUzbekCompare("ғалаба"));

  assert.equal(normalizeUzbekCompare("Qoʻngʻirot"), normalizeUzbekCompare("Qöngʻirot"));
  assert.equal(normalizeUzbekCompare("Qo'ng'irot"), normalizeUzbekCompare("Қўнғирот"));
});
