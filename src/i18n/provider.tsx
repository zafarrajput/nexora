'use client';
import en from './locales/en.json';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_LOCALE, LocaleCode, SUPPORTED_LOCALES } from './config';
import ur from './locales/ur.json';
import ar from './locales/ar.json';
import hi from './locales/hi.json';
import bn from './locales/bn.json';
import pa from './locales/pa.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import pt from './locales/pt.json';
import it from './locales/it.json';
import nl from './locales/nl.json';
import ru from './locales/ru.json';
import uk from './locales/uk.json';
import pl from './locales/pl.json';
import tr from './locales/tr.json';
import fa from './locales/fa.json';
import id from './locales/id.json';
import ms from './locales/ms.json';
import th from './locales/th.json';
import vi from './locales/vi.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import zh from './locales/zh.json';
import zh_TW from './locales/zh-TW.json';
import sv from './locales/sv.json';
import no from './locales/no.json';
import da from './locales/da.json';
import fi from './locales/fi.json';
import el from './locales/el.json';
import he from './locales/he.json';
import cs from './locales/cs.json';
import ro from './locales/ro.json';
import hu from './locales/hu.json';
import sw from './locales/sw.json';

const DICTS: Record<string, Record<string, any>> = {
  'en': en,
  'ur': ur,
  'ar': ar,
  'hi': hi,
  'bn': bn,
  'pa': pa,
  'es': es,
  'fr': fr,
  'de': de,
  'pt': pt,
  'it': it,
  'nl': nl,
  'ru': ru,
  'uk': uk,
  'pl': pl,
  'tr': tr,
  'fa': fa,
  'id': id,
  'ms': ms,
  'th': th,
  'vi': vi,
  'ja': ja,
  'ko': ko,
  'zh': zh,
  'zh-TW': zh_TW,
  'sv': sv,
  'no': no,
  'da': da,
  'fi': fi,
  'el': el,
  'he': he,
  'cs': cs,
  'ro': ro,
  'hu': hu,
  'sw': sw,
};

type I18nCtx = {
  locale: LocaleCode;
  setLocale: (l: LocaleCode) => void;
  t: (key: string, fallback?: string) => string;
  dir: 'ltr' | 'rtl';
};

const Ctx = createContext<I18nCtx>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (k, fb) => fb || (en as Record<string, string>)[k] || k,
  dir: 'ltr',
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('nexora_locale') as LocaleCode | null;
      if (saved && DICTS[saved]) setLocaleState(saved);
    } catch {}
  }, []);

  const meta = SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0];

  useEffect(() => {
    try {
      document.documentElement.lang = locale;
      document.documentElement.dir = meta.dir;
    } catch {}
  }, [locale, meta.dir]);

  const setLocale = (l: LocaleCode) => {
    setLocaleState(l);
    try { window.localStorage.setItem('nexora_locale', l); } catch {}
  };

  const t = (key: string, fallback?: string) => {
    const dict = DICTS[locale] || DICTS.en;
    return (dict && typeof dict[key] === 'string' ? dict[key] : undefined) || (en as Record<string, string>)[key] || fallback || key;
  };

  return <Ctx.Provider value={{ locale, setLocale, t, dir: meta.dir }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
export function LanguageSwitcher({ className = "" }: { className?: string }) { const { locale, setLocale } = useI18n(); return React.createElement("select", { "aria-label": "Language", value: locale, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setLocale(e.target.value as LocaleCode), className: "rounded-xl border border-line bg-panel px-3 py-1.5 text-xs font-medium text-slate-200 outline-none hover:border-accent " + className }, SUPPORTED_LOCALES.map((l) => React.createElement("option", { key: l.code, value: l.code, className: "bg-[#0B0F17] text-slate-200" }, l.label))); }
