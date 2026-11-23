export default [
  {
    id: 'common-value-linear',
    title: {
      en: 'A shared value, without the nested loop',
      bn: 'নেস্টেড লুপ ছাড়াই দুই লিস্টের মিল খোঁজো',
    },
    prompt: {
      en: 'Return true if any value appears in both lists, and false if none does. The slow way checks every value of the first list against every value of the second: a loop inside a loop, O(n²). Calling includes inside a loop is the same thing in disguise. Write it so the work is O(n): one pass over each list, with a hash set remembering what the first list holds.',
      bn: 'কোনো মান দুই লিস্টেই থাকলে true ফেরত দাও, একটাও না থাকলে false। ধীর উপায়ে প্রথম লিস্টের প্রতিটি মানকে দ্বিতীয় লিস্টের প্রতিটি মানের সাথে মেলানো হয়: লুপের ভেতরে লুপ, O(n²)। লুপের ভেতরে includes ডাকাও আসলে একই জিনিস, শুধু লুকানো। এমনভাবে লেখো যেন কাজ হয় O(n): প্রতিটি লিস্ট একবার করে ঘোরা, আর প্রথম লিস্টে কী কী আছে তা একটা হ্যাশ সেট মনে রাখবে।',
    },
    fn: 'hasCommonValue',
    starter: `function hasCommonValue(first, second) {
  // remember the first list in a Set, then walk the second list once
}
`,
    solution: `function hasCommonValue(first, second) {
  const seen = new Set();
  for (const value of first) {
    seen.add(value);
  }
  for (const value of second) {
    if (seen.has(value)) return true; // one O(1) question per value
  }
  return false;
}
`,
    tests: [
      { args: [[1, 2, 3], [7, 3, 9]], expect: true },
      { args: [[1, 2, 3], [4, 5, 6]], expect: false },
      { args: [[], [1, 2]], expect: false },
      { args: [[], []], expect: false },
      { args: [[5], [5]], expect: true },
      { args: [[2, 2, 2], [9, 9, 2]], expect: true },
      { args: [['red', 'blue'], ['green', 'pink']], expect: false },
    ],
    hint: {
      en: 'Two loops one after the other cost n + n steps, which is still O(n); only a loop inside a loop multiplies.',
      bn: 'একটার পর আরেকটা, এমন দুটি লুপের খরচ n + n ধাপ, যা এখনো O(n); গুণ হয় কেবল লুপের ভেতরে লুপ থাকলে।',
    },
  },
  {
    id: 'best-gain-linear',
    title: {
      en: 'Biggest rise in one pass',
      bn: 'এক পাসেই সবচেয়ে বড় বৃদ্ধি',
    },
    prompt: {
      en: 'The list holds the price of one item on each day, in order. Return the biggest gain you can get by buying on one day and selling on a later day: the largest later price minus earlier price. If no later price is higher, or there are fewer than two days, return 0. Trying every pair of days is O(n²). Write it in O(n) time and O(1) extra space: one loop, a few variables.',
      bn: 'লিস্টে একটা জিনিসের প্রতিদিনের দাম আছে, দিনের ক্রমে। একদিন কিনে পরের কোনো দিন বেচে সবচেয়ে বেশি যত লাভ করা যায় তা ফেরত দাও: পরের দাম বিয়োগ আগের দাম, এর সবচেয়ে বড় মান। পরের কোনো দাম বেশি না হলে, বা দিন দুটির কম হলে, 0 ফেরত দাও। প্রতিটি জোড়া দিন যাচাই করলে খরচ O(n²)। এটা লেখো O(n) সময়ে আর O(1) বাড়তি জায়গায়: একটা লুপ, কয়েকটা ভেরিয়েবল।',
    },
    fn: 'bestGain',
    starter: `function bestGain(prices) {
  // one loop: track the lowest price so far and the best gain so far
}
`,
    solution: `function bestGain(prices) {
  let lowest = Infinity; // cheapest day seen so far
  let best = 0;
  for (const price of prices) {
    if (price < lowest) {
      lowest = price;
    } else if (price - lowest > best) {
      best = price - lowest;
    }
  }
  return best;
}
`,
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expect: 5 },
      { args: [[]], expect: 0 },
      { args: [[5]], expect: 0 },
      { args: [[9, 7, 4, 1]], expect: 0 },
      { args: [[2, 2, 2]], expect: 0 },
      { args: [[3, 8, 1, 4]], expect: 5 },
      { args: [[1, 2, 3, 10]], expect: 9 },
    ],
    hint: {
      en: 'For any selling day the best buying day is simply the lowest price before it, and you can carry that along in one variable instead of searching for it again.',
      bn: 'যেকোনো বেচার দিনের জন্য কেনার সেরা দিন হলো তার আগের সবচেয়ে কম দামের দিন, আর সেটা বারবার না খুঁজে একটা ভেরিয়েবলে সাথে নিয়ে চলা যায়।',
    },
  },
];
