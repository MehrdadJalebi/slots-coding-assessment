import assert from 'node:assert/strict'
import { choose, expect, test, toolbarBounds } from './fixtures.mjs'

test('updates open slot details and jumps to an updated slot on another day', async ({ page, schedule }) => {
  assert.equal(await page.getByRole('img', { name: 'CONROO' }).evaluate(img => img.complete && img.naturalWidth > 0), true)
  assert.equal(await page.locator('.agenda button.slot').count(), 10)
  const firstSlot = page.locator('.agenda [data-slot-id="1"]')
  await expect(firstSlot).toContainText('09:00–10:00')
  await choose(page, 'Time zone', 'UTC')
  await expect(firstSlot).toContainText('08:00–09:00')
  await choose(page, 'Time zone', 'Europe/Berlin')
  await expect(firstSlot).toContainText('09:00–10:00')
  await page.locator('.agenda [data-slot-id="1"]').click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await page.waitForFunction(() => document.activeElement?.id === 'slot-details')
  await schedule.emit({ id: 1, currentCapacity: 21, category: 'yellow' })
  await dialog.locator('.status-badge').filter({ hasText: 'Limited' }).waitFor()
  await dialog.getByText('21', { exact: true }).waitFor()
  await dialog.getByText('29', { exact: true }).waitFor()
  await page.locator('.agenda [data-slot-id="1"] .change-flash').waitFor()
  await schedule.emit({ id: 11, currentCapacity: 20, category: 'red' })
  await page.locator('.latest').getByText(/→ 20 booked/).waitFor()
  assert.equal(await page.locator('.agenda [data-slot-id="11"]').count(), 0)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.getAttribute('data-slot-id') === '1')
  await page.getByRole('button', { name: /View slot/ }).click()
  assert.equal(await page.locator('.agenda [data-slot-id="11"]').evaluate(el => el === document.activeElement), true)
  await page.locator('.agenda [data-slot-id="11"] .jump-flash').waitFor({ state: 'attached' })
})

test('keeps weekly columns and controls aligned when a slot changes', async ({ page, schedule }) => {
  const dayToolbar = await toolbarBounds(page)
  await page.getByRole('button', { name: 'Week', exact: true }).click()
  assert.deepEqual(await toolbarBounds(page), dayToolbar)

  const dayToggle = page.getByRole('button', { name: 'Day', exact: true })
  const weekToggle = page.getByRole('button', { name: 'Week', exact: true })
  const edge = button => button.evaluate(el => getComputedStyle(el).borderInlineEndWidth)
  await dayToggle.hover()
  assert.equal(await edge(dayToggle), '0px')
  await dayToggle.focus()
  assert.equal(await edge(dayToggle), '0px')
  assert.equal(await edge(weekToggle), '0px')

  const columnWidths = () => page.locator('thead th').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect().width))
  const before = await columnWidths()
  const spacing = await page.locator('tbody [data-slot-id="1"]').evaluate(slot => {
    const cell = slot.closest('td').getBoundingClientRect()
    const card = slot.getBoundingClientRect()
    return [card.top - cell.top, cell.bottom - card.bottom, card.left - cell.left]
  })
  assert.ok(spacing.every(distance => distance >= 8), `Weekly cell spacing: ${spacing}`)
  const alignment = await page.locator('.schedule-controls').evaluate(controls => {
    const filter = controls.querySelector('.v-field').getBoundingClientRect()
    const toggle = controls.querySelector('.views').getBoundingClientRect()
    return [filter.height, toggle.height, filter.bottom - toggle.bottom]
  })
  assert.ok(Math.abs(alignment[0] - alignment[1]) <= 1 && Math.abs(alignment[2]) <= 1, `Schedule controls alignment: ${alignment}`)
  await schedule.emit({ id: 1, currentCapacity: 48, category: 'red' })
  await page.locator('tbody [data-slot-id="1"]').getByText('Almost full').waitFor()
  assert.deepEqual(await columnWidths(), before)
})

test('jumps to the slot selected at click time when a concurrent update arrives', async ({ page, schedule }) => {
  await page.getByRole('button', { name: 'Week', exact: true }).click()
  await schedule.emit({ id: 1, currentCapacity: 48, category: 'red' })
  await expect(page.locator('.latest')).toContainText('48 booked')
  // Deliver a second SSE update before Vue completes the click's nextTick.
  await page.getByRole('button', { name: /View slot/ }).evaluate(button => {
    button.click()
    window.testStream.onmessage({ data: JSON.stringify({ id: 12, currentCapacity: 30, category: 'yellow' }) })
  })
  await page.locator('tbody [data-slot-id="1"] .jump-flash').waitFor({ state: 'attached' })
  assert.equal(await page.locator('tbody [data-slot-id="1"]').evaluate(el => el === document.activeElement), true)
  await page.locator('.latest').getByText(/→ 30 booked/).waitFor()
  await page.getByRole('button', { name: /View slot/ }).click()
  assert.equal(await page.locator('tbody [data-slot-id="12"]').evaluate(el => el === document.activeElement), true)
})

test('filters daily slots by category', async ({ page, schedule }) => {
  await schedule.emit({ id: 1, currentCapacity: 48, category: 'red' })
  await choose(page, 'Show', 'Almost full')
  await expect(page.locator('.agenda button.slot')).toHaveCount(1)
  await expect(page.locator('.agenda [data-slot-id="1"]')).toBeVisible()
})
