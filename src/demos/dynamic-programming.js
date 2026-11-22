import { animate } from 'motion';
import { escapeHtml } from '../utils/markdown.js';
import { reduceMotion, SPRING } from './motion.js';
import { createPlayer } from './player.js';

/**
 * Dynamic programming: a table filled one cell at a time.
 *
 * The algorithms are pure frame builders (no DOM). Every frame has the same
 * shape, so one drawing function serves all three problems:
 *   { table: (number|null)[][], cell: [r, c] | null, from: [[r, c], ...],
 *     pick: [r, c] | null, line, vars, caption }
 * `table` is the table so far (null = not filled, Infinity never appears),
 * `cell` the cell just written, `from` the earlier cells it read and `pick`
 * the one it chose when it takes a minimum.
 */

/* ---------- The call tree of the plain recursion ---------- */

/**
 * The call tree of ways(n) = ways(n-1) + ways(n-2), with ways(0) = ways(1) = 1.
 * Each node: { n, value, base, children, state }. `state` says what happens to
 * this call once answers are remembered, visiting left to right:
 * 'computed' (first time, or a base case), 'hit' (asked before: one lookup)
 * or 'pruned' (below a hit, so it is never called at all).
 */
export function callTree(n) {
  const seen = new Set();
  const build = (k, pruned) => {
    const base = k <= 1;
    const hit = !pruned && !base && seen.has(k);
    const node = { n: k, base, state: pruned ? 'pruned' : hit ? 'hit' : 'computed', children: [] };
    if (!base) node.children = [build(k - 1, pruned || hit), build(k - 2, pruned || hit)];
    // Remembered only after both children return, exactly like the code.
    if (!pruned && !base) seen.add(k);
    node.value = base ? 1 : node.children[0].value + node.children[1].value;
    return node;
  };
  return build(Math.max(0, n), false);
}

/** Every node of a call tree, parents before children, left before right. */
export function treeNodes(root, out = []) {
  out.push(root);
  for (const child of root.children) treeNodes(child, out);
  return out;
}

/** How many calls ways(n) makes: all of them, or only those left once answers are remembered. */
export const countCalls = (n, memo = false) => treeNodes(callTree(n)).filter((node) => !memo || node.state !== 'pruned').length;

/* ---------- Climbing stairs: a one-row table ---------- */

export const stairsCode = ['ways[0] = 1', 'ways[1] = 1', 'for i from 2 to n:', '  ways[i] = ways[i-1] + ways[i-2]', 'answer = ways[n]'];

const STAIRS_WORDS = {
  en: {
    start: (n) => `ways[i] will hold the number of ways to reach step i. The table has ${n + 1} cells, for steps 0 to ${n}.`,
    base0: 'ways[0] = 1: there is one way to be on the ground, which is to not move.',
    base1: 'ways[1] = 1: the only way to reach step 1 is a single 1-step.',
    fill: (i, a, b) => `ways[${i}] = ways[${i - 1}] + ways[${i - 2}] = ${a} + ${b} = ${a + b}. The last move was a 1-step from ${i - 1} or a 2-step from ${i - 2}.`,
    end: (n, v) => `Done: ${v} way${v === 1 ? '' : 's'} to climb ${n} step${n === 1 ? '' : 's'}. Each cell was filled once, from cells already filled.`,
  },
  bn: {
    start: (n) => `ways[i]-তে থাকবে i নম্বর ধাপে পৌঁছানোর উপায়ের সংখ্যা। টেবিলে ${n + 1}টি ঘর, ধাপ 0 থেকে ${n}।`,
    base0: 'ways[0] = 1: মাটিতে থাকার উপায় একটাই, সেটা হলো না নড়া।',
    base1: 'ways[1] = 1: 1 নম্বর ধাপে ওঠার একটাই উপায়, এক ধাপের একটা পা।',
    fill: (i, a, b) => `ways[${i}] = ways[${i - 1}] + ways[${i - 2}] = ${a} + ${b} = ${a + b}। শেষ পা-টা ছিল ${i - 1} থেকে এক ধাপ, নয়তো ${i - 2} থেকে দুই ধাপ।`,
    end: (n, v) => `শেষ: ${n}টি ধাপ ওঠার উপায় ${v}টি। প্রতিটি ঘর একবারই ভরা হয়েছে, আগে ভরা ঘর দেখে।`,
  },
};

export function stairsFrames(n, lang = 'en') {
  const w = STAIRS_WORDS[lang] ?? STAIRS_WORDS.en;
  const ways = Array(n + 1).fill(null);
  const frames = [];
  const push = (cell, from, line, vars, caption) => frames.push({ table: [[...ways]], cell, from, pick: null, line, vars, caption });
  push(null, [], -1, { n }, w.start(n));
  ways[0] = 1;
  push([0, 0], [], 0, { 'ways[0]': 1 }, w.base0);
  if (n >= 1) {
    ways[1] = 1;
    push([0, 1], [], 1, { 'ways[1]': 1 }, w.base1);
  }
  for (let i = 2; i <= n; i += 1) {
    ways[i] = ways[i - 1] + ways[i - 2];
    push([0, i], [[0, i - 1], [0, i - 2]], 3, { i, [`ways[${i - 1}]`]: ways[i - 1], [`ways[${i - 2}]`]: ways[i - 2], [`ways[${i}]`]: ways[i] }, w.fill(i, ways[i - 1], ways[i - 2]));
  }
  push(null, [], 4, { n, answer: ways[n] }, w.end(n, ways[n]));
  return frames;
}

/* ---------- Grid paths: a two-dimensional table ---------- */

export const gridPathsCode = [
  'paths[0][0] = 1',
  'for each cell (r, c), row by row:',
  '  if blocked: paths[r][c] = 0',
  '  else: paths[r][c] = paths[r-1][c] + paths[r][c-1]',
  'answer = paths[last row][last column]',
];

const GRID_WORDS = {
  en: {
    start: (rows, cols) => `paths[r][c] will hold the number of routes from the top-left corner to cell (r, c), moving only right or down. ${rows} rows, ${cols} columns.`,
    base: 'paths[0][0] = 1: you start here, and there is one way to be at the start.',
    wall: (r, c) => `Cell (${r}, ${c}) is blocked, so no route ends here: paths[${r}][${c}] = 0.`,
    both: (r, c, up, left) => `paths[${r}][${c}] = above + left = ${up} + ${left} = ${up + left}. The last move into this cell came down or came right.`,
    up: (r, c, up) => `paths[${r}][${c}] = ${up}. There is no cell to the left, so the only way in is from above.`,
    left: (r, c, left) => `paths[${r}][${c}] = ${left}. There is no cell above, so the only way in is from the left.`,
    end: (v) => `Done: ${v} route${v === 1 ? '' : 's'} to the bottom-right corner. Every cell needed only the cell above it and the cell to its left.`,
  },
  bn: {
    start: (rows, cols) => `paths[r][c]-তে থাকবে ওপরের বাম কোনা থেকে (r, c) ঘরে যাওয়ার পথের সংখ্যা, শুধু ডানে বা নিচে গিয়ে। ${rows}টি সারি, ${cols}টি কলাম।`,
    base: 'paths[0][0] = 1: তুমি এখান থেকেই শুরু করছ, আর শুরুতে থাকার উপায় একটাই।',
    wall: (r, c) => `(${r}, ${c}) ঘরটা বন্ধ, তাই কোনো পথ এখানে শেষ হয় না: paths[${r}][${c}] = 0।`,
    both: (r, c, up, left) => `paths[${r}][${c}] = ওপরের ঘর + বামের ঘর = ${up} + ${left} = ${up + left}। এই ঘরে ঢোকার শেষ চালটা ছিল নিচে নামা, নয়তো ডানে যাওয়া।`,
    up: (r, c, up) => `paths[${r}][${c}] = ${up}। বামে কোনো ঘর নেই, তাই ঢোকার একমাত্র পথ ওপর থেকে।`,
    left: (r, c, left) => `paths[${r}][${c}] = ${left}। ওপরে কোনো ঘর নেই, তাই ঢোকার একমাত্র পথ বাম থেকে।`,
    end: (v) => `শেষ: নিচের ডান কোনায় যাওয়ার পথ ${v}টি। প্রতিটি ঘরের লেগেছে শুধু তার ওপরের আর বামের ঘর।`,
  },
};

/** `walls` is a list of "r,c" strings; the start cell is never a wall. */
export function gridPathsFrames(rows, cols, walls = [], lang = 'en') {
  const w = GRID_WORDS[lang] ?? GRID_WORDS.en;
  const blocked = new Set(walls);
  blocked.delete('0,0');
  const paths = Array.from({ length: rows }, () => Array(cols).fill(null));
  const frames = [];
  const push = (cell, from, line, vars, caption) => frames.push({ table: paths.map((row) => [...row]), cell, from, pick: null, line, vars, caption });
  push(null, [], -1, { rows, cols }, w.start(rows, cols));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (r === 0 && c === 0) {
        paths[0][0] = 1;
        push([0, 0], [], 0, { 'paths[0][0]': 1 }, w.base);
      } else if (blocked.has(`${r},${c}`)) {
        paths[r][c] = 0;
        push([r, c], [], 2, { r, c }, w.wall(r, c));
      } else {
        const up = r > 0 ? paths[r - 1][c] : null;
        const left = c > 0 ? paths[r][c - 1] : null;
        paths[r][c] = (up ?? 0) + (left ?? 0);
        const from = [...(up === null ? [] : [[r - 1, c]]), ...(left === null ? [] : [[r, c - 1]])];
        const caption = up === null ? w.left(r, c, left) : left === null ? w.up(r, c, up) : w.both(r, c, up, left);
        push([r, c], from, 3, { r, c, ...(up === null ? {} : { above: up }), ...(left === null ? {} : { left }), [`paths[${r}][${c}]`]: paths[r][c] }, caption);
      }
    }
  }
  const answer = paths[rows - 1][cols - 1];
  push(null, [], 4, { answer }, w.end(answer));
  return frames;
}

/* ---------- Coin change: each cell picks the best of several earlier cells ---------- */

export const coinChangeCode = ['best[0] = 0', 'for a from 1 to amount:', '  best[a] = 1 + smallest best[a - coin]', '             over every coin ≤ a', 'answer = best[amount]'];

const COIN_WORDS = {
  en: {
    start: (coins, amount) => `best[a] will hold the fewest coins that add up to a, using coins ${coins.join(', ')}. The table runs from 0 to ${amount}.`,
    base: 'best[0] = 0: the amount 0 needs no coins.',
    option: (coin, rest, v) => `a ${coin} then best[${rest}] = ${v} more, so ${v + 1}`,
    fill: (a, options, v) => `best[${a}]: ${options.join('; ')}. The smallest is ${v}.`,
    none: (a) => `best[${a}]: no coin fits, so this amount cannot be made.`,
    end: (amount, v, greedy) =>
      v === null ? `Done: ${amount} cannot be made with these coins.`
      : greedy === v ? `Done: ${amount} needs ${v} coin${v === 1 ? '' : 's'}. Always taking the biggest coin also gives ${greedy} here.`
      : greedy === null ? `Done: ${amount} needs ${v} coin${v === 1 ? '' : 's'}. Always taking the biggest coin gets stuck.`
      : `Done: ${amount} needs ${v} coins. Always taking the biggest coin would use ${greedy}: greedy is wrong here, the table is not.`,
  },
  bn: {
    start: (coins, amount) => `best[a]-তে থাকবে ${coins.join(', ')} মানের কয়েন দিয়ে a বানাতে সবচেয়ে কম কয়টি কয়েন লাগে। টেবিল চলে 0 থেকে ${amount} পর্যন্ত।`,
    base: 'best[0] = 0: 0 বানাতে কোনো কয়েন লাগে না।',
    option: (coin, rest, v) => `একটা ${coin}, তারপর best[${rest}] = ${v}টি, মোট ${v + 1}`,
    fill: (a, options, v) => `best[${a}]: ${options.join('; ')}। সবচেয়ে ছোট ${v}।`,
    none: (a) => `best[${a}]: কোনো কয়েনই খাটে না, তাই এই পরিমাণ বানানো যায় না।`,
    end: (amount, v, greedy) =>
      v === null ? `শেষ: এই কয়েনগুলো দিয়ে ${amount} বানানো যায় না।`
      : greedy === v ? `শেষ: ${amount} বানাতে লাগে ${v}টি কয়েন। সবসময় সবচেয়ে বড় কয়েন নিলেও এখানে ${greedy}টিই লাগে।`
      : greedy === null ? `শেষ: ${amount} বানাতে লাগে ${v}টি কয়েন। সবসময় সবচেয়ে বড় কয়েন নিলে আটকে যেতে হয়।`
      : `শেষ: ${amount} বানাতে লাগে ${v}টি কয়েন। সবসময় সবচেয়ে বড় কয়েন নিলে লাগত ${greedy}টি: এখানে greedy ভুল, টেবিল ঠিক।`,
  },
};

/** Coins used when you always take the biggest coin that fits; null if that gets stuck. */
export function greedyCoins(coins, amount) {
  let left = amount;
  let used = 0;
  for (const coin of [...coins].sort((a, b) => b - a)) {
    used += Math.floor(left / coin);
    left %= coin;
  }
  return left === 0 ? used : null;
}

/** In the table, an amount that cannot be made holds '×' (and counts as null in `answer`). */
export function coinChangeFrames(coins, amount, lang = 'en') {
  const w = COIN_WORDS[lang] ?? COIN_WORDS.en;
  const best = Array(amount + 1).fill(null); // null = not filled; Infinity = cannot be made
  const show = () => [best.map((v) => (v === Infinity ? '×' : v))];
  const frames = [];
  const push = (cell, from, pick, line, vars, caption) => frames.push({ table: show(), cell, from, pick, line, vars, caption });
  push(null, [], null, -1, { amount }, w.start(coins, amount));
  best[0] = 0;
  push([0, 0], [], null, 0, { 'best[0]': 0 }, w.base);
  for (let a = 1; a <= amount; a += 1) {
    const usable = coins.filter((coin) => coin <= a && best[a - coin] !== Infinity);
    best[a] = usable.length ? 1 + Math.min(...usable.map((coin) => best[a - coin])) : Infinity;
    if (!usable.length) {
      push([0, a], [], null, 2, { a }, w.none(a));
      continue;
    }
    const chosen = usable.find((coin) => best[a - coin] + 1 === best[a]);
    push([0, a], usable.map((coin) => [0, a - coin]), [0, a - chosen], 2, { a, coin: chosen, [`best[${a}]`]: best[a] },
      w.fill(a, usable.map((coin) => w.option(coin, a - coin, best[a - coin])), best[a]));
  }
  const answer = best[amount] === Infinity ? null : best[amount];
  push(null, [], null, 4, { answer: answer ?? '×' }, w.end(amount, answer, greedyCoins(coins, amount)));
  return frames;
}

/* ---------- The demo ---------- */

const COINS = [1, 3, 4];

const UI = {
  en: {
    problem: 'Problem', stairs: 'Climbing stairs', grid: 'Grid paths', coins: 'Fewest coins',
    n: 'Steps n', rows: 'Rows', cols: 'Columns', amount: 'Amount', fill: 'Start again',
    keyRead: 'earlier cell being read', keyWritten: 'cell just filled', keyGap: 'not filled yet', keyWall: 'blocked',
    hint: { stairs: 'Each cell is the sum of the two cells before it.', grid: 'Each cell is the cell above plus the cell to the left. Click a cell to block or unblock it.', coins: `Coins: ${COINS.join(', ')}. Each cell tries every coin and keeps the best.` },
    bad: (min, max) => `Type a whole number from ${min} to ${max}.`,
    cell: (r, c, v) => `Cell row ${r}, column ${c}: ${v}`, empty: 'empty', blocked: 'blocked', table: 'The table',
  },
  bn: {
    problem: 'সমস্যা', stairs: 'সিঁড়ি বেয়ে ওঠা', grid: 'গ্রিডের পথ', coins: 'সবচেয়ে কম কয়েন',
    n: 'ধাপ n', rows: 'সারি', cols: 'কলাম', amount: 'পরিমাণ', fill: 'আবার শুরু',
    keyRead: 'আগের যে ঘর পড়া হচ্ছে', keyWritten: 'এইমাত্র ভরা ঘর', keyGap: 'এখনও ভরা হয়নি', keyWall: 'বন্ধ',
    hint: { stairs: 'প্রতিটি ঘর তার আগের দুই ঘরের যোগফল।', grid: 'প্রতিটি ঘর হলো ওপরের ঘর যোগ বামের ঘর। কোনো ঘর বন্ধ করতে বা খুলতে তাতে ক্লিক করো।', coins: `কয়েন: ${COINS.join(', ')}। প্রতিটি ঘর সব কয়েন চেষ্টা করে সেরাটা রাখে।` },
    bad: (min, max) => `${min} থেকে ${max}-এর মধ্যে একটা পূর্ণসংখ্যা লেখো।`,
    cell: (r, c, v) => `সারি ${r}, কলাম ${c}-এর ঘর: ${v}`, empty: 'ফাঁকা', blocked: 'বন্ধ', table: 'টেবিল',
  },
};

// Each problem: its number fields [key, min, max, default], pseudocode and frame builder.
const PROBLEMS = {
  stairs: { fields: [['n', 1, 10, 6]], code: stairsCode, frames: (v, walls, lang) => stairsFrames(v.n, lang), size: (v) => [1, v.n + 1] },
  grid: { fields: [['rows', 2, 5, 3], ['cols', 2, 6, 4]], code: gridPathsCode, frames: (v, walls, lang) => gridPathsFrames(v.rows, v.cols, walls, lang), size: (v) => [v.rows, v.cols] },
  coins: { fields: [['amount', 1, 10, 7]], code: coinChangeCode, frames: (v, walls, lang) => coinChangeFrames(COINS, v.amount, lang), size: (v) => [1, v.amount + 1] },
};

function mountDpTable(root, { lang = 'en' } = {}) {
  const w = UI[lang] ?? UI.en;
  let problem = 'stairs';
  let values = {};
  let walls = [];
  let frames = [];
  let cells = [];
  let byLearner = false; // the first load does not count toward missions
  let wasLast = false;

  root.innerHTML = `
    <div class="demo-controls">
      <label>${w.problem}
        <select class="demo-input demo-input-wide" data-field="problem">
          ${Object.keys(PROBLEMS).map((id) => `<option value="${id}">${w[id]}</option>`).join('')}
        </select>
      </label>
      <span class="dp-table-fields"></span>
      <button type="button" class="demo-button" data-op="fill">${w.fill}</button>
    </div>
    <p class="demo-hint"></p>
    <div class="demo-stage"><div class="dp-table-grid" role="group" aria-label="${w.table}"></div></div>
    <ul class="demo-legend">
      <li><span class="swatch swatch-hit" aria-hidden="true"></span>${w.keyRead}</li>
      <li><span class="swatch swatch-moved" aria-hidden="true"></span>${w.keyWritten}</li>
      <li><span class="swatch swatch-gap" aria-hidden="true"></span>${w.keyGap}</li>
      <li class="dp-table-wall-key"><span class="swatch swatch-wall" aria-hidden="true"></span>${w.keyWall}</li>
    </ul>
    <p class="bs-compare dp-table-status" aria-live="polite"></p>
  `;
  const fields = root.querySelector('.dp-table-fields');
  const hint = root.querySelector('.demo-hint');
  const grid = root.querySelector('.dp-table-grid');
  const status = root.querySelector('.dp-table-status');
  const select = root.querySelector('[data-field="problem"]');
  const wallKey = root.querySelector('.dp-table-wall-key');
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

  const player = createPlayer(root, (frame) => {
    cells.forEach((el) => {
      const at = [Number(el.dataset.r), Number(el.dataset.c)];
      const value = frame.table[at[0]][at[1]];
      const wall = walls.includes(at.join(','));
      const from = frame.from.find((cell) => same(cell, at));
      const state = wall ? 'is-wall' : same(frame.cell, at) ? 'is-moved' : from ? 'is-hit' : value === null ? 'is-gap' : '';
      el.className = `array-cell dp-table-cell ${state} ${same(frame.pick, at) ? 'is-pick' : ''}`;
      // The arrow shows which way the value travels: down from above, right from the left.
      el.dataset.arrow = from ? (from[0] < frame.cell[0] ? '↓' : '→') : '';
      el.querySelector('.array-value').textContent = wall ? '' : value ?? '';
      el.setAttribute('aria-label', w.cell(at[0], at[1], wall ? w.blocked : value ?? w.empty));
      if (same(frame.cell, at) && !reduceMotion()) animate(el.querySelector('.array-value'), { scale: [1.25, 1] }, SPRING);
    });
    // Tell missions when the learner has filled the whole table.
    const last = frame === frames.at(-1);
    if (last && !wasLast && byLearner) {
      const answer = frame.vars.answer;
      root.dispatchEvent(new CustomEvent('demo-op', { bubbles: true, detail: {
        op: 'filled', problem, answer, walls: walls.length,
        greedy: problem === 'coins' ? greedyCoins(COINS, values.amount) : null,
      } }));
    }
    wasLast = last;
  }, { lang });

  // Build the cells once per table size; frames only change their text and colours.
  const load = () => {
    const [rows, cols] = PROBLEMS[problem].size(values);
    const tag = problem === 'grid' ? 'button type="button"' : 'div role="img"';
    grid.style.setProperty('--cols', cols);
    grid.classList.toggle('is-2d', rows > 1);
    grid.innerHTML = Array.from({ length: rows * cols }, (_, i) => {
      const [r, c] = [Math.floor(i / cols), i % cols];
      return `<${tag} class="array-cell dp-table-cell" data-r="${r}" data-c="${c}"><span class="array-value"></span>${rows > 1 ? '' : `<span class="array-index">${c}</span>`}</${tag.split(' ')[0]}>`;
    }).join('');
    cells = [...grid.children];
    reload();
  };
  const reload = () => {
    frames = PROBLEMS[problem].frames(values, walls, lang);
    wasLast = false;
    player.load(frames, PROBLEMS[problem].code);
  };

  const choose = (id) => {
    problem = id;
    walls = [];
    values = Object.fromEntries(PROBLEMS[id].fields.map(([key, , , initial]) => [key, initial]));
    fields.innerHTML = PROBLEMS[id].fields
      .map(([key, min, max, initial]) => `<label>${w[key]} <input class="demo-input" type="number" min="${min}" max="${max}" value="${initial}" data-field="${key}" /></label>`)
      .join('');
    hint.textContent = w.hint[id];
    wallKey.hidden = id !== 'grid';
    status.textContent = '';
    load();
  };

  // Read the number fields; on a bad one, say so and keep the table as it was.
  const readFields = () => {
    const next = {};
    for (const [key, min, max] of PROBLEMS[problem].fields) {
      const value = Number(fields.querySelector(`[data-field="${key}"]`).value);
      if (!Number.isInteger(value) || value < min || value > max) {
        status.textContent = `${escapeHtml(w[key])}: ${w.bad(min, max)}`;
        status.classList.add('is-error');
        return false;
      }
      next[key] = value;
    }
    status.textContent = '';
    status.classList.remove('is-error');
    const resized = PROBLEMS[problem].fields.some(([key]) => next[key] !== values[key]);
    values = next;
    if (resized) walls = [];
    return true;
  };

  root.addEventListener('change', (event) => {
    const field = event.target.dataset.field;
    if (!field) return;
    byLearner = true;
    if (field === 'problem') {
      choose(select.value);
      root.dispatchEvent(new CustomEvent('demo-op', { bubbles: true, detail: { op: 'problem', problem } }));
    } else if (readFields()) load();
  });

  root.addEventListener('click', (event) => {
    if (event.target.closest('[data-op="fill"]')) {
      byLearner = true;
      if (readFields()) load();
      return;
    }
    // Grid cells toggle a wall; the start cell stays open. A cell being offered as a prediction is not a wall click.
    const cell = event.target.closest('.dp-table-cell');
    if (!cell || problem !== 'grid' || cell.classList.contains('is-pickable')) return;
    const key = `${cell.dataset.r},${cell.dataset.c}`;
    if (key === '0,0') return;
    byLearner = true;
    walls = walls.includes(key) ? walls.filter((wall) => wall !== key) : [...walls, key];
    reload();
  });

  choose('stairs');
}

export default {
  'dp-table': {
    title: 'Fill the table',
    intro: 'Step through the table one cell at a time. Gold cells are the earlier answers the new cell reads.',
    bn: { title: 'টেবিলটা ভরো', intro: 'এক ঘর এক ঘর করে টেবিলটা ভরো। সোনালি ঘরগুলো হলো আগের সেই উত্তর, যা নতুন ঘরটা পড়ছে।' },
    mount: mountDpTable,
  },
};

export const missions = [
  { id: 'stairs', en: 'Fill the climbing-stairs table to its last cell.', bn: 'সিঁড়ি বেয়ে ওঠার টেবিলটা শেষ ঘর পর্যন্ত ভরো।',
    hint: { en: 'Press Step or Play. Every cell reads the two cells before it.', bn: 'ধাপ বা চালাও চাপো। প্রতিটি ঘর তার আগের দুই ঘর পড়ে।' },
    done: (d) => d.op === 'filled' && d.problem === 'stairs' },
  { id: 'grid', en: 'Switch to grid paths and fill the whole table.', bn: 'গ্রিডের পথ বেছে নাও আর পুরো টেবিলটা ভরো।',
    hint: { en: 'Each cell is the cell above plus the cell to the left.', bn: 'প্রতিটি ঘর হলো ওপরের ঘর যোগ বামের ঘর।' },
    done: (d) => d.op === 'filled' && d.problem === 'grid' },
  { id: 'wall', en: 'Block cells so that no route reaches the bottom-right corner.', bn: 'এমনভাবে ঘর বন্ধ করো যেন নিচের ডান কোনায় কোনো পথ না পৌঁছায়।',
    hint: { en: 'Click a grid cell to block it. The corner has only two ways in.', bn: 'গ্রিডের কোনো ঘরে ক্লিক করলে সেটা বন্ধ হয়। কোনাটায় ঢোকার পথ মাত্র দুটো।' },
    done: (d) => d.op === 'filled' && d.problem === 'grid' && d.walls > 0 && d.answer === 0 },
  { id: 'greedy', en: 'Fewest coins: find an amount where always taking the biggest coin uses more coins than the table.', bn: 'সবচেয়ে কম কয়েন: এমন একটা পরিমাণ খুঁজে বের করো, যেখানে সবসময় সবচেয়ে বড় কয়েন নিলে টেবিলের চেয়ে বেশি কয়েন লাগে।',
    hint: { en: 'Try 6. Biggest-first takes 4, 1, 1. What does the table find?', bn: '6 দিয়ে দেখো। বড়টা-আগে নিলে হয় 4, 1, 1। টেবিল কী পায়?' },
    done: (d) => d.op === 'filled' && d.problem === 'coins' && d.greedy !== null && d.greedy > d.answer },
];
