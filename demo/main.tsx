import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { RentalDates } from '../src'
import '../src/rental-dates.css'
import './demo.css'

function Demo() {
  const [sent, setSent] = useState<string>()
  return (
    <main>
      <h1>Rent a vehicle</h1>
      <form
        className="bar"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString())
        }}
      >
        <RentalDates fromLabel="Pick-up" toLabel="Return" hint="Choose a date" locale={navigator.language} />
        <button type="submit">Check availability</button>
      </form>
      {sent !== undefined && (
        <p>
          Submitted: <code>{sent}</code>
        </p>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
)
