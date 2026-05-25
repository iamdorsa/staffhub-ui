import fa from "./fa";

type Translations = typeof fa;

const translations: Record<string, Translations> = { fa };

let currentLang = "fa";

export function setLanguage(lang: string) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
}

export function t(path: string, params?: Record<string, string | number>): string {
  const keys = path.split(".");
  let result: unknown = translations[currentLang];
  for (const key of keys) {
    if (result && typeof result === "object") {
      result = (result as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  if (typeof result !== "string") return path;
  if (!params) return result;
  return result.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`));
}

export function getCurrentLang() {
  return currentLang;
}
