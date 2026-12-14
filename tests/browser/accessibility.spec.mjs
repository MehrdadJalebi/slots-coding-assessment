import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { choose, expect, test, toolbarBounds } from './fixtures.mjs'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

async function scanAccessibility(page, state) {
  await page.addScriptTag({ path: axePath })
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })
    return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))
  })
  assert.deepEqual(violations, [], `axe violations in ${state}`)
}

test.beforeEach(async ({ schedule }) => {
  expect(schedule.requests).toBe(1)
})

test('announces selection and the first live update with accessible keyboard controls', async ({ page, schedule }) => {
  await scanAccessibility(page, 'day view')
  const days = page.locator('.desktop-days button')
  assert.equal(await days.count(), 5)
  assert.equal(await days.first().getAttribute('aria-pressed'), 'true')
  await days.first().focus()
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => document.activeElement === document.querySelectorAll('.desktop-days button')[1])
  await page.keyboard.press('Enter')
  assert.equal(await days.nth(1).getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Space')
  assert.equal(await days.first().getAttribute('aria-pressed'), 'true')
  const liveRegion = page.locator('.sr-only[aria-live="polite"]')
  assert.equal(await liveRegion.textContent(), '')
  await schedule.emit({ id: 1, currentCapacity: 21, category: 'yellow' })
  await expect(liveRegion).toContainText('21/50 booked')
})

test('passes axe with the slot details dialog open', async ({ page }) => {
  await page.locator('.agenda [data-slot-id="1"]').click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await page.waitForFunction(() => document.activeElement?.id === 'slot-details')
  await scanAccessibility(page, 'slot details dialog')
})

test('passes axe while reconnecting', async ({ page }) => {
  await page.evaluate(() => window.testStream.onerror())
  await page.getByRole('status').filter({ hasText: 'Reconnecting' }).waitFor()
  await scanAccessibility(page, 'reconnecting stream')
})

test('fits narrow viewports and restores focus after closing mobile slot details', async ({ page }) => {
  await choose(page, 'Language', 'Deutsch')
  await page.getByRole('heading', { name: 'Kapazität der Terminal-Zeitfenster' }).waitFor()
  await page.locator('.v-select__content').waitFor({ state: 'hidden' })
  for (const width of [320, 390, 768, 900]) {
    await page.setViewportSize({ width, height: 760 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}px`)
  }
  await page.setViewportSize({ width: 360, height: 760 })
  const mobileToolbar = await toolbarBounds(page)
  await page.getByRole('button', { name: 'Woche', exact: true }).click()
  assert.deepEqual(await toolbarBounds(page), mobileToolbar)
  await page.getByRole('button', { name: 'Tag', exact: true }).click()
  await page.setViewportSize({ width: 320, height: 420 })
  const mobileSlot = page.locator('.agenda [data-slot-id="1"]')
  await mobileSlot.click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  const closeIcon = dialog.getByRole('button', { name: 'Details schließen' })
  assert.equal(await closeIcon.locator('svg').count(), 1)
  const panelBounds = await dialog.locator('.slot-dialog').boundingBox()
  assert.ok(panelBounds && panelBounds.x >= 8 && panelBounds.x + panelBounds.width <= 312)
  assert.ok(panelBounds.y >= 8 && panelBounds.y + panelBounds.height <= 412)
  await closeIcon.click()
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.getAttribute('data-slot-id') === '1')
  await page.setViewportSize({ width: 360, height: 760 })
  await page.getByRole('button', { name: 'Nächster Tag' }).click()
  await page.locator('#schedule-heading').filter({ hasText: /3.*Dez/ }).waitFor()
})
