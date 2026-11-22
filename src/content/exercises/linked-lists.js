// Builds the plain { value, next } data the tests pass in: list(7, 3) is 7 → 3 → null.
const list = (...values) => values.reduceRight((next, value) => ({ value, next }), null);

export default [
  {
    id: 'insert-after',
    title: {
      en: 'Insert a node after a value',
      bn: 'একটা মানের পরে নতুন নোড বসাও',
    },
    prompt: {
      en: 'The list is given as nested nodes: each node is { value, next }, and the last node has next set to null. An empty list is null. Walk from the head to the first node whose value is target, and insert a new node holding value right after it. Return the head. If target is not in the list, return the list unchanged.',
      bn: 'লিস্টটা দেওয়া আছে একটার ভেতরে আরেকটা নোড হিসেবে: প্রতিটি নোড { value, next }, আর শেষ নোডের next হলো null। খালি লিস্ট মানে null। head থেকে হেঁটে প্রথম যে নোডের মান target, সেখানে যাও, আর ঠিক তার পরে value নিয়ে একটা নতুন নোড বসাও। head ফেরত দাও। target লিস্টে না থাকলে লিস্টটা যেমন আছে তেমনই ফেরত দাও।',
    },
    fn: 'insertAfter',
    starter: `function insertAfter(head, target, value) {
  // walk to the target node, hook the new node onto the rest, then cut over
}
`,
    solution: `function insertAfter(head, target, value) {
  let node = head;
  while (node !== null && node.value !== target) {
    node = node.next;
  }
  if (node === null) return head; // reached the end: target is not here
  const fresh = { value: value, next: node.next }; // hook onto the rest first
  node.next = fresh; // then cut over
  return head;
}
`,
    tests: [
      { args: [list(7, 3, 9), 7, 5], expect: list(7, 5, 3, 9) },
      { args: [list(7, 3, 9), 9, 1], expect: list(7, 3, 9, 1) },
      { args: [list(7, 3, 9), 4, 1], expect: list(7, 3, 9) },
      { args: [null, 4, 1], expect: null },
      { args: [list(2), 2, 8], expect: list(2, 8) },
      { args: [list(4, 4), 4, 6], expect: list(4, 6, 4) },
    ],
    hint: {
      en: 'Give the new node the old next pointer of the target node before you point the target node at the new node.',
      bn: 'target নোডকে নতুন নোডের দিকে ঘোরানোর আগে target নোডের পুরোনো next পয়েন্টারটা নতুন নোডকে দিয়ে দাও।',
    },
  },
  {
    id: 'reverse-list',
    title: {
      en: 'Reverse a linked list',
      bn: 'লিংকড লিস্ট উল্টে দাও',
    },
    prompt: {
      en: 'The list is given as nested { value, next } nodes ending in null, and an empty list is null. Reverse it by rewriting the next pointers, without moving any value and without making new nodes. Return the new head, which is the old last node.',
      bn: 'লিস্টটা দেওয়া আছে { value, next } নোড হিসেবে, শেষে null, আর খালি লিস্ট মানে null। কোনো মান না সরিয়ে, নতুন কোনো নোড না বানিয়ে, শুধু next পয়েন্টারগুলো নতুন করে লিখে লিস্টটা উল্টে দাও। নতুন head ফেরত দাও, যেটা আগের শেষ নোড।',
    },
    fn: 'reverseList',
    starter: `function reverseList(head) {
  // walk the list and turn each next pointer to face the node before it
}
`,
    solution: `function reverseList(head) {
  let previous = null;
  let node = head;
  while (node !== null) {
    const rest = node.next; // remember the rest before letting go of it
    node.next = previous;
    previous = node;
    node = rest;
  }
  return previous;
}
`,
    tests: [
      { args: [list(1, 2, 3)], expect: list(3, 2, 1) },
      { args: [null], expect: null },
      { args: [list(5)], expect: list(5) },
      { args: [list(1, 2)], expect: list(2, 1) },
      { args: [list(4, 4, 7)], expect: list(7, 4, 4) },
      { args: [list(9, 8, 7, 6, 5)], expect: list(5, 6, 7, 8, 9) },
    ],
    hint: {
      en: 'Keep three things as you walk: the node before, the current node, and the rest of the list, saved before you change the current pointer.',
      bn: 'হাঁটার সময় তিনটা জিনিস ধরে রাখো: আগের নোড, এখনকার নোড, আর বাকি লিস্ট, যেটা এখনকার পয়েন্টার বদলানোর আগেই আলাদা করে রাখতে হবে।',
    },
  },
];
