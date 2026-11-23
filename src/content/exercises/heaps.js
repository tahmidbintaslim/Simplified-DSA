export default [
  {
    id: 'is-min-heap',
    title: {
      en: 'Is this array a min-heap?',
      bn: 'এই অ্যারেটা কি min-heap?',
    },
    prompt: {
      en: 'The array is a binary tree read level by level, so the parent of index i is at index (i - 1) // 2. Return true if every value is at least as big as its parent, and false if any value is smaller than its parent. Equal values are allowed. An empty array and an array of one value are both heaps. You do not need to build a tree: the index arithmetic is enough.',
      bn: 'অ্যারেটা হলো লেভেল ধরে ধরে পড়া একটা বাইনারি ট্রি, তাই ইনডেক্স i-এর parent থাকে ইনডেক্স (i - 1) // 2-এ। প্রতিটি মান তার parent-এর সমান বা বড় হলে true ফেরত দাও, আর কোনো মান তার parent-এর চেয়ে ছোট হলে false। সমান মান চলবে। খালি অ্যারে আর এক মানের অ্যারে, দুটোই হিপ। ট্রি বানানোর দরকার নেই: ইনডেক্সের হিসাবই যথেষ্ট।',
    },
    fn: 'isMinHeap',
    starter: `function isMinHeap(values) {
  // compare every value with the one at its parent index
}
`,
    solution: `function isMinHeap(values) {
  // Index 0 is the root and has no parent, so start at 1.
  for (let i = 1; i < values.length; i += 1) {
    const parent = Math.floor((i - 1) / 2);
    if (values[i] < values[parent]) return false;
  }
  return true;
}
`,
    tests: [
      { args: [[2, 5, 3, 9, 7, 8, 4]], expect: true },
      { args: [[2, 5, 3, 4, 7, 8, 9]], expect: false },
      { args: [[]], expect: true },
      { args: [[6]], expect: true },
      { args: [[4, 4, 4, 4]], expect: true },
      { args: [[1, 2, 3, 4, 5, 6, 7]], expect: true },
      { args: [[1, 9, 2, 10, 11, 3, 1]], expect: false },
    ],
    hint: {
      en: 'Loop i from 1 to the end and work out the parent index with Math.floor((i - 1) / 2). One value smaller than its parent is enough to answer false.',
      bn: 'i-কে 1 থেকে শেষ পর্যন্ত চালাও, আর Math.floor((i - 1) / 2) দিয়ে parent-এর ইনডেক্স বের করো। একটা মানও তার parent-এর চেয়ে ছোট হলেই উত্তর false।',
    },
  },
  {
    id: 'kth-largest',
    title: {
      en: 'The k-th largest value',
      bn: 'k-তম বড় মান',
    },
    prompt: {
      en: 'Return the k-th largest value in the list: k = 1 is the largest, k = 2 the second largest, and repeated values count separately, so the 2nd largest of [5, 5, 3] is 5. The tests always give 1 ≤ k ≤ the length of the list. Do it without sorting the whole list: keep a min-heap of the k largest values seen so far. Push each value, and when the heap holds more than k values, remove the smallest. At the end the top of the heap is the answer. JavaScript has no built-in heap, so write the push (sift up) and the remove (sift down) yourself.',
      bn: 'তালিকার k-তম বড় মানটা ফেরত দাও: k = 1 মানে সবচেয়ে বড়, k = 2 মানে দ্বিতীয় বড়, আর একই মান বারবার এলে আলাদা করে গোনা হয়, তাই [5, 5, 3]-এর দ্বিতীয় বড় মান 5। টেস্টে সবসময় 1 ≤ k ≤ তালিকার দৈর্ঘ্য। পুরো তালিকা সর্ট না করে করো: এ পর্যন্ত দেখা সবচেয়ে বড় kটি মানের একটা min-heap রাখো। প্রতিটি মান push করো, আর হিপে kটির বেশি মান হয়ে গেলে সবচেয়ে ছোটটা সরাও। শেষে হিপের ওপরের মানটাই উত্তর। JavaScript-এ তৈরি করা হিপ নেই, তাই push (sift up) আর সরানো (sift down) নিজেই লেখো।',
    },
    fn: 'kthLargest',
    starter: `function kthLargest(values, k) {
  // keep a min-heap of the k largest values seen so far
}
`,
    solution: `function kthLargest(values, k) {
  const heap = []; // a min-heap: the smallest of the k largest sits at index 0

  const push = (value) => {
    heap.push(value);
    let i = heap.length - 1;
    // Sift up: swap with the parent while the parent is bigger.
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (heap[parent] <= heap[i]) break;
      [heap[parent], heap[i]] = [heap[i], heap[parent]];
      i = parent;
    }
  };

  const removeSmallest = () => {
    const last = heap.pop();
    if (heap.length === 0) return;
    heap[0] = last;
    let i = 0;
    // Sift down: swap with the smaller child while that child is smaller.
    for (;;) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
      if (smallest === i) break;
      [heap[smallest], heap[i]] = [heap[i], heap[smallest]];
      i = smallest;
    }
  };

  for (const value of values) {
    push(value);
    if (heap.length > k) removeSmallest();
  }
  return heap[0];
}
`,
    tests: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expect: 5 },
      { args: [[7], 1], expect: 7 },
      { args: [[5, 5, 3], 2], expect: 5 },
      { args: [[9, 4, 7, 1, 8, 2], 6], expect: 1 },
      { args: [[9, 4, 7, 1, 8, 2], 1], expect: 9 },
      { args: [[-3, -1, -2, -8], 3], expect: -3 },
      { args: [[4, 1, 6, 6, 2, 9, 3, 6, 5, 8], 4], expect: 6 },
    ],
    hint: {
      en: 'The heap never holds more than k values. Whatever is smaller than the k largest gets removed along the way, so the smallest value left is the k-th largest.',
      bn: 'হিপে কখনো kটির বেশি মান থাকে না। সবচেয়ে বড় kটির চেয়ে ছোট যা-ই আসুক, পথেই বাদ পড়ে যায়, তাই শেষে যে সবচেয়ে ছোট মানটা থাকে সেটাই k-তম বড়।',
    },
  },
];
