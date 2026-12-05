import { useState, useSyncExternalStore } from 'react'

const subscribeNever = () => () => {}

/** Today as YYYY-MM-DD in the visitor's local time zone. */
const isoToday = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export interface RentalDatesProps {
  /** Label of the first field, e.g. "Pick-up". */
  fromLabel: string
  /** Label of the second field, e.g. "Return". */
  toLabel: string
  /** Text shown while a field is empty, e.g. "Choose a date". */
  hint: string
  /** BCP 47 locale used to write the chosen day in words. */
  locale: string
  /** Form field names. Default: "from" and "to". */
  names?: { from: string; to: string }
}

function CalendarIcon() {
  return (
    <svg className="rental-dates-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

/**
 * Two native date fields (start and end) that look like the rest of a form.
 *
 * `<input type="date">` keeps the platform's own picker (the iOS wheel, Android's calendar) and keyboard entry,
 * but its resting look varies: iOS draws an empty box and desktop browsers show "mm/dd/yyyy". Once hydrated, each
 * field shows the hint or the chosen day in words with a calendar icon, drawn over the native input, which still
 * receives the tap. Focus brings the native text back for typing. Without JavaScript the plain fields still work.
 */
export function RentalDates({ fromLabel, toLabel, hint, locale, names = { from: 'from', to: 'to' } }: RentalDatesProps) {
  // false on the server and in the first client render, so the markup matches; true after hydration
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false)
  const today = ready ? isoToday() : undefined
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const words = (iso: string) =>
    iso
      ? new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`))
      : hint

  const field = (name: string, label: string, value: string, min: string | undefined, onChange: (value: string) => void) => (
    <label className="rental-dates-field" data-ready={ready ? '' : undefined} data-empty={value ? undefined : ''}>
      <span className="rental-dates-label">{label}</span>
      <span className="rental-dates-control">
        <input
          type="date"
          name={name}
          className="rental-dates-input"
          value={value}
          min={min}
          onChange={(event) => onChange(event.target.value)}
          // A click anywhere on the field opens the picker, not only on the small native icon (hidden by the CSS).
          onClick={(event) => {
            try {
              event.currentTarget.showPicker?.()
            } catch {
              // not allowed here (no user gesture, or a cross-origin frame): the field still accepts typing
            }
          }}
        />
        <span className="rental-dates-text" aria-hidden="true">
          {words(value)}
        </span>
        <CalendarIcon />
      </span>
    </label>
  )

  return (
    <>
      {field(names.from, fromLabel, from, today, (value) => {
        setFrom(value)
        // the end date can never be before the start date
        if (to && value && to < value) setTo('')
      })}
      {field(names.to, toLabel, to, from || today, setTo)}
    </>
  )
}
