// Authored SVG geometry for the course cards, represented as data, not markup.
const box = (x, y, width = 14, height = 14, on = false) =>
  ['rect', { x, y, width, height, rx: 3, className: on ? 'on' : '' }];
const dot = (cx, cy, on = false, r = 5) =>
  ['circle', { cx, cy, r, className: on ? 'on' : '' }];
const line = (d, className) => ['path', className ? { d, className } : { d }];

const GLYPHS = {
  'arrays-and-strings': [0, 1, 2, 3].map((i) => box(4 + i * 17, 15, 14, 14, i === 2)),
  'linked-lists': [
    ...[0, 1, 2].map((i) => box(4 + i * 25, 15, 14, 14, i === 0)),
    line('M18 22h11M43 22h11m-4-4 4 4-4 4M25 18l4 4-4 4'),
  ],
  'stacks-and-queues': [
    ...[0, 1, 2].map((i) => box(8, 30 - i * 12, 24, 9, i === 2)),
    ...[0, 1, 2].map((i) => box(40 + i * 10, 17, 8, 12, i === 0)),
  ],
  'hash-tables': [
    ...[0, 1, 2].map((i) => box(4, 5 + i * 13, 12, 9, i === 1)),
    line('M16 9.5h14M16 22.5h14M16 35.5h14'), box(32, 18, 14, 9, true),
    line('M46 22.5h6'), box(52, 18, 14, 9),
  ],
  'binary-search-trees': [
    line('M36 10 20 24M36 10l16 14M20 24l-8 12M20 24l8 12'),
    dot(36, 10, true), dot(20, 24), dot(52, 24), dot(12, 36, false, 4), dot(28, 36, false, 4),
  ],
  'big-o': [
    line('M8 38h56M8 38V6'), line('M8 34h54'), line('M8 36 62 12'),
    line('M8 36C34 34 50 26 58 6', 'on-line'),
  ],
  'binary-search': [
    ...[0, 1, 2, 3, 4].map((i) => box(3 + i * 13.5, 15, 11, 14, i === 2)),
    line('M36 35v6m-4-3 4-4 4 4'),
  ],
  sorting: [14, 26, 8, 32, 20].map((h, i) => box(9 + i * 11.5, 40 - h, 8, h, i === 3)),
  'graph-traversal': [
    line('M14 12h22M14 12v20M36 12l20 10M14 32h22M36 32l20-10M36 12v20'),
    dot(14, 12, true), dot(36, 12, true), dot(14, 32), dot(36, 32), dot(56, 22),
  ],
  'two-pointers': [
    ...[0, 1, 2, 3, 4].map((i) => box(3 + i * 13.5, 8, 11, 14, i === 0 || i === 4)),
    line('M8.5 38v-9m-4 4 4-4 4 4M62.5 38v-9m-4 4 4-4 4 4M18 34h10m-4-3 4 3-4 3M53 34H43m4-3-4 3 4 3'),
  ],
  'sliding-window': [
    ...[0, 1, 2, 3, 4].map((i) => box(3 + i * 13.5, 15, 11, 14)),
    ['rect', { x: 14.5, y: 10, width: 42, height: 24, rx: 5, className: 'frame' }],
  ],
  'fast-and-slow-pointers': [
    ['circle', { cx: 44, cy: 22, r: 14, className: 'ring' }], line('M4 22h26'),
    dot(12, 22), dot(30, 22), dot(58, 22, true), dot(44, 8), dot(44, 36, true),
  ],
  'prefix-sums': [
    ...[0, 1, 2, 3].map((i) => box(4 + i * 17, 6, 14, 12)),
    ...[0, 1, 2, 3].map((i) => box(4 + i * 17, 26, 14, 12, i === 3)),
    line('M11 18v8M28 18v8M45 18v8M62 18v8'),
  ],
  heaps: [
    line('M36 8 22 22M36 8l14 14M22 22l-8 14M22 22l8 14'),
    dot(36, 8, true, 6), dot(22, 22), dot(50, 22), dot(14, 36, false, 4), dot(30, 36, false, 4),
  ],
  tries: [
    line('M36 6 20 20M36 6l16 14M20 20v16M52 20 44 36M52 20l8 16'),
    dot(36, 6, true, 4), dot(20, 20, true, 4), dot(52, 20, false, 4),
    dot(20, 36, true, 4), dot(44, 36, false, 4), dot(60, 36, false, 4),
  ],
  'dynamic-programming': [0, 1, 2].flatMap((r) =>
    [0, 1, 2, 3].map((c) => box(6 + c * 16, 4 + r * 13, 12, 9, r + c >= 4 || (r === 2 && c === 1)))),
};

export const glyphShapes = (topic) =>
  Object.hasOwn(GLYPHS, topic) ? GLYPHS[topic] : GLYPHS['arrays-and-strings'];
