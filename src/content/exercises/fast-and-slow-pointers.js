// Builds the plain { value, next } data the tests pass in: list(7, 3) is 7 → 3 → null.
const list = (...values) => values.reduceRight((next, value) => ({ value, next }), null);

export default [
  {
    id: 'middle-value',
    title: {
      en: 'Value of the middle node',
      bn: 'মাঝখানের নোডের মান',
    },
    prompt: {
      en: 'The list is given as nested nodes: each node is { value, next }, the last node has next set to null, and an empty list is null. It has no loop. Return the value of the middle node, or null for an empty list. With an even number of nodes there are two middle nodes: return the second one. Do it in one walk with a slow and a fast pointer, without counting the nodes first.',
      bn: 'লিস্টটা দেওয়া আছে একটার ভেতরে আরেকটা নোড হিসেবে: প্রতিটি নোড { value, next }, শেষ নোডের next হলো null, আর খালি লিস্ট মানে null। এতে কোনো লুপ নেই। মাঝখানের নোডের মান ফেরত দাও, খালি লিস্ট হলে null। নোডের সংখ্যা জোড় হলে মাঝখানের নোড দুটি: দ্বিতীয়টার মান ফেরত দাও। আগে নোড না গুনে, slow আর fast পয়েন্টার নিয়ে একবার হেঁটেই কাজটা করো।',
    },
    fn: 'middleValue',
    starter: `function middleValue(head) {
  // slow moves 1 node, fast moves 2; check fast and fast.next first
}
`,
    solution: `function middleValue(head) {
  if (head === null) return null;
  let slow = head;
  let fast = head;
  // Check both before jumping two nodes, or the last node crashes the walk.
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow.value;
}
`,
    tests: [
      { args: [list(10, 20, 30, 40, 50)], expect: 30 },
      { args: [null], expect: null },
      { args: [list(8)], expect: 8 },
      { args: [list(1, 2)], expect: 2 },
      { args: [list(1, 2, 3, 4)], expect: 3 },
      { args: [list(6, 6, 9, 6, 6, 6, 4)], expect: 6 },
      { args: [list(5, 4, 3, 2, 1, 0)], expect: 2 },
    ],
    hint: {
      en: 'Fast covers two nodes for every one that slow covers, so when fast runs out of list, slow has covered half of it.',
      bn: 'slow এক নোড এগোলে fast এগোয় দুই নোড, তাই fast-এর সামনে লিস্ট ফুরিয়ে গেলে slow পেরিয়েছে ঠিক অর্ধেক পথ।',
    },
  },
  {
    id: 'loop-start',
    title: {
      en: 'Where does the loop start?',
      bn: 'লুপটা কোথায় শুরু?',
    },
    prompt: {
      en: 'A linked list of n nodes is described by an array called next: next[i] is the index of the node that node i points to, or -1 if node i points to nothing. The head is node 0. If walking from the head ends up going round a loop, return the index of the first node of that loop. If the walk reaches the end, or the array is empty, return -1. Use only a slow and a fast index: O(1) extra memory, no set of visited nodes.',
      bn: 'n-টি নোডের একটা লিংকড লিস্ট next নামের একটা অ্যারে দিয়ে বোঝানো হয়েছে: next[i] হলো সেই নোডের ইনডেক্স যাকে নোড i দেখায়, আর নোড i কিছুই না দেখালে -1। head হলো নোড 0। head থেকে হাঁটলে যদি একটা লুপে ঘুরতে হয়, সেই লুপের প্রথম নোডের ইনডেক্স ফেরত দাও। হাঁটা যদি শেষ মাথায় পৌঁছে যায়, বা অ্যারে খালি হয়, -1 ফেরত দাও। শুধু একটা slow আর একটা fast ইনডেক্স ব্যবহার করো: বাড়তি মেমরি O(1), ভিজিট করা নোডের কোনো সেট নয়।',
    },
    fn: 'loopStart',
    starter: `function loopStart(next) {
  // first make slow and fast meet, then send one of them back to node 0
}
`,
    solution: `function loopStart(next) {
  if (next.length === 0) return -1;
  let slow = 0;
  let fast = 0;
  let met = false;
  while (fast !== -1 && next[fast] !== -1) {
    slow = next[slow];
    fast = next[next[fast]];
    if (slow === fast) {
      met = true;
      break;
    }
  }
  if (!met) return -1; // fast reached the end: no loop
  // From the head and from the meeting point, one node at a time,
  // the two walks meet on the first node of the loop.
  slow = 0;
  while (slow !== fast) {
    slow = next[slow];
    fast = next[fast];
  }
  return slow;
}
`,
    tests: [
      { args: [[1, 2, 3, 4, 5, 2]], expect: 2 },
      { args: [[1, 2, 3, -1]], expect: -1 },
      { args: [[]], expect: -1 },
      { args: [[-1]], expect: -1 },
      { args: [[0]], expect: 0 },
      { args: [[1, 2, 0]], expect: 0 },
      { args: [[1, 2, 3, 4, 5, 6, 4]], expect: 4 },
    ],
    hint: {
      en: 'When slow and fast meet, slow has taken a whole number of laps in steps, so a pointer from the head and one from the meeting point, both moving one node at a time, arrive at the loop start together.',
      bn: 'slow আর fast-এর দেখা হওয়ার সময় slow যত ধাপ হেঁটেছে তা লুপের দৈর্ঘ্যের পূর্ণ গুণিতক, তাই head থেকে একটা আর দেখা হওয়ার জায়গা থেকে আরেকটা পয়েন্টার এক নোড করে এগোলে দুটোই একসাথে লুপের শুরুতে পৌঁছায়।',
    },
  },
];
