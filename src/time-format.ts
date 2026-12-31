import { formatDate }             from '@itrocks/core-transformers'
import { controlField }           from '@itrocks/form-controls'
import { escapeHtml }             from '@itrocks/form-controls'
import { textControl }            from '@itrocks/form-controls'
import { Minute }                 from '@itrocks/precision'
import { precisionOf }            from '@itrocks/precision'
import { HtmlResponse }           from '@itrocks/template'
import { EDIT }                   from '@itrocks/transformer'
import { HTML }                   from '@itrocks/transformer'
import { INPUT }                  from '@itrocks/transformer'
import { OUTPUT }                 from '@itrocks/transformer'
import { setPropertyTransformer } from '@itrocks/transformer'
import { lang }                   from '@itrocks/translate'
import { tr }                     from '@itrocks/translate'
import { durationText }           from './front/duration'
import type { Style }             from './front/duration'
import { timeInput }              from './front/interval'

export { minuteOfDay, startInput, timeInput, timeInterval } from './front/interval'

type Preview = { duration: string, start: string }

export function DateFormat(style: Style | 'time' = 'compact', preview?: Preview)
{
	return <K extends string | symbol>(target: Partial<Record<K, Date | null>>, property: K) =>
	{
		if (style === 'time') {
			setPropertyTransformer(target, property, HTML, EDIT, (value, object, name, scope) =>
			{
				const input = textControl(formatTime(value), controlField(object, name, scope))
				if (!preview) return input

				const settings   = { label: false, prefix: scope?.prefix ?? '' }
				const id         = (key: string) => controlField<Record<string, unknown>>(object, key, settings).id
				const dateFormat = escapeHtml(tr('dd/MM/yyyy', { ucFirst: false }))
				const attributes = `data-date-format="${dateFormat}" data-duration-start="${id(preview.start)}"`
					+ ` data-duration-output="${id(preview.duration)}"`

				return new HtmlResponse(
					input.replace('<input ', () => `<input ${attributes} `),
					'<script src="/@itrocks/time-format/build.js" type="module"></script>'
				)
			})
			setPropertyTransformer(target, property, HTML, INPUT, timeInput)
			setPropertyTransformer(target, property, HTML, OUTPUT, formatTime)
			return
		}
		setPropertyTransformer(target, property, HTML, OUTPUT, (value, object) =>
			formatDate(value, precisionOf(object, property), date => formatDay(date, style))
		)
	}
}

export function DurationFormat(style: Style = 'compact')
{
	return <K extends string | symbol>(target: Partial<Record<K, number | null>>, property: K) =>
	{
		setPropertyTransformer(target, property, HTML, OUTPUT, value => formatDuration(value, style))
	}
}

export function formatDay(date: Date, style: Style = 'compact')
{
	if (Number.isNaN(date.getTime())) return ''

	const compact = style === 'compact'
	const year    = (date.getFullYear() === new Date().getFullYear()) ? undefined : '2-digit'

	return date.toLocaleDateString(lang(), {
		day:   'numeric',
		month: compact ? 'short' : 'long',
		year:  compact ? year    : 'numeric'
	})
}

export function formatDuration(value: number, style: Style = 'compact')
{
	return durationText(value, lang(), style)
}

export function formatTime(value?: Date)
{
	return formatDate(value, { maximum: Minute, minimum: Minute }, () => '')
}
