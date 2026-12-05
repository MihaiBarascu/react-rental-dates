// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import postcss, { type Rule } from 'postcss'
import { describe, expect, it } from 'vitest'

const root = postcss.parse(readFileSync(fileURLToPath(new URL('../src/rental-dates.css', import.meta.url)), 'utf8'))

function declaration(selector: string, property: string): string | undefined {
  let value: string | undefined
  root.walkRules((rule: Rule) => {
    if (!rule.selectors.includes(selector)) return
    rule.walkDecls(property, (decl) => {
      value = decl.value
    })
  })
  return value
}

describe('rental-dates.css', () => {
  it('resets the native date look', () => {
    expect(declaration('.rental-dates-input', '-webkit-appearance')).toBe('none')
    expect(declaration('.rental-dates-input::-webkit-date-and-time-value', 'text-align')).toBe('start')
    expect(declaration('.rental-dates-input::-webkit-calendar-picker-indicator', 'display')).toBe('none')
  })

  it('draws the words over the field only after hydration and hides them while typing', () => {
    expect(declaration('.rental-dates-field[data-ready]:not(:focus-within) .rental-dates-input', 'color')).toBe('transparent')
    expect(declaration('.rental-dates-field[data-ready]:focus-within .rental-dates-text', 'visibility')).toBe('hidden')
    expect(declaration('.rental-dates-field:not([data-ready]) .rental-dates-text', 'display')).toBe('none')
  })

  it('lets taps reach the native input', () => {
    expect(declaration('.rental-dates-text', 'pointer-events')).toBe('none')
    expect(declaration('.rental-dates-icon', 'pointer-events')).toBe('none')
  })

  it('keeps 16 px text so iOS Safari does not zoom into the field', () => {
    expect(declaration('.rental-dates-input', 'font-size')).toBe('1rem')
  })
})
