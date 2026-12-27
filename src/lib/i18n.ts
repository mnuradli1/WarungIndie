export type UiLang = 'id' | 'en';

const LANG_KEY = 'wi_lang_v1';

export function readUiLang(): UiLang {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

export function writeUiLang(lang: UiLang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}
