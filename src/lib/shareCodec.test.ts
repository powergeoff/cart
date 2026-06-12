import { describe, it, expect } from 'vitest'
import { encodeShareUrl, decodeShareParam } from './shareCodec'

describe('shareCodec', () => {
  it('round-trips ids and oneTime items', () => {
    const ids = ['1', '42', '99']
    const oneTime = ['milk', 'eggs']

    // encodeShareUrl needs window.location — provide it via jsdom
    Object.defineProperty(window, 'location', {
      value: { origin: 'https://cart.app', pathname: '/' },
      writable: true,
    })

    const url = encodeShareUrl(ids, oneTime)
    const param = new URL(url).searchParams.get('list')!
    const result = decodeShareParam(param)

    expect(result).toEqual({ ids, oneTime })
  })

  it('returns null for a malformed param', () => {
    expect(decodeShareParam('not-valid-base64!!!!')).toBeNull()
  })

  it('returns null when decoded JSON is missing required arrays', () => {
    const bad = btoa(JSON.stringify({ ids: 'nope' }))
    expect(decodeShareParam(bad)).toBeNull()
  })

  it('handles an empty list', () => {
    Object.defineProperty(window, 'location', {
      value: { origin: 'https://cart.app', pathname: '/' },
      writable: true,
    })

    const url = encodeShareUrl([], [])
    const param = new URL(url).searchParams.get('list')!
    expect(decodeShareParam(param)).toEqual({ ids: [], oneTime: [] })
  })
})
