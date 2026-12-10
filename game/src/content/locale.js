// The game's text comes in Arabic and English. Content modules export
// `localized({ ar, en })`, which reads from the active language on every access,
// so the rest of the code keeps using `copy.x` or `stories[id]` as before.

export const LOCALES = ['ar', 'en']
let active = 'ar'

export function setLocale(lang) {
  if (LOCALES.includes(lang)) active = lang
}

export function getLocale() {
  return active
}

export function localized(table) {
  for (const lang of LOCALES) if (!(lang in table)) throw new Error(`missing locale: ${lang}`)
  const pick = () => table[active]
  // The target only fixes the shape (array or object); every read goes to the active table.
  return new Proxy(table.ar, {
    get: (_, key) => pick()[key],
    has: (_, key) => key in pick(),
    ownKeys: () => Reflect.ownKeys(pick()),
    getOwnPropertyDescriptor: (_, key) => {
      const desc = Reflect.getOwnPropertyDescriptor(pick(), key)
      return desc && { ...desc, configurable: key === 'length' && Array.isArray(table.ar) ? false : true }
    },
  })
}
