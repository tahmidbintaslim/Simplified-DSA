// Builds the plain { value, left, right } data the tests pass in.
const t = (value, left = null, right = null) => ({ value, left, right });

export default [
  {
    id: 'bst-contains',
    title: {
      en: 'Search a binary search tree',
      bn: 'বাইনারি সার্চ ট্রিতে একটা মান খোঁজো',
    },
    prompt: {
      en: 'The tree is given as nested nodes: each node is { value, left, right }, and a missing child is null. An empty tree is null. It is a valid binary search tree with no repeated values. Return true if target is in the tree and false if it is not. Walk down from the root with one comparison per level; do not visit every node.',
      bn: 'ট্রিটা দেওয়া আছে একটার ভেতরে আরেকটা নোড হিসেবে: প্রতিটি নোড { value, left, right }, আর সন্তান না থাকলে সেখানে null। খালি ট্রি মানে null। এটা একটা সঠিক বাইনারি সার্চ ট্রি, কোনো মান দুবার নেই। target ট্রিতে থাকলে true, না থাকলে false ফেরত দাও। root থেকে নিচে নামো, প্রতি স্তরে একটা তুলনা; প্রতিটি নোডে যেয়ো না।',
    },
    fn: 'contains',
    starter: `function contains(root, target) {
  // smaller goes left, larger goes right, an empty spot means not found
}
`,
    solution: `function contains(root, target) {
  let node = root;
  while (node !== null) {
    if (target === node.value) return true;
    // One comparison rules out a whole branch.
    node = target < node.value ? node.left : node.right;
  }
  return false; // fell off the tree: there is nowhere else it could be
}
`,
    tests: [
      { args: [t(50, t(30, t(20), t(40)), t(70, t(60), t(80))), 60], expect: true },
      { args: [t(50, t(30, t(20), t(40)), t(70, t(60), t(80))), 45], expect: false },
      { args: [null, 5], expect: false },
      { args: [t(9), 9], expect: true },
      { args: [t(9), 3], expect: false },
      { args: [t(1, null, t(2, null, t(3, null, t(4)))), 4], expect: true },
      { args: [t(8, t(3, t(1)), t(12)), 1], expect: true },
    ],
    hint: {
      en: 'Keep one variable for the node you are standing on, and replace it with its left or right child until you find the value or reach null.',
      bn: 'যে নোডে দাঁড়িয়ে আছ তার জন্য একটা ভেরিয়েবল রাখো, আর মানটা পাওয়া বা null-এ পৌঁছানো পর্যন্ত সেটাকে তার বাম বা ডান সন্তান দিয়ে বদলাতে থাকো।',
    },
  },
  {
    id: 'validate-bst',
    title: {
      en: 'Is it a valid binary search tree?',
      bn: 'এটা কি সঠিক বাইনারি সার্চ ট্রি?',
    },
    prompt: {
      en: 'The tree is given as nested { value, left, right } nodes with null for a missing child, and an empty tree is null. Return true if it obeys the rule at every node: everything in the left branch is smaller and everything in the right branch is larger. A value that appears twice breaks the rule. An empty tree is valid. Remember the rule is about whole branches, not only about a node and its children.',
      bn: 'ট্রিটা দেওয়া আছে { value, left, right } নোড হিসেবে, সন্তান না থাকলে null, আর খালি ট্রি মানে null। প্রতিটি নোডে নিয়মটা মানা হলে true ফেরত দাও: বাম শাখার সবকিছু ছোট, ডান শাখার সবকিছু বড়। কোনো মান দুবার থাকলে নিয়ম ভাঙে। খালি ট্রি সঠিক। মনে রেখো, নিয়মটা পুরো শাখা নিয়ে, শুধু একটা নোড আর তার সন্তানদের নিয়ে নয়।',
    },
    fn: 'isValidBst',
    starter: `function isValidBst(root) {
  // every node must fit between the limits set by the nodes above it
}
`,
    solution: `function isValidBst(root) {
  // low and high are the limits the nodes above put on this branch.
  function check(node, low, high) {
    if (node === null) return true;
    if (low !== null && node.value <= low) return false;
    if (high !== null && node.value >= high) return false;
    return check(node.left, low, node.value) && check(node.right, node.value, high);
  }
  return check(root, null, null);
}
`,
    tests: [
      { args: [t(40, t(20, t(10), t(30)), t(60, t(50), t(70)))], expect: true },
      { args: [null], expect: true },
      { args: [t(7)], expect: true },
      { args: [t(5, t(8))], expect: false },
      { args: [t(40, t(20), t(60, t(30), t(70)))], expect: false },
      { args: [t(1, null, t(2, null, t(3)))], expect: true },
      { args: [t(5, t(5))], expect: false },
    ],
    hint: {
      en: 'Going left tightens the upper limit to the current value and going right tightens the lower limit, so pass both limits down as you recurse.',
      bn: 'বামে গেলে ওপরের সীমা হয়ে যায় এখনকার মান, ডানে গেলে নিচের সীমা হয়ে যায় এখনকার মান, তাই রিকার্শনে নিচে নামার সময় দুটি সীমাই সাথে নিয়ে যাও।',
    },
  },
];
