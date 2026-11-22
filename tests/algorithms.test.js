import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  binarySearchCode,
  bruteForcePairChecks,
  bruteForceWindowAdds,
  pairSumCode,
  pairSumFrames,
  binarySearchFrames,
  bstInOrder,
  bstInsert,
  bstLayout,
  bstSearchPath,
  gridTraversalFrames,
  simpleHash,
  sortingAlgorithms,
  traversalCode,
  windowSumCode,
  windowSumFrames,
} from '../src/demos/algorithms.js';

const inputs = [[], [1], [5, 1, 4, 2, 8], [3, 3, 1, 2, 1], [9, 8, 7, 6, 5, 4, 3, 2, 1], [1, 2, 3, 4]];

for (const [id, algorithm] of Object.entries(sortingAlgorithms)) {
  test(`${id} sort ends sorted and never loses values`, () => {
    for (const input of inputs) {
      const frames = algorithm.frames(input);
      const expected = [...input].sort((a, b) => a - b);
      assert.deepEqual(frames.at(-1).values, expected);
      for (const frame of frames) {
        assert.deepEqual([...frame.values].sort((a, b) => a - b), expected);
        assert.ok(frame.caption);
      }
    }
  });
}

test('bubble sort stops after one pass on sorted input', () => {
  // Start + 3 compares + end-of-pass + "stop early" + done.
  assert.equal(sortingAlgorithms.bubble.frames([1, 2, 3, 4]).length, 7);
});

test('binary search finds every present value and rejects absent ones', () => {
  const sorted = [3, 9, 14, 21, 30, 42, 57];
  sorted.forEach((value, index) => assert.equal(binarySearchFrames(sorted, value).at(-1).found, index));
  assert.equal(binarySearchFrames(sorted, 10).at(-1).found, -1);
  assert.equal(binarySearchFrames([], 1).at(-1).found, -1);
  // log2(1024) + 1 checks at most.
  const big = Array.from({ length: 1024 }, (_, i) => i);
  assert.ok(binarySearchFrames(big, 777).length <= 11);
});

test('BFS finds a shortest path; DFS finds some path', () => {
  const options = { rows: 3, cols: 3, walls: new Set(['1,1']), start: [0, 0], goal: [2, 2] };
  const bfs = gridTraversalFrames({ ...options, mode: 'bfs' }).at(-1);
  const dfs = gridTraversalFrames({ ...options, mode: 'dfs' }).at(-1);
  assert.equal(bfs.path.length - 1, 4);
  assert.deepEqual([bfs.path[0], bfs.path.at(-1)], ['0,0', '2,2']);
  assert.ok(dfs.path.length - 1 >= 4);
  assert.deepEqual([dfs.path[0], dfs.path.at(-1)], ['0,0', '2,2']);
});

test('traversal reports an unreachable goal', () => {
  const walls = new Set(['0,1', '1,0', '1,1']);
  const last = gridTraversalFrames({ rows: 2, cols: 2, walls, start: [0, 0], goal: [1, 1], mode: 'bfs' }).at(-1);
  assert.deepEqual(last.path, []);
});

test('simpleHash is the sum of code points modulo bucket count', () => {
  assert.deepEqual(simpleHash('cat', 7), { codes: [99, 97, 116], sum: 312, index: 4 });
  assert.equal(simpleHash('act', 7).index, simpleHash('cat', 7).index);
});

test('BST keeps values ordered, rejects duplicates, and lays out without overlap', () => {
  let root = null;
  for (const value of [50, 30, 70, 20, 40, 60, 80, 40]) root = bstInsert(root, value);
  assert.deepEqual(bstInOrder(root), [20, 30, 40, 50, 60, 70, 80]);
  assert.deepEqual(bstSearchPath(root, 60), { path: [50, 70, 60], found: true });
  assert.deepEqual(bstSearchPath(root, 65), { path: [50, 70, 60], found: false });
  const { nodes, edges } = bstLayout(root);
  assert.equal(new Set(nodes.map((node) => node.x)).size, nodes.length);
  assert.equal(edges.length, nodes.length - 1);
});

test('every step points at a real pseudocode line', () => {
  const inRange = (frames, code) => frames.every((f) => f.line === -1 || (f.line >= 0 && f.line < code.length));
  for (const algorithm of Object.values(sortingAlgorithms)) {
    assert.ok(inRange(algorithm.frames([5, 1, 4, 2, 8]), algorithm.code), algorithm.label);
  }
  assert.ok(inRange(binarySearchFrames([1, 3, 5, 7], 5), binarySearchCode));
  assert.ok(inRange(binarySearchFrames([1, 3, 5, 7], 4), binarySearchCode));
  for (const mode of ['bfs', 'dfs']) {
    const frames = gridTraversalFrames({ rows: 3, cols: 3, walls: new Set(), start: [0, 0], goal: [2, 2], mode });
    assert.ok(inRange(frames, traversalCode(mode)), mode);
  }
});

test('two pointers finds the pair a brute-force search finds, in at most n - 1 steps', () => {
  const sorted = [1, 2, 4, 7, 11, 15];
  for (let target = 0; target <= 30; target++) {
    const last = pairSumFrames(sorted, target).at(-1);
    const bruteHasPair = sorted.some((a, i) => sorted.slice(i + 1).some((b) => a + b === target));
    assert.equal(Boolean(last.found), bruteHasPair, `target ${target}`);
    if (last.found) assert.equal(sorted[last.found[0]] + sorted[last.found[1]], target);
    assert.ok(pairSumFrames(sorted, target).length <= sorted.length, `target ${target} step count`);
  }
  assert.equal(bruteForcePairChecks([1, 2, 4, 7, 11, 15], 26), 15);
  assert.equal(pairSumFrames([], 3).at(-1).found, null);
});

test('sliding window matches recomputing every window from scratch', () => {
  const values = [2, 1, 5, 1, 3, 2, 9, 4];
  for (let k = 1; k <= values.length; k++) {
    let expected = -Infinity;
    for (let s = 0; s + k <= values.length; s++) {
      expected = Math.max(expected, values.slice(s, s + k).reduce((a, b) => a + b, 0));
    }
    const last = windowSumFrames(values, k).at(-1);
    assert.equal(last.best, expected, `k = ${k}`);
    assert.equal(values.slice(last.bestStart, last.bestStart + k).reduce((a, b) => a + b, 0), expected);
  }
  assert.equal(windowSumFrames(values, 0).at(-1).best, null);
  assert.equal(bruteForceWindowAdds(8, 3), 18);
});

test('pattern frames point at real pseudocode lines', () => {
  const inRange = (frames, code) => frames.every((f) => f.line === -1 || (f.line >= 0 && f.line < code.length));
  assert.ok(inRange(pairSumFrames([1, 3, 5, 9], 8), pairSumCode));
  assert.ok(inRange(pairSumFrames([1, 3, 5, 9], 100), pairSumCode));
  assert.ok(inRange(windowSumFrames([4, 2, 7, 1, 8], 2), windowSumCode));
});

test('array insert shifts one value per step and ends with the value in place', async () => {
  const { arrayInsertFrames } = await import('../src/demos/algorithms.js');
  const frames = arrayInsertFrames([4, 8, 15, 16, 42], 2, 23);
  assert.deepEqual(frames.at(-1).values, [4, 8, 23, 15, 16, 42]);
  assert.equal(frames.length, 1 + 3 + 1); // make room, three shifts, write
  assert.match(frames.at(-1).caption, /3 values shifted right/);
  // Never a duplicated value mid-shift: the gap travels instead.
  for (const f of frames) assert.equal(f.values.filter((v) => v === 15).length, 1);
  // At the end nothing shifts, and the caption must not call that O(n).
  assert.match(arrayInsertFrames([1, 2], 2, 9).at(-1).caption, /Nothing had to shift.*O\(1\)/);
});

test('array delete closes the gap one step at a time', async () => {
  const { arrayDeleteFrames } = await import('../src/demos/algorithms.js');
  const frames = arrayDeleteFrames([4, 8, 15, 16, 42], 1);
  assert.deepEqual(frames.at(-1).values, [4, 15, 16, 42]);
  assert.match(frames.at(-1).caption, /3 values shifted left/);
  assert.match(arrayDeleteFrames([7], 0).at(-1).caption, /Nothing had to shift.*O\(1\)/);
});

test('fast and slow pointers meet on a loop and find the middle without one', async () => {
  const { fastSlowFrames } = await import('../src/demos/algorithms.js');
  // Brute-force truth: walk with a visited set.
  const hasLoop = (n, loopTo) => {
    const seen = new Set();
    for (let i = 0; i >= 0; i = i + 1 < n ? i + 1 : loopTo) {
      if (seen.has(i)) return true;
      seen.add(i);
    }
    return false;
  };
  for (let n = 1; n <= 12; n++) {
    for (let loopTo = -1; loopTo < n; loopTo++) {
      const last = fastSlowFrames(n, loopTo).at(-1);
      assert.equal(last.met, hasLoop(n, loopTo), `n=${n} loopTo=${loopTo}`);
      if (loopTo === -1) assert.equal(last.slow, Math.floor(n / 2), `middle of ${n}`);
    }
  }
  assert.match(fastSlowFrames(6, 2).at(-1).caption, /they meet/);
});

test('prefix sums answer any range with one subtraction', async () => {
  const { prefixSumFrames } = await import('../src/demos/algorithms.js');
  const values = [3, -1, 4, 1, 5, 9, 2];
  for (let l = 0; l < values.length; l++) {
    for (let r = l; r < values.length; r++) {
      const last = prefixSumFrames(values, l, r).at(-1);
      assert.equal(last.query.sum, values.slice(l, r + 1).reduce((a, b) => a + b, 0));
    }
  }
  const frames = prefixSumFrames(values, 1, 3);
  assert.deepEqual(frames.at(-2).prefix, [0, 3, 2, 6, 7, 12, 21, 23]);
  assert.equal(prefixSumFrames(values, 4, 2).at(-1).query, null);
});

test('identity keys follow values, even when the caller mutates its array in place', async () => {
  const { identityKeys } = await import('../src/demos/motion.js');
  const keys = identityKeys();
  const values = [7, 3, 9];
  const [k7, k3, k9] = keys(values);
  values.unshift(5); // the linked list inserts at the head in place
  const next = keys(values);
  assert.deepEqual(next.slice(1), [k7, k3, k9]);
  assert.ok(next[0] && !next.slice(1).includes(next[0]));
  // Duplicates are matched left to right; a swap trades keys.
  const swap = identityKeys();
  const [a, b] = swap([4, 4, 1]);
  assert.deepEqual(swap([1, 4, 4]).slice(1), [a, b]);
});

test('bug lab: the correct search always finds; each classic bug fails in its own way', async () => {
  const { binarySearchVariant } = await import('../src/demos/algorithms.js');
  const values = [3, 9, 14, 21, 30];
  for (const target of [...values, 10, 99, 1]) {
    const ok = binarySearchVariant(values, target);
    assert.equal(ok.result, values.includes(target) ? 'found' : 'not-found', `correct search for ${target}`);
  }
  // lo < hi skips the last candidate: 30 ends as the only value left and is never checked.
  assert.equal(binarySearchVariant(values, 30, { strict: true }).result, 'missed');
  // hi = mid never shrinks once lo == hi and the value there is too big.
  assert.equal(binarySearchVariant(values, 10, { hiMid: true }).result, 'stuck');
  // Both bugs together still find the middle value on the first check.
  assert.equal(binarySearchVariant(values, 14, { strict: true, hiMid: true }).result, 'found');
});

test('captions come in Bangla on request; the steps themselves do not change', async () => {
  const m = await import('../src/demos/algorithms.js');
  const grid = { rows: 3, cols: 3, walls: new Set(['1,1']), start: [0, 0], goal: [2, 2], mode: 'bfs' };
  const runs = [
    ...Object.values(sortingAlgorithms).map((a) => (lang) => a.frames([5, 1, 4, 2, 8], lang)),
    (lang) => binarySearchFrames([1, 3, 5, 7], 4, lang),
    (lang) => gridTraversalFrames(grid, lang),
    (lang) => gridTraversalFrames({ ...grid, walls: new Set(['1,2', '2,1']) }, lang),
    (lang) => pairSumFrames([1, 3, 4, 6], 7, lang),
    (lang) => windowSumFrames([2, 1, 5, 1], 2, lang),
    (lang) => windowSumFrames([2, 1], 5, lang),
    (lang) => m.fastSlowFrames(6, 2, lang),
    (lang) => m.fastSlowFrames(5, -1, lang),
    (lang) => m.prefixSumFrames([3, -1, 4], 0, 2, lang),
    (lang) => m.prefixSumFrames([3, -1, 4], 2, 0, lang),
  ];
  const strip = (frames) => frames.map(({ caption, ...rest }) => rest);
  for (const run of runs) {
    const en = run();
    const bn = run('bn');
    assert.deepEqual(strip(bn), strip(en));
    assert.deepEqual(run('xx').map((f) => f.caption), en.map((f) => f.caption), 'unknown language falls back to English');
    for (const f of bn) assert.match(f.caption, /[\u0964\u0980-\u09FF]/, f.caption);
  }
});
