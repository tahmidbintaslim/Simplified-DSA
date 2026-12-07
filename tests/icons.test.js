import assert from 'node:assert/strict';
import test from 'node:test';
import { icon, iconShapes } from '../src/utils/icons.js';

test('authored SVG geometry is preserved for path, rectangle and circle icons', () => {
  assert.deepEqual(iconShapes('back'), [['path', { d: 'M15 5.5 8.5 12l6.5 6.5' }]]);
  assert.deepEqual(iconShapes('pause'), [
    ['rect', { x: '6.5', y: '5', width: '4', height: '14', rx: '1.2' }],
    ['rect', { x: '13.5', y: '5', width: '4', height: '14', rx: '1.2' }],
  ]);
  assert.deepEqual(iconShapes('search')[0], ['circle', { cx: '11', cy: '11', r: '6.5' }]);
});

test('legacy demo player receives the same SVG markup and decorative attributes', () => {
  assert.equal(icon('back'), '<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5.5 8.5 12l6.5 6.5"/></svg>');
  assert.match(icon('pause'), /<rect x="6.5" y="5" width="4" height="14" rx="1.2"\/>/);
});

test('unknown names and inherited properties cannot become SVG markup', () => {
  for (const name of ['unknown', 'toString', 'constructor', '__proto__', '<script>', undefined]) {
    assert.deepEqual(iconShapes(name), []);
    assert.equal(icon(name), '<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"></svg>');
  }
});
