export default [
  {
    id: 'max-vowels-in-window',
    title: {
      en: 'Most vowels in a window',
      bn: 'একটা উইন্ডোতে সবচেয়ে বেশি স্বরবর্ণ',
    },
    prompt: {
      en: 'The text holds only lowercase letters a to z, and the vowels are a, e, i, o and u. Return the largest number of vowels found in any k letters in a row. If the text is shorter than k, return 0. Count the first window in full, then slide: add 1 if the letter that enters is a vowel, subtract 1 if the letter that leaves is a vowel. Do not recount a window from scratch.',
      bn: 'টেক্সটে শুধু ছোট হাতের a থেকে z অক্ষর আছে, আর স্বরবর্ণ হলো a, e, i, o আর u। পরপর যেকোনো k-টি অক্ষরের মধ্যে সবচেয়ে বেশি যত স্বরবর্ণ পাওয়া যায় তা ফেরত দাও। টেক্সট k-এর চেয়ে ছোট হলে 0 ফেরত দাও। প্রথম উইন্ডোটা পুরো গোনো, তারপর সরাও: যে অক্ষর ঢোকে সেটা স্বরবর্ণ হলে 1 যোগ, যে অক্ষর বেরোয় সেটা স্বরবর্ণ হলে 1 বিয়োগ। কোনো উইন্ডো নতুন করে গুনো না।',
    },
    fn: 'maxVowels',
    starter: `function maxVowels(text, k) {
  // count the first k letters, then slide one letter at a time
}
`,
    solution: `function maxVowels(text, k) {
  if (text.length < k) return 0;
  const isVowel = (letter) => 'aeiou'.includes(letter);
  let count = 0;
  for (let i = 0; i < k; i++) {
    if (isVowel(text[i])) count++;
  }
  let best = count;
  for (let end = k; end < text.length; end++) {
    if (isVowel(text[end])) count++; // the letter that enters
    if (isVowel(text[end - k])) count--; // the letter that leaves
    if (count > best) best = count;
  }
  return best;
}
`,
    tests: [
      { args: ['abciiidef', 3], expect: 3 },
      { args: ['leetcode', 3], expect: 2 },
      { args: ['rhythm', 2], expect: 0 },
      { args: ['a', 1], expect: 1 },
      { args: ['', 2], expect: 0 },
      { args: ['banana', 6], expect: 3 },
      { args: ['queue', 2], expect: 2 },
    ],
    hint: {
      en: 'When the window ends at index end, the letter that just left is the one at index end minus k.',
      bn: 'উইন্ডো যখন end ইনডেক্সে শেষ হয়, তখন সদ্য বেরিয়ে যাওয়া অক্ষরটা আছে end বিয়োগ k ইনডেক্সে।',
    },
  },
  {
    id: 'shortest-run-reaching-target',
    title: {
      en: 'Shortest run that reaches a total',
      bn: 'যোগফল লক্ষ্যে পৌঁছায় এমন সবচেয়ে ছোট ধারা',
    },
    prompt: {
      en: 'No value in the list is negative, and target is at least 1. Return the length of the shortest stretch of neighbouring values whose sum is target or more. If even the whole list adds up to less than target, return 0. Use a window that grows and shrinks: grow it on the right, and while the sum is big enough, record the length and shrink it from the left. That is O(n), because each value enters once and leaves at most once.',
      bn: 'লিস্টের কোনো মান ঋণাত্মক নয়, আর target কমপক্ষে 1। পাশাপাশি থাকা মানের এমন সবচেয়ে ছোট অংশের দৈর্ঘ্য ফেরত দাও যার যোগফল target বা তার বেশি। পুরো লিস্টের যোগফলও target-এর কম হলে 0 ফেরত দাও। বাড়ে-কমে এমন একটা উইন্ডো ব্যবহার করো: ডান দিকে বাড়াও, আর যতক্ষণ যোগফল যথেষ্ট বড়, দৈর্ঘ্যটা টুকে রেখে বাম দিক থেকে ছোট করো। এর খরচ O(n), কারণ প্রতিটি মান ঢোকে একবার, বেরোয় সর্বোচ্চ একবার।',
    },
    fn: 'shortestRun',
    starter: `function shortestRun(values, target) {
  // grow with end; while the sum reaches target, record and shrink from start
}
`,
    solution: `function shortestRun(values, target) {
  let start = 0;
  let sum = 0;
  let best = 0; // 0 means no run has reached target yet
  for (let end = 0; end < values.length; end++) {
    sum += values[end]; // grow
    while (sum >= target) {
      const length = end - start + 1;
      if (best === 0 || length < best) best = length;
      sum -= values[start]; // shrink
      start++;
    }
  }
  return best;
}
`,
    tests: [
      { args: [[2, 3, 1, 2, 4, 3], 7], expect: 2 },
      { args: [[], 5], expect: 0 },
      { args: [[5], 5], expect: 1 },
      { args: [[1, 1, 1], 10], expect: 0 },
      { args: [[1, 4, 4], 4], expect: 1 },
      { args: [[1, 2, 3, 4, 5], 15], expect: 5 },
      { args: [[3, 3, 3, 3], 6], expect: 2 },
    ],
    hint: {
      en: 'Here the window shrinks while the rule holds, not when it breaks: every time the sum is big enough, the current window is a candidate.',
      bn: 'এখানে উইন্ডো ছোট হয় নিয়ম ভাঙলে নয়, নিয়ম মানা অবস্থায়: যোগফল যতবার যথেষ্ট বড় হয়, ততবার এখনকার উইন্ডোটা একটা সম্ভাব্য উত্তর।',
    },
  },
];
