# react-rental-dates

A React component with two native date fields (start and end, e.g. pick-up and return) that look like the other fields of a form while keeping the platform's own date picker.

![Demo: a pick-up date shown as "Tue 10 Dec" and an empty return date showing "Choose a date"](docs/demo.png)

## The problem

`<input type="date">` is the most reliable way to get a good picker on phones (the iOS wheel, Android's calendar) and keyboard entry on desktop. Its resting look is the problem: iOS shows an empty box with no placeholder, and desktop browsers show `mm/dd/yyyy`. Next to a styled select or button it looks unfinished, and on iOS a visitor cannot tell what the empty box is for.

## What the component does

- Keeps the native `<input type="date">` and lets it receive every tap and keystroke.
- After hydration, draws the hint ("Choose a date") or the chosen day in words ("Tue 10 Dec", formatted with `Intl.DateTimeFormat` for the given locale) over the field, with a calendar icon. The overlay is `aria-hidden` and has `pointer-events: none`.
- On focus, hides the overlay and shows the native text again for typing.
- Opens the picker on a click anywhere in the field (`showPicker()`), not only on the small native icon.
- Gives each field a visible label.
- Sets `min` to today on the start date and to the start date on the end date, and clears the end date if a later start date is chosen.
- Keeps the field text at 16 px so iOS Safari does not zoom the page on focus.
- Renders plain native fields on the server and without JavaScript; the overlay appears only after hydration, so server and client markup match.

The component holds its own state and submits through the surrounding `<form>` (`from` and `to` by default).

## Usage

The source is two files: copy `src/RentalDates.tsx` and `src/rental-dates.css` into your project. It needs React 18 or newer and has no other dependencies.

```tsx
import { RentalDates } from './RentalDates'
import './rental-dates.css'

<form action="/request">
  <RentalDates fromLabel="Pick-up" toLabel="Return" hint="Choose a date" locale="en-GB" />
  <button type="submit">Check availability</button>
</form>
```

| Prop | Type | Description |
|---|---|---|
| `fromLabel` | `string` | Label of the start field |
| `toLabel` | `string` | Label of the end field |
| `hint` | `string` | Text shown while a field is empty |
| `locale` | `string` | Locale used to write the chosen day |
| `names` | `{ from: string; to: string }` | Form field names, default `from` and `to` |

The component returns two `<label>` elements without a wrapper, so it fits into an existing flex or grid row. Colours and corners can be set with `--rental-dates-surface`, `--rental-dates-ink`, `--rental-dates-muted`, `--rental-dates-line` and `--rental-dates-radius` on any ancestor.

## Development

```bash
npm install
npm run demo        # demo page with Vite
npm test            # Vitest: component behaviour (jsdom) and the CSS rules the behaviour depends on
npm run typecheck
```

## Limitations

- The overlay text is not announced; screen readers read the native field's own value and the label.
- The chosen day is written without the year.
- There is no range highlight inside the picker; each field opens its own native picker.

## Origin

Extracted from the booking bar of a multi-tenant website platform, where it replaced bare native date fields after they showed as empty boxes on iPhones.

## License

[MIT](LICENSE)
