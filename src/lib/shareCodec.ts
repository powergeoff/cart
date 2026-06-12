interface SharePayload {
  ids: string[]
  oneTime: string[]
}

export function encodeShareUrl(ids: string[], oneTime: string[]): string {
  const payload: SharePayload = { ids, oneTime }
  const encoded = btoa(JSON.stringify(payload))
  const url = new URL(window.location.origin + window.location.pathname)
  url.searchParams.set('list', encoded)
  return url.toString()
}

export function decodeShareParam(param: string): SharePayload | null {
  try {
    const decoded = JSON.parse(atob(param))
    if (!Array.isArray(decoded.ids) || !Array.isArray(decoded.oneTime)) return null
    return decoded as SharePayload
  } catch {
    return null
  }
}
