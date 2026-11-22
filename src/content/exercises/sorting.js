export default [
  {
    id: 'insertion-sort',
    title: {
      en: 'Write insertion sort',
      bn: 'ইনসার্শন সর্ট লেখো',
    },
    prompt: {
      en: 'Sort the list of numbers from smallest to largest with insertion sort, and return it. Keep the left part sorted: take the next value and slide it left past every bigger value until it fits. Do not call the built-in sort. Sorting the same array in place and returning it is fine.',
      bn: 'সংখ্যার লিস্টটা ইনসার্শন সর্ট দিয়ে ছোট থেকে বড় ক্রমে সাজাও, তারপর ফেরত দাও। বাম অংশটা সাজানো রাখো: পরের মানটা নাও, আর যতক্ষণ সামনে বড় মান আছে ততক্ষণ সেটাকে বামে সরাও, যতক্ষণ না ঠিক জায়গায় বসে। বিল্ট-ইন sort ডেকো না। একই অ্যারে জায়গায় বসে সাজিয়ে সেটাই ফেরত দিলে চলবে।',
    },
    fn: 'insertionSort',
    starter: `function insertionSort(values) {
  // take each value in turn and slide it left past the bigger ones
}
`,
    solution: `function insertionSort(values) {
  for (let i = 1; i < values.length; i++) {
    const picked = values[i];
    let j = i - 1;
    // Slide bigger values one slot right; stop at the first smaller or equal one.
    while (j >= 0 && values[j] > picked) {
      values[j + 1] = values[j];
      j--;
    }
    values[j + 1] = picked;
  }
  return values;
}
`,
    tests: [
      { args: [[5, 1, 4, 2]], expect: [1, 2, 4, 5] },
      { args: [[]], expect: [] },
      { args: [[9]], expect: [9] },
      { args: [[3, 1, 3, 2, 1]], expect: [1, 1, 2, 3, 3] },
      { args: [[1, 2, 3, 4]], expect: [1, 2, 3, 4] },
      { args: [[4, 3, 2, 1]], expect: [1, 2, 3, 4] },
      { args: [[10, 9, 1, -5, 0]], expect: [-5, 0, 1, 9, 10] },
    ],
    hint: {
      en: 'Hold the picked value in a variable, move each bigger neighbour one slot right, and drop the picked value into the gap that is left.',
      bn: 'তোলা মানটা একটা ভেরিয়েবলে ধরে রাখো, তার চেয়ে বড় প্রতিটি প্রতিবেশীকে এক ঘর ডানে সরাও, আর যে ফাঁকা ঘরটা থেকে যায় সেখানে তোলা মানটা বসিয়ে দাও।',
    },
  },
  {
    id: 'merge-sorted',
    title: {
      en: 'Merge two sorted lists',
      bn: 'দুটি সাজানো লিস্ট মার্জ করো',
    },
    prompt: {
      en: 'Both lists are already sorted from smallest to largest. Return one new sorted list holding every value from both. Do it the merge sort way: compare the two front values, take the smaller one, and repeat; when the fronts are equal take from the left list. Do not join the lists and sort them again.',
      bn: 'দুটি লিস্টই আগে থেকে ছোট থেকে বড় ক্রমে সাজানো। দুটির সব মান নিয়ে একটা নতুন সাজানো লিস্ট ফেরত দাও। মার্জ সর্ট যেভাবে করে সেভাবে করো: সামনের মান দুটি তুলনা করো, ছোটটা নাও, আবার একই কাজ; সামনের দুটি সমান হলে বাম লিস্ট থেকে নাও। লিস্ট দুটি জুড়ে দিয়ে আবার সর্ট কোরো না।',
    },
    fn: 'mergeSorted',
    starter: `function mergeSorted(left, right) {
  // keep an index on the front of each list and take the smaller front
}
`,
    solution: `function mergeSorted(left, right) {
  const merged = [];
  let i = 0; // front of left
  let j = 0; // front of right
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      merged.push(left[i]);
      i++;
    } else {
      merged.push(right[j]);
      j++;
    }
  }
  // One list ran out; whatever is left in the other is already in order.
  while (i < left.length) {
    merged.push(left[i]);
    i++;
  }
  while (j < right.length) {
    merged.push(right[j]);
    j++;
  }
  return merged;
}
`,
    tests: [
      { args: [[1, 4, 9], [2, 3, 10]], expect: [1, 2, 3, 4, 9, 10] },
      { args: [[], []], expect: [] },
      { args: [[], [5, 6]], expect: [5, 6] },
      { args: [[7], []], expect: [7] },
      { args: [[2, 2], [2, 3]], expect: [2, 2, 2, 3] },
      { args: [[8, 9], [1, 2, 3]], expect: [1, 2, 3, 8, 9] },
      { args: [[-3, 0, 5], [-1]], expect: [-3, -1, 0, 5] },
    ],
    hint: {
      en: 'You never need to look behind a front value: the smallest value left is always one of the two fronts.',
      bn: 'সামনের মানের পেছনে কখনো তাকাতে হয় না: বাকি থাকা সবচেয়ে ছোট মানটা সবসময় দুই লিস্টের সামনের দুটির একটা।',
    },
  },
];
