import { animate } from 'motion';
import { cellHtml, identityKeys, patchRow, reduceMotion, SPRING } from './motion.js';
import { createPlayer } from './player.js';

/**
 * Heaps: a min-heap drawn as its tree and its array at once.
 *
 * The algorithm lives in the pure frame builders below (no DOM). Every frame
 * is { values, active, compare, moved, swap, line, vars, caption }:
 * `values` is the whole array at that moment, `active` the index being sifted,
 * `compare` the indexes it is checked against, `moved` the index it just left,
 * and `swap` is true on frames where two values traded places.
 */

export const parentOf = (i) => Math.floor((i - 1) / 2);

/** True when every parent is no bigger than its children. */
export const isMinHeap = (values) => values.every((value, i) => i === 0 || values[parentOf(i)] <= value);

export const heapCode = {
  push: [
    'put x at the end, i = last index',
    'while i > 0 and heap[i] < heap[parent(i)]:',
    '  swap heap[i] with heap[parent(i)]',
    '  i = parent(i)',
  ],
  pop: [
    'top = heap[0]',
    'move the last value to index 0, i = 0',
    'while heap[i] is bigger than its smaller child:',
    '  swap heap[i] with that child',
    '  i = that child\'s index',
    'return top',
  ],
  build: [
    'for i from n // 2 - 1 down to 0:',
    '  sift heap[i] down',
  ],
  peek: ['return heap[0]'],
};

const HEAP_WORDS = {
  en: {
    swaps: (k) => `${k} swap${k === 1 ? '' : 's'}`,
    append: (v, i) => `Put ${v} in the first free slot, index ${i}. The tree keeps its shape. Only the order might be broken, and only on the path above it.`,
    upSwap: (v, pv, i, p) => `The parent of index ${i} is index (${i} - 1) // 2 = ${p}. ${v} < ${pv}, so the child is smaller than its parent: swap them.`,
    upStop: (v, pv, i, p, k, s) => `The parent of index ${i} is index ${p}. ${pv} ≤ ${v}: the parent is not bigger, so the order holds. Done in ${s}.`,
    swapped: (v, i, other, j) => `${v} is now at index ${i} and ${other} at index ${j}. Nothing else moved.`,
    atRoot: (v, s) => `${v} is at index 0, the root. Nothing is above it to compare with. Done in ${s}: at most one per level.`,
    empty: 'The heap is empty: there is nothing to remove.',
    take: (v) => `The smallest value is always at index 0. Take out ${v}. That leaves a hole at the root.`,
    lastOne: (v) => `${v} was the only value. The heap is empty now.`,
    moveLast: (v, i) => `Fill the hole with the last value, ${v} from index ${i}. The shape is right again, but ${v} is probably too big for the root.`,
    two: (v, i, a, l, b, r, c) => `${v} at index ${i} has children ${a} (index ${l}) and ${b} (index ${r}). The smaller one is ${c}.`,
    one: (v, i, a, l) => `${v} at index ${i} has one child, ${a} (index ${l}).`,
    downSwap: (v, c) => `${c} < ${v}: swap with the smaller child, so the new parent is no bigger than both.`,
    downSwapOne: (v, c) => `${c} < ${v}: the child is smaller, so swap them.`,
    downStop: (v, c) => `${v} ≤ ${c}: no child is smaller, so it stays.`,
    leaf: (v, i, n) => `${v} is at index ${i}. Its first child would be index ${2 * i + 1}, past the end (${n} value${n === 1 ? '' : 's'}), so it is a leaf: stop.`,
    popDone: (v, s) => `Removed ${v} with ${s}. One path from the root down, never the whole heap: O(log n).`,
    peek: (v) => `The smallest value is heap[0] = ${v}. One read, no walking: O(1).`,
    peekEmpty: 'The heap is empty: there is nothing at index 0.',
    buildTiny: 'Fewer than 2 values: already a heap.',
    buildStart: (first, last, p) => `Start from the array exactly as it is. ${first === last ? `Index ${first} is a leaf` : `Indexes ${first} to ${last} are leaves`}, with nothing below to fix. Work backwards from the last parent, index ${p}.`,
    buildDone: (n, s) => `A heap of ${n} values, built with ${s}. That is fewer than n, because most values sit near the bottom and barely move: O(n).`,
  },
  bn: {
    swaps: (k) => `${k}টি অদলবদল`,
    append: (v, i) => `${v}-কে বসাও প্রথম খালি ঘরে, ইনডেক্স ${i}-এ। ট্রির আকার ঠিকই থাকল। ভাঙতে পারে শুধু ক্রমটা, তাও শুধু এর ওপরের পথটুকুতে।`,
    upSwap: (v, pv, i, p) => `ইনডেক্স ${i}-এর parent হলো ইনডেক্স (${i} - 1) // 2 = ${p}। ${v} < ${pv}, মানে সন্তান তার parent-এর চেয়ে ছোট: অদলবদল করো।`,
    upStop: (v, pv, i, p, k, s) => `ইনডেক্স ${i}-এর parent হলো ইনডেক্স ${p}। ${pv} ≤ ${v}: parent বড় নয়, তাই ক্রম ঠিক আছে। কাজ শেষ, লাগল ${s}।`,
    swapped: (v, i, other, j) => `${v} এখন ইনডেক্স ${i}-এ, আর ${other} ইনডেক্স ${j}-এ। আর কিছুই সরেনি।`,
    atRoot: (v, s) => `${v} এখন ইনডেক্স 0-তে, মানে root-এ। এর ওপরে তুলনা করার মতো কেউ নেই। কাজ শেষ, লাগল ${s}: প্রতি লেভেলে বড়জোর একটা।`,
    empty: 'হিপ খালি: সরানোর মতো কিছু নেই।',
    take: (v) => `সবচেয়ে ছোট মানটা সবসময় ইনডেক্স 0-তে থাকে। ${v}-কে বের করে নাও। root-এ একটা ফাঁকা জায়গা রইল।`,
    lastOne: (v) => `${v}-ই ছিল একমাত্র মান। হিপ এখন খালি।`,
    moveLast: (v, i) => `ফাঁকা জায়গাটা ভরো শেষ মানটা দিয়ে: ইনডেক্স ${i}-এর ${v}। আকার আবার ঠিক হলো, কিন্তু root-এর জন্য ${v} সম্ভবত বেশি বড়।`,
    two: (v, i, a, l, b, r, c) => `ইনডেক্স ${i}-এর ${v}-এর দুটি সন্তান: ${a} (ইনডেক্স ${l}) আর ${b} (ইনডেক্স ${r})। ছোটটা হলো ${c}।`,
    one: (v, i, a, l) => `ইনডেক্স ${i}-এর ${v}-এর একটাই সন্তান: ${a} (ইনডেক্স ${l})।`,
    downSwap: (v, c) => `${c} < ${v}: ছোট সন্তানের সাথে অদলবদল করো, যাতে নতুন parent দুজনের কারও চেয়ে বড় না হয়।`,
    downSwapOne: (v, c) => `${c} < ${v}: সন্তানটা ছোট, তাই অদলবদল করো।`,
    downStop: (v, c) => `${v} ≤ ${c}: তার কোনো সন্তানই তার চেয়ে ছোট নয়, তাই সে এখানেই থাকবে।`,
    leaf: (v, i, n) => `${v} আছে ইনডেক্স ${i}-এ। তার প্রথম সন্তান হতো ইনডেক্স ${2 * i + 1}-এ, যা শেষ সীমার বাইরে (মান আছে ${n}টি), তাই সে একটা leaf: থামো।`,
    popDone: (v, s) => `${v} সরাতে লাগল ${s}। root থেকে নিচে একটাই পথ, পুরো হিপ কখনো নয়: O(log n)।`,
    peek: (v) => `সবচেয়ে ছোট মান হলো heap[0] = ${v}। একবার পড়া, কোনো হাঁটাহাঁটি নেই: O(1)।`,
    peekEmpty: 'হিপ খালি: ইনডেক্স 0-তে কিছু নেই।',
    buildTiny: '2টির কম মান: এটা আগে থেকেই হিপ।',
    buildStart: (first, last, p) => `অ্যারেটা যেমন আছে তেমনই নিয়ে শুরু করো। ${first === last ? `ইনডেক্স ${first}` : `ইনডেক্স ${first} থেকে ${last}`} হলো leaf, নিচে ঠিক করার কিছু নেই। শেষ parent, ইনডেক্স ${p} থেকে পেছনের দিকে এগোও।`,
    buildDone: (n, s) => `${n}টি মানের হিপ তৈরি হলো, লাগল ${s}। সংখ্যাটা n-এর চেয়ে কম, কারণ বেশির ভাগ মান থাকে নিচের দিকে আর প্রায় নড়েই না: O(n)।`,
  },
};

const frame = (values, extra) => ({ values: [...values], active: -1, compare: [], moved: [], swap: false, line: -1, vars: {}, ...extra });

/** Insert `value`: put it at the end, then swap it upward while it is smaller than its parent. */
export function heapPushFrames(heap, value, lang = 'en') {
  const w = HEAP_WORDS[lang] ?? HEAP_WORDS.en;
  const a = [...heap, value];
  let i = a.length - 1;
  let swaps = 0;
  const frames = [frame(a, { active: i, line: 0, vars: { x: value, i }, caption: w.append(value, i) })];
  while (i > 0) {
    const p = parentOf(i);
    const smaller = a[i] < a[p];
    const vars = { i, 'heap[i]': a[i], 'parent(i)': p, 'heap[parent(i)]': a[p] };
    frames.push(frame(a, { active: i, compare: [p], line: 1, vars, caption: smaller ? w.upSwap(a[i], a[p], i, p) : w.upStop(a[i], a[p], i, p, swaps, w.swaps(swaps)) }));
    if (!smaller) return frames;
    [a[i], a[p]] = [a[p], a[i]];
    swaps += 1;
    frames.push(frame(a, { active: p, moved: [i], swap: true, line: 2, vars: { i: p, 'heap[i]': a[p], swaps }, caption: w.swapped(a[p], p, a[i], i) }));
    i = p;
  }
  frames.push(frame(a, { active: 0, line: 1, vars: { i: 0, swaps }, caption: w.atRoot(a[0], w.swaps(swaps)) }));
  return frames;
}

// Sift a[i] down in place, recording frames. `quiet` skips the "it is a leaf" frame (heapify has many).
function siftDown(a, start, frames, w, lines, quiet = false) {
  let i = start;
  let swaps = 0;
  for (;;) {
    const l = 2 * i + 1;
    const r = l + 1;
    if (l >= a.length) {
      if (!quiet) frames.push(frame(a, { active: i, line: lines.check, vars: { i, 'heap[i]': a[i] }, caption: w.leaf(a[i], i, a.length) }));
      return swaps;
    }
    const hasRight = r < a.length;
    const c = hasRight && a[r] < a[l] ? r : l;
    const smaller = a[c] < a[i];
    const look = hasRight ? w.two(a[i], i, a[l], l, a[r], r, a[c]) : w.one(a[i], i, a[l], l);
    frames.push(frame(a, {
      active: i,
      compare: hasRight ? [l, r] : [l],
      line: lines.check,
      vars: { i, 'heap[i]': a[i], 'smaller child': `heap[${c}] = ${a[c]}` },
      caption: `${look} ${!smaller ? w.downStop(a[i], a[c]) : hasRight ? w.downSwap(a[i], a[c]) : w.downSwapOne(a[i], a[c])}`,
    }));
    if (!smaller) return swaps;
    [a[i], a[c]] = [a[c], a[i]];
    swaps += 1;
    frames.push(frame(a, { active: c, moved: [i], swap: true, line: lines.swap, vars: { i: c, 'heap[i]': a[c] }, caption: w.swapped(a[c], c, a[i], i) }));
    i = c;
  }
}

/** Remove the smallest: take the root, move the last value there, then swap it down with its smaller child. */
export function heapPopFrames(heap, lang = 'en') {
  const w = HEAP_WORDS[lang] ?? HEAP_WORDS.en;
  if (!heap.length) return [frame([], { caption: w.empty })];
  const top = heap[0];
  const frames = [frame(heap, { active: 0, line: 0, vars: { top }, caption: w.take(top) })];
  const a = heap.slice(0, -1);
  if (!a.length) {
    frames.push(frame(a, { line: 5, vars: { top }, caption: w.lastOne(top) }));
    return frames;
  }
  a[0] = heap.at(-1);
  frames.push(frame(a, { active: 0, moved: [0], line: 1, vars: { top, i: 0, 'heap[i]': a[0] }, caption: w.moveLast(a[0], heap.length - 1) }));
  const swaps = siftDown(a, 0, frames, w, { check: 2, swap: 3 });
  frames.push(frame(a, { line: 5, vars: { top, swaps }, caption: w.popDone(top, w.swaps(swaps)) }));
  return frames;
}

/** Turn any array into a heap in place: sift every parent down, last parent first. */
export function heapifyFrames(values, lang = 'en') {
  const w = HEAP_WORDS[lang] ?? HEAP_WORDS.en;
  const a = [...values];
  const n = a.length;
  const firstLeaf = Math.floor(n / 2);
  if (n < 2) return [frame(a, { vars: { n }, caption: w.buildTiny })];
  const frames = [frame(a, { line: 0, vars: { n, 'last parent': firstLeaf - 1 }, caption: w.buildStart(firstLeaf, n - 1, firstLeaf - 1) })];
  let swaps = 0;
  for (let i = firstLeaf - 1; i >= 0; i -= 1) swaps += siftDown(a, i, frames, w, { check: 1, swap: 1 }, true);
  frames.push(frame(a, { vars: { n, swaps }, caption: w.buildDone(n, w.swaps(swaps)) }));
  return frames;
}

/** Reading the smallest value is one array read. */
export function heapPeekFrames(heap, lang = 'en') {
  const w = HEAP_WORDS[lang] ?? HEAP_WORDS.en;
  if (!heap.length) return [frame([], { caption: w.peekEmpty })];
  return [frame(heap, { active: 0, line: 0, vars: { 'heap[0]': heap[0] }, caption: w.peek(heap[0]) })];
}

/* ---------- The demo ---------- */

const MAX = 15; // four full levels: the widest row still fits a phone
const WIDTH = 352; // 8 leaf slots of 44
const LEVEL = 56;

// Where index i sits in the drawing: its level, then its place in that level.
const spot = (i) => {
  const depth = Math.floor(Math.log2(i + 1));
  const slots = 2 ** depth;
  return { x: ((i + 1 - slots + 0.5) * WIDTH) / slots, y: depth * LEVEL + 24 };
};

const HEAP_UI = {
  en: {
    value: 'Value', push: 'Push', pop: 'Pop smallest', peek: 'Peek', list: 'Your list', build: 'Build heap', placeholder: 'e.g. 9 4 7 1 8 2',
    aria: 'The heap drawn as a tree', rowAria: 'The same heap as an array', emptyRow: 'empty',
    colourKey: 'Colour key', keyActive: 'the value on the move', keyCompare: 'compared with it', keyMoved: 'just swapped',
    start: 'One min-heap, drawn twice. The tree is the array read level by level, and the small numbers are the array indexes. Push a value or pop the smallest.',
    badValue: 'Use a whole number from 0 to 99.',
    full: `The demo holds at most ${MAX} values. Pop one first.`,
    badList: `Type 1 to ${MAX} whole numbers between 0 and 99, separated by spaces or commas.`,
    out: (list) => `Popped so far, in order: ${list}`,
  },
  bn: {
    value: 'মান', push: 'Push', pop: 'সবচেয়ে ছোটটা pop করো', peek: 'Peek', list: 'তোমার তালিকা', build: 'হিপ বানাও', placeholder: 'যেমন 9 4 7 1 8 2',
    aria: 'ট্রি হিসেবে আঁকা হিপ', rowAria: 'অ্যারে হিসেবে সেই একই হিপ', emptyRow: 'খালি',
    colourKey: 'রঙের মানে', keyActive: 'যে মানটা সরছে', keyCompare: 'যার সাথে তুলনা হচ্ছে', keyMoved: 'এইমাত্র অদলবদল হলো',
    start: 'একটাই min-heap, দুইভাবে আঁকা। ট্রিটা হলো লেভেল ধরে ধরে পড়া অ্যারে, আর ছোট সংখ্যাগুলো অ্যারের ইনডেক্স। একটা মান push করো, অথবা সবচেয়ে ছোটটা pop করো।',
    badValue: '0 থেকে 99-এর মধ্যে একটা পূর্ণসংখ্যা দাও।',
    full: `ডেমোতে সর্বোচ্চ ${MAX}টি মান রাখা যায়। আগে একটা pop করো।`,
    badList: `0 থেকে 99-এর মধ্যে 1 থেকে ${MAX}টি পূর্ণসংখ্যা লেখো, স্পেস বা কমা দিয়ে আলাদা করে।`,
    out: (list) => `এ পর্যন্ত pop হয়েছে, এই ক্রমে: ${list}`,
  },
};

const SVG = 'http://www.w3.org/2000/svg';

function mountHeap(root, { lang = 'en' } = {}) {
  const w = HEAP_UI[lang] ?? HEAP_UI.en;
  let values = [2, 5, 3, 9, 7, 8, 4];
  let out = [];

  root.innerHTML = `
    <div class="demo-controls">
      <label>${w.value} <input class="demo-input" type="number" value="1" min="0" max="99" data-field="value" /></label>
      <button type="button" class="demo-button" data-op="push">${w.push}</button>
      <button type="button" class="demo-button" data-op="pop">${w.pop}</button>
      <button type="button" class="demo-button" data-op="peek">${w.peek}</button>
      <div class="demo-list-row">
        <label>${w.list} <input class="demo-input demo-input-wide" type="text" placeholder="${w.placeholder}" data-field="list" /></label>
        <button type="button" class="demo-button" data-op="build">${w.build}</button>
      </div>
    </div>
    <div class="demo-stage heap-stage">
      <svg class="bst-svg heap-svg" role="img" aria-label="${w.aria}"><g class="bst-edges"></g><g class="heap-slots"></g><g class="bst-nodes"></g></svg>
      <div class="heap-scroll"><div class="array-row heap-row" role="group" aria-label="${w.rowAria}"><span class="heap-empty">${w.emptyRow}</span></div></div>
    </div>
    <ul class="demo-legend" aria-label="${w.colourKey}">
      <li><span class="swatch swatch-hit" aria-hidden="true"></span>${w.keyActive}</li>
      <li><span class="swatch heap-swatch-compare" aria-hidden="true"></span>${w.keyCompare}</li>
      <li><span class="swatch swatch-moved" aria-hidden="true"></span>${w.keyMoved}</li>
    </ul>
    <p class="heap-out" hidden></p>
    <p class="bs-compare heap-status" aria-live="polite"></p>
  `;

  const svg = root.querySelector('.heap-svg');
  const edgeLayer = svg.querySelector('.bst-edges');
  const slotLayer = svg.querySelector('.heap-slots');
  const nodeLayer = svg.querySelector('.bst-nodes');
  const row = root.querySelector('.heap-row');
  const scroller = root.querySelector('.heap-scroll');
  const outLine = root.querySelector('.heap-out');
  const status = root.querySelector('.heap-status');
  const valueInput = root.querySelector('[data-field="value"]');
  const listInput = root.querySelector('[data-field="list"]');
  // Keys follow values, so a swap is two values trading places in the tree and in the array.
  const keyer = identityKeys();

  const draw = ({ values: shown, active, compare, moved, swap }) => {
    const keys = keyer(shown);
    const state = (i) => (i === active ? 'is-hit' : compare.includes(i) ? 'is-compare' : moved.includes(i) ? 'is-moved' : '');
    patchRow(row, shown.map((value, i) => ({ key: keys[i], className: `array-cell ${state(i)}`, html: cellHtml(value, i) })));
    // On a phone the array scrolls sideways under the tree: keep the moving value in view.
    const cell = row.children[active];
    if (cell?.dataset.key) scroller.scrollLeft = cell.offsetLeft - scroller.clientWidth / 2 + cell.offsetWidth / 2;

    const levels = Math.max(3, Math.floor(Math.log2(Math.max(1, shown.length))) + 1);
    svg.setAttribute('viewBox', `0 0 ${WIDTH} ${levels * LEVEL}`);
    const spring = reduceMotion() ? { duration: 0 } : SPRING;

    // Edges and index labels belong to positions, so they are simply redrawn.
    edgeLayer.innerHTML = shown.map((_, i) => {
      if (i === 0) return '';
      const a = spot(parentOf(i));
      const b = spot(i);
      const p = parentOf(i);
      const hot = swap && ((moved.includes(i) && active === p) || (active === i && moved.includes(p)));
      return `<line class="bst-edge ${hot ? 'is-path' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
    }).join('');
    slotLayer.innerHTML = shown.map((_, i) => `<text class="heap-slot" x="${spot(i).x + 19}" y="${spot(i).y - 12}">${i}</text>`).join('');

    const old = new Map([...nodeLayer.children].map((g) => [g.dataset.key, g]));
    shown.forEach((value, i) => {
      let g = old.get(keys[i]);
      const { x, y } = spot(i);
      if (g) {
        old.delete(keys[i]);
        animate(g, { x, y }, spring);
      } else {
        g = document.createElementNS(SVG, 'g');
        g.dataset.key = keys[i];
        g.innerHTML = `<circle r="16" /><text>${value}</text>`;
        nodeLayer.append(g);
        animate(g, { x, y }, { duration: 0 });
        if (!reduceMotion() && root.isConnected) animate(g, { scale: [0, 1] }, SPRING);
      }
      g.setAttribute('class', `bst-node heap-node ${state(i)}`);
    });
    old.forEach((g) => g.remove());
  };

  const player = createPlayer(root, draw, { lang });
  const emit = (detail) => root.dispatchEvent(new CustomEvent('demo-op', { bubbles: true, detail }));
  const say = (text = '', error = false) => {
    status.textContent = text;
    status.classList.toggle('is-error', error);
  };
  const showOut = () => {
    outLine.hidden = out.length === 0;
    outLine.textContent = w.out(out.join(', '));
  };
  const run = (frames, code) => {
    player.load(frames, code);
    values = frames.at(-1).values;
    showOut();
    return frames.filter((f) => f.swap).length;
  };

  root.addEventListener('click', (event) => {
    const op = event.target.closest('[data-op]')?.dataset.op;
    if (!op) return;
    say();
    if (op === 'push') {
      const value = Number(valueInput.value);
      if (valueInput.value.trim() === '' || !Number.isInteger(value) || value < 0 || value > 99) return say(w.badValue, true);
      if (values.length >= MAX) return say(w.full, true);
      const frames = heapPushFrames(values, value, lang);
      const swaps = run(frames, heapCode.push);
      emit({ op, value, swaps, size: values.length, atRoot: frames.at(-1).active === 0 });
    } else if (op === 'pop') {
      const empty = values.length === 0;
      const top = values[0];
      if (!empty) out.push(top);
      const swaps = run(heapPopFrames(values, lang), heapCode.pop);
      emit({ op, value: top, empty, swaps, size: values.length });
    } else if (op === 'peek') {
      run(heapPeekFrames(values, lang), heapCode.peek);
      emit({ op, empty: values.length === 0, size: values.length });
    } else if (op === 'build') {
      const list = listInput.value.split(/[\s,]+/).filter(Boolean).map(Number);
      const valid = list.length > 0 && list.length <= MAX && list.every((v) => Number.isInteger(v) && v >= 0 && v <= 99);
      if (!valid) return say(w.badList, true);
      out = [];
      const swaps = run(heapifyFrames(list, lang), heapCode.build);
      emit({ op, n: list.length, swaps });
    }
  });

  player.load([frame(values, { caption: w.start })]);
}

export default {
  heap: {
    title: 'Push, pop and watch the sift',
    intro: 'One min-heap, shown as a tree and as an array. Every push and pop is a short walk along one path.',
    bn: { title: 'Push, pop আর sift ধাপে ধাপে', intro: 'একটাই min-heap, ট্রি আর অ্যারে দুইভাবে দেখানো। প্রতিটি push আর pop মানে একটামাত্র পথ ধরে ছোট্ট হাঁটা।' },
    mount: mountHeap,
  },
};

export const missions = [
  { id: 'root', en: 'Push a value that climbs all the way to the root.', bn: 'এমন একটা মান push করো, যেটা উঠতে উঠতে একদম root-এ পৌঁছায়।',
    hint: { en: 'It has to be smaller than everything on its path, so smaller than the current top.', bn: 'ওকে তার পথের সবার চেয়ে ছোট হতে হবে, মানে এখনকার সবচেয়ে ওপরের মানের চেয়েও ছোট।' },
    done: (d) => d.op === 'push' && d.atRoot && d.swaps > 0 },
  { id: 'stay', en: 'Push a value that needs zero swaps.', bn: 'এমন একটা মান push করো, যার জন্য একটাও অদলবদল লাগে না।',
    hint: { en: 'Find the index it will land on, then its parent: (i - 1) // 2. Be no smaller than that parent.', bn: 'সে কোন ইনডেক্সে বসবে বের করো, তারপর তার parent: (i - 1) // 2। সেই parent-এর চেয়ে ছোট হওয়া চলবে না।' },
    done: (d) => d.op === 'push' && d.swaps === 0 && d.size > 1 },
  { id: 'drain', en: 'Pop until the heap is empty and read the order they came out in.', bn: 'হিপ খালি না হওয়া পর্যন্ত pop করো, আর দেখো মানগুলো কোন ক্রমে বের হলো।',
    hint: { en: 'Smallest first, every time. That is heap sort.', bn: 'প্রতিবার সবচেয়ে ছোটটা আগে। এটাই heap sort।' },
    done: (d) => d.op === 'pop' && !d.empty && d.size === 0 },
  { id: 'build', en: 'Build a heap from your own list of 7 or more values.', bn: 'নিজের 7 বা তার বেশি মানের তালিকা থেকে একটা হিপ বানাও।',
    hint: { en: 'Count the swaps in the last caption: fewer than the number of values.', bn: 'শেষ ক্যাপশনে অদলবদল গুনে দেখো: মানের সংখ্যার চেয়ে কম।' },
    done: (d) => d.op === 'build' && d.n >= 7 },
];
