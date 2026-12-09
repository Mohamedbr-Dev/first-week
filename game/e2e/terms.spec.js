import { expect, test } from '@playwright/test'
import { copy } from '../src/content/copy.js'
import { glossary } from '../src/content/glossary.js'

// Seed "demo" opens on bug-discount; its third hint names `array` and `object`.
test('المصطلحات تظهر بالإنجليزية ومعها شرح عربي', async ({ page }) => {
  await page.goto('/play?seed=demo')
  const ask = page.getByRole('button', { name: copy.ask, exact: true })
  for (let i = 0; i < 3; i++) await ask.click()

  const hints = page.locator('.hints')
  const term = hints.locator('ol code.term', { hasText: /^array$/ })
  await expect(term).toBeVisible()
  await expect(term).toHaveAttribute('lang', 'en')
  await expect(term).toHaveAttribute('dir', 'ltr')
  await expect(hints.locator('ol')).not.toContainText('`')

  const glossaryList = hints.getByRole('list', { name: copy.glossaryTitle })
  await expect(glossaryList.getByText(glossary.array)).toBeVisible()
  await expect(glossaryList.getByText(glossary.object)).toBeVisible()
})
