import assert from 'node:assert/strict';
import test from 'node:test';
import { glyphShapes } from '../src/utils/card-glyphs.js';

test('card art keeps the array glyph and its highlighted cell', () => {
  const shapes = glyphShapes('arrays-and-strings');
  assert.deepEqual(shapes.map(([tag, props]) => [tag, props.x, props.className]), [
    ['rect', 4, ''], ['rect', 21, ''], ['rect', 38, 'on'], ['rect', 55, ''],
  ]);
});

test('custom card variants preserve path and overlay classes', () => {
  assert.deepEqual(glyphShapes('big-o').at(-1), [
    'path', { className: 'on-line', d: 'M8 36C34 34 50 26 58 6' },
  ]);
  assert.equal(glyphShapes('sliding-window').at(-1)[1].className, 'frame');
  assert.equal(glyphShapes('fast-and-slow-pointers')[0][1].className, 'ring');
});

test('unknown or inherited keys use the normal fallback glyph', () => {
  for (const topic of ['unknown', 'toString', undefined]) {
    assert.deepEqual(glyphShapes(topic), glyphShapes('arrays-and-strings'));
  }
});
