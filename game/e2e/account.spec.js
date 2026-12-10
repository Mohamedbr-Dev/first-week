import { expect, test } from '@playwright/test'
import { copy } from '../src/content/copy.js'
import { siteCopy } from '../src/site/copy.js'

const t = siteCopy.ar
const PASSWORD = 'long-enough-pw'
const freshEmail = () => `p${Date.now()}${Math.floor(Math.random() * 1e6)}@example.com`
const button = (page, name) => page.getByRole('button', { name, exact: true })

async function signUp(page, email, name = 'سارة') {
  await page.goto('/signup')
  await page.getByLabel(t.email).fill(email)
  await page.getByLabel(t.name).fill(name)
  await page.getByLabel(t.password).fill(PASSWORD)
  await button(page, t.submitSignup).click()
}

async function logIn(page, email, password = PASSWORD) {
  await page.goto('/login')
  await page.getByLabel(t.email).fill(email)
  await page.getByLabel(t.password).fill(password)
  await button(page, t.submitLogin).click()
}

test('إنشاء حساب يفتح اللعبة والاسم ظاهر', async ({ page }) => {
  await signUp(page, freshEmail())
  await expect(page).toHaveURL(/\/play$/)
  await expect(page.getByTestId('account-name')).toHaveText('سارة')
  await expect(page.getByTestId('clock')).toBeVisible()
})

test('البريد نفسه مرتين: رسالة واضحة', async ({ page, browser }) => {
  const email = freshEmail()
  await signUp(page, email)
  await expect(page).toHaveURL(/\/play$/)
  const other = await (await browser.newContext({ locale: 'ar' })).newPage()
  await signUp(other, email.toUpperCase())
  await expect(other.getByText(t.errors.email_taken)).toBeVisible()
})

test('خروج ثم دخول، وكلمة سر خاطئة', async ({ page }) => {
  const email = freshEmail()
  await signUp(page, email)
  await page.getByTestId('account-name').click()
  await button(page, t.signOut).click()
  await expect(page).toHaveURL(/\/$/)
  await logIn(page, email, 'wrong-password')
  await expect(page.getByText(t.errors.bad_credentials)).toBeVisible()
  await logIn(page, email)
  await expect(page).toHaveURL(/\/play$/)
})

test('«ملفي» بعد إنهاء الإثنين يعرض يومًا منتهيًا', async ({ page }) => {
  await signUp(page, freshEmail())
  await expect(page.getByTestId('clock')).toBeVisible()
  await button(page, copy.endDay).click()
  await button(page, copy.yes).click()
  await button(page, copy.nextDayOf(copy.dayNames[1])).click()
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[1])
  await page.getByTestId('account-name').click()
  await expect(page.getByTestId('me-day')).toHaveText(t.dayNames[1])
  await expect(page.getByTestId('me-past-day')).toHaveCount(1)
})

test('«ملفي» دون دخول يذهب إلى صفحة الدخول', async ({ page }) => {
  await page.goto('/me')
  await expect(page).toHaveURL(/\/login$/)
})

test('token مزوّر: خروج هادئ واللعبة تعمل', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem('first-week/token', 'forged.token.value')
    localStorage.setItem('first-week/user', JSON.stringify({ id: 'x', email: 'x@example.com', name: 'مزوّر' }))
  })
  await page.goto('/play')
  await expect(page.getByText(copy.account.logIn)).toBeVisible()
  await expect(page.getByTestId('clock')).toHaveText('09:00')
})

const clock = (page) => page.getByTestId('clock')

test('اللعب على جهاز ثانٍ يكمل من الحساب', async ({ page, browser }) => {
  const email = freshEmail()
  await signUp(page, email)
  await expect(clock(page)).toHaveText('09:00')
  await button(page, copy.ask).click()
  await expect(clock(page)).toHaveText('09:15')
  // Leaving the game sends what is waiting.
  await page.getByRole('link', { name: `${copy.title} · ${copy.account.home}` }).click()

  const other = await (await browser.newContext({ locale: 'ar' })).newPage()
  await other.goto('/play')
  await expect(clock(other)).toHaveText('09:00') // a guest's untouched Monday
  await logIn(other, email)
  await expect(other).toHaveURL(/\/play$/)
  await expect(clock(other)).toHaveText('09:15')
})

test('حفظان مختلفان: اللاعب يختار', async ({ page, browser }) => {
  const email = freshEmail()
  await signUp(page, email)
  await button(page, copy.ask).click()
  await expect(clock(page)).toHaveText('09:15')
  await page.getByRole('link', { name: `${copy.title} · ${copy.account.home}` }).click()

  const other = await (await browser.newContext({ locale: 'ar' })).newPage()
  await other.goto('/play?seed=elsewhere')
  await button(other, copy.run).click()
  await expect(clock(other)).toHaveText('09:05')
  await logIn(other, email)
  await expect(other.getByRole('heading', { name: t.chooseTitle })).toBeVisible()
  await button(other, t.fromAccount(t.dayNames[0])).click()
  await expect(clock(other)).toHaveText('09:15')
  // The device's own week is kept as the backup.
  const backup = await other.evaluate(() => JSON.parse(localStorage.getItem('first-week/backup')))
  expect(backup.seed).toBe('elsewhere')
})

test('السيرفر لا يرد بعد الدخول: تنبيه صغير واللعب مستمر', async ({ page }) => {
  await signUp(page, freshEmail())
  await expect(clock(page)).toHaveText('09:00')
  await page.route('**/api/save', (route) => route.abort())
  await button(page, copy.ask).click()
  await expect(page.getByTestId('not-synced')).toBeVisible({ timeout: 10_000 })
  await button(page, copy.run).click()
  await expect(clock(page)).toHaveText('09:20')
})

test('تبويب قديم لا يمحو تقدّمًا أحدث من جهاز آخر', async ({ page, browser }) => {
  const email = freshEmail()
  await signUp(page, email)
  await button(page, copy.ask).click()
  await expect(clock(page)).toHaveText('09:15')
  await page.getByRole('link', { name: `${copy.title} · ${copy.account.home}` }).click() // this tab stays open on the landing page

  const other = await (await browser.newContext({ locale: 'ar' })).newPage()
  await logIn(other, email)
  await expect(clock(other)).toHaveText('09:15')
  await button(other, copy.run).click()
  await expect(clock(other)).toHaveText('09:20')
  await other.getByRole('link', { name: `${copy.title} · ${copy.account.home}` }).click()
  await expect(other.getByRole('heading', { level: 1 })).toBeVisible()

  // Back in the old tab: its 09:15 must not replace 09:20 without asking.
  await page.getByRole('link', { name: t.tryNow }).first().click()
  await expect(page.getByRole('heading', { name: t.chooseTitle })).toBeVisible({ timeout: 10_000 })
  await button(page, t.fromAccount(t.dayNames[0])).click()
  await expect(clock(page)).toHaveText('09:20')
})
