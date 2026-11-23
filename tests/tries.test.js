import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanWord, insertFrames, missions, prefixFrames, searchFrames, trieLayout, trieNodes } from '../src/demos/tries.js';

const words = ['car', 'card', 'care', 'cat', 'do', 'dog'];

test('a trie has one node per distinct prefix', () => {
  assert.deepEqual(trieNodes(words), ['c', 'ca', 'car', 'card', 'care', 'cat', 'd', 'do', 'dog']);
  assert.deepEqual(trieNodes(['card', 'care']), ['c', 'ca', 'car', 'card', 'care']);
  assert.deepEqual(trieNodes([]), []);
});

test('layout: depth is the prefix length, parents sit over their children, end marks are the words', () => {
  const { nodes, edges } = trieLayout(words);
  const at = Object.fromEntries(nodes.map((node) => [node.id, node]));
  assert.equal(nodes.length, 10); // 9 prefixes + the root
  assert.equal(edges.length, 9);
  for (const node of nodes) assert.equal(node.y, node.id.length);
  assert.equal(at.car.x, (at.card.x + at.care.x) / 2);
  assert.deepEqual(nodes.filter((node) => node.end).map((node) => node.id).sort(), [...words].sort());
  assert.deepEqual(trieLayout([]).nodes, [{ id: '', letter: '', x: 0, y: 0, end: false }]);
});

test('insert shares existing nodes and creates only the missing ones', () => {
  const last = insertFrames(words, 'cart').at(-1);
  assert.deepEqual({ added: last.added, created: last.created, shared: last.shared }, { added: true, created: 1, shared: 3 });
  assert.ok(last.words.includes('cart'));
  assert.equal(insertFrames(words, 'cart').length, 6); // start + 4 letters + end mark
  assert.equal(insertFrames([], 'hi').at(-1).created, 2);
});

test('inserting a prefix of a stored word creates no node, only the end mark', () => {
  const frames = insertFrames(['card'], 'car');
  assert.deepEqual(trieNodes(frames.at(-1).words), trieNodes(['card']));
  assert.equal(frames.at(-1).created, 0);
  assert.ok(frames.at(-1).words.includes('car'));
  const again = insertFrames(['card', 'car'], 'car').at(-1);
  assert.equal(again.added, false);
  assert.deepEqual(again.words, ['card', 'car']);
});

test('search needs the end mark, not just the path', () => {
  const hit = searchFrames(words, 'care').at(-1);
  assert.deepEqual([hit.found, hit.steps, hit.prefixOnly], [true, 4, false]);
  const prefixOnly = searchFrames(['card'], 'car').at(-1);
  assert.deepEqual([prefixOnly.found, prefixOnly.prefixOnly, prefixOnly.miss], [false, true, true]);
  const miss = searchFrames(words, 'cow').at(-1);
  assert.deepEqual([miss.found, miss.steps, miss.prefixOnly, miss.at], [false, 2, false, 'c']);
  assert.equal(searchFrames([], 'a').at(-1).found, false);
});

test('search cost is the word length, whatever else is stored', () => {
  const many = [...words, 'zebra', 'zoo', 'apple', 'ant', 'bee', 'bat'];
  assert.equal(searchFrames(many, 'care').length, searchFrames(['care'], 'care').length);
});

test('prefix search collects the words below the prefix in a-z order', () => {
  const last = prefixFrames(['cat', 'dog', 'care', 'car', 'do', 'card'], 'ca').at(-1);
  assert.deepEqual(last.results, ['car', 'card', 'care', 'cat']);
  assert.equal(last.count, 4);
  assert.deepEqual(prefixFrames(words, 'do').at(-1).results, ['do', 'dog']);
  assert.deepEqual(prefixFrames(words, 'x').at(-1).results, []);
  assert.equal(prefixFrames(words, 'cab').at(-1).count, 0);
  // Only the branch under the prefix is visited.
  for (const f of prefixFrames(words, 'ca')) assert.ok(f.seen.every((id) => id.startsWith('ca')));
});

test('every frame has a caption in both languages and draws a consistent trie', () => {
  for (const lang of ['en', 'bn']) {
    for (const frames of [insertFrames(words, 'dot', lang), searchFrames(words, 'ca', lang), prefixFrames(words, 'c', lang), prefixFrames(words, 'q', lang)]) {
      for (const f of frames) {
        assert.ok(f.caption && !f.caption.includes('undefined'), f.caption);
        assert.ok(trieNodes(f.words, f.partial).includes(f.at) || f.at === '');
      }
    }
  }
  assert.notEqual(searchFrames(words, 'ca', 'bn').at(-1).caption, searchFrames(words, 'ca', 'en').at(-1).caption);
});

test('cleanWord accepts 1 to 6 lowercase letters', () => {
  assert.equal(cleanWord('  Card '), 'card');
  for (const bad of ['', 'ca r', 'c4t', 'toolong', 'কর', null]) assert.equal(cleanWord(bad), null);
});

test('each mission can be completed from the starting words', () => {
  const op = (name, frames, extra) => ({ op: name, ...frames.at(-1), ...extra });
  const done = Object.fromEntries(missions.map((m) => [m.id, m.done]));
  assert.ok(done.share(op('insert', insertFrames(words, 'cab'))));
  assert.ok(done['prefix-only'](op('search', searchFrames(words, 'ca'))));
  assert.ok(!done['prefix-only'](op('search', searchFrames(words, 'cow'))));
  assert.ok(done['mark-only'](op('insert', insertFrames(words, 'ca'))));
  assert.ok(!done['mark-only'](op('insert', insertFrames(words, 'car'))));
  assert.ok(done.complete(op('prefix', prefixFrames(words, 'ca'))));
  for (const m of missions) assert.ok(m.en && m.bn && m.hint.en && m.hint.bn, m.id);
});
