import { animate } from 'motion';
import { escapeHtml } from '../utils/markdown.js';
import { reduceMotion, SPRING } from './motion.js';
import { createPlayer } from './player.js';

/**
 * Trie (prefix tree) demo.
 *
 * The top half is the algorithm: pure functions that turn a word list and a
 * query into frames (see tests/tries.test.js). A node is named by the prefix
 * it stands for ('' is the root, 'ca' is the node reached by c then a), so a
 * trie is fully described by its word list: the nodes are every prefix of
 * every word, and the end marks are the words themselves.
 */

export const TRIE_MAX_WORDS = 12;
export const TRIE_MAX_LETTERS = 6;

const CAPTIONS = {
  en: {
    root: 'the root',
    start: 'Start at the root. It stands for the empty prefix: no letters read yet.',
    shared: (p, c) => `"${p}" is already here, put there by an earlier insert. Follow the '${c}' link: nothing new is stored.`,
    create: (parent, c, p) => `No '${c}' link under ${parent}. Create a node for "${p}" and step down.`,
    mark: (word, created, shared) => `Every letter has a node. Put an end mark on "${word}". New nodes: ${created}. Shared with other words: ${shared}.`,
    already: (word) => `"${word}" already has its end mark. Nothing changes.`,
    step: (parent, c, p) => `Is there a '${c}' link under ${parent}? Yes. Step down to "${p}".`,
    miss: (parent, c, word, looks) => `Is there a '${c}' link under ${parent}? No. Stop: "${word}" is not stored, decided after ${looks} look${looks === 1 ? '' : 's'}.`,
    found: (word, n) => `The path ends on a node with an end mark: "${word}" is stored. ${n} step${n === 1 ? '' : 's'}, however many words the trie holds.`,
    prefixOnly: (word) => `The whole path exists, but this node has no end mark. "${word}" is only the start of other words: not stored.`,
    reached: (p, n) => `Reached "${p}" in ${n} step${n === 1 ? '' : 's'}. Every word below this node starts with "${p}". Now collect them.`,
    noPrefix: (parent, c, p) => `No '${c}' link under ${parent}. No stored word starts with "${p}".`,
    collect: (id) => `"${id}" has an end mark: add it to the results.`,
    pass: (id) => `"${id}" has no end mark. It is only a step on the way: keep going down.`,
    done: (p, list, rest) => `${list.length} word${list.length === 1 ? '' : 's'} start${list.length === 1 ? 's' : ''} with "${p}": ${list.join(', ')}.${rest ? ` The other ${rest} stored word${rest === 1 ? ' was' : 's were'} never looked at.` : ''}`,
  },
  bn: {
    root: 'রুট',
    start: 'রুট থেকে শুরু। রুট মানে ফাঁকা প্রিফিক্স: এখনও কোনো অক্ষর পড়া হয়নি।',
    shared: (p, c) => `"${p}" আগে থেকেই আছে, আগের একটা ইনসার্ট এটা বানিয়ে রেখেছে। '${c}' লিংক ধরে নামো: নতুন কিছু জমা হলো না।`,
    create: (parent, c, p) => `${parent}-এর নিচে '${c}' লিংক নেই। "${p}"-এর জন্য একটা নোড বানাও আর নিচে নামো।`,
    mark: (word, created, shared) => `সব অক্ষরের নোড আছে। "${word}"-এ শেষ-চিহ্ন বসাও। নতুন নোড: ${created}টি। অন্য শব্দের সাথে ভাগ করা: ${shared}টি।`,
    already: (word) => `"${word}"-এ শেষ-চিহ্ন আগে থেকেই আছে। কিছুই বদলায় না।`,
    step: (parent, c, p) => `${parent}-এর নিচে কি '${c}' লিংক আছে? আছে। "${p}"-তে নামো।`,
    miss: (parent, c, word, looks) => `${parent}-এর নিচে কি '${c}' লিংক আছে? নেই। থামো: "${word}" জমা নেই, ${looks} বার দেখেই বোঝা গেল।`,
    found: (word, n) => `পথ শেষ হলো এমন নোডে যেখানে শেষ-চিহ্ন আছে: "${word}" জমা আছে। ${n}টি ধাপ, ট্রাইতে যত শব্দই থাকুক।`,
    prefixOnly: (word) => `পুরো পথটাই আছে, কিন্তু এই নোডে শেষ-চিহ্ন নেই। "${word}" শুধু অন্য শব্দের শুরুর অংশ: জমা নেই।`,
    reached: (p, n) => `${n}টি ধাপে "${p}"-তে পৌঁছানো গেল। এই নোডের নিচের প্রতিটি শব্দ "${p}" দিয়ে শুরু। এবার সেগুলো জড়ো করো।`,
    noPrefix: (parent, c, p) => `${parent}-এর নিচে '${c}' লিংক নেই। "${p}" দিয়ে শুরু কোনো শব্দ জমা নেই।`,
    collect: (id) => `"${id}"-এ শেষ-চিহ্ন আছে: ফলাফলে যোগ করো।`,
    pass: (id) => `"${id}"-এ শেষ-চিহ্ন নেই। এটা শুধু পথের একটা ধাপ: নিচে নামতে থাকো।`,
    done: (p, list, rest) => `"${p}" দিয়ে শুরু ${list.length}টি শব্দ: ${list.join(', ')}।${rest ? ` জমা থাকা বাকি ${rest}টি শব্দের দিকে তাকাতেই হয়নি।` : ''}`,
  },
};

export const trieCode = {
  insert: ['node = root', 'for each letter c in word:', '  if node has no child c: create it', '  node = node.child[c]', 'node.isEnd = true'],
  search: ['node = root', 'for each letter c in word:', '  if node has no child c: return false', '  node = node.child[c]', 'return node.isEnd'],
  prefix: ['node = walk down the prefix (no link: return [])', 'collect(node):', '  if node.isEnd: add its word to results', '  for each child, a to z: collect(child)'],
};

/** "  Card " → "card"; null unless it is 1 to 6 letters a-z. */
export const cleanWord = (text) => {
  const word = String(text ?? '').trim().toLowerCase();
  return new RegExp(`^[a-z]{1,${TRIE_MAX_LETTERS}}$`).test(word) ? word : null;
};

const prefixesOf = (word) => Array.from({ length: word.length }, (_, i) => word.slice(0, i + 1));

/** Every node id (prefix) the trie holds, sorted. `partial` adds a path that is still being inserted. */
export function trieNodes(words, partial = '') {
  return [...new Set([...words, partial].flatMap(prefixesOf))].sort();
}

/**
 * Give each node an (x, y): y is its depth, a leaf takes the next free column
 * and a parent sits centred over its children. Root included, with id ''.
 */
export function trieLayout(words, partial = '') {
  const ids = trieNodes(words, partial);
  const ends = new Set(words);
  const nodes = [];
  const edges = [];
  let column = 0;
  const place = (id) => {
    const kids = ids.filter((other) => other.length === id.length + 1 && other.startsWith(id));
    const xs = kids.map((kid) => {
      edges.push([id, kid]);
      return place(kid);
    });
    const x = xs.length ? (xs[0] + xs.at(-1)) / 2 : column++;
    nodes.push({ id, letter: id.at(-1) ?? '', x, y: id.length, end: ends.has(id) });
    return x;
  };
  place('');
  return { nodes, edges };
}

const frame = (words, extra) => ({ words: [...words], partial: '', at: '', path: [''], seen: [], results: null, miss: false, ...extra });
const named = (w, id) => (id === '' ? w.root : `"${id}"`);

/**
 * Insert `word`. Frames: start, one per letter (shared or newly created), then
 * the end mark. The last frame carries { added, created, shared }.
 */
export function insertFrames(words, word, lang = 'en') {
  const w = CAPTIONS[lang] ?? CAPTIONS.en;
  const existing = new Set(trieNodes(words));
  const frames = [frame(words, { line: 0, vars: { word }, caption: w.start })];
  let created = 0;
  prefixesOf(word).forEach((p, i) => {
    const isNew = !existing.has(p);
    if (isNew) created += 1;
    frames.push(frame(words, {
      partial: p, at: p, path: ['', ...prefixesOf(p)], line: isNew ? 2 : 3, fresh: isNew,
      vars: { word, i, c: word[i], node: p },
      caption: isNew ? w.create(named(w, p.slice(0, -1)), word[i], p) : w.shared(p, word[i]),
    }));
  });
  const added = !words.includes(word);
  const shared = word.length - created;
  frames.push(frame(added ? [...words, word] : words, {
    at: word, path: ['', ...prefixesOf(word)], line: 4, vars: { word, node: word, isEnd: 'true' },
    caption: added ? w.mark(word, created, shared) : w.already(word), added, created, shared,
  }));
  return frames;
}

// Walk down `text` one letter at a time; stops at the first missing link.
function walkFrames(words, text, w, name) {
  const existing = new Set(trieNodes(words));
  const frames = [frame(words, { line: 0, vars: { [name]: text }, caption: w.start })];
  for (let i = 0; i < text.length; i += 1) {
    const p = text.slice(0, i + 1);
    if (!existing.has(p)) return { frames, reached: false, i };
    frames.push(frame(words, {
      at: p, path: ['', ...prefixesOf(p)], line: name === 'word' ? 3 : 0, vars: { [name]: text, i, c: text[i], node: p },
      caption: w.step(named(w, p.slice(0, -1)), text[i], p),
    }));
  }
  return { frames, reached: true, i: text.length };
}

/**
 * Is `word` stored? The last frame carries { found, steps, prefixOnly }:
 * prefixOnly means the whole path exists but the node has no end mark.
 */
export function searchFrames(words, word, lang = 'en') {
  const w = CAPTIONS[lang] ?? CAPTIONS.en;
  const { frames, reached, i } = walkFrames(words, word, w, 'word');
  const at = word.slice(0, i);
  const path = ['', ...prefixesOf(at)];
  if (!reached) {
    frames.push(frame(words, {
      at, path, miss: true, line: 2, vars: { word, i, c: word[i], node: at || 'root' },
      caption: w.miss(named(w, at), word[i], word, i + 1), found: false, steps: i + 1, prefixOnly: false,
    }));
    return frames;
  }
  const found = words.includes(word);
  frames.push(frame(words, {
    at, path, miss: !found, line: 4, vars: { word, node: word, isEnd: String(found) },
    caption: found ? w.found(word, word.length) : w.prefixOnly(word), found, steps: word.length, prefixOnly: !found,
  }));
  return frames;
}

/**
 * Every stored word that starts with `prefix`, in a-z order. After the walk
 * down the prefix there is one frame per node below it; `results` grows as
 * end marks are met. The last frame carries { count, steps }.
 */
export function prefixFrames(words, prefix, lang = 'en') {
  const w = CAPTIONS[lang] ?? CAPTIONS.en;
  const { frames, reached, i } = walkFrames(words, prefix, w, 'prefix');
  const base = ['', ...prefixesOf(prefix.slice(0, i))];
  if (!reached) {
    frames.push(frame(words, {
      at: prefix.slice(0, i), path: base, miss: true, results: [], line: 0, vars: { prefix, c: prefix[i] },
      caption: w.noPrefix(named(w, prefix.slice(0, i)), prefix[i], prefix), count: 0, steps: i + 1,
    }));
    return frames;
  }
  frames.push(frame(words, { at: prefix, path: base, results: [], line: 1, vars: { prefix, node: prefix }, caption: w.reached(prefix, prefix.length) }));
  const ends = new Set(words);
  const below = trieNodes(words).filter((id) => id.startsWith(prefix)); // sorted, so this is the a-z walk order
  const results = [];
  below.forEach((id, k) => {
    if (ends.has(id)) results.push(id);
    frames.push(frame(words, {
      at: id, path: base, seen: below.slice(0, k + 1), results: [...results], line: ends.has(id) ? 2 : 3,
      vars: { prefix, node: id, isEnd: String(ends.has(id)), results: results.length },
      caption: ends.has(id) ? w.collect(id) : w.pass(id),
    }));
  });
  frames.push(frame(words, {
    at: prefix, path: base, seen: below, results: [...results], line: -1, vars: { prefix, results: results.length },
    caption: w.done(prefix, results, new Set(words).size - results.length), count: results.length, steps: prefix.length,
  }));
  return frames;
}

/* ---------- The demo itself (DOM) ---------- */

const UI = {
  en: {
    word: 'Word or prefix', insert: 'Insert', search: 'Search word', prefix: 'Starts with', reset: 'Reset', clear: 'Clear',
    aria: (list) => `Trie holding: ${list || 'no words'}`,
    keyAt: 'being looked at', keyPath: 'path walked', keyEnd: 'a word ends here', keyMiss: 'the walk stopped here',
    stored: (list, n) => `Stored words (${n} of ${TRIE_MAX_WORDS}): ${list || 'none yet'}`,
    results: (p, list) => `Starts with "${p}": ${list.length ? list.join(', ') : 'nothing yet'}`,
    bad: `Type 1 to ${TRIE_MAX_LETTERS} letters, a to z only.`,
    full: `The demo holds at most ${TRIE_MAX_WORDS} words. Press Clear or Reset to make room.`,
    kept: 'The demo still shows the previous picture.',
  },
  bn: {
    word: 'শব্দ বা প্রিফিক্স', insert: 'যোগ করো', search: 'শব্দ খোঁজো', prefix: 'এটা দিয়ে শুরু', reset: 'রিসেট', clear: 'সব মোছো',
    aria: (list) => `ট্রাইতে আছে: ${list || 'কোনো শব্দ নেই'}`,
    keyAt: 'যেটা দেখা হচ্ছে', keyPath: 'যে পথে হাঁটা হলো', keyEnd: 'এখানে একটা শব্দ শেষ', keyMiss: 'হাঁটা এখানে থেমেছে',
    stored: (list, n) => `জমা থাকা শব্দ (${TRIE_MAX_WORDS}টির মধ্যে ${n}টি): ${list || 'এখনও নেই'}`,
    results: (p, list) => `"${p}" দিয়ে শুরু: ${list.length ? list.join(', ') : 'এখনও কিছু নেই'}`,
    bad: `1 থেকে ${TRIE_MAX_LETTERS}টি অক্ষর লেখো, শুধু a থেকে z।`,
    full: `ডেমোতে সর্বোচ্চ ${TRIE_MAX_WORDS}টি শব্দ রাখা যায়। জায়গা করতে "সব মোছো" বা "রিসেট" চাপো।`,
    kept: 'ডেমোতে আগের ছবিটাই দেখানো হচ্ছে।',
  },
};

const START_WORDS = ['car', 'card', 'care', 'cat', 'do', 'dog'];
const SVG = 'http://www.w3.org/2000/svg';
const emit = (root, detail) => root.dispatchEvent(new CustomEvent('demo-op', { bubbles: true, detail }));

function mountTrie(root, { lang = 'en' } = {}) {
  const w = UI[lang] ?? UI.en;
  let words = [...START_WORDS];
  let lastOp = 'prefix';

  root.innerHTML = `
    <div class="demo-controls">
      <label>${w.word} <input class="demo-input demo-input-wide trie-input" type="text" value="ca" maxlength="${TRIE_MAX_LETTERS}" autocapitalize="off" autocomplete="off" spellcheck="false" data-field="word" /></label>
      <button type="button" class="demo-button" data-op="insert">${w.insert}</button>
      <button type="button" class="demo-button" data-op="search">${w.search}</button>
      <button type="button" class="demo-button" data-op="prefix">${w.prefix}</button>
      <button type="button" class="demo-button" data-op="reset">${w.reset}</button>
      <button type="button" class="demo-button" data-op="clear">${w.clear}</button>
    </div>
    <div class="demo-stage"><svg class="trie-svg" role="img"><g class="trie-edges"></g><g class="trie-nodes"></g></svg></div>
    <ul class="demo-legend">
      <li><span class="swatch swatch-hit" aria-hidden="true"></span>${w.keyAt}</li>
      <li><span class="swatch swatch-moved" aria-hidden="true"></span>${w.keyPath}</li>
      <li><span class="swatch trie-swatch-end" aria-hidden="true"></span>${w.keyEnd}</li>
      <li><span class="swatch trie-swatch-miss" aria-hidden="true"></span>${w.keyMiss}</li>
    </ul>
    <p class="demo-hint trie-stored"></p>
    <p class="demo-hint trie-results" aria-live="polite"></p>
  `;

  const stage = root.querySelector('.demo-stage');
  const svg = root.querySelector('.trie-svg');
  const edgeLayer = svg.querySelector('.trie-edges');
  const nodeLayer = svg.querySelector('.trie-nodes');
  const stored = root.querySelector('.trie-stored');
  const results = root.querySelector('.trie-results');
  const input = root.querySelector('[data-field="word"]');
  let query = 'ca';

  // Nodes and edges keep their elements between frames, so stepping an insert
  // shows the new node grow in while its neighbours glide aside.
  const draw = (f) => {
    const { nodes, edges } = trieLayout(f.words, f.partial);
    const gapX = 44;
    const gapY = 52;
    const width = (Math.max(...nodes.map((node) => node.x)) + 1) * gapX + 12;
    const height = Math.max(...nodes.map((node) => node.y)) * gapY + 44;
    const at = Object.fromEntries(nodes.map((node) => [node.id, { x: node.x * gapX + 28, y: node.y * gapY + 22 }]));
    const instant = { duration: 0 };
    const spring = reduceMotion() ? instant : SPRING;
    const lit = new Set([...f.path, ...f.seen]);

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('aria-label', w.aria([...f.words].sort().join(', ')));
    svg.style.width = `${width}px`;

    const oldEdges = new Map([...edgeLayer.children].map((line) => [line.dataset.key, line]));
    for (const [a, b] of edges) {
      const key = `e${b}`;
      let line = oldEdges.get(key);
      const target = { x1: at[a].x, y1: at[a].y, x2: at[b].x, y2: at[b].y };
      if (line) {
        oldEdges.delete(key);
        animate(line, target, spring);
      } else {
        line = document.createElementNS(SVG, 'line');
        line.dataset.key = key;
        for (const [name, value] of Object.entries(target)) line.setAttribute(name, value);
        edgeLayer.append(line);
      }
      line.setAttribute('class', `trie-edge ${lit.has(a) && lit.has(b) ? 'is-path' : ''}`);
    }
    oldEdges.forEach((line) => line.remove());

    const oldNodes = new Map([...nodeLayer.children].map((g) => [g.dataset.key, g]));
    const firstDraw = oldNodes.size === 0;
    for (const node of nodes) {
      const key = `n${node.id}`;
      let g = oldNodes.get(key);
      const { x, y } = at[node.id];
      if (g) {
        oldNodes.delete(key);
        animate(g, { x, y }, spring);
      } else {
        g = document.createElementNS(SVG, 'g');
        g.dataset.key = key;
        g.innerHTML = node.id === '' ? '<circle r="8" />' : `<circle r="15" /><circle class="trie-ring" r="11" /><text>${escapeHtml(node.letter)}</text>`;
        nodeLayer.append(g);
        animate(g, { x, y }, instant);
        if (!reduceMotion() && !firstDraw) animate(g, { scale: [0, 1] }, SPRING);
      }
      const state = node.id === f.at ? (f.miss ? 'is-miss' : 'is-at') : lit.has(node.id) ? 'is-path' : '';
      g.setAttribute('class', `trie-node ${node.id === '' ? 'trie-root' : ''} ${node.end ? 'is-end' : ''} ${state}`);
    }
    oldNodes.forEach((g) => g.remove());

    // A wide trie scrolls sideways inside the stage: keep the current node in view.
    if (stage.scrollWidth > stage.clientWidth) stage.scrollLeft = at[f.at].x - stage.clientWidth / 2;
    stored.textContent = w.stored([...f.words].sort().join(', '), f.words.length);
    results.classList.remove('is-error');
    results.textContent = f.results ? w.results(query, f.results) : '';
  };

  const player = createPlayer(root, draw, { lang });

  const fail = (text) => {
    results.textContent = `${text} ${w.kept}`;
    results.classList.add('is-error');
  };

  // `byLearner`: the run on load does not count toward missions.
  const run = (op, byLearner = true) => {
    if (op === 'reset' || op === 'clear') {
      words = op === 'reset' ? [...START_WORDS] : [];
      player.load([frame(words, { line: -1, caption: (CAPTIONS[lang] ?? CAPTIONS.en).start })]);
      return;
    }
    const word = cleanWord(input.value);
    if (!word) return fail(w.bad);
    if (op === 'insert' && !words.includes(word) && words.length >= TRIE_MAX_WORDS) return fail(w.full);
    lastOp = op;
    query = word;
    const frames = { insert: insertFrames, search: searchFrames, prefix: prefixFrames }[op](words, word, lang);
    const { added, created, shared, found, steps, prefixOnly, count } = frames.at(-1);
    if (op === 'insert') words = frames.at(-1).words;
    player.load(frames, trieCode[op]);
    if (!byLearner) return;
    if (op === 'insert') emit(root, { op, word, added, created, shared, size: words.length });
    if (op === 'search') emit(root, { op, word, found, steps, prefixOnly, size: words.length });
    if (op === 'prefix') emit(root, { op, prefix: word, count, steps, size: words.length });
  };

  root.addEventListener('click', (event) => {
    const op = event.target.closest('[data-op]')?.dataset.op;
    if (op) run(op);
  });
  // Enter in the field repeats the last thing asked.
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') run(lastOp);
  });

  run('prefix', false);
}

export default {
  trie: {
    title: 'Walk the shared path',
    intro: 'Insert words, then search for a word or a prefix. Watch which nodes are shared and where each walk stops.',
    bn: { title: 'ভাগ করা পথ ধরে হাঁটো', intro: 'শব্দ যোগ করো, তারপর একটা শব্দ বা প্রিফিক্স খোঁজো। দেখো কোন নোডগুলো ভাগ হয় আর প্রতিটি হাঁটা কোথায় থামে।' },
    mount: mountTrie,
  },
};

export const missions = [
  { id: 'share', en: 'Insert a word that reuses nodes another word already made.', bn: 'এমন একটা শব্দ যোগ করো যা অন্য শব্দের বানানো নোড আবার ব্যবহার করে।',
    hint: { en: 'Start it like a stored word: try "cab" or "dot".', bn: 'জমা থাকা কোনো শব্দের মতো শুরু করো: "cab" বা "dot" চেষ্টা করো।' },
    done: (d) => d.op === 'insert' && d.added && d.shared > 0 },
  { id: 'prefix-only', en: 'Search for a word whose whole path exists, but which is not stored.', bn: 'এমন একটা শব্দ খোঁজো যার পুরো পথটাই আছে, অথচ শব্দটা জমা নেই।',
    hint: { en: 'A path is not a word. Look for a node without an end mark, like "ca".', bn: 'পথ থাকা মানেই শব্দ থাকা নয়। শেষ-চিহ্ন ছাড়া একটা নোড খোঁজো, যেমন "ca"।' },
    done: (d) => d.op === 'search' && !d.found && d.prefixOnly },
  { id: 'mark-only', en: 'Insert a word that creates no new node at all.', bn: 'এমন একটা শব্দ যোগ করো যাতে একটাও নতুন নোড তৈরি হয় না।',
    hint: { en: 'Its letters are all there already. Only the end mark is new.', bn: 'তার সব অক্ষর আগে থেকেই আছে। নতুন শুধু শেষ-চিহ্নটা।' },
    done: (d) => d.op === 'insert' && d.added && d.created === 0 },
  { id: 'complete', en: 'Ask for a prefix that 3 or more words start with.', bn: 'এমন একটা প্রিফিক্স জিজ্ঞেস করো যা দিয়ে 3 বা তার বেশি শব্দ শুরু।',
    hint: { en: 'Walk the prefix, then collect everything below it.', bn: 'প্রিফিক্স ধরে নামো, তারপর তার নিচের সবকিছু জড়ো করো।' },
    done: (d) => d.op === 'prefix' && d.count >= 3 },
];
