/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import {
  convertUzbekScript,
  type AppLocale,
  type UzbekScript,
} from "../utils/uzbekScript";

export type SiteLanguage = "uz" | "ru";
export type { UzbekScript, AppLocale };

interface Translations {
  [key: string]: {
    uz: string;
    ru: string;
  };
}

export const UI_STRINGS: Translations = {
  // Navigation
  navHome: { uz: "Asosiy", ru: "Главная" },
  navLibrary: { uz: "Kutubxona", ru: "Библиотека" },
  navAiChat: { uz: "AI Ustoz", ru: "ИИ Учитель" },
  navTests: { uz: "Test va O'yinlar", ru: "Тесты и игры" },
  navTts: { uz: "Audio Yaratish (TTS)", ru: "Создать Аудио (TTS)" },
  navProfile: { uz: "Profil", ru: "Профиль" },
  navAbout: { uz: "Loyiha", ru: "О проекте" },
  navContact: { uz: "Aloqa", ru: "Контакты" },
  navTelegram: { uz: "Telegram", ru: "Telegram" },
  navTelegramChannel: { uz: "Telegram Kanal", ru: "Telegram канал" },

  // Hero
  heroBadge: {
    uz: "Rasmiy Ta'lim Resursi 2026",
    ru: "Официальный образовательный ресурс 2026",
  },
  heroTitle1: { uz: "Maktab", ru: "Школьные" },
  heroTitle2: { uz: "Darsliklari", ru: "Учебники" },
  heroTitle3: { uz: "Audio va PDF", ru: "Аудио и PDF" },
  heroSubtitle: {
    uz: "1–11-sinf maktab darsliklarining rasmiy PDF nusxalari va adabiyot darslarining sifatli audio versiyalari. Innovatsion ta'lim platformasi orqali bilimlaringizni yanada boyiting.",
    ru: "Официальные PDF-копии школьных учебников 1–11 классов и качественные аудиоверсии уроков литературы. Обогащайте свои знания через инновационную образовательную платформу.",
  },
  heroCtaBrowse: { uz: "Darsliklarni ko'rish", ru: "Смотреть учебники" },
  heroCtaYoutube: { uz: "YouTube Kanalimiz", ru: "Наш YouTube канал" },
  heroStatBooks: { uz: "Darsliklar (1-11)", ru: "Учебники (1-11)" },
  heroStatDesc: {
    uz: "Barcha darsliklar rasmiy o'quv dasturlari va yangi nashrlar asosida jamlangan.",
    ru: "Все учебники собраны на основе официальных учебных программ и новых изданий.",
  },
  heroStatFree: { uz: "Mutlaqo Bepul", ru: "Абсолютно бесплатно" },
  heroStatFreeDesc: {
    uz: "Hech qanday to'lov yoki ro'yxatdan o'tish talab etilmaydi.",
    ru: "Никаких оплат и обязательной регистрации не требуется.",
  },

  // Textbook Section
  sectionBadge: {
    uz: "1-11 Sinf Barcha Darsliklari & Audio Versiyalar",
    ru: "Все учебники 1-11 классов и аудиоверсии",
  },
  sectionTitle1: { uz: "Maktab", ru: "Школьные" },
  sectionTitle2: { uz: "Darsliklari", ru: "Учебники" },
  sectionTitle3: { uz: "va Audio", ru: "и Аудио" },
  sectionSubtitle: {
    uz: "1-sinfdan 11-sinfgacha barcha fanlarning rasmiy PDF darsliklari, mashq daftarlari va 8–9-sinf O'zbek adabiyoti audio darslari.",
    ru: "Официальные PDF-учебники всех предметов с 1 по 11 класс, рабочие тетради и аудиоуроки узбекской литературы 8–9 классов.",
  },
  searchPlaceholder: {
    uz: "Fan nomi, sinf yoki kitob...",
    ru: "Название предмета, класс или книга...",
  },
  viewCurated: { uz: "Adabiyot & Audio To'plam", ru: "Литература и Аудио" },
  viewCatalog: { uz: "To'liq Fanlar Katalogi", ru: "Полный каталог предметов" },
  allGradesBtn: { uz: "Barcha sinflar (1-11)", ru: "Все классы (1-11)" },
  gradeSuffix: { uz: "-sinf", ru: " класс" },
  gradeYou: { uz: "Siz", ru: "Вы" },
  allCategories: { uz: "Barcha yo'nalishlar", ru: "Все направления" },
  allLangs: { uz: "Barchasi", ru: "Все языки" },
  langUz: { uz: "🇺🇿 O'zbekcha", ru: "🇺🇿 Узбекский" },
  langRu: { uz: "🇷🇺 Русский", ru: "🇷🇺 Русский" },

  // Student Notice
  studentNoticeWithGrade: {
    uz: "Sizning sinfingiz:",
    ru: "Ваш класс:",
  },
  studentNoticeForYou: {
    uz: "siz uchun darsliklar ro'yxatda birinchi bo'lib turibdi.",
    ru: "учебники вашего класса отображаются в начале списка.",
  },
  studentNoticePrompt: {
    uz: "O'quvchi profilida o'z sinfingizni (1–11) tanlang va kerakli darsliklarni qulay saqlab boring.",
    ru: "Выберите свой класс (1–11) в профиле ученика для удобного доступа к нужным учебникам.",
  },
  btnSelectGrade: { uz: "Sinfni Tanlash (1-11)", ru: "Выбрать класс (1-11)" },
  btnViewProfile: { uz: "Profilni Ko'rish", ru: "Открыть профиль" },
  yourGradeBadge: { uz: "Sizning Sinfingiz", ru: "Ваш класс" },
  selectedBadge: { uz: "Tanlangan", ru: "Выбран" },
  setAsMyGrade: { uz: "Mening sinfim qilib belgilash", ru: "Выбрать как мой класс" },

  // Favorites & Bookmarks
  myFavorites: { uz: "Mening Sevimlilarim", ru: "Моё Избранное" },
  favoritesSubtitle: {
    uz: "Tezkor kirish uchun saqlangan PDF darsliklar va audio pleylistlar",
    ru: "Сохранённые PDF-учебники и аудио плейлисты для быстрого доступа",
  },
  favoritesCount: { uz: "ta saqlangan havola", ru: "сохранённых ссылок" },
  tabAll: { uz: "Barchasi", ru: "Все" },
  tabPdf: { uz: "Faqat PDF Darsliklar", ru: "Только PDF" },
  tabAudio: { uz: "Faqat Audio Pleylistlar", ru: "Только Аудио" },
  noFavoritesTitle: { uz: "Hali hech qanday havola saqlanmagan", ru: "Пока нет сохранённых ссылок" },
  noFavoritesDesc: {
    uz: "Darsliklar va audiolarni belgilab, o'zingizga kerakli barcha havolalarni bir joyda to'plashingiz mumkin.",
    ru: "Сохраняйте нужные PDF-учебники и аудиоматериалы с помощью кнопки закладки для мгновенного доступа.",
  },
  browseBooksBtn: { uz: "Darsliklarni tanlash", ru: "Выбрать учебники" },
  clearAllFavorites: { uz: "Barchasini tozalash", ru: "Очистить всё" },
  confirmClearFavorites: {
    uz: "Barcha saqlangan havolalarni o'chirishni xohlaysizmi?",
    ru: "Вы уверены, что хотите удалить все сохранённые ссылки?",
  },
  removeFromFavorites: { uz: "Sevimlilardan o'chirish", ru: "Удалить из избранного" },
  addToFavorites: { uz: "Sevimlilarga qo'shish", ru: "В избранное" },
  openPdfAction: { uz: "PDF Ochish", ru: "Открыть PDF" },
  listenAudioAction: { uz: "Audioni Tinglash", ru: "Слушать аудио" },
  copyFavoriteLink: { uz: "Havolani nusxalash", ru: "Скопировать ссылку" },
  copiedNotification: { uz: "Havola nusxalandi!", ru: "Ссылка скопирована!" },
  quickAccessTag: { uz: "Tezkor Kirish", ru: "Быстрый Доступ" },

  // Book action buttons
  btnPdfBook: { uz: "PDF Darslik", ru: "PDF Учебник" },
  btnAudioListen: { uz: "Audio Tinglash", ru: "Слушать аудио" },
  btnAudioPending: { uz: "Tayyorlanmoqda", ru: "В разработке" },
  downloadOpen: { uz: "Yuklab olish ochiq", ru: "Доступно скачивание" },
  materialsAvailable: { uz: "ta material mavjud", ru: "материалов доступно" },
  editionsCount: { uz: "ta nashr varianti", ru: "варианта издания" },
  audioAvailableTag: { uz: "Audio Bor", ru: "Есть аудио" },
  bookmarkAdd: { uz: "Xatcho'pga qo'shish", ru: "В закладки" },
  bookmarkRemove: { uz: "Xatcho'pdan o'chirish", ru: "Удалить из закладок" },
  emptyTitle: { uz: "Darslik topilmadi", ru: "Учебник не найден" },
  emptyDesc: {
    uz: "Qidiruv so'zini o'zgartiring yoki filtrlarni tozalang.",
    ru: "Измените поисковый запрос или сбросьте фильтры.",
  },
  btnClearFilters: { uz: "Filtrlarni Tozalash", ru: "Сбросить фильтры" },

  // Features
  featFreeTitle: { uz: "100% Bepul Ta'lim", ru: "100% Бесплатное образование" },
  featFreeDesc: {
    uz: "O'zbekiston maktablarining barcha o'quvchilari uchun bepul va ochiq darsliklar platformasi.",
    ru: "Бесплатная и открытая платформа учебников для всех школьников Узбекистана.",
  },
  featAudioTitle: { uz: "Audio Darslar (TTS)", ru: "Аудиоуроки (TTS)" },
  featAudioDesc: {
    uz: "Adabiyot darslarini tinglab o'rganish uchun YouTube'dagi qulay audio pleylistlar.",
    ru: "Удобные аудио плейлисты на YouTube для изучения литературы на слух.",
  },
  featOfficialTitle: { uz: "Rasmiy Dastur", ru: "Официальная программа" },
  featOfficialDesc: {
    uz: "Vazirlik tomonidan tasdiqlangan rasmiy darsliklar va yangi nashr nusxalari.",
    ru: "Официальные учебники и новые издания, утвержденные министерством.",
  },

  // About Page
  aboutHistoryBadge: { uz: "Loyiha tarixi", ru: "История проекта" },
  aboutTitle: { uz: "Bilim hamma uchun", ru: "Знания доступны" },
  aboutFree: { uz: "bepul", ru: "бесплатно" },
  aboutDesc: {
    uz: "Audio Darsliklar 2026 loyihasi O'zbekistonning barcha o'quvchilari (1-11 sinf) uchun darsliklarni PDF va sifatli audio formatda bepul taqdim etishni maqsad qilgan.",
    ru: "Проект «Audio Darsliklar 2026» создан для бесплатного предоставления школьных учебников 1–11 классов в формате PDF и качественного аудио.",
  },
  aboutAuthorTitle: { uz: "Loyiha yaratuvchisi", ru: "Создатель проекта" },
  aboutAuthorName: { uz: "Toshov Ozodbek", ru: "Тошов Озодбек" },
  aboutValuesTitle: { uz: "Qadriyatlarimiz", ru: "Наши ценности" },
  aboutSupportTitle: { uz: "Loyihani qo'llab-quvvatlang", ru: "Поддержите проект" },
  aboutSupportDesc: {
    uz: "Agar sizda foydali darsliklar yoki takliflar bo'lsa, biz bilan bog'laning. Birgalikda ta'lim sifatini oshiramiz!",
    ru: "Если у вас есть полезные учебники или предложения, свяжитесь с нами. Вместе мы улучшаем качество образования!",
  },

  // Contact Page
  contactTitle: { uz: "Biz bilan bog'laning", ru: "Свяжитесь с нами" },
  contactSubtitle: {
    uz: "Savollar, takliflar yoki yangi darsliklar bo'yicha biz bilan bemalol aloqaga chiqing.",
    ru: "По вопросам, предложениям или добавлению новых учебников связывайтесь с нами.",
  },
  contactAuthorCard: { uz: "Loyiha Muallifi", ru: "Автор проекта" },
  contactOfficialEmail: { uz: "Rasmiy pochta", ru: "Официальная почта" },
  contactPersonalEmail: { uz: "Shaxsiy pochta", ru: "Личная почта" },

  // Footer
  footerMission: {
    uz: "O'zbekiston maktablarining 1-11 sinf o'quvchilari uchun sifatli darsliklarni bepul yetkazib berish innovatsion loyihasi.",
    ru: "Инновационный проект бесплатной доставки качественных учебников для учащихся 1–11 классов школ Узбекистана.",
  },
  footerPhilosophy: {
    uz: "\"Bilim — bu insonning eng katta boyligi. Uni ulashish esa baxtdir.\"",
    ru: "«Знание — величайшее богатство человека. А делиться им — истинное счастье.»",
  },
  footerCopyright: {
    uz: "Hamma resurslar foydalanish uchun ochiq.",
    ru: "Все ресурсы открыты для бесплатного использования.",
  },
};

const LANG_KEY = "audio_darsliklar_lang";
const SCRIPT_KEY = "audio_darsliklar_uz_script";
const IGNORED_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "NOSCRIPT", "TEXTAREA"]);
const ATTR_KEYS = ["placeholder", "title", "aria-label"] as const;

interface LanguageContextType {
  language: SiteLanguage;
  uzScript: UzbekScript;
  locale: AppLocale;
  setLanguage: (lang: SiteLanguage) => void;
  setUzScript: (script: UzbekScript) => void;
  setLocale: (locale: AppLocale) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  tx: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function isIgnoredElement(el: Element | null): boolean {
  let curr: Element | null = el;
  while (curr) {
    if (IGNORED_TAGS.has(curr.tagName)) return true;
    if (curr.hasAttribute("data-script-ignore")) return true;
    if (curr.getAttribute("contenteditable") === "true") return true;
    curr = curr.parentElement;
  }
  return false;
}

function readStoredScript(): UzbekScript {
  try {
    const val = localStorage.getItem(SCRIPT_KEY);
    if (val === "latn2026" || val === "cyrl") return val;
  } catch {
    // ignore
  }
  return "latn";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SiteLanguage>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "uz";
    } catch {
      return "uz";
    }
  });

  const [uzScript, setUzScriptState] = useState<UzbekScript>(readStoredScript);

  const setLanguage = useCallback((lang: SiteLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  const setUzScript = useCallback(
    (script: UzbekScript) => {
      setUzScriptState(script);
      setLanguageState("uz");
      try {
        localStorage.setItem(LANG_KEY, "uz");
        localStorage.setItem(SCRIPT_KEY, script);
      } catch {
        // ignore
      }
    },
    [],
  );

  const locale: AppLocale =
    language === "ru"
      ? "ru"
      : uzScript === "latn2026"
        ? "uz-2026"
        : uzScript === "cyrl"
          ? "uz-cyrl"
          : "uz-latn";

  const setLocale = useCallback(
    (next: AppLocale) => {
      if (next === "ru") {
        setLanguage("ru");
      } else if (next === "uz-2026") {
        setUzScript("latn2026");
      } else if (next === "uz-cyrl") {
        setUzScript("cyrl");
      } else {
        setUzScript("latn");
      }
    },
    [setLanguage, setUzScript],
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "uz" ? "ru" : "uz");
  }, [language, setLanguage]);

  const tx = useCallback(
    (text: string): string => {
      if (language !== "uz" || uzScript === "latn") return text;
      return convertUzbekScript(text, uzScript);
    },
    [language, uzScript],
  );

  const t = useCallback(
    (key: string): string => {
      if (UI_STRINGS[key]) {
        const raw = UI_STRINGS[key][language] || UI_STRINGS[key]["uz"];
        return language === "uz" ? convertUzbekScript(raw, uzScript) : raw;
      }
      return key;
    },
    [language, uzScript],
  );

  // Sayt bo'ylab barcha o'zbekcha matnlarni (JSX, JSON savollar, kartochkalar, attributlar) tanlangan yozuvda ko'rsatish
  useEffect(() => {
    const htmlLang = language === "ru" ? "ru" : uzScript === "cyrl" ? "uz-Cyrl" : "uz";
    document.documentElement.lang = htmlLang;
    document.documentElement.dataset.uzScript = uzScript;

    if (typeof document === "undefined" || !document.body) return;

    const rawTextMap = new WeakMap<Text, string>();
    const writtenTextMap = new WeakMap<Text, string>();
    const rawAttrMap = new WeakMap<Element, Partial<Record<(typeof ATTR_KEYS)[number], string>>>();
    const writtenAttrMap = new WeakMap<Element, Partial<Record<(typeof ATTR_KEYS)[number], string>>>();

    const transformStr = (s: string): string => {
      if (language !== "uz" || uzScript === "latn") return s;
      return convertUzbekScript(s, uzScript);
    };

    const syncTextNode = (node: Text) => {
      if (isIgnoredElement(node.parentElement)) return;
      const current = node.nodeValue ?? "";
      if (!current.trim()) return;

      const lastWritten = writtenTextMap.get(node);
      let raw = rawTextMap.get(node);
      if (raw === undefined || (lastWritten !== undefined && current !== lastWritten)) {
        raw = current;
        rawTextMap.set(node, raw);
      }

      const targetVal = transformStr(raw);
      if (targetVal !== current) {
        writtenTextMap.set(node, targetVal);
        node.nodeValue = targetVal;
      } else {
        writtenTextMap.set(node, current);
      }
    };

    const syncElementAttrs = (el: Element) => {
      if (isIgnoredElement(el)) return;
      for (const attr of ATTR_KEYS) {
        const current = el.getAttribute(attr);
        if (current === null || !current.trim()) continue;

        let rawObj = rawAttrMap.get(el);
        let writtenObj = writtenAttrMap.get(el);
        if (!rawObj) {
          rawObj = {};
          rawAttrMap.set(el, rawObj);
        }
        if (!writtenObj) {
          writtenObj = {};
          writtenAttrMap.set(el, writtenObj);
        }

        if (rawObj[attr] === undefined || (writtenObj[attr] !== undefined && current !== writtenObj[attr])) {
          rawObj[attr] = current;
        }

        const targetVal = transformStr(rawObj[attr]!);
        if (targetVal !== current) {
          writtenObj[attr] = targetVal;
          el.setAttribute(attr, targetVal);
        } else {
          writtenObj[attr] = current;
        }
      }
    };

    const processSubtree = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        syncTextNode(root as Text);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const rootEl = root as Element;
      if (isIgnoredElement(rootEl)) return;

      syncElementAttrs(rootEl);

      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node: Node | null = walker.nextNode();
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) {
          syncTextNode(node as Text);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          syncElementAttrs(node as Element);
        }
        node = walker.nextNode();
      }
    };

    let applying = false;
    const observer = new MutationObserver((mutations) => {
      if (applying) return;
      if (language !== "uz" || uzScript === "latn") return;

      applying = true;
      try {
        for (const m of mutations) {
          if (m.type === "characterData" && m.target.nodeType === Node.TEXT_NODE) {
            syncTextNode(m.target as Text);
          } else if (m.type === "attributes" && m.target.nodeType === Node.ELEMENT_NODE) {
            syncElementAttrs(m.target as Element);
          } else if (m.type === "childList") {
            m.addedNodes.forEach((n) => processSubtree(n));
          }
        }
      } finally {
        applying = false;
      }
    });

    // Dastlabki sahifani sinxronlaymiz
    applying = true;
    try {
      processSubtree(document.body);
    } finally {
      applying = false;
    }

    if (language === "uz" && uzScript !== "latn") {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...ATTR_KEYS],
      });
    }

    return () => {
      observer.disconnect();
      // Oldingi effekt tozalanganda asl matnlarga qaytaramiz, toki keyingi rejim toza matn bilan ishlasin
      if (language === "uz" && uzScript !== "latn" && document.body) {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node) {
          if (node.nodeType === Node.TEXT_NODE) {
            const tNode = node as Text;
            const raw = rawTextMap.get(tNode);
            const written = writtenTextMap.get(tNode);
            if (raw !== undefined && tNode.nodeValue === written) {
              tNode.nodeValue = raw;
            }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as Element;
            const rawObj = rawAttrMap.get(el);
            const writtenObj = writtenAttrMap.get(el);
            if (rawObj && writtenObj) {
              for (const attr of ATTR_KEYS) {
                const rawV = rawObj[attr];
                const writtenV = writtenObj[attr];
                if (rawV !== undefined && el.getAttribute(attr) === writtenV) {
                  el.setAttribute(attr, rawV);
                }
              }
            }
          }
          node = walker.nextNode();
        }
      }
    };
  }, [language, uzScript]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        uzScript,
        locale,
        setLanguage,
        setUzScript,
        setLocale,
        toggleLanguage,
        t,
        tx,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
