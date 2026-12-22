import { afterEach, describe, expect, it, vi } from 'vitest'
import { accessStorageKey, hasSavedAccess, saveAccess, verifyPassword } from './static-access'

afterEach(() => vi.unstubAllGlobals())

describe('static password screen', () => {
  it('rejects an incorrect password', async () => {
    expect(await verifyPassword('incorrect-test-password')).toBe(false)
  })

  it('remembers a login and clears it on logout', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    })
    expect(hasSavedAccess()).toBe(false)
    saveAccess(true)
    expect(hasSavedAccess()).toBe(true)
    saveAccess(false)
    expect(values.has(accessStorageKey)).toBe(false)
    expect(hasSavedAccess()).toBe(false)
  })
})
