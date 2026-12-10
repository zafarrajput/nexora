export const SUPPORTED_LOCALES = [
  {
    "code": "en",
    "label": "English (EN)",
    "dir": "ltr"
  },
  {
    "code": "ur",
    "label": "اردو (UR)",
    "dir": "rtl"
  },
  {
    "code": "ar",
    "label": "العربية (AR)",
    "dir": "rtl"
  },
  {
    "code": "hi",
    "label": "हिन्दी (HI)",
    "dir": "ltr"
  },
  {
    "code": "bn",
    "label": "বাংলা (BN)",
    "dir": "ltr"
  },
  {
    "code": "pa",
    "label": "ਪੰਜਾਬੀ (PA)",
    "dir": "ltr"
  },
  {
    "code": "es",
    "label": "Español (ES)",
    "dir": "ltr"
  },
  {
    "code": "fr",
    "label": "Français (FR)",
    "dir": "ltr"
  },
  {
    "code": "de",
    "label": "Deutsch (DE)",
    "dir": "ltr"
  },
  {
    "code": "pt",
    "label": "Português (PT)",
    "dir": "ltr"
  },
  {
    "code": "it",
    "label": "Italiano (IT)",
    "dir": "ltr"
  },
  {
    "code": "nl",
    "label": "Nederlands (NL)",
    "dir": "ltr"
  },
  {
    "code": "ru",
    "label": "Русский (RU)",
    "dir": "ltr"
  },
  {
    "code": "uk",
    "label": "Українська (UK)",
    "dir": "ltr"
  },
  {
    "code": "pl",
    "label": "Polski (PL)",
    "dir": "ltr"
  },
  {
    "code": "tr",
    "label": "Türkçe (TR)",
    "dir": "ltr"
  },
  {
    "code": "fa",
    "label": "فارسی (FA)",
    "dir": "rtl"
  },
  {
    "code": "id",
    "label": "Bahasa Indonesia (ID)",
    "dir": "ltr"
  },
  {
    "code": "ms",
    "label": "Bahasa Melayu (MS)",
    "dir": "ltr"
  },
  {
    "code": "th",
    "label": "ไทย (TH)",
    "dir": "ltr"
  },
  {
    "code": "vi",
    "label": "Tiếng Việt (VI)",
    "dir": "ltr"
  },
  {
    "code": "ja",
    "label": "日本語 (JA)",
    "dir": "ltr"
  },
  {
    "code": "ko",
    "label": "한국어 (KO)",
    "dir": "ltr"
  },
  {
    "code": "zh",
    "label": "简体中文 (ZH)",
    "dir": "ltr"
  },
  {
    "code": "zh-TW",
    "label": "繁體中文 (ZH-TW)",
    "dir": "ltr"
  },
  {
    "code": "sv",
    "label": "Svenska (SV)",
    "dir": "ltr"
  },
  {
    "code": "no",
    "label": "Norsk (NO)",
    "dir": "ltr"
  },
  {
    "code": "da",
    "label": "Dansk (DA)",
    "dir": "ltr"
  },
  {
    "code": "fi",
    "label": "Suomi (FI)",
    "dir": "ltr"
  },
  {
    "code": "el",
    "label": "Ελληνικά (EL)",
    "dir": "ltr"
  },
  {
    "code": "he",
    "label": "עברית (HE)",
    "dir": "rtl"
  },
  {
    "code": "cs",
    "label": "Čeština (CS)",
    "dir": "ltr"
  },
  {
    "code": "ro",
    "label": "Română (RO)",
    "dir": "ltr"
  },
  {
    "code": "hu",
    "label": "Magyar (HU)",
    "dir": "ltr"
  },
  {
    "code": "sw",
    "label": "Kiswahili (SW)",
    "dir": "ltr"
  }
] as const;
export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code'];
export const DEFAULT_LOCALE: LocaleCode = 'en';
