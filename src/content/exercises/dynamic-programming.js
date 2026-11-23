export default [
  {
    id: 'climb-stairs',
    title: { en: 'Count the ways up the stairs', bn: 'সিঁড়ি ওঠার উপায় গোনো' },
    prompt: {
      en: 'A staircase has n steps. Each move climbs 1 step or 2 steps. Return the number of different ways to reach the top. For n = 0 return 1 (stay where you are). Fill a table from the base cases: for n = 30, plain recursion would make over two million calls.',
      bn: 'একটা সিঁড়িতে n-টি ধাপ। প্রতিবার 1 ধাপ বা 2 ধাপ ওঠা যায়। ওপরে পৌঁছানোর আলাদা উপায় কয়টি, সেটা return করো। n = 0 হলে return করো 1 (যেখানে আছ সেখানেই থাকা)। বেস কেস থেকে একটা টেবিল ভরো: n = 30 হলে সাধারণ রিকার্শন বিশ লাখেরও বেশি কল করত।',
    },
    fn: 'climbStairs',
    starter: 'function climbStairs(n) {\n  // ways[i] = ways[i - 1] + ways[i - 2]\n}\n',
    solution:
      'function climbStairs(n) {\n  const ways = [1, 1];\n  for (let i = 2; i <= n; i += 1) {\n    ways[i] = ways[i - 1] + ways[i - 2];\n  }\n  return ways[n];\n}\n',
    tests: [
      { args: [0], expect: 1 },
      { args: [1], expect: 1 },
      { args: [2], expect: 2 },
      { args: [5], expect: 8 },
      { args: [10], expect: 89 },
      { args: [30], expect: 1346269 },
      { args: [45], expect: 1836311903 },
    ],
    hint: {
      en: 'Put ways[0] = 1 and ways[1] = 1 in an array, then loop i from 2 to n.',
      bn: 'একটা অ্যারেতে ways[0] = 1 আর ways[1] = 1 বসাও, তারপর i-কে 2 থেকে n পর্যন্ত লুপে চালাও।',
    },
  },
  {
    id: 'fewest-coins',
    title: { en: 'Fewest coins for an amount', bn: 'একটা পরিমাণের জন্য সবচেয়ে কম কয়েন' },
    prompt: {
      en: 'You get an array of coin values and an amount. You may use each coin value as many times as you like. Return the fewest coins that add up to exactly the amount, or -1 if it cannot be made. For amount 0 return 0. Taking the biggest coin first is not always right: with coins [1, 3, 4] the amount 6 needs 2 coins.',
      bn: 'তোমাকে কয়েনের মানের একটা অ্যারে আর একটা পরিমাণ দেওয়া হবে। প্রতিটি মানের কয়েন যতবার খুশি নেওয়া যায়। ঠিক ওই পরিমাণ বানাতে সবচেয়ে কম কয়টি কয়েন লাগে তা return করো, বানানো না গেলে -1। পরিমাণ 0 হলে return করো 0। সবচেয়ে বড় কয়েন আগে নিলে সবসময় সঠিক উত্তর আসে না: [1, 3, 4] কয়েনে 6 বানাতে লাগে 2টি কয়েন।',
    },
    fn: 'fewestCoins',
    starter: 'function fewestCoins(coins, amount) {\n  // best[a] = 1 + the smallest best[a - coin]\n}\n',
    solution:
      'function fewestCoins(coins, amount) {\n  const best = [0];\n  for (let a = 1; a <= amount; a += 1) {\n    best[a] = Infinity;\n    for (const coin of coins) {\n      if (coin <= a && best[a - coin] + 1 < best[a]) {\n        best[a] = best[a - coin] + 1;\n      }\n    }\n  }\n  return best[amount] === Infinity ? -1 : best[amount];\n}\n',
    tests: [
      { args: [[1, 3, 4], 6], expect: 2 },
      { args: [[1, 5, 10], 28], expect: 6 },
      { args: [[2], 3], expect: -1 },
      { args: [[1, 3, 4], 0], expect: 0 },
      { args: [[5, 2], 11], expect: 4 },
      { args: [[7], 21], expect: 3 },
      { args: [[4, 3, 1], 10], expect: 3 },
    ],
    hint: {
      en: 'Let best[a] be the fewest coins for amount a. The last coin was one of the coins, so try each and look at best[a - coin].',
      bn: 'ধরো best[a] হলো a বানাতে সবচেয়ে কম কয়েনের সংখ্যা। শেষ কয়েনটা ওই কয়েনগুলোরই একটা, তাই প্রতিটি চেষ্টা করে best[a - coin] দেখো।',
    },
  },
];
