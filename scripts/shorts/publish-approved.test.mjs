// node --test scripts/shorts/publish-approved.test.mjs   (never contacts YouTube or the hub)
import test from 'node:test';
import assert from 'node:assert/strict';
import { freeDay, plan, problems, publishTime } from './publish-approved.mjs';

const at = (s) => Date.parse(s);
const item = (id, status, date, more = {}) => ({ id, status, title: id, url: null, scheduled_at: date + 'T12:00:00Z', data: { media: { video: 'v.mp4', description: 'd' } }, ...more });

test('5pm Toronto in winter, summer and on a clock-change day', () => {
  assert.equal(publishTime('2026-12-29'), '2026-12-29T22:00:00.000Z');
  assert.equal(publishTime('2027-07-06'), '2027-07-06T21:00:00.000Z');
  assert.equal(publishTime('2027-03-14'), '2027-03-14T21:00:00.000Z');
});
test('today if 5pm is 30+ minutes away, else tomorrow; taken days are skipped', () => {
  assert.equal(freeDay(new Set(), at('2026-12-28T21:00:00Z')), '2026-12-28');
  assert.equal(freeDay(new Set(), at('2026-12-28T21:45:00Z')), '2026-12-29');
  assert.equal(freeDay(new Set(), at('2026-12-29T03:00:00Z')), '2026-12-29'); // 10pm Toronto on the 28th
  assert.equal(freeDay(new Set(['2026-12-29', '2026-12-30']), at('2026-12-28T21:45:00Z')), '2026-12-31');
});
test('only approved videos, one a day, in planned order, never twice', () => {
  const now = at('2026-12-28T23:00:00Z');
  const items = [item('c', 'scheduled', '2027-01-08'), item('a', 'scheduled', '2027-01-04'), item('b', 'review', '2027-01-06'), item('x', 'rejected', '2027-01-02'), item('y', 'doing', '2027-01-02'), item('z', 'done', '2026-12-29', { url: 'https://youtu.be/1' })];
  assert.deepEqual(plan(items, {}, now).map((p) => [p.item.id, p.day]), [['a', '2026-12-30'], ['c', '2026-12-31']]);
  assert.deepEqual(plan(items, { a: { publishAt: '2026-12-30T22:00:00Z' } }, now).map((p) => [p.item.id, p.day]), [['c', '2026-12-31']]);
});
test('a video can keep its own date', () => {
  const i = item('lawn', 'scheduled', '2027-03-02'); i.data.keep_date = true;
  assert.equal(plan([i], {}, at('2026-12-28T23:00:00Z'))[0].day, '2027-03-02');
});
test('text YouTube would refuse is caught', () => {
  assert.equal(problems(item('ok', 'scheduled', '2027-01-04')).length, 0);
  assert.equal(problems({ title: 'x'.repeat(101), data: { media: { description: '<b>' } } }).length, 2);
});
