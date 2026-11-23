import { animate } from 'motion';
import { reduceMotion, SPRING } from '../demos/motion.js';

const play = (el, keyframes, options = SPRING) => !reduceMotion() && el && animate(el, keyframes, options);

/* ---------- Heap index: the tree is the array, read level by level ---------- */

// The one idea: a heap needs no pointers, because a value's parent and
// children are found by arithmetic on its array index:
// parent (i - 1) // 2, children 2i + 1 and 2i + 2.

const WORDS = {
  en: {
    goal: 'Click any cell, or walk with the buttons. The tree and the array are the same ten values: watch where the parent and the children land in each.',
    array: 'The array. The brackets under it mark tree levels 0 to 3.',
    tree: 'The same values as a tree',
    pick: (i, v) => `index ${i}, value ${v}`,
    up: 'Go to parent',
    left: 'Go to left child',
    right: 'Go to right child',
    parent: 'parent',
    leftChild: 'left child',
    rightChild: 'right child',
    none: 'index 0 is the root: it has no parent',
    past: (n) => `past the end (last index is ${n - 1}): no child there`,
    root: (v) => `${v} is the root. It has no parent, so nothing in the heap is smaller.`,
    leaf: (v, p) => `${v} is a leaf: both child indexes fall past the end of the array. Its parent ${p} is no bigger.`,
    mid: (v, p, kids) => `Parent ${p} is no bigger than ${v}, and ${v} is no bigger than ${kids}. That is all a heap promises.`,
    and: ' and ',
  },
  bn: {
    goal: 'যেকোনো ঘরে ক্লিক করো, অথবা বোতাম দিয়ে হাঁটো। ট্রি আর অ্যারে একই দশটি মান: দেখো parent আর সন্তানেরা দুই ছবিতে কোথায় পড়ে।',
    array: 'অ্যারে। নিচের বন্ধনীগুলো ট্রির 0 থেকে 3 নম্বর লেভেল দেখাচ্ছে।',
    tree: 'একই মানগুলো ট্রি হিসেবে',
    pick: (i, v) => `ইনডেক্স ${i}, মান ${v}`,
    up: 'parent-এ যাও',
    left: 'বাম সন্তানে যাও',
    right: 'ডান সন্তানে যাও',
    parent: 'parent',
    leftChild: 'বাম সন্তান',
    rightChild: 'ডান সন্তান',
    none: 'ইনডেক্স 0 হলো root: তার কোনো parent নেই',
    past: (n) => `শেষ সীমার বাইরে (শেষ ইনডেক্স ${n - 1}): ওখানে কোনো সন্তান নেই`,
    root: (v) => `${v} হলো root। তার কোনো parent নেই, তাই হিপে এর চেয়ে ছোট কিছু নেই।`,
    leaf: (v, p) => `${v} একটা leaf: দুই সন্তানের ইনডেক্সই অ্যারের শেষ সীমার বাইরে পড়ে। তার parent ${p} তার চেয়ে বড় নয়।`,
    mid: (v, p, kids) => `Parent ${p} বড় নয় ${v}-এর চেয়ে, আর ${v} বড় নয় ${kids}-এর চেয়ে। হিপ এটুকুই কথা দেয়।`,
    and: ' আর ',
  },
};

const W = 320;
const LEVEL = 50;
// Level d holds 2^d slots; index i is slot (i + 1 - 2^d) of its level.
const spot = (i) => {
  const depth = Math.floor(Math.log2(i + 1));
  const slots = 2 ** depth;
  return { x: ((i + 1 - slots + 0.5) * W) / slots, y: depth * LEVEL + 22 };
};

function heapIndex(root, { lang = 'en' } = {}) {
  const w = WORDS[lang] ?? WORDS.en;
  const heap = [2, 5, 3, 9, 7, 8, 4, 12, 10, 11];
  const n = heap.length;
  let i = 0; // the lesson asks the learner to walk down from the root

  root.innerHTML = `
    <p class="widget-goal">${w.goal}</p>
    <svg class="heap-index-tree" viewBox="0 0 ${W} ${4 * LEVEL - 6}" role="img" aria-label="${w.tree}">
      ${heap.map((_, k) => (k ? `<line data-edge="${k}" x1="${spot((k - 1) >> 1).x}" y1="${spot((k - 1) >> 1).y}" x2="${spot(k).x}" y2="${spot(k).y}" />` : '')).join('')}
      ${heap.map((value, k) => `<g class="heap-index-node" data-node="${k}" transform="translate(${spot(k).x} ${spot(k).y})"><circle r="15" /><text>${value}</text></g>`).join('')}
    </svg>
    <p class="heap-index-label">${w.array}</p>
    <div class="heap-index-row" role="group" aria-label="${w.array}">
      ${heap.map((value, k) => `<button type="button" class="heap-index-cell" data-index="${k}" aria-label="${w.pick(k, value)}"><span>${value}</span><small>${k}</small></button>`).join('')}
      ${[1, 2, 4, 3].map((span, d) => `<span class="heap-index-level" style="grid-column: span ${span}" aria-hidden="true">${d}</span>`).join('')}
    </div>
    <dl class="heap-index-math"></dl>
    <div class="widget-actions">
      <button type="button" class="demo-button" data-go="up">${w.up}</button>
      <button type="button" class="demo-button" data-go="left">${w.left}</button>
      <button type="button" class="demo-button" data-go="right">${w.right}</button>
    </div>
    <p class="widget-message" aria-live="polite"></p>
  `;
  const cells = [...root.querySelectorAll('[data-index]')];
  const nodes = [...root.querySelectorAll('[data-node]')];
  const edges = [...root.querySelectorAll('[data-edge]')];
  const math = root.querySelector('.heap-index-math');
  const message = root.querySelector('.widget-message');
  const go = Object.fromEntries([...root.querySelectorAll('[data-go]')].map((button) => [button.dataset.go, button]));

  const draw = () => {
    const p = i === 0 ? -1 : (i - 1) >> 1;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    const role = (k) => (k === i ? 'is-self' : k === p ? 'is-parent' : (k === l || k === r) && k < n ? 'is-child' : '');
    cells.forEach((cell, k) => {
      cell.className = `heap-index-cell ${role(k)}`;
      cell.setAttribute('aria-pressed', String(k === i));
    });
    nodes.forEach((node, k) => node.setAttribute('class', `heap-index-node ${role(k)}`));
    // An edge is lit when it joins the chosen value to its parent or to a child.
    edges.forEach((edge) => {
      const k = Number(edge.dataset.edge);
      edge.setAttribute('class', k === i || ((k - 1) >> 1 === i) ? 'is-lit' : '');
    });
    const child = (k, sum) => (k < n ? `${sum} = ${k} → heap[${k}] = <b>${heap[k]}</b>` : `${sum} = ${k} → ${w.past(n)}`);
    math.innerHTML = `
      <div class="is-parent"><dt>${w.parent}</dt><dd>${i === 0 ? w.none : `(${i} − 1) // 2 = ${p} → heap[${p}] = <b>${heap[p]}</b>`}</dd></div>
      <div class="is-child"><dt>${w.leftChild}</dt><dd>${child(l, `2 × ${i} + 1`)}</dd></div>
      <div class="is-child"><dt>${w.rightChild}</dt><dd>${child(r, `2 × ${i} + 2`)}</dd></div>`;
    go.up.disabled = i === 0;
    go.left.disabled = l >= n;
    go.right.disabled = r >= n;
    const kids = [l, r].filter((k) => k < n).map((k) => heap[k]).join(w.and);
    message.textContent = i === 0 ? w.root(heap[0]) : kids ? w.mid(heap[i], heap[p], kids) : w.leaf(heap[i], heap[p]);
  };

  const select = (next) => {
    i = next;
    draw();
    play(nodes[i].querySelector('circle'), { scale: [1.25, 1] });
  };

  root.addEventListener('click', (event) => {
    const picked = event.target.closest('[data-index], [data-node]');
    if (picked) return select(Number(picked.dataset.index ?? picked.dataset.node));
    const button = event.target.closest('[data-go]');
    if (!button || button.disabled) return;
    const next = { up: (i - 1) >> 1, left: 2 * i + 1, right: 2 * i + 2 }[button.dataset.go];
    select(next);
    // A button that just became disabled drops keyboard focus: hand it to one that still works.
    if (button.disabled) (go.up.disabled ? go.left : go.up).focus();
  });
  draw();
}

export default { 'heap-index': heapIndex };
