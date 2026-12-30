
export type Style = 'compact' | 'long'

export function durationText(value: number, language: string, style: Style = 'compact')
{
	if (!Number.isFinite(value)) return ''

	const total   = Math.round(value)
	const hours   = Math.trunc(total / 60)
	const minutes = total % 60
	const format  = new Intl.DurationFormat(language, {
		minutesDisplay: total ? 'auto' : 'always',
		style:          (style === 'compact') ? 'narrow' : 'long'
	})

	if ((style === 'compact') && hours && (Math.abs(hours) < 24)) {
		return format.format({ hours }) + Math.abs(minutes).toLocaleString(language, { minimumIntegerDigits: 2 })
	}
	return format.format({ hours, minutes })
}
