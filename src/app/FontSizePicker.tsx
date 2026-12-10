import type { Language } from '../core/module-registry/translations'
import { labels } from './language'
import { fontSizes, type FontSize } from './preferences'

export function FontSizePicker({ language, value, onChange }: {
  language: Language
  value: FontSize
  onChange(size: FontSize): void
}) {
  const text = labels[language].preferences

  return (
    <label className="font-size-picker">
      <span className="font-size-picker-label">{text.fontSize}</span>
      <select value={value} aria-label={text.fontSize} onChange={event => {
        const value = event.currentTarget.value
        const size = fontSizes.find(option => option === value)
        if (size) onChange(size)
      }}>
        {fontSizes.map(size => <option key={size} value={size}>{text.sizes[size]}</option>)}
      </select>
    </label>
  )
}
