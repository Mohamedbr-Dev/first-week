import { describe, expect, test } from 'vitest'
import { siteCopy } from '../src/site/copy.js'
import { pickLang } from '../src/site/lang.js'
import { routeOf } from '../src/site/router.jsx'

describe('routeOf', () => {
  test.each([
    ['/', 'landing'],
    ['/play', 'play'],
    ['/play/', 'play'],
    ['/login', 'login'],
    ['/signup', 'signup'],
    ['/me', 'me'],
    ['/nope', 'landing'],
    ['/play/extra', 'landing'],
  ])('%s → %s', (path, route) => expect(routeOf(path)).toBe(route))
})

describe('pickLang', () => {
  test('a stored choice wins', () => expect(pickLang('en', 'ar-TN')).toBe('en'))
  test('an Arabic browser gets Arabic', () => expect(pickLang(null, 'ar-TN')).toBe('ar'))
  test('any other browser gets English', () => expect(pickLang(null, 'fr-FR')).toBe('en'))
  test('a broken stored value is ignored', () => expect(pickLang('xx', 'ar')).toBe('ar'))
  test('no browser language gets Arabic', () => expect(pickLang(null, undefined)).toBe('ar'))
})

test('both languages have the same texts', () => {
  const keys = (copy) => Object.keys(copy).sort()
  expect(keys(siteCopy.en)).toEqual(keys(siteCopy.ar))
  for (const key of keys(siteCopy.ar))
    if (Array.isArray(siteCopy.ar[key])) expect(siteCopy.en[key]).toHaveLength(siteCopy.ar[key].length)
})
