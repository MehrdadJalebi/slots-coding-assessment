import { readFile } from 'node:fs/promises'
import { test as base, expect } from '@playwright/test'

const snapshot = JSON.parse(await readFile(new URL('../fixture.json', import.meta.url), 'utf8'))

export const test = base.extend({
  api: async ({ page }, use) => {
    const api = {
      fails: false,
      requests: 0,
      emit: update => page.evaluate(payload => {
        window.testStream.onmessage({ data: JSON.stringify(payload) })
      }, update),
    }

    await page.route(/\/timeSlots$/, route => {
      api.requests++
      return route.fulfill({
        status: api.fails ? 503 : 200,
        headers: { 'access-control-allow-origin': '*' },
        json: api.fails ? {} : snapshot,
      })
    })
    await page.addInitScript(() => {
      window.EventSource = class {
        static CLOSED = 2
        readyState = 1
        constructor() {
          window.testStream = this
          setTimeout(() => this.onopen?.(), 0)
        }
        close() { this.readyState = 2 }
      }
    })
    await use(api)
  },
  schedule: async ({ page, api }, use) => {
    await page.goto('/')
    await expect(page.locator('.agenda [data-slot-id="1"]')).toBeVisible()
    await expect(page.locator('.connection')).toHaveText('Live')
    await use(api)
  },
})

export async function choose(page, label, option) {
  await page.locator('.v-select').filter({ hasText: label }).locator('.v-field').click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

export function toolbarBounds(page) {
  return page.locator('.schedule-controls').evaluate(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y + scrollY, width, height]
  })
}

export { expect }
