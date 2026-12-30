
export function minuteOfDay(date: Date): number
export function minuteOfDay(date?: Date): number | undefined
export function minuteOfDay(date?: Date)
{
	if (!date) return undefined

	return date.getHours() * 60 + date.getMinutes()
}

export function startInput(value: string, format: string)
{
	const match = /^(\S+)[ T](\d{1,2})(?:h|:([0-5]\d))$/.exec(value.trim())
	if (!match) return

	const separator = format.match(/[./-]/)?.[0]
	if (!separator) return

	const parts  = match[1].split(separator)
	const tokens = format.split(separator)
	const day    = parts[tokens.indexOf('dd')]
	const month  = parts[tokens.indexOf('MM')]
	const year   = parts[tokens.indexOf('yyyy')]
	if ((parts.length !== 3) || !/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return

	const hour  = +match[2]
	const start = new Date(+year, +month - 1, +day, hour, +(match[3] ?? 0))
	if ((start.getMonth() !== (+month - 1)) || (start.getDate() !== +day) || (start.getHours() !== hour)) return
	return start
}

export function timeInput(value: string)
{
	if (!value) return undefined
	if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
		return new Date(NaN)
	}

	// Use a fixed local day until the model supplies the calendar date.
	return new Date(`1970-01-01T${value}`)
}

export function timeInterval(start: Date, time: Date)
{
	if (!Number.isFinite(+start) || !Number.isFinite(+time)) return

	const stop = new Date(start)
	if (minuteOfDay(time) < minuteOfDay(start)) {
		stop.setDate(stop.getDate() + 1)
	}
	stop.setHours(time.getHours(), time.getMinutes(), 0, 0)
	// Reject a local time skipped by a daylight saving transition.
	if (minuteOfDay(stop) !== minuteOfDay(time)) return

	return { duration: (stop.getTime() - start.getTime()) / 60_000, stop }
}
