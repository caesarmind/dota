// The language of the interface. English stands where it is shown and is also the key: tr`Stop`, tr`Respawn in ${n}`.
// The other languages are tables in lang/. Names from Dota and everything that is spoken stay English.
import es from './lang/es.js';
import ru from './lang/ru.js';

export const LANGUAGES = { en: 'English', es: 'Español', ru: 'Русский' };
const KEY = 'lancients.lang';

const chosen = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // private browsing
  }
};
/** What the player has chosen, otherwise the first language of the browser that is in the list. */
export const LANG = [chosen(), ...(globalThis.document ? navigator.languages : [])].map((l) => String(l).slice(0, 2)).find((l) => l in LANGUAGES) ?? 'en';

/** The page is built in one language, so for another one it loads again. The server keeps seat and hero meanwhile. */
export function setLang(id) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // private browsing: the language stays as it is
  }
  location.reload();
}

/** Texts of the server come with names and numbers in them already. These are the keys they were made from. */
export const FORMS = [
  '{0} left. A bot takes over {1}.', '{0} is back.', '{0} takes control of {1}.', '{0} is reserved for {1} for another minute.',
  '{0} picked up a {1} rune', "{0}'s courier", 'Tier {0} Tower',
];
const forms = FORMS.map((key) => [key, new RegExp(`^${key.replaceAll('.', '\\.').replace(/\{\d\}/g, '(.+)')}$`)]);
const words = new Map(Object.entries({ es, ru }[LANG] ?? {}));

/** tr`Respawn in ${n}` or tr(text): the text in the language of the player, or in English if nobody has translated it. */
export function tr(text, ...values) {
  let key = typeof text === 'string' ? text : text.reduce((s, part, i) => `${s}{${i - 1}}${part}`);
  if (key === text && !words.has(key)) {
    for (const [form, like] of forms) {
      const found = like.exec(text);
      if (found) [key, values] = [form, found.slice(1).map((v) => tr(v))];
    }
  }
  return (words.get(key) ?? key).replace(/\{(\d)\}/g, (gap, i) => values[i] ?? gap);
}
