const { formControl }      = require('@itrocks/form-controls')
const { Day }              = require('@itrocks/precision')
const { Minute }           = require('@itrocks/precision')
const { Precision }        = require('@itrocks/precision')
const { DateFormat }       = require('@itrocks/time-format')
const { DurationFormat }   = require('@itrocks/time-format')
const { formatDuration }   = require('@itrocks/time-format')
const { applyTransformer } = require('@itrocks/transformer')
const { HTML }             = require('@itrocks/transformer')
const { INPUT }            = require('@itrocks/transformer')
const { OUTPUT }           = require('@itrocks/transformer')
const { trWithLanguage }   = require('@itrocks/translate')
const assert               = require('node:assert/strict')
const test                 = require('node:test')

const year = new Date().getFullYear()

function output(language, property, value)
{
	return trWithLanguage(language, () => applyTransformer(value, new Meeting(), property, HTML, OUTPUT))
}

class Event {}
class Meeting extends Event {}

DateFormat()(Event.prototype, 'date')
Precision(Day)(Event.prototype, 'date')
DurationFormat()(Event.prototype, 'minutes')
DateFormat('compact')(Event.prototype, 'start')
Precision(Minute)(Event.prototype, 'start')
DateFormat('time')(Event.prototype, 'stop')
Precision(Minute)(Event.prototype, 'stop')

DateFormat('long')(Meeting.prototype, 'fullDate')
Precision(Day)(Meeting.prototype, 'fullDate')
DurationFormat('long')(Meeting.prototype, 'fullDuration')

test('compact dates use the request language and shorten years outside the current year', async () =>
{
	const current  = new Date(year, 11, 15)
	const previous = new Date(year - 1, 11, 15)
	const suffix   = String(year - 1).slice(-2)

	assert.equal(await output('en-US', 'date', current), 'Dec 15')
	assert.equal(await output('en-US', 'date', previous), `Dec 15, ${suffix}`)
	assert.equal(await output('fr-FR', 'date', current), '15 déc.')
	assert.equal(await output('fr-FR', 'date', previous), `15 déc. ${suffix}`)
})

test('compact durations use a short clock format from one hour to just under a day', async () =>
{
	assert.equal(await output('en-US', 'minutes', 0), '0m')
	assert.equal(await output('en-US', 'minutes', 90), '1h30')
	assert.equal(await output('fr-FR', 'minutes', 0), '0min')
	assert.equal(await output('fr-FR', 'minutes', 15), '15min')
	assert.equal(await output('fr-FR', 'minutes', 59), '59min')
	assert.equal(await output('fr-FR', 'minutes', 60), '1h00')
	assert.equal(await output('fr-FR', 'minutes', 65), '1h05')
	assert.equal(await output('fr-FR', 'minutes', 1_439), '23h59')
	assert.equal(await output('fr-FR', 'minutes', 1_440), '24h')
	assert.equal(await output('fr-FR', 'minutes', 1_530), '25h 30min')
	assert.equal(trWithLanguage('fr-FR', () => formatDuration(65)), '1h05')
})

test('empty and invalid values display as empty strings', async () =>
{
	assert.equal(await output('en-US', 'date', undefined), '')
	assert.equal(await output('en-US', 'date', new Date(NaN)), '')
	assert.equal(await output('fr-FR', 'minutes', null), '')
	assert.equal(await output('fr-FR', 'minutes', NaN), '')
})

test('long formats spell out months and duration units', async () =>
{
	const date = new Date(year, 11, 15)

	assert.equal(await output('en-US', 'fullDate', date), `December 15, ${year}`)
	assert.equal(await output('en-US', 'fullDuration', 90), '1 hour, 30 minutes')
	assert.equal(await output('fr-FR', 'fullDate', date), `15 décembre ${year}`)
	assert.match(await output('fr-FR', 'fullDuration', 90), /^1\sheure et 30\sminutes$/)
})

test('minute rounding handles the change of year before deciding whether to show the year', async () =>
{
	const start = new Date(year - 1, 11, 31, 23, 59, 45)

	assert.equal(await output('fr-FR', 'start', start), '1 janv. 00:00')
	assert.equal(start.getFullYear(), year - 1)
})

test('time fields display and edit only the clock time, including midnight', async () =>
{
	const input   = value => applyTransformer(value, new Meeting(), 'stop', HTML, INPUT)
	const date    = await input('00:05')
	const control = await formControl(date, new Meeting(), 'stop', { prefix: 'events.1' })

	assert.equal(await output('fr-FR', 'stop', date), '00:05')
	assert.equal(await output('en-US', 'stop', new Date(year, 1, 3)), '00:00')
	assert.match(control, /name="events.1.stop" value="00:05"/)
	assert.doesNotMatch(control, /type="time"|data-type="date"/)
	assert.equal(await input(''), undefined)
	for (const value of ['09:00:00', '10:60', '24:00', 'invalid']) {
		assert.ok(Number.isNaN((await input(value)).getTime()))
	}
})
