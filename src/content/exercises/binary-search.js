export default [
  {
    id: 'first-position',
    title: {
      en: 'First position of a repeated value',
      bn: 'বারবার থাকা মানের প্রথম অবস্থান',
    },
    prompt: {
      en: 'The list is sorted from smallest to largest and may hold the same value several times. Return the index of the first place target appears, or -1 if it is not in the list. Use binary search with lo, hi and mid: when you land on a match, do not stop. Remember it and keep searching the left part.',
      bn: 'লিস্টটা ছোট থেকে বড় ক্রমে সাজানো, আর একই মান কয়েকবার থাকতে পারে। target প্রথম যেখানে আছে সেই ইনডেক্স ফেরত দাও, লিস্টে না থাকলে -1। lo, hi আর mid নিয়ে বাইনারি সার্চ চালাও: মিল পেলে থেমো না। সেটা মনে রাখো, আর বাম অংশে খুঁজতে থাকো।',
    },
    fn: 'firstPosition',
    starter: `function firstPosition(values, target) {
  // binary search, but on a match remember it and move hi to mid - 1
}
`,
    solution: `function firstPosition(values, target) {
  let lo = 0;
  let hi = values.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (values[mid] === target) {
      found = mid; // a match, but an earlier one may be on the left
      hi = mid - 1;
    } else if (values[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}
`,
    tests: [
      { args: [[2, 4, 4, 4, 9], 4], expect: 1 },
      { args: [[], 3], expect: -1 },
      { args: [[5], 5], expect: 0 },
      { args: [[1, 3, 5, 7], 4], expect: -1 },
      { args: [[6, 6, 6, 6], 6], expect: 0 },
      { args: [[1, 2, 3, 8, 8], 8], expect: 3 },
      { args: [[1, 2, 3], 0], expect: -1 },
    ],
    hint: {
      en: 'Treat a match like a value that is too big: save its index, then throw away the right half including mid.',
      bn: 'মিল পাওয়া মানটাকে বেশি বড় মানের মতোই ধরো: তার ইনডেক্সটা মনে রাখো, তারপর mid সহ ডান অর্ধেকটা বাদ দাও।',
    },
  },
  {
    id: 'floor-square-root',
    title: {
      en: 'Whole-number square root',
      bn: 'পূর্ণসংখ্যায় বর্গমূল',
    },
    prompt: {
      en: 'Given a whole number n that is 0 or more, return the largest whole number k where k × k is not more than n. For 17 the answer is 4, because 4 × 4 = 16 fits and 5 × 5 = 25 does not. Do not use Math.sqrt. Binary search on the answer: the candidates 0 to n are in sorted order, and "k × k fits" is true for the small ones and false for the big ones.',
      bn: 'একটা পূর্ণসংখ্যা n দেওয়া আছে, যা 0 বা তার বেশি। সবচেয়ে বড় এমন পূর্ণসংখ্যা k ফেরত দাও যার জন্য k × k, n-এর চেয়ে বেশি নয়। 17-এর উত্তর 4, কারণ 4 × 4 = 16 আঁটে, কিন্তু 5 × 5 = 25 আঁটে না। Math.sqrt ব্যবহার কোরো না। উত্তরের ওপরেই বাইনারি সার্চ চালাও: 0 থেকে n পর্যন্ত সম্ভাব্য উত্তরগুলো সাজানো ক্রমে আছে, আর "k × k আঁটে" কথাটা ছোটগুলোর জন্য সত্যি, বড়গুলোর জন্য মিথ্যা।',
    },
    fn: 'floorSqrt',
    starter: `function floorSqrt(n) {
  // lo = 0, hi = n; check whether mid * mid still fits in n
}
`,
    solution: `function floorSqrt(n) {
  let lo = 0;
  let hi = n;
  let best = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid <= n) {
      best = mid; // mid fits; a bigger one might fit too
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}
`,
    tests: [
      { args: [0], expect: 0 },
      { args: [1], expect: 1 },
      { args: [8], expect: 2 },
      { args: [16], expect: 4 },
      { args: [17], expect: 4 },
      { args: [99], expect: 9 },
      { args: [1000000], expect: 1000 },
    ],
    hint: {
      en: 'When mid × mid fits, remember mid and throw away the smaller half; when it does not fit, throw away the larger half.',
      bn: 'mid × mid আঁটলে mid মনে রাখো আর ছোট অর্ধেকটা বাদ দাও; না আঁটলে বড় অর্ধেকটা বাদ দাও।',
    },
  },
];
