const { formControl }  = require('@itrocks/form-controls')
const { DateFormat }   = require('@itrocks/time-format')
const { timeInterval } = require('@itrocks/time-format')
const assert           = require('node:assert/strict')
const test             = require('node:test')
const { startInput }   = require('../cjs/front/interval')
const { timeInput }    = require('../cjs/front/interval')

test('a live preview uses the same prefix as the other fields in its form', async () =>
{
	class Meeting {}

	DateFormat('time', { duration: 'minutes', start: 'start' })(Meeting.prototype, 'stop')
	const control = await formControl(undefined, new Meeting(), 'stop', { prefix: 'events.1' })

	assert.match(control.html, /data-duration-output="events.1.minutes"/)
	assert.match(control.html, /data-duration-start="events.1.start"/)
	assert.match(control.html, /data-date-format="dd\/MM\/yyyy"/)
	assert.match(control.dependencies[0], /time-format\/build.js/)
})

test('incomplete or invalid start and stop times have no duration', () =>
{
	const start = startInput('30/12/2026 13:15', 'dd/MM/yyyy')

	for (const text of ['30/12/2026', '30/12/2026 13:1', '31/02/2026 10:30', '30/12/2026 24:00', '30.12.2026 13:15']) {
		assert.equal(startInput(text, 'dd/MM/yyyy'), undefined)
	}
	for (const text of ['14:2', '14:70', '25:01']) {
		assert.equal(timeInterval(start, timeInput(text)), undefined)
	}
})

test('preview and storage use the same local stop date and elapsed minutes', () =>
{
	const start = startInput('31/12/2026 23:45', 'dd/MM/yyyy')

	assert.deepEqual(start, startInput('12/31/2026 23:45', 'MM/dd/yyyy'))
	assert.deepEqual(timeInterval(start, timeInput('23:45')), { duration: 0, stop: start })
	assert.deepEqual(timeInterval(start, timeInput('00:15')), { duration: 30, stop: new Date(2027, 0, 1, 0, 15) })
	assert.equal(timeInterval(start, timeInput('23:50')).duration, 5)
})
