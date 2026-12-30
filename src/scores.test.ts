import test from 'node:test'
import assert from 'node:assert/strict'
import { epworthScore, hoursInBed, psqiScore } from './scores'
import { disturbances, epworth } from './data/questions'

const baseline = {
  bed: '23:00',
  wake: '07:00',
  hours: '8',
  latency: '15',
  quality: '0',
  pills: '0',
  energy: '0',
  awake: '0',
  ...Object.fromEntries(disturbances.map((_, i) => ['sleep' + i, '0'])),
}

test('Epworth totals all eight answers, including zeros', () => {
  assert.equal(epworthScore({ ess0: '0', ess1: '2' }), 2)
  assert.equal(epworthScore(Object.fromEntries(epworth.map((_, i) => ['ess' + i, '3']))), 24)
})

test('time in bed supports overnight and daytime sleep', () => {
  assert.equal(hoursInBed('22:45', '06:15'), 7.5)
  assert.equal(hoursInBed('09:00', '17:00'), 8)
})

test('PSQI scores all seven components from zero to 21', () => {
  assert.equal(psqiScore(baseline), 0)
  assert.equal(
    psqiScore({
      ...baseline,
      hours: '4',
      latency: '65',
      energy: '3',
      awake: '3',
      quality: '3',
      pills: '3',
      ...Object.fromEntries(disturbances.map((_, i) => ['sleep' + i, '3'])),
    }),
    21,
  )
})

test('PSQI component boundaries and conditional cause', () => {
  assert.equal(psqiScore({ ...baseline, hours: '6' }), 2)
  assert.equal(psqiScore({ ...baseline, latency: '30', sleep0: '1' }), 1)
  assert.equal(psqiScore({ ...baseline, latency: '31', sleep0: '1' }), 2)
  assert.equal(psqiScore({ ...baseline, sleep9: '2' }), 0)
  assert.equal(psqiScore({ ...baseline, sleep9: '2', reason: 'เสียงดัง' }), 1)
})
