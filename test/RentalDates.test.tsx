import { cleanup, fireEvent, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import { RentalDates } from '../src'

const props = { fromLabel: 'Pick-up', toLabel: 'Return', hint: 'Choose a date', locale: 'en-GB' }

afterEach(cleanup)

describe('RentalDates', () => {
  it('renders two labelled native date fields', () => {
    const { container } = render(<RentalDates {...props} />)
    const fields = [...container.querySelectorAll('.rental-dates-field')]
    expect(fields.map((field) => field.querySelector('.rental-dates-label')?.textContent)).toEqual(['Pick-up', 'Return'])
    expect(container.querySelector('input[type="date"][name="from"]')).not.toBeNull()
    expect(container.querySelector('input[type="date"][name="to"]')).not.toBeNull()
  })

  it('shows the hint and a calendar icon once hydrated, hidden from assistive technology', () => {
    const { container } = render(<RentalDates {...props} />)
    const fields = [...container.querySelectorAll('.rental-dates-field')]
    expect(fields.every((field) => field.hasAttribute('data-ready'))).toBe(true)
    expect(fields.map((field) => field.querySelector('.rental-dates-text')?.textContent)).toEqual(['Choose a date', 'Choose a date'])
    expect(fields.every((field) => field.querySelector('.rental-dates-text')?.getAttribute('aria-hidden') === 'true')).toBe(true)
    expect(fields.every((field) => field.querySelector('svg.rental-dates-icon'))).toBe(true)
  })

  it('is not marked ready in server-rendered HTML, so the plain fields work without JavaScript', () => {
    const html = renderToString(<RentalDates {...props} />)
    expect(html).not.toContain('data-ready')
    expect(html).not.toContain('min=')
  })

  it('writes the chosen day in words and keeps the return on or after the pick-up', () => {
    const { container } = render(<RentalDates {...props} />)
    const from = container.querySelector<HTMLInputElement>('input[name="from"]')!
    const to = container.querySelector<HTMLInputElement>('input[name="to"]')!
    const [fromField] = container.querySelectorAll('.rental-dates-field')

    expect(from.min).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    fireEvent.change(from, { target: { value: '2030-12-10' } })
    expect(fromField.hasAttribute('data-empty')).toBe(false)
    expect(fromField.querySelector('.rental-dates-text')?.textContent).toBe('Tue 10 Dec')
    expect(to.min).toBe('2030-12-10')

    fireEvent.change(to, { target: { value: '2030-12-14' } })
    expect(to.value).toBe('2030-12-14')
    fireEvent.change(from, { target: { value: '2030-12-20' } })
    expect(to.value).toBe('')
  })

  it('accepts custom field names', () => {
    const { container } = render(<RentalDates {...props} names={{ from: 'start', to: 'end' }} />)
    expect(container.querySelector('input[name="start"]')).not.toBeNull()
    expect(container.querySelector('input[name="end"]')).not.toBeNull()
  })
})
