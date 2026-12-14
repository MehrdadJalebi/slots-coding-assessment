import assert from 'node:assert/strict'
import { expect, test } from './fixtures.mjs'

test('reconnects without reloading the snapshot or losing observed capacity', async ({ page, schedule }) => {
  await schedule.emit({ id: 1, currentCapacity: 20, category: 'red' })
  const slot = page.locator('.agenda [data-slot-id="1"]')
  await expect(slot.locator('.row-booked')).toContainText('20/50')
  await expect(page.getByText('The displayed values may be out of date.')).toBeHidden()
  await page.evaluate(() => window.testStream.onerror())
  await page.getByRole('status').filter({ hasText: 'Reconnecting' }).waitFor()
  await page.evaluate(() => window.testStream.onopen())
  await page.getByText('The displayed values may be out of date.').waitFor()
  assert.equal(schedule.requests, 1)
  assert.equal(await page.getByRole('button', { name: 'Refresh' }).count(), 0)
  await page.evaluate(() => {
    window.testStream.readyState = 2
    window.testStream.onerror()
  })
  await page.getByRole('button', { name: 'Reconnect live stream' }).click()
  await page.getByRole('status').filter({ hasText: 'Live' }).waitFor()
  assert.equal(schedule.requests, 1)
  await expect(slot.locator('.row-booked')).toContainText('20/50')
  await expect(page.getByText('The displayed values may be out of date.')).toBeVisible()
})

test('retries a failed initial snapshot', async ({ page, api }) => {
  api.fails = true
  await page.goto('/')
  await page.getByRole('alert').filter({ hasText: 'Could not load the schedule.' }).waitFor()
  api.fails = false
  await page.getByRole('button', { name: 'Retry initial load' }).click()
  await page.locator('.agenda [data-slot-id="1"]').waitFor()
  assert.equal(api.requests, 2)
})

test('explains unapplied updates while the connection stays live', async ({ page, schedule }) => {
  await schedule.emit({ id: 1, currentCapacity: 51, category: 'red' })
  await expect(page.getByText('The displayed values may be out of date.')).toBeVisible()
  await expect(page.getByText('Some live updates could not be applied.')).toBeVisible()
  await expect(page.getByText('Changes missed while disconnected may still be missing.')).toBeHidden()
  await expect(page.locator('.connection')).toHaveText('Live')

  await schedule.emit({ id: 1, currentCapacity: 21, category: 'yellow' })
  await expect(page.locator('.agenda [data-slot-id="1"] .row-booked')).toContainText('21/50')
  await expect(page.getByText('Some live updates could not be applied.')).toBeVisible()
})
