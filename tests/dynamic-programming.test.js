import { test } from 'node:test';
import assert from 'node:assert/strict';

// The demo file also holds DOM code; only its pure exports are loaded here.
const load = async () => {
  try {
    return await import('../src/demos/dynamic-programming.js');
  } catch (error) {
    return { error };
  }
};
const dp = await load();
const { default: exercises } = await import('../src/content/exercises/dynamic-programming.js');

test('exercises: solutions pass and starters do not', () => {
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
  for (const exercise of exercises) {
    assert.ok(passes(exercise.solution, exercise), `${exercise.id}: solution fails`);
    assert.ok(!passes(exercise.starter, exercise), `${exercise.id}: starter passes`);
    for (const text of [exercise.title, exercise.prompt, exercise.hint]) assert.ok(text.en && /[ঀ-৿]/.test(text.bn));
  }
});

test('the dynamic programming module loads in node', () => assert.equal(dp.error, undefined, String(dp.error)));

test('the call tree explodes, and remembering answers makes it linear', () => {
  const { callTree, countCalls, treeNodes } = dp;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((n) => countCalls(n)), [1, 1, 3, 5, 9, 15, 25]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => countCalls(n, true)), [1, 3, 5, 7, 9, 11]); // 2n - 1
  assert.equal(countCalls(20), 21891);
  assert.equal(countCalls(20, true), 39);
  const tree = callTree(5);
  assert.equal(tree.value, 8);
  const nodes = treeNodes(tree);
  assert.equal(nodes.filter((node) => node.n === 2).length, 3);
  assert.equal(nodes.filter((node) => node.n === 3).length, 2);
  // With memory: ways(2) under ways(4) and ways(3) under ways(5) are lookups; all below them is gone.
  assert.deepEqual(nodes.filter((node) => node.state === 'hit').map((node) => node.n), [2, 3]);
  assert.equal(nodes.filter((node) => node.state === 'pruned').length, 6);
});

const filled = (frames) => frames.at(-1).table;
const wellFormed = (frames) => {
  for (const frame of frames) {
    assert.ok(frame.caption);
    // A cell only ever reads cells that were filled in an earlier frame.
    const before = frames[frames.indexOf(frame) - 1]?.table;
    for (const [r, c] of frame.from) assert.notEqual(before[r][c], null);
    if (frame.pick) assert.ok(frame.from.some(([r, c]) => r === frame.pick[0] && c === frame.pick[1]));
  }
};

test('climbing stairs fills ways[i] = ways[i-1] + ways[i-2]', () => {
  const frames = dp.stairsFrames(6);
  assert.deepEqual(filled(frames), [[1, 1, 2, 3, 5, 8, 13]]);
  assert.equal(frames.length, 9); // start + 7 cells + answer
  assert.deepEqual(frames[5], { ...frames[5], cell: [0, 4], from: [[0, 3], [0, 2]], line: 3 });
  assert.equal(frames.at(-1).vars.answer, 13);
  wellFormed(frames);
  assert.deepEqual(filled(dp.stairsFrames(1)), [[1, 1]]);
  assert.deepEqual(filled(dp.stairsFrames(10))[0].at(-1), 89);
  assert.notEqual(dp.stairsFrames(4, 'bn')[1].caption, dp.stairsFrames(4)[1].caption);
});

test('grid paths adds the cell above and the cell to the left', () => {
  const frames = dp.gridPathsFrames(3, 4);
  assert.deepEqual(filled(frames), [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, 10]]);
  assert.equal(frames.length, 14); // start + 12 cells + answer
  assert.equal(frames.at(-1).vars.answer, 10);
  const last = frames.at(-2);
  assert.deepEqual([last.cell, last.from], [[2, 3], [[1, 3], [2, 2]]]);
  assert.deepEqual(frames[2].from, [[0, 0]]); // first row: only a left neighbour
  wellFormed(frames);
  assert.equal(dp.gridPathsFrames(5, 6).at(-1).vars.answer, 126); // C(9, 4)
  assert.equal(dp.gridPathsFrames(2, 2, [], 'bn').at(-1).vars.answer, 2);
});

test('a blocked cell holds 0 and removes the routes through it', () => {
  assert.deepEqual(filled(dp.gridPathsFrames(3, 4, ['1,1'])), [[1, 1, 1, 1], [1, 0, 1, 2], [1, 1, 2, 4]]);
  assert.equal(dp.gridPathsFrames(3, 4, ['1,3', '2,2']).at(-1).vars.answer, 0);
  assert.equal(dp.gridPathsFrames(2, 2, ['0,0']).at(-1).vars.answer, 2); // the start is never blocked
});

test('coin change keeps the best of every coin, where greedy can lose', () => {
  const frames = dp.coinChangeFrames([1, 3, 4], 6);
  assert.deepEqual(filled(frames), [[0, 1, 2, 1, 1, 2, 2]]);
  const six = frames.at(-2);
  assert.deepEqual([six.cell, six.from, six.pick], [[0, 6], [[0, 5], [0, 3], [0, 2]], [0, 3]]);
  wellFormed(frames);
  assert.equal(dp.greedyCoins([1, 3, 4], 6), 3); // 4 + 1 + 1
  assert.equal(dp.greedyCoins([1, 3, 4], 7), 2);
  assert.equal(dp.greedyCoins([1, 3, 4], 10), 4);
  assert.equal(dp.coinChangeFrames([1, 3, 4], 10).at(-1).vars.answer, 3);
  // Amounts that cannot be made are marked, not counted.
  assert.deepEqual(filled(dp.coinChangeFrames([2, 5], 6)), [[0, '×', 1, '×', 2, 1, 3]]);
  assert.equal(dp.greedyCoins([2, 5], 6), null);
  assert.equal(dp.coinChangeFrames([2], 3).at(-1).vars.answer, '×');
});

test('each mission is completed by the event it describes, and only then', () => {
  const hits = (detail) => dp.missions.filter((m) => m.done(detail)).map((m) => m.id);
  for (const m of dp.missions) assert.ok(m.en && m.bn && m.hint.en && m.hint.bn, m.id);
  assert.deepEqual(hits({ op: 'filled', problem: 'stairs', answer: 13, walls: 0, greedy: null }), ['stairs']);
  assert.deepEqual(hits({ op: 'filled', problem: 'grid', answer: 10, walls: 0, greedy: null }), ['grid']);
  assert.deepEqual(hits({ op: 'filled', problem: 'grid', answer: 0, walls: 2, greedy: null }), ['grid', 'wall']);
  assert.deepEqual(hits({ op: 'filled', problem: 'coins', answer: 2, walls: 0, greedy: 3 }), ['greedy']);
  assert.deepEqual(hits({ op: 'filled', problem: 'coins', answer: 2, walls: 0, greedy: 2 }), []);
  assert.deepEqual(hits({ op: 'predict', right: true }), []);
  assert.ok(dp.default['dp-table'].mount && dp.default['dp-table'].bn.title);
});
