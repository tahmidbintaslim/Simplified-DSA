import { animate } from 'motion';
import { reduceMotion, SPRING } from '../demos/motion.js';
import { trieLayout, trieNodes } from '../demos/tries.js';

const play = (el, keyframes, options = SPRING) => !reduceMotion() && el && animate(el, keyframes, options);

/* ---------- End mark: a path is not a word ---------- */

// The one idea: reaching the end of a path does not prove the word was stored,
// because longer words lay the same path. Only the end mark says "stored".

const WORDS = {
  en: {
    goal: 'Four words were inserted. Search for each word below and watch where the walk ends. Then switch on the bug.',
    stored: (list) => `Inserted: ${list}`,
    tree: 'The trie. A ring inside a node is its end mark.',
    treeBug: 'The same trie with no end marks.',
    query: 'Search for',
    bug: 'Break it: forget the end mark (answer true whenever the path exists)',
    hit: (q) => `The walk ends on the last letter of "${q}", and that node has an end mark. "${q}" was inserted: true.`,
    prefixOnly: (q, via) => `Every letter of "${q}" has a node, but only because ${via} pass${via.includes(' and ') ? '' : 'es'} through here. This node has no end mark, so "${q}" was never inserted: false.`,
    broken: (q, c, at) => `There is no '${c}' link under "${at}". The walk stops early: false. The end mark is not even needed for this one.`,
    bugHit: (q) => `True, and it happens to be right. But this trie says true to anything whose path exists. Try "car" or "d".`,
    bugWrong: (q, via) => `Wrong. The path exists, so the broken search answers true, but nobody inserted "${q}". With no end marks, "${q}" and ${via} look exactly the same.`,
    bugBroken: () => 'Still false: a missing link stops both versions. The bug only bites when the search word is the start of a longer stored word.',
    and: ' and ',
  },
  bn: {
    goal: 'চারটি শব্দ যোগ করা হয়েছে। নিচের প্রতিটি শব্দ খুঁজে দেখো হাঁটা কোথায় শেষ হয়। তারপর বাগটা চালু করো।',
    stored: (list) => `যোগ করা হয়েছে: ${list}`,
    tree: 'ট্রাইটা। নোডের ভেতরের বৃত্তটা তার শেষ-চিহ্ন।',
    treeBug: 'একই ট্রাই, কিন্তু কোনো শেষ-চিহ্ন নেই।',
    query: 'খোঁজো',
    bug: 'ভেঙে দেখো: শেষ-চিহ্ন ভুলে যাও (পথ থাকলেই উত্তর true)',
    hit: (q) => `হাঁটা শেষ হয় "${q}"-এর শেষ অক্ষরে, আর সেই নোডে শেষ-চিহ্ন আছে। "${q}" যোগ করা হয়েছিল: true।`,
    prefixOnly: (q, via) => `"${q}"-এর প্রতিটি অক্ষরের নোড আছে, কিন্তু সেটা শুধু এজন্য যে ${via} এই পথ দিয়ে গেছে। এই নোডে শেষ-চিহ্ন নেই, তাই "${q}" কখনো যোগ করা হয়নি: false।`,
    broken: (q, c, at) => `"${at}"-এর নিচে '${c}' লিংক নেই। হাঁটা আগেই থেমে যায়: false। এখানে শেষ-চিহ্ন দেখারই দরকার পড়ে না।`,
    bugHit: () => 'True, আর কপালজোরে উত্তরটা ঠিক। কিন্তু এই ট্রাই পথ থাকলেই true বলে। "car" বা "d" দিয়ে দেখো।',
    bugWrong: (q, via) => `ভুল। পথটা আছে, তাই ভাঙা সার্চ বলছে true, অথচ "${q}" কেউ যোগ করেনি। শেষ-চিহ্ন না থাকলে "${q}" আর ${via} দেখতে হুবহু এক।`,
    bugBroken: () => 'এখনও false: লিংক না থাকলে দুই সংস্করণই থেমে যায়। বাগটা ধরা পড়ে শুধু তখন, যখন খোঁজা শব্দটা জমা থাকা কোনো লম্বা শব্দের শুরুর অংশ।',
    and: ' আর ',
  },
};

function endMark(root, { lang = 'en' } = {}) {
  const w = WORDS[lang] ?? WORDS.en;
  const stored = ['card', 'care', 'do', 'dog'];
  const queries = ['card', 'car', 'do', 'd', 'cab'];
  const existing = new Set(trieNodes(stored));
  const { nodes, edges } = trieLayout(stored);
  const gapX = 58;
  const gapY = 46;
  const at = Object.fromEntries(nodes.map((node) => [node.id, { x: node.x * gapX + 30, y: node.y * gapY + 20 }]));
  const width = (Math.max(...nodes.map((node) => node.x)) + 1) * gapX + 2;
  const height = Math.max(...nodes.map((node) => node.y)) * gapY + 40;
  let query = 'card';

  root.innerHTML = `
    <p class="widget-goal">${w.goal}</p>
    <p class="end-mark-stored">${w.stored(stored.join(', '))}</p>
    <svg class="end-mark-tree" viewBox="0 0 ${width} ${height}" style="max-width:${Math.round(width * 1.25)}px" role="img">
      ${edges.map(([a, b]) => `<line class="end-mark-edge" data-edge="${b}" x1="${at[a].x}" y1="${at[a].y}" x2="${at[b].x}" y2="${at[b].y}" />`).join('')}
      ${nodes.map((node) => `<g class="end-mark-node" data-node="${node.id}" transform="translate(${at[node.id].x} ${at[node.id].y})">${
        node.id === '' ? '<circle r="7" class="end-mark-root" />' : `<circle r="15" />${node.end ? '<circle class="end-mark-ring" r="11" />' : ''}<text>${node.letter}</text>`
      }</g>`).join('')}
    </svg>
    <div class="widget-actions" role="group" aria-label="${w.query}">
      <span class="end-mark-label">${w.query}</span>
      ${queries.map((q) => `<button type="button" class="demo-button end-mark-query" data-query="${q}">${q}</button>`).join('')}
    </div>
    <label class="end-mark-switch"><input type="checkbox" /> ${w.bug}</label>
    <p class="end-mark-verdict"></p>
    <p class="widget-message" aria-live="polite"></p>
  `;
  const svg = root.querySelector('svg');
  const bug = root.querySelector('input');
  const verdict = root.querySelector('.end-mark-verdict');
  const message = root.querySelector('.widget-message');

  const draw = () => {
    // Walk as far as the links go.
    let depth = 0;
    while (depth < query.length && existing.has(query.slice(0, depth + 1))) depth += 1;
    const end = query.slice(0, depth);
    const pathExists = depth === query.length;
    const truth = stored.includes(query);
    const answer = bug.checked ? pathExists : truth;
    const via = stored.filter((s) => s !== query && s.startsWith(query)).map((s) => `"${s}"`).join(w.and);

    svg.classList.toggle('is-bugged', bug.checked);
    svg.setAttribute('aria-label', bug.checked ? w.treeBug : w.tree);
    for (const g of svg.querySelectorAll('[data-node]')) {
      const id = g.dataset.node;
      const onPath = end.startsWith(id);
      g.setAttribute('class', `end-mark-node ${id === end ? (answer ? 'is-hit' : 'is-miss') : onPath ? 'is-path' : ''}`);
    }
    for (const line of svg.querySelectorAll('[data-edge]')) line.classList.toggle('is-path', end.startsWith(line.dataset.edge));
    for (const button of root.querySelectorAll('[data-query]')) button.setAttribute('aria-pressed', String(button.dataset.query === query));

    verdict.className = `end-mark-verdict ${answer !== truth ? 'is-bad' : ''}`;
    verdict.innerHTML = `search("${query}") → <strong>${answer}</strong>`;
    message.textContent = bug.checked
      ? (!pathExists ? w.bugBroken() : truth ? w.bugHit(query) : w.bugWrong(query, via))
      : (!pathExists ? w.broken(query, query[depth], end) : truth ? w.hit(query) : w.prefixOnly(query, via));
  };

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-query]');
    if (!button) return;
    query = button.dataset.query;
    draw();
    play(verdict.querySelector('strong'), { scale: [1.3, 1] });
  });
  bug.addEventListener('change', draw);
  draw();
}

export default { 'end-mark': endMark };
