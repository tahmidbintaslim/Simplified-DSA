import { animate } from 'motion';
import { callTree, treeNodes } from '../demos/dynamic-programming.js';
import { reduceMotion, SPRING } from '../demos/motion.js';

const play = (el, keyframes, options = SPRING) => !reduceMotion() && el && animate(el, keyframes, options);

/* ---------- Call tree: the same sub-question, asked again and again ---------- */

// The one idea: plain recursion works out the same sub-question many times;
// remember each answer once and every repeat becomes a single lookup, so the
// whole branch below it is never called.

const WORDS = {
  en: {
    goal: 'Every circle is one call of ways(n); the number inside is its n. Pick a number to light up every call that asks that same question. Then switch on the memory.',
    tree: (n, calls) => `Call tree of ways(${n}): ${calls} calls`,
    smaller: 'Fewer steps', bigger: 'More steps', steps: (n) => `ways(${n})`,
    memo: 'Remember answers', calls: 'Calls', find: 'Light up every call of',
    plain: (n, calls, value, twos) => `ways(${n}) = ${value}, and it took ${calls} calls. The small questions repeat: ways(2) alone is worked out ${twos} time${twos === 1 ? '' : 's'}.`,
    kept: (n, calls, all) => `With memory: ${calls} calls instead of ${all}. A dashed circle is a question asked before: one lookup, and the faded calls under it never happen.`,
    askedPlain: (k, times, each) => times === 1 ? `ways(${k}) is asked once, and working it out takes ${each} calls.`
      : `ways(${k}) is asked ${times} times, and worked out from scratch every time (${each} calls each).`,
    askedKept: (k, hits, gone) => `ways(${k}) is worked out once.${hits ? ` ${hits} later ask${hits === 1 ? ' is a lookup' : 's are lookups'}.` : ''}${gone ? ` ${gone} more ${gone === 1 ? 'is' : 'are'} never asked at all, because the call above was already answered.` : ''}`,
    askedBase: (k, times) => `ways(${k}) is a base case: it answers 1 straight away. It is asked ${times} time${times === 1 ? '' : 's'}.`,
  },
  bn: {
    goal: 'প্রতিটি বৃত্ত হলো ways(n)-এর একটা কল; ভেতরের সংখ্যাটা তার n। একটা সংখ্যা বেছে নাও, তাহলে যে যে কল ওই একই প্রশ্ন করছে সব জ্বলে উঠবে। তারপর মনে রাখার সুইচটা চালু করো।',
    tree: (n, calls) => `ways(${n})-এর কল ট্রি: ${calls}টি কল`,
    smaller: 'ধাপ কমাও', bigger: 'ধাপ বাড়াও', steps: (n) => `ways(${n})`,
    memo: 'উত্তর মনে রাখো', calls: 'কল', find: 'এই প্রশ্নের সব কল জ্বালাও',
    plain: (n, calls, value, twos) => `ways(${n}) = ${value}, আর এতে লেগেছে ${calls}টি কল। ছোট প্রশ্নগুলো বারবার ফিরে আসে: শুধু ways(2)-ই হিসাব করা হয়েছে ${twos} বার।`,
    kept: (n, calls, all) => `মনে রাখলে: ${all}টির বদলে ${calls}টি কল। ড্যাশ দেওয়া বৃত্ত মানে আগেই করা প্রশ্ন: একবার দেখে নেওয়া, আর তার নিচের ফ্যাকাশে কলগুলো আর হয়ই না।`,
    askedPlain: (k, times, each) => times === 1 ? `ways(${k}) জিজ্ঞেস করা হয়েছে একবার, আর তা হিসাব করতে লেগেছে ${each}টি কল।`
      : `ways(${k}) জিজ্ঞেস করা হয়েছে ${times} বার, আর প্রতিবারই গোড়া থেকে হিসাব করা হয়েছে (প্রতিবার ${each}টি কল)।`,
    askedKept: (k, hits, gone) => `ways(${k}) হিসাব করা হয়েছে একবারই।${hits ? ` পরের ${hits} বার শুধু লিখে রাখা উত্তরটা দেখে নেওয়া।` : ''}${gone ? ` আরও ${gone} বার প্রশ্নটা ওঠেইনি, কারণ ওপরের কলের উত্তর আগেই জানা ছিল।` : ''}`,
    askedBase: (k, times) => `ways(${k}) একটা বেস কেস: সাথে সাথেই উত্তর দেয় 1। এটা জিজ্ঞেস করা হয়েছে ${times} বার।`,
  },
};

const GAP = 28; // distance between neighbouring leaves
const LEVEL = 40;
const R = 11;

// Leaves sit side by side; every parent sits midway above its two children.
function layout(root) {
  let leaf = 0;
  const place = (node, depth) => {
    node.y = depth * LEVEL + R + 2;
    if (!node.children.length) node.x = leaf++ * GAP + GAP / 2;
    else {
      node.children.forEach((child) => place(child, depth + 1));
      node.x = (node.children[0].x + node.children[1].x) / 2;
    }
  };
  place(root, 0);
  return leaf * GAP;
}

function callTreeWidget(root, { lang = 'en' } = {}) {
  const w = WORDS[lang] ?? WORDS.en;
  let n = 5;
  let picked = null; // the sub-question whose calls are lit up
  let nodes = [];

  root.innerHTML = `
    <p class="widget-goal">${w.goal}</p>
    <div class="widget-actions call-tree-bar">
      <button type="button" class="demo-button" data-act="less" aria-label="${w.smaller}">−</button>
      <output class="call-tree-n"></output>
      <button type="button" class="demo-button" data-act="more" aria-label="${w.bigger}">+</button>
      <label class="call-tree-switch"><input type="checkbox" /> ${w.memo}</label>
      <p class="call-tree-count">${w.calls}: <strong></strong></p>
    </div>
    <div class="call-tree-stage"><svg class="call-tree-svg" role="img"></svg></div>
    <div class="widget-actions call-tree-pick" role="group" aria-label="${w.find}"><span>${w.find}</span><span class="call-tree-chips"></span></div>
    <p class="widget-message" aria-live="polite"></p>
  `;
  const svg = root.querySelector('svg');
  const memo = root.querySelector('input');
  const count = root.querySelector('.call-tree-count strong');
  const label = root.querySelector('.call-tree-n');
  const chips = root.querySelector('.call-tree-chips');
  const message = root.querySelector('.widget-message');
  const [less, more] = root.querySelectorAll('[data-act]');

  // The tree is drawn once per n; the switch and the chips only change classes.
  const build = () => {
    const tree = callTree(n);
    const width = layout(tree);
    nodes = treeNodes(tree);
    const height = Math.max(...nodes.map((node) => node.y)) + R + 2;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.maxWidth = `${width * 1.5}px`;
    const lines = nodes.flatMap((node) => node.children.map((child) => `<line data-to="${nodes.indexOf(child)}" x1="${node.x}" y1="${node.y}" x2="${child.x}" y2="${child.y}" />`));
    svg.innerHTML = `${lines.join('')}${nodes.map((node, i) => `<g data-node="${i}" transform="translate(${node.x} ${node.y})"><circle r="${R}" /><text dy="0.35em">${node.n}</text></g>`).join('')}`;
    chips.innerHTML = Array.from({ length: n + 1 }, (_, k) => `<button type="button" class="demo-button call-tree-chip" data-pick="${k}" aria-pressed="false">${k}</button>`).join('');
    label.textContent = w.steps(n);
    less.disabled = n <= 4;
    more.disabled = n >= 6;
  };

  const draw = () => {
    const on = memo.checked;
    const live = nodes.filter((node) => !on || node.state !== 'pruned');
    nodes.forEach((node, i) => {
      const state = !on ? '' : node.state === 'pruned' ? 'is-pruned' : node.state === 'hit' ? 'is-lookup' : '';
      svg.querySelector(`[data-node="${i}"]`).setAttribute('class', `${state} ${node.n === picked ? 'is-picked' : ''}`);
      svg.querySelector(`[data-to="${i}"]`)?.setAttribute('class', state === 'is-pruned' ? 'is-pruned' : '');
    });
    for (const chip of chips.children) chip.setAttribute('aria-pressed', String(Number(chip.dataset.pick) === picked));
    count.textContent = live.length;
    svg.setAttribute('aria-label', w.tree(n, live.length));
    const same = nodes.filter((node) => node.n === picked);
    const hits = same.filter((node) => node.state === 'hit').length;
    message.textContent =
      picked === null ? (on ? w.kept(n, live.length, nodes.length) : w.plain(n, nodes.length, nodes[0].value, nodes.filter((node) => node.n === 2).length))
      : picked <= 1 ? w.askedBase(picked, on ? same.filter((node) => node.state !== 'pruned').length : same.length)
      : on ? w.askedKept(picked, hits, same.length - 1 - hits)
      : w.askedPlain(picked, same.length, treeNodes(same[0]).length);
  };

  root.addEventListener('click', (event) => {
    const act = event.target.closest('[data-act]')?.dataset.act;
    const chip = event.target.closest('[data-pick]');
    if (act) {
      n = Math.min(6, Math.max(4, n + (act === 'more' ? 1 : -1)));
      picked = null;
      build();
    } else if (chip) {
      const k = Number(chip.dataset.pick);
      picked = picked === k ? null : k;
    } else return;
    draw();
    if (act) play(count, { scale: [1.4, 1] });
  });
  memo.addEventListener('change', () => {
    draw();
    play(count, { scale: [1.4, 1] });
  });
  build();
  draw();
}

export default { 'call-tree': callTreeWidget };
