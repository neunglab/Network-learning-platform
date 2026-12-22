// Public frontend verifier for the shared learning-site passcode.
const salt = '425e21b95aaac879f7b2d3a769d06970'
const verifier = '46403e78923030cce35f4cdbbc70f5a9cee5000186f068be1f57a2988e4e883e'
const iterations = 210000

export const accessStorageKey = 'network-atlas-static-access'
const accessMarker = 'v1:' + verifier

export async function verifyPassword(password: string): Promise<boolean> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const digest = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations }, key, 256,
  )
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
  return hex === verifier
}

export function hasSavedAccess(): boolean {
  try {
    return localStorage.getItem(accessStorageKey) === accessMarker
  } catch {
    return false
  }
}

export function saveAccess(granted: boolean): void {
  try {
    if (granted) localStorage.setItem(accessStorageKey, accessMarker)
    else localStorage.removeItem(accessStorageKey)
  } catch {
    // The current tab can still use its in-memory login state.
  }
}
