export default [
  {
    id: 'most-frequent',
    title: {
      en: 'Find the most frequent value',
      bn: 'সবচেয়ে বেশিবার থাকা মানটা খোঁজো',
    },
    prompt: {
      en: 'Return the value that appears the most times in the list. If several values tie, return the one whose first appearance comes earliest in the list. Return null for an empty list. Count with a hash map (a JavaScript Map) so the whole job is one or two passes, not a loop inside a loop.',
      bn: 'লিস্টে যে মানটা সবচেয়ে বেশিবার আছে সেটা ফেরত দাও। কয়েকটি মান সমান সংখ্যকবার থাকলে, যেটা লিস্টে সবার আগে প্রথমবার এসেছে সেটা ফেরত দাও। খালি লিস্টের জন্য null ফেরত দাও। একটা হ্যাশ ম্যাপ (JavaScript-এর Map) দিয়ে গোনো, যাতে পুরো কাজটা এক-দুইবার লিস্ট ঘুরেই হয়ে যায়, লুপের ভেতরে লুপ না লাগে।',
    },
    fn: 'mostFrequent',
    starter: `function mostFrequent(values) {
  // count each value in a Map, then pick the biggest count
}
`,
    solution: `function mostFrequent(values) {
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  let best = null;
  // Walk in list order, so a tie keeps the value that appeared first.
  for (const value of values) {
    if (best === null || counts.get(value) > counts.get(best)) {
      best = value;
    }
  }
  return best;
}
`,
    tests: [
      { args: [[3, 1, 3, 2, 1, 3]], expect: 3 },
      { args: [[]], expect: null },
      { args: [[8]], expect: 8 },
      { args: [[2, 5, 5, 2]], expect: 2 },
      { args: [[4, 4, 6, 6, 6]], expect: 6 },
      { args: [[0, 0, 1]], expect: 0 },
      { args: [['tea', 'rice', 'tea']], expect: 'tea' },
    ],
    hint: {
      en: 'First fill a map from value to count, then walk the list again and keep a value only when its count is strictly bigger than the best so far.',
      bn: 'আগে একটা ম্যাপে প্রতিটি মান কয়বার আছে তা জমাও, তারপর লিস্টটা আবার ঘুরে দেখো, আর কোনো মানের গোনা এখন পর্যন্ত সেরাটার চেয়ে সত্যিই বেশি হলেই কেবল সেটা রাখো।',
    },
  },
  {
    id: 'pair-with-sum',
    title: {
      en: 'Two values that add up to a target',
      bn: 'যে দুটি মানের যোগফল লক্ষ্যের সমান',
    },
    prompt: {
      en: 'The list is not sorted. Find the two different positions whose values add up to target, and return their indexes as [smaller index, larger index]. The tests have at most one such pair; if there is none, return null. Walk the list once and let a hash map remember each value with its index, so the cost is O(n) and not the O(n²) of checking every pair.',
      bn: 'লিস্টটা সাজানো নয়। এমন দুটি আলাদা অবস্থান খোঁজো যাদের মানের যোগফল target-এর সমান, আর তাদের ইনডেক্স ফেরত দাও [ছোট ইনডেক্স, বড় ইনডেক্স] আকারে। টেস্টে এমন জোড়া সর্বোচ্চ একটাই আছে; একটাও না থাকলে null ফেরত দাও। লিস্টটা একবারই ঘোরো, আর একটা হ্যাশ ম্যাপে প্রতিটি মান তার ইনডেক্সসহ মনে রাখো, তাহলে খরচ হবে O(n), প্রতিটি জোড়া যাচাইয়ের O(n²) নয়।',
    },
    fn: 'pairWithSum',
    starter: `function pairWithSum(values, target) {
  // for each value ask the map: have I seen target minus this value?
}
`,
    solution: `function pairWithSum(values, target) {
  const seenAt = new Map(); // value -> index where it was seen
  for (let j = 0; j < values.length; j++) {
    const need = target - values[j];
    if (seenAt.has(need)) {
      return [seenAt.get(need), j];
    }
    seenAt.set(values[j], j);
  }
  return null;
}
`,
    tests: [
      { args: [[8, 3, 11, 5], 14], expect: [1, 2] },
      { args: [[4, 9, 2, 7], 9], expect: [2, 3] },
      { args: [[3, 3], 6], expect: [0, 1] },
      { args: [[], 5], expect: null },
      { args: [[5], 10], expect: null },
      { args: [[1, 2, 3], 7], expect: null },
      { args: [[-2, 10, 6, 4], 2], expect: [0, 3] },
    ],
    hint: {
      en: 'Look up target minus the current value before you add the current value to the map, so a value is never paired with itself.',
      bn: 'এখনকার মানটা ম্যাপে রাখার আগে ম্যাপে খোঁজো target বিয়োগ এখনকার মান আছে কি না, তাহলে কোনো মান কখনো নিজের সাথেই জোড়া বাঁধবে না।',
    },
  },
];
