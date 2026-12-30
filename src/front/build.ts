import { build }        from '@itrocks/build/build.js'
import { durationText } from './duration.js'
import { startInput }   from './interval.js'
import { timeInput }    from './interval.js'
import { timeInterval } from './interval.js'

const attached = new WeakSet<HTMLInputElement>()

build<HTMLInputElement>('input[data-date-format][data-duration-start][data-duration-output]', stop =>
{
	if (attached.has(stop)) return

	const output = document.getElementById(stop.dataset.durationOutput!)
	const start  = document.getElementById(stop.dataset.durationStart!)
	if (!output || !(start instanceof HTMLInputElement) || (start.form !== stop.form)) return

	const update = () =>
	{
		const date     = startInput(start.value, stop.dataset.dateFormat!)
		const time     = timeInput(stop.value)
		const interval = date && time && timeInterval(date, time)

		output.textContent = interval
			? durationText(interval.duration, document.documentElement.lang)
			: ''
	}

	attached.add(stop)
	for (const input of [start, stop]) {
		input.addEventListener('input', update)
		input.addEventListener('change', update)
	}
	update()
})
