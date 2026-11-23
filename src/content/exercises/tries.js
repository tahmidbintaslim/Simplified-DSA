export default [
  {
    id: 'search-word',
    title: { en: 'Search a trie for a whole word', bn: 'ট্রাইতে একটা পুরো শব্দ খোঁজো' },
    prompt: {
      en: 'You get an array of lowercase words and one more word. Build a trie from the array: each node is a plain object with a children object (letter to child node) and an isEnd flag. Then walk the trie and return true only if the word was stored as a whole word. A word that is just the start of a longer stored word must give false.',
      bn: 'তোমাকে ছোট হাতের অক্ষরে লেখা শব্দের একটা অ্যারে আর আলাদা একটা শব্দ দেওয়া হবে। অ্যারে থেকে একটা ট্রাই বানাও: প্রতিটি নোড একটা সাধারণ অবজেক্ট, যাতে আছে একটা children অবজেক্ট (অক্ষর থেকে সন্তান নোড) আর একটা isEnd পতাকা। তারপর ট্রাই ধরে হাঁটো আর true ফেরত দাও শুধু তখনই, যখন শব্দটা পুরো শব্দ হিসেবে জমা আছে। যে শব্দ জমা থাকা কোনো লম্বা শব্দের শুধু শুরুর অংশ, তার জন্য false দিতে হবে।',
    },
    fn: 'searchWord',
    starter: 'function searchWord(words, word) {\n  // build the trie, walk it letter by letter, then check the end mark\n}\n',
    solution: `function searchWord(words, word) {
  const root = { children: {}, isEnd: false };
  for (const w of words) {
    let node = root;
    for (const c of w) {
      if (!node.children[c]) node.children[c] = { children: {}, isEnd: false };
      node = node.children[c];
    }
    node.isEnd = true;
  }
  let node = root;
  for (const c of word) {
    if (!node.children[c]) return false;
    node = node.children[c];
  }
  return node.isEnd;
}
`,
    tests: [
      { args: [['card', 'care'], 'card'], expect: true },
      { args: [['card', 'care'], 'car'], expect: false },
      { args: [['card', 'care', 'car'], 'car'], expect: true },
      { args: [['do', 'dog'], 'dogs'], expect: false },
      { args: [['do', 'dog'], 'cat'], expect: false },
      { args: [[], 'a'], expect: false },
      { args: [['tea', 'tea', 'ten'], 'tea'], expect: true },
    ],
    hint: {
      en: 'After the last letter, do not return true: return the isEnd flag of the node you are standing on.',
      bn: 'শেষ অক্ষরের পর true ফেরত দিয়ো না: যে নোডে দাঁড়িয়ে আছ তার isEnd পতাকাটা ফেরত দাও।',
    },
  },
  {
    id: 'autocomplete',
    title: { en: 'Autocomplete from a prefix', bn: 'প্রিফিক্স থেকে autocomplete' },
    prompt: {
      en: 'You get an array of lowercase words and a prefix. Return an array of every stored word that starts with the prefix, in alphabetical order, each word once even if the input repeats it. Build a trie, walk down the prefix, then collect every end-marked node below it. If no word matches, return an empty array. An empty prefix matches every word.',
      bn: 'তোমাকে ছোট হাতের অক্ষরে লেখা শব্দের একটা অ্যারে আর একটা প্রিফিক্স দেওয়া হবে। প্রিফিক্সটা দিয়ে শুরু জমা থাকা প্রতিটি শব্দের একটা অ্যারে ফেরত দাও, বর্ণানুক্রমে, আর ইনপুটে কোনো শব্দ একাধিকবার থাকলেও সেটা একবারই। একটা ট্রাই বানাও, প্রিফিক্স ধরে নামো, তারপর তার নিচের শেষ-চিহ্নওয়ালা প্রতিটি নোড জড়ো করো। কোনো শব্দ না মিললে ফাঁকা অ্যারে ফেরত দাও। ফাঁকা প্রিফিক্স সব শব্দের সাথেই মেলে।',
    },
    fn: 'autocomplete',
    starter: 'function autocomplete(words, prefix) {\n  // walk down the prefix, then collect every word below that node\n}\n',
    solution: `function autocomplete(words, prefix) {
  const root = { children: {}, isEnd: false };
  for (const w of words) {
    let node = root;
    for (const c of w) {
      if (!node.children[c]) node.children[c] = { children: {}, isEnd: false };
      node = node.children[c];
    }
    node.isEnd = true;
  }
  let node = root;
  for (const c of prefix) {
    if (!node.children[c]) return [];
    node = node.children[c];
  }
  const results = [];
  const collect = (current, text) => {
    if (current.isEnd) results.push(text);
    for (const c of Object.keys(current.children).sort()) collect(current.children[c], text + c);
  };
  collect(node, prefix);
  return results;
}
`,
    tests: [
      { args: [['cat', 'dog', 'care', 'car', 'do', 'card'], 'ca'], expect: ['car', 'card', 'care', 'cat'] },
      { args: [['cat', 'dog', 'care', 'car', 'do', 'card'], 'do'], expect: ['do', 'dog'] },
      { args: [['cat', 'dog', 'care'], 'cow'], expect: [] },
      { args: [['ten', 'tea', 'to'], ''], expect: ['tea', 'ten', 'to'] },
      { args: [[], 'a'], expect: [] },
      { args: [['tea', 'team', 'tea'], 'tea'], expect: ['tea', 'team'] },
      { args: [['a'], 'ab'], expect: [] },
    ],
    hint: {
      en: 'Write a small recursive helper that takes a node and the text that leads to it, and visits the children in sorted order.',
      bn: 'ছোট একটা recursive হেল্পার লেখো, যে একটা নোড আর সেখানে পৌঁছানোর লেখাটুকু নেয়, আর সন্তানদের সাজানো ক্রমে ঘুরে দেখে।',
    },
  },
];
