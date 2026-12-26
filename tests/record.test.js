'use strict';

/** tests/record.test.js — engine/record.js: opening a decision, updating it, refusing bad values. */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const record = require('../engine/record');
const asks = require('../engine/asks');
const { tempCfg } = require('./helpers');

const read = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));

test('new makes a dated folder with a slug, and a second one with the same question gets -2', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const a = record.create(h.cfg, 'Repair the old laptop, or replace it?', { door: 'two-way', stakes: 'low', planned: 'framing,council,review,verdict,filing', options: 'Repair|Replace' });
  assert.match(a.id, /^\d{4}-\d{2}-\d{2}-repair-the-old-laptop-or-replace-it$/);
  const m = read(a.dir);
  assert.equal(m.status, 'in-progress');
  assert.deepEqual(m.planned, ['framing', 'council', 'review', 'verdict', 'filing']);
  assert.deepEqual(m.options, ['Repair', 'Replace']);
  assert.equal(m.outcome, null);
  const b = record.create(h.cfg, 'Repair the old laptop, or replace it?', {});
  assert.equal(b.id, `${a.id}-2`);
});

test('set updates fields and "updated"; merge takes seats, premortem and models only', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const { id, dir } = record.create(h.cfg, 'Adopt a second dog?', {});
  const before = read(dir).updated;
  record.update(h.cfg, id, { status: 'waiting', verdict: 'Foster first.', revisit: '2027-01-15' },
    JSON.stringify({ seats: [{ seat: 'executor', lean: 'for', line: 'Foster is a trial run.' }], premortem: { likely: 'a', dangerous: 'b', assumption: 'c' } }));
  const m = read(dir);
  assert.equal(m.status, 'waiting');
  assert.equal(m.verdict, 'Foster first.');
  assert.equal(m.seats[0].seat, 'executor');
  assert.equal(m.premortem.assumption, 'c');
  assert.ok(m.updated >= before);
  assert.throws(() => record.update(h.cfg, id, {}, JSON.stringify({ outcome: 'sneaky' })), /only seats, premortem and models/);
});

test('bad values are refused before anything is written', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const { id, dir } = record.create(h.cfg, 'Q?', {});
  const was = fs.readFileSync(path.join(dir, 'meta.json'), 'utf8');
  assert.throws(() => record.update(h.cfg, id, { status: 'done' }), /status must be/);
  assert.throws(() => record.update(h.cfg, id, { door: 'revolving' }), /door must be/);
  assert.throws(() => record.update(h.cfg, id, { revisit: 'next spring' }), /YYYY-MM-DD/);
  assert.throws(() => record.update(h.cfg, id, { planned: 'framing,deciding' }), /planned/);
  assert.throws(() => record.update(h.cfg, id, {}, JSON.stringify({ seats: [{ seat: 'judge', lean: 'for', line: 'x' }] })), /each seat/);
  assert.equal(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'), was);
});

test('the call given on her page is kept in the person\'s own words, or set aside, and only when one is waited for', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const { id, dir } = record.create(h.cfg, 'Repair the bike or buy one?', {});
  assert.throws(() => record.decide(h.cfg, id, 'Repair it.'), /not waiting for your call/);
  record.update(h.cfg, id, { status: 'waiting', verdict: 'Repair it.' });
  record.decide(h.cfg, id, '', { aside: true });
  assert.equal(read(dir).status, 'parked');
  record.decide(h.cfg, id, 'I repair it on Saturday.');
  assert.equal(read(dir).status, 'decided');
  assert.equal(read(dir).outcome, 'I repair it on Saturday.');
  assert.match(fs.readFileSync(path.join(dir, 'decision.md'), 'utf8'), /"I repair it on Saturday\."/);
});

test('an id outside the decisions folder is refused', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  for (const bad of ['../x', '2026-10-05-missing', 'log']) assert.throws(() => record.update(h.cfg, bad, { status: 'parked' }));
});

test('the command line prints the id and folder, and refuses with exit 2', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const out = { s: '', write(x) { this.s += x; } };
  const err = { s: '', write(x) { this.s += x; } };
  assert.equal(record.main(['new', 'Take the bus?', '--door', 'two-way'], { cfg: h.cfg, out, err }), 0);
  const id = out.s.split('\n')[0];
  assert.ok(fs.existsSync(path.join(h.cfg.decisions, id, 'meta.json')));
  assert.equal(record.main(['set', id, '--status', 'nope'], { cfg: h.cfg, out, err }), 2);
  assert.equal(record.main(['new', 'Q?', '--colour', 'red'], { cfg: h.cfg, out, err }), 2);
});

test('a run from her page cannot file a decision; a talk with the person can', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const { id, dir } = record.create(h.cfg, 'Paint the shed?', {});
  const err = { s: '', write(x) { this.s += x; } };
  const set = (env, ...argv) => record.main(['set', id, ...argv], { cfg: h.cfg, env, out: { write() {} }, err });
  const run = { BRYN_RUN: '1' };
  const was = fs.readFileSync(path.join(dir, 'meta.json'), 'utf8');
  for (const argv of [['--status', 'decided'], ['--outcome', 'Green.'], ['--filed-as', 'POL-001'], ['--status', 'waiting', '--outcome', 'Green.']]) {
    assert.equal(set(run, ...argv), 2, argv.join(' '));
  }
  assert.match(err.s, /only in a talk with the person/);
  assert.equal(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'), was);
  assert.equal(set(run, '--verdict', 'Green.', '--first-step', 'Buy a tin.', '--status', 'waiting'), 0);
  assert.equal(read(dir).status, 'waiting');
  assert.equal(set({}, '--status', 'decided', '--outcome', 'Green it is.', '--filed-as', 'POL-001'), 0);
  assert.equal(read(dir).outcome, 'Green it is.');
  // Nor can a later run reopen or reword what was decided.
  assert.equal(set(run, '--status', 'waiting'), 2);
  assert.equal(read(dir).status, 'decided');
});

test('a question from the trailhead leaves it once its folder is there, and is not opened twice', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  const err = { s: '', write(x) { this.s += x; } };
  const run = (...argv) => record.main(argv, { cfg: h.cfg, out: { write() {} }, err });
  const folders = () => (fs.existsSync(h.cfg.decisions) ? fs.readdirSync(h.cfg.decisions).length : 0);
  const waiting = () => asks.list(h.cfg.asksFile).map((a) => a.question);
  fs.mkdirSync(h.cfg.data, { recursive: true });
  fs.writeFileSync(h.cfg.asksFile, '## First?\n- asked: 2026-12-01T10:00:00.000Z\n\n## Second?\n- asked: 2026-12-01T11:00:00.000Z\n');
  const { at } = asks.take(h.cfg.asksFile);
  // Neither a folder opened without saying whose it is, nor one refused for a bad value, takes a question away.
  assert.equal(run('new', 'The first, reworded'), 2);
  assert.match(err.s, /add --asked/);
  assert.equal(run('new', 'The first, reworded', '--door', 'sideways', '--asked', at), 2);
  assert.equal(folders(), 0);
  assert.deepEqual(waiting(), ['First?', 'Second?']);
  assert.equal(run('new', 'The first, reworded', '--asked', at), 0);
  assert.equal(folders(), 1);
  assert.deepEqual(waiting(), ['Second?']);
  assert.equal(run('new', 'The first, once more', '--asked', at), 2);
  assert.equal(folders(), 1);
  assert.equal(run('new', 'Not from the trailhead', '--asked', 'none'), 0);
  assert.deepEqual(waiting(), ['Second?']);
});

test('the queue file busy for a moment (Windows, her page reading it): one folder, and its question is off the queue', (t) => {
  const h = tempCfg();
  t.after(h.cleanup);
  asks.add(h.cfg.asksFile, { question: 'Paint the shed?' });
  const { at } = asks.take(h.cfg.asksFile);
  const rename = fs.renameSync;
  let refused = 0;
  t.mock.method(fs, 'renameSync', (from, to) => {
    if (to === h.cfg.asksFile && !refused) { refused += 1; throw Object.assign(new Error('EPERM: operation not permitted, rename'), { code: 'EPERM' }); }
    return rename(from, to);
  });
  const quiet = { write() {} };
  assert.equal(record.main(['new', 'Paint the shed?', '--asked', at], { cfg: h.cfg, out: quiet, err: quiet }), 0);
  assert.equal(refused, 1);
  assert.equal(fs.readdirSync(h.cfg.decisions).length, 1);
  assert.deepEqual(asks.list(h.cfg.asksFile), []);
});
