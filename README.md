[![npm version](https://img.shields.io/npm/v/@itrocks/time-format?logo=npm)](https://www.npmjs.org/package/@itrocks/time-format)
[![npm downloads](https://img.shields.io/npm/dm/@itrocks/time-format)](https://www.npmjs.org/package/@itrocks/time-format)
[![GitHub](https://img.shields.io/github/last-commit/itrocks-ts/time-format?color=2dba4e&label=commit&logo=github)](https://github.com/itrocks-ts/time-format)
[![issues](https://img.shields.io/github/issues/itrocks-ts/time-format)](https://github.com/itrocks-ts/time-format/issues)
[![discord](https://img.shields.io/discord/1314141024020467782?color=7289da&label=discord&logoColor=white)](https://25.re/ditr)

# time-format

Property decorators display dates and durations in the reader's language.

*This documentation was written by an artificial intelligence and may contain errors or approximations.
It has not yet been fully reviewed by a human. If anything seems unclear or incomplete,
please feel free to contact the author of this package.*

## Installation

Use Node.js 24 or later.

```sh
npm i @itrocks/time-format
```

## Usage

```ts
import { Minute }         from '@itrocks/precision'
import { Precision }      from '@itrocks/precision'
import { DateFormat }     from '@itrocks/time-format'
import { DurationFormat } from '@itrocks/time-format'

class Meeting
{

	@DurationFormat()
	duration = 90

	@DateFormat('compact')
	@Precision(Minute)
	start = new Date(new Date().getFullYear(), 11, 15, 9, 30)

}
```

In French, this meeting starts at `15 déc. 09:30` and lasts `1h30`. In US English, the same values display as
`Dec 15 09:30` and `1h30`.

Both decorators accept `'compact'` (the default) or `'long'`. They register
[HTML output transformers](https://github.com/itrocks-ts/transformer) for instance properties. Subclasses inherit
the format and can override it by decorating the property again. Empty values display as empty strings. The
two styles leave form inputs, stored values and JSON unchanged.

### `@DateFormat(style?, preview?)`

Apply to a `Date`. The compact style abbreviates the month, omits the current year and uses two digits for
other years. The long style spells out the month and always includes the full year.
[Precision](https://github.com/itrocks-ts/precision) controls rounding and the time displayed after the date.
The default precision is one day.

Use `@DateFormat('time')` with `@Precision(Minute)` for a clock time. This style displays `HH:mm` and uses a plain
[text input](https://github.com/itrocks-ts/form-controls). A blank input clears the property. Other entries must be
valid 24-hour times or the result is an invalid date. The input transformer carries the time on 1 January 1970
in the local time zone. Set the intended calendar date in your model before saving a timestamp.

For a live preview, give the time field the names of the start and duration properties. For example, add this
property to `Meeting` and mark `duration` as [read-only](https://github.com/itrocks-ts/read-only).

```ts
@DateFormat('time', { duration: 'duration', start: 'start' })
@Precision(Minute)
stop?: Date
```

In an it.rocks form this loads the browser module automatically. It updates the compact duration while typing
or selecting a date and clears the preview if either input is incomplete or invalid. Without `preview`, the time
field has no effect on other fields. The model still owns validation and calculation before saving.

### `@DurationFormat(style?)`

Apply to a `number` of minutes. The formatter rounds to the nearest minute. Below an hour, compact durations
use minutes alone, such as `15min` in French or `15m` in US English. From one hour to just under a day, compact
durations use two minute digits, such as `1h00` and `1h05`. Longer durations keep the total hours, such as
`25h 30min` in French. The long style spells out the units, for example `1 hour, 30 minutes`.

### Formatting individual values

Use `formatDay(date, style?)` and `formatTime(date)` to display the calendar day and the 24-hour time separately.
`formatDuration(minutes, style?)` uses the same rules as `@DurationFormat`. Both style arguments default to `'compact'`.

### Calculating an interval

`timeInterval(start, time)` takes two local dates at minute precision. It applies the clock time to the start
date, moving to the next day only for an earlier time. It returns `{ duration, stop }` with elapsed minutes and
the complete stop date, or `undefined` for invalid dates or a nonexistent local stop time.
`minuteOfDay(date)` returns the number of clock minutes since midnight, or `undefined` for a missing date.

`startInput(value, format)` reads a numeric date and time, for example `2026-12-30 09:15` with `yyyy-MM-dd`.
It returns a local date or `undefined` for invalid input. `timeInput(value)` reads `HH:mm` on 1 January 1970,
returns `undefined` for empty input and an invalid date for any other format.

### Browser modules

Import the interval functions from `@itrocks/time-format/interval.js` and
`durationText(minutes, language, style?)` from `@itrocks/time-format/duration.js`.
The latter formats a duration in the supplied language and defaults to the compact style.

```ts
import { durationText } from '@itrocks/time-format/duration.js'
import { startInput }   from '@itrocks/time-format/interval.js'
import { timeInput }    from '@itrocks/time-format/interval.js'
import { timeInterval } from '@itrocks/time-format/interval.js'

const start    = startInput('2026-12-30 23:30', 'yyyy-MM-dd')
const time     = timeInput('00:15')
const interval = start && time && timeInterval(start, time)

if (interval) {
	console.log(durationText(interval.duration, 'fr-FR')) // 45min
}
```

## Custom forms in it.rocks

The preview uses [build](https://github.com/itrocks-ts/build) to handle fields inserted after page load.
The stop field carries the date format and the IDs of the start input and duration display. A custom form must
provide those IDs, including any form prefix. The browser reads a numeric date such as `dd/MM/yyyy` followed
by the time, for example `30/12/2026 13:15`. An earlier stop such as `00:15` gives `11h00`.
The preview uses the browser's local time zone and the document language.

## Language in it.rocks

Each output uses the current request language from [`lang()`](https://github.com/itrocks-ts/translate#lang).
Node.js supplies localised month names and duration units through `Intl`.
