import { test } from 'node:test'
import { strictEqual } from 'node:assert'
import { duration } from './time'

test('formats elapsed time without rounding up partial seconds', () => {
  strictEqual(duration(3661999), '01:01:01')
  strictEqual(duration(86400000), '24:00:00')
  strictEqual(duration(-1000), '00:00:00')
})
