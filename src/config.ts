const defaultApiOrigin = 'https://timeslot-stream-ha2tva3niq-ey.a.run.app'

export function parseApiOrigin(value: string | undefined): URL | null {
  try {
    const url = new URL(value?.trim() || defaultApiOrigin)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password
      || url.pathname !== '/' || url.search || url.hash) return null
    return url
  } catch {
    return null
  }
}

export const apiOrigin = parseApiOrigin(import.meta.env.VITE_API_BASE_URL)
