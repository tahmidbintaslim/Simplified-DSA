export default [
  {
    id: 'reverse-in-place',
    title: {
      en: 'Reverse an array in place',
      bn: 'অ্যারেটা জায়গায় বসেই উল্টে দাও',
    },
    prompt: {
      en: 'Reverse the array without building a second one, and return it. Put one pointer on the first value and one on the last, swap the two values, and move both pointers inward until they meet. An empty array stays empty.',
      bn: 'দ্বিতীয় কোনো অ্যারে না বানিয়ে অ্যারেটা উল্টে দাও, তারপর সেটাই ফেরত দাও। একটা পয়েন্টার রাখো প্রথম মানে, আরেকটা শেষ মানে, মান দুটি অদলবদল করো, আর দুই পয়েন্টারকে ভেতরের দিকে সরাতে থাকো যতক্ষণ না তাদের দেখা হয়। খালি অ্যারে খালিই থাকবে।',
    },
    fn: 'reverseInPlace',
    starter: `function reverseInPlace(values) {
  // swap from both ends and move the two pointers inward
}
`,
    solution: `function reverseInPlace(values) {
  let left = 0;
  let right = values.length - 1;
  while (left < right) {
    const held = values[left];
    values[left] = values[right];
    values[right] = held;
    left++;
    right--;
  }
  return values;
}
`,
    tests: [
      { args: [[1, 2, 3]], expect: [3, 2, 1] },
      { args: [[]], expect: [] },
      { args: [[4]], expect: [4] },
      { args: [[1, 2, 3, 4]], expect: [4, 3, 2, 1] },
      { args: [[7, 7, 2]], expect: [2, 7, 7] },
      { args: [['a', 'b']], expect: ['b', 'a'] },
    ],
    hint: {
      en: 'Stop when the left pointer is no longer before the right one; a middle value on its own is already in place.',
      bn: 'বাম পয়েন্টার যখন আর ডান পয়েন্টারের আগে নেই, তখন থামো; মাঝখানে একা থাকা মানটা আগে থেকেই ঠিক জায়গায় আছে।',
    },
  },
  {
    id: 'most-water',
    title: {
      en: 'Container with the most water',
      bn: 'সবচেয়ে বেশি পানি ধরে যে পাত্র',
    },
    prompt: {
      en: 'Each number is the height of a wall, and neighbouring walls stand one step apart. Pick two walls: the water they hold between them is the distance between them times the height of the shorter wall. Return the most water any two walls can hold, or 0 if there are fewer than two walls. Checking every pair is O(n²); with one pointer at each end it is O(n).',
      bn: 'প্রতিটি সংখ্যা একটা দেয়ালের উচ্চতা, আর পাশাপাশি দুটি দেয়ালের দূরত্ব এক ধাপ। দুটি দেয়াল বেছে নাও: তাদের মাঝে যত পানি ধরে তা হলো তাদের দূরত্ব গুণ খাটো দেয়ালটার উচ্চতা। যেকোনো দুটি দেয়াল সবচেয়ে বেশি যত পানি ধরতে পারে তা ফেরত দাও, দেয়াল দুটির কম হলে 0। প্রতিটি জোড়া যাচাই করলে খরচ O(n²); দুই মাথায় একটা করে পয়েন্টার রাখলে O(n)।',
    },
    fn: 'maxWater',
    starter: `function maxWater(heights) {
  // start at both ends; after measuring, move the pointer on the shorter wall
}
`,
    solution: `function maxWater(heights) {
  let left = 0;
  let right = heights.length - 1;
  let best = 0;
  while (left < right) {
    const width = right - left;
    const height = Math.min(heights[left], heights[right]);
    best = Math.max(best, width * height);
    // The shorter wall can never do better with a nearer partner: rule it out.
    if (heights[left] < heights[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}
`,
    tests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expect: 49 },
      { args: [[]], expect: 0 },
      { args: [[5]], expect: 0 },
      { args: [[3, 3]], expect: 3 },
      { args: [[1, 2, 1]], expect: 2 },
      { args: [[4, 3, 2, 1, 4]], expect: 16 },
      { args: [[1, 2, 4, 3]], expect: 4 },
    ],
    hint: {
      en: 'The shorter wall is already paired with its farthest partner, so every other pair using it holds less; move that pointer inward.',
      bn: 'খাটো দেয়ালটা আগে থেকেই তার সবচেয়ে দূরের সঙ্গীর সাথে জোড়া বেঁধে আছে, তাই ওকে নিয়ে বাকি সব জোড়ায় পানি আরও কম ধরবে; ওই পয়েন্টারটাই ভেতরে সরাও।',
    },
  },
];
