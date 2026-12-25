import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatTime } from '../src/ui/formatTime.js';

test('i tempi si troncano ai decimi e non diventano mai negativi', () => {
  assert.equal(formatTime(0), '0:00,0');
  assert.equal(formatTime(-3), '0:00,0');
  assert.equal(formatTime(59.97), '0:59,9');
  assert.equal(formatTime(65.3), '1:05,3');
  assert.equal(formatTime(600), '10:00,0');
});
