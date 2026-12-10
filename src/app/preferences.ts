const fontSizes = ['small', 'medium', 'large'] as const
export type FontSize = typeof fontSizes[number]
export { fontSizes }

export const fontSizeStorageKey = 'network-atlas-font-size'
export const sidebarStorageKey = 'network-atlas-sidebar-hidden'

export function initialFontSize(): FontSize {
  try {
    const saved = fontSizes.find(size => size === localStorage.getItem(fontSizeStorageKey))
    const legacy = localStorage.getItem('network-atlas-call-flow-font-size')
    return saved ?? fontSizes.find(size => size === legacy) ?? 'medium'
  } catch {
    return 'medium'
  }
}

export function initialSidebarHidden() {
  try {
    return localStorage.getItem(sidebarStorageKey) === 'true'
  } catch {
    return false
  }
}
