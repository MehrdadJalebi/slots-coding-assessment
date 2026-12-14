import { describe, expect, it } from 'vitest'
import { parseApiOrigin } from '../src/config'

describe('API origin configuration', () => {
  it('uses the challenge origin when the variable is missing', () => {
    expect(parseApiOrigin(undefined)?.origin).toBe('https://timeslot-stream-ha2tva3niq-ey.a.run.app')
  })
  it('accepts custom HTTP and HTTPS origins', () => {
    expect(parseApiOrigin(' http://localhost:3000/ ')?.origin).toBe('http://localhost:3000')
    expect(parseApiOrigin('https://example.com')?.origin).toBe('https://example.com')
  })
  it.each(['invalid', 'ftp://example.com', 'https://example.com/api', 'https://example.com?x=1', 'https://user@example.com'])(
    'rejects invalid origin %s',
    value => expect(parseApiOrigin(value)).toBeNull(),
  )
})
