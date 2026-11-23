import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { exercises } from '../src/content/exercises/index.js';
import { problems, sites } from '../src/content/practice.js';
import { curriculum } from '../src/content/curriculum.js';
import { same } from '../lib/runner.js';

const lessonIds = curriculum.flatMap((s) => s.lessons.map((l) => l.id));
// What the browser worker does, in node: define the function, call it on a copy of the arguments.
const passes = (code, fn, tests) => {
  let f;
  try {
    f = vm.runInNewContext(`${code}\n;typeof ${fn} === 'function' ? ${fn} : null`, {}, { timeout: 1000 });
  } catch {
    return false;
  }
  return !!f && tests.every((t) => {
    try {
      return same(vm.runInNewContext('f(...args)', { f, args: structuredClone(t.args) }, { timeout: 1000 }), t.expect);
    } catch {
      return false;
    }
  });
};

test('every lesson has two coding exercises whose solution passes and whose starter does not', () => {
  for (const id of lessonIds) {
    const list = exercises[id];
    assert.equal(list?.length, 2, `${id}: two exercises`);
    assert.equal(new Set(list.map((e) => e.id)).size, 2, `${id}: unique ids`);
    for (const e of list) {
      for (const field of ['title', 'prompt', 'hint']) assert.ok(e[field]?.en && e[field]?.bn, `${id}/${e.id} ${field}`);
      assert.ok(e.tests.length >= 4, `${id}/${e.id} has enough tests`);
      assert.ok(passes(e.solution, e.fn, e.tests), `${id}/${e.id}: the solution passes its tests`);
      assert.ok(!passes(e.starter, e.fn, e.tests), `${id}/${e.id}: the starter must not already pass`);
    }
  }
});

test('every lesson has practice problems on known sites', () => {
  const names = new Set(sites.map((s) => s.name));
  for (const s of sites) assert.ok(/^https:\/\//.test(s.url) && s.note_en && s.note_bn && ['interview', 'contest', 'basics'].includes(s.kind) && ['yes', 'mostly', 'partly'].includes(s.free), s.name);
  for (const id of lessonIds) {
    const list = problems[id];
    assert.ok(list?.length >= 5, `${id}: at least five problems`);
    assert.equal(new Set(list.map((p) => p.url)).size, list.length, `${id}: no repeated link`);
    for (const p of list) {
      assert.ok(/^https:\/\//.test(p.url) && p.title && p.why_en && p.why_bn, `${id}: ${p.title}`);
      assert.ok(names.has(p.site), `${id}: ${p.site} is a listed site`);
      assert.ok(['easy', 'medium', 'hard'].includes(p.level), `${id}: ${p.title} level`);
    }
  }
});
