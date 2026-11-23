import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heapCode, heapifyFrames, heapPeekFrames, heapPopFrames, heapPushFrames, isMinHeap, missions, parentOf } from '../src/demos/heaps.js';
import exercises from '../src/content/exercises/heaps.js';

const sorted = (values) => [...values].sort((a, b) => a - b);
const swaps = (frames) => frames.filter((frame) => frame.swap).length;
// A fixed pseudo-random sequence, so failures can be reproduced.
const sequence = (count, seed = 7) => Array.from({ length: count }, (_, i) => (seed * (i + 3) * 37 + i * i * 11) % 100);

test('parentOf and isMinHeap follow the index arithmetic', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 9].map(parentOf), [0, 0, 1, 1, 2, 2, 4]);
  assert.ok(isMinHeap([]));
  assert.ok(isMinHeap([2, 5, 3, 9, 7, 8, 4]));
  assert.ok(isMinHeap([4, 4, 4]));
  assert.ok(!isMinHeap([2, 5, 3, 4])); // 4 sits under 5
});

test('push matches the lesson trace: 1 climbs to the root in 3 swaps', () => {
  const frames = heapPushFrames([2, 5, 3, 9, 7, 8, 4], 1);
  assert.deepEqual(frames[0].values, [2, 5, 3, 9, 7, 8, 4, 1]);
  assert.deepEqual(frames.at(-1).values, [1, 2, 3, 5, 7, 8, 4, 9]);
  assert.equal(swaps(frames), 3);
  assert.equal(frames.at(-1).active, 0);
});

test('push stops at once when the parent is not bigger, and handles an empty heap', () => {
  const stay = heapPushFrames([2, 5, 3], 6);
  assert.deepEqual(stay.at(-1).values, [2, 5, 3, 6]);
  assert.equal(swaps(stay), 0);
  assert.deepEqual(heapPushFrames([], 9).at(-1).values, [9]);
  // An equal value does not pass its parent.
  assert.equal(swaps(heapPushFrames([4, 6], 4)), 0);
});

test('pop matches the lesson trace and returns to the first heap', () => {
  const frames = heapPopFrames([1, 2, 3, 5, 7, 8, 4, 9]);
  assert.equal(frames[0].vars.top, 1);
  assert.deepEqual(frames[1].values, [9, 2, 3, 5, 7, 8, 4]);
  assert.deepEqual(frames.at(-1).values, [2, 5, 3, 9, 7, 8, 4]);
  assert.equal(swaps(frames), 2);
});

test('pop on an empty heap and on a single value', () => {
  assert.deepEqual(heapPopFrames([]).at(-1).values, []);
  assert.equal(heapPopFrames([]).length, 1);
  assert.deepEqual(heapPopFrames([5]).at(-1).values, []);
});

test('pushing then popping everything gives sorted order, and every frame keeps all values', () => {
  for (const input of [[], [1], [5, 1, 4, 2, 8], [3, 3, 1, 2, 1], [9, 8, 7, 6, 5, 4, 3, 2, 1], sequence(15)]) {
    let heap = [];
    for (const value of input) {
      const frames = heapPushFrames(heap, value);
      for (const frame of frames) assert.deepEqual(sorted(frame.values), sorted([...heap, value]));
      heap = frames.at(-1).values;
      assert.ok(isMinHeap(heap), `after pushing ${value}: ${heap}`);
      assert.ok(swaps(frames) <= Math.floor(Math.log2(heap.length)));
    }
    const out = [];
    while (heap.length) {
      out.push(heap[0]);
      const frames = heapPopFrames(heap);
      heap = frames.at(-1).values;
      assert.ok(isMinHeap(heap));
      assert.ok(swaps(frames) <= Math.floor(Math.log2(heap.length + 1)));
    }
    assert.deepEqual(out, sorted(input));
  }
});

test('heapify builds a heap in fewer than n swaps', () => {
  for (const input of [[], [4], [2, 1], [9, 4, 7, 1, 8, 2], [9, 8, 7, 6, 5, 4, 3, 2, 1], [1, 2, 3, 4, 5], sequence(15), sequence(15, 13), Array.from({ length: 15 }, (_, i) => 15 - i)]) {
    const frames = heapifyFrames(input);
    const heap = frames.at(-1).values;
    assert.ok(isMinHeap(heap), `${input} -> ${heap}`);
    assert.deepEqual(sorted(heap), sorted(input));
    assert.ok(input.length < 2 || swaps(frames) < input.length);
    assert.deepEqual(frames[0].values, input);
  }
  // The deep dive's number: 15 values in the worst order take 11 swaps.
  assert.equal(swaps(heapifyFrames(Array.from({ length: 15 }, (_, i) => 15 - i))), 11);
  // The lesson's own example.
  assert.deepEqual(heapifyFrames([9, 4, 7, 1, 8, 2]).at(-1).values, [1, 4, 2, 9, 8, 7]);
});

test('frames are well formed in both languages', () => {
  const builds = (lang) => [
    [heapPushFrames([2, 5, 3, 9], 1, lang), heapCode.push],
    [heapPopFrames([2, 5, 3, 9, 7], lang), heapCode.pop],
    [heapPopFrames([], lang), heapCode.pop],
    [heapifyFrames([9, 4, 7, 1, 8, 2], lang), heapCode.build],
    [heapPeekFrames([2, 5, 3], lang), heapCode.peek],
    [heapPeekFrames([], lang), heapCode.peek],
  ];
  for (const lang of ['en', 'bn']) {
    for (const [frames, code] of builds(lang)) {
      for (const frame of frames) {
        assert.ok(frame.caption.length > 0);
        assert.ok(!/undefined|NaN/.test(frame.caption), frame.caption);
        assert.ok(frame.line >= -1 && frame.line < code.length);
        assert.ok(frame.active < frame.values.length);
        for (const i of [...frame.compare, ...frame.moved]) assert.ok(i >= 0 && i < frame.values.length);
      }
    }
  }
  const en = builds('en').flatMap(([frames]) => frames.map((frame) => frame.caption));
  const bn = builds('bn').flatMap(([frames]) => frames.map((frame) => frame.caption));
  assert.equal(en.length, bn.length);
  en.forEach((caption, i) => assert.notEqual(caption, bn[i]));
  assert.ok(bn.every((caption) => /[ঀ-৿]/.test(caption)));
});

test('missions are reachable from real operations', () => {
  const by = Object.fromEntries(missions.map((mission) => [mission.id, mission]));
  assert.ok(by.root.done({ op: 'push', atRoot: true, swaps: 3, size: 8 }));
  assert.ok(!by.root.done({ op: 'push', atRoot: false, swaps: 1, size: 8 }));
  assert.ok(by.stay.done({ op: 'push', atRoot: false, swaps: 0, size: 8 }));
  assert.ok(by.drain.done({ op: 'pop', empty: false, size: 0 }));
  assert.ok(!by.drain.done({ op: 'pop', empty: true, size: 0 }));
  assert.ok(by.build.done({ op: 'build', n: 7, swaps: 3 }));
  for (const mission of missions) assert.ok(mission.en && mission.bn && mission.hint.en && mission.hint.bn);
});

/* ---------- Exercises: every solution passes, every starter fails ---------- */

const passes = (code, exercise) => {
  const fn = new Function(`${code}\nreturn ${exercise.fn};`)();
  return exercise.tests.every(({ args, expect }) => {
    try {
      assert.deepEqual(fn(...structuredClone(args)), expect);
      return true;
    } catch {
      return false;
    }
  });
};

test('heap exercises: solutions pass and starters do not', () => {
  assert.equal(exercises.length, 2);
  for (const exercise of exercises) {
    assert.ok(exercise.tests.length >= 4 && exercise.tests.length <= 7);
    assert.ok(passes(exercise.solution, exercise), `${exercise.id}: solution fails`);
    assert.ok(!passes(exercise.starter, exercise), `${exercise.id}: starter passes`);
    for (const text of [exercise.title, exercise.prompt, exercise.hint]) assert.ok(text.en && /[ঀ-৿]/.test(text.bn));
  }
});
