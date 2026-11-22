export default [
  {
    id: 'count-evens-in-ranges',
    title: {
      en: 'Count even numbers in many ranges',
      bn: 'অনেক রেঞ্জে জোড় সংখ্যা গোনো',
    },
    prompt: {
      en: 'You get a list of whole numbers and a list of ranges. Each range is [l, r] and means the values from index l to index r, both included. For every range, count how many of its values are even, and return the counts in the same order as the ranges. Build a prefix array of counts once (starting with 0), then answer each range with one subtraction instead of walking through it.',
      bn: 'তোমাকে পূর্ণসংখ্যার একটা লিস্ট আর রেঞ্জের একটা লিস্ট দেওয়া হবে। প্রতিটি রেঞ্জ [l, r], মানে ইনডেক্স l থেকে ইনডেক্স r পর্যন্ত মানগুলো, দুই মাথাসহ। প্রতিটি রেঞ্জে কয়টি মান জোড় তা গোনো, আর রেঞ্জগুলো যে ক্রমে আছে সেই ক্রমেই গোনাগুলো ফেরত দাও। গোনার একটা প্রিফিক্স অ্যারে একবারই বানাও (শুরুতে 0), তারপর রেঞ্জের ভেতর দিয়ে না হেঁটে প্রতিটি রেঞ্জের উত্তর দাও একটা বিয়োগে।',
    },
    fn: 'countEvens',
    starter: `function countEvens(values, ranges) {
  // prefix[i] = how many even values come before index i
}
`,
    solution: `function countEvens(values, ranges) {
  const prefix = [0];
  for (let i = 0; i < values.length; i++) {
    const isEven = values[i] % 2 === 0 ? 1 : 0;
    prefix.push(prefix[i] + isEven);
  }
  const answers = [];
  for (const [l, r] of ranges) {
    answers.push(prefix[r + 1] - prefix[l]); // up to r, minus before l
  }
  return answers;
}
`,
    tests: [
      { args: [[4, 7, 2, 9, 6, 6], [[0, 5], [1, 3], [2, 2]]], expect: [4, 1, 1] },
      { args: [[1, 3, 5], [[0, 2]]], expect: [0] },
      { args: [[8], [[0, 0]]], expect: [1] },
      { args: [[2, 4], []], expect: [] },
      { args: [[], []], expect: [] },
      { args: [[0, -2, -3, 10], [[0, 1], [2, 3], [1, 2]]], expect: [2, 1, 1] },
    ],
    hint: {
      en: 'A count is a sum of ones and zeros, so the same formula works: prefix[r + 1] minus prefix[l].',
      bn: 'গোনা মানে আসলে কিছু এক আর শূন্যের যোগফল, তাই একই সূত্র খাটে: prefix[r + 1] বিয়োগ prefix[l]।',
    },
  },
  {
    id: 'count-runs-with-sum',
    title: {
      en: 'How many runs add up to k?',
      bn: 'কয়টি ধারার যোগফল k?',
    },
    prompt: {
      en: 'Return how many stretches of neighbouring values (one value or more) add up to exactly k. The values can be negative, so a sliding window does not work here. Walk the list once with a running total, and keep a hash map that counts how many times each running total has appeared so far, starting with total 0 seen once. At each value ask: how many times have I seen total minus k before? That is O(n).',
      bn: 'পাশাপাশি থাকা মানের (এক বা তার বেশি মান) কয়টি অংশের যোগফল ঠিক k, তা ফেরত দাও। মানগুলো ঋণাত্মক হতে পারে, তাই এখানে স্লাইডিং উইন্ডো কাজ করে না। একটা চলতি যোগফল নিয়ে লিস্টটা একবার ঘোরো, আর একটা হ্যাশ ম্যাপে গুনে রাখো প্রতিটি চলতি যোগফল এ পর্যন্ত কয়বার এসেছে, শুরুতে যোগফল 0 একবার এসেছে ধরে। প্রতিটি মানে এসে জিজ্ঞেস করো: যোগফল বিয়োগ k আগে কয়বার দেখেছি? খরচ O(n)।',
    },
    fn: 'countRunsWithSum',
    starter: `function countRunsWithSum(values, k) {
  // running total + a Map of how often each earlier total appeared
}
`,
    solution: `function countRunsWithSum(values, k) {
  const seen = new Map([[0, 1]]); // the total before any value: seen once
  let total = 0;
  let count = 0;
  for (const value of values) {
    total += value;
    // Every earlier total equal to total - k starts a run that adds up to k.
    count += seen.get(total - k) || 0;
    seen.set(total, (seen.get(total) || 0) + 1);
  }
  return count;
}
`,
    tests: [
      { args: [[1, 1, 1], 2], expect: 2 },
      { args: [[], 0], expect: 0 },
      { args: [[5], 5], expect: 1 },
      { args: [[1, 2, 3], 3], expect: 2 },
      { args: [[1, -1, 1, -1], 0], expect: 4 },
      { args: [[0, 0], 0], expect: 3 },
      { args: [[2, 4, 6], 5], expect: 0 },
    ],
    hint: {
      en: 'A run from l to r adds up to k exactly when the running total after r minus the running total before l is k, so look up the earlier total you need before storing the current one.',
      bn: 'l থেকে r পর্যন্ত অংশের যোগফল k হয় ঠিক তখনই, যখন r-এর পরের চলতি যোগফল বিয়োগ l-এর আগের চলতি যোগফল k হয়, তাই এখনকার যোগফল জমা রাখার আগে দরকারি আগের যোগফলটা ম্যাপে খোঁজো।',
    },
  },
];
