export default [
  {
    id: 'rotate-right',
    title: {
      en: 'Shift every value one slot right',
      bn: 'প্রতিটি মান এক ঘর ডানে সরাও',
    },
    prompt: {
      en: 'Move the last value of the array to index 0. Every other value shifts one slot to the right, the same way values move to make room for an insert at the front. Change the array in place, without building a second array, and return it. An empty array stays empty.',
      bn: 'অ্যারের শেষ মানটা ইনডেক্স 0-তে নিয়ে এসো। বাকি প্রতিটি মান এক ঘর ডানে সরবে, ঠিক যেভাবে একদম সামনে নতুন মান বসানোর জন্য জায়গা করতে হয়। দ্বিতীয় কোনো অ্যারে না বানিয়ে এই অ্যারেটাই বদলাও, তারপর সেটাই ফেরত দাও। খালি অ্যারে খালিই থাকবে।',
    },
    fn: 'rotateRight',
    starter: `function rotateRight(values) {
  // remember the last value, shift the rest right starting from the end
}
`,
    solution: `function rotateRight(values) {
  if (values.length === 0) return values;
  const last = values[values.length - 1];
  // Start from the end, so nothing is overwritten before it is copied.
  for (let i = values.length - 1; i > 0; i--) {
    values[i] = values[i - 1];
  }
  values[0] = last;
  return values;
}
`,
    tests: [
      { args: [[1, 2, 3, 4]], expect: [4, 1, 2, 3] },
      { args: [[]], expect: [] },
      { args: [[7]], expect: [7] },
      { args: [[1, 2]], expect: [2, 1] },
      { args: [[5, 5, 2]], expect: [2, 5, 5] },
      { args: [[10, 20, 30, 40, 50]], expect: [50, 10, 20, 30, 40] },
    ],
    hint: {
      en: 'Save the last value first, then copy each value into the slot on its right, working from the end towards index 1.',
      bn: 'আগে শেষ মানটা আলাদা করে রাখো, তারপর শেষ দিক থেকে ইনডেক্স 1 পর্যন্ত এসে প্রতিটি মানকে তার ডানের ঘরে কপি করো।',
    },
  },
  {
    id: 'compress-runs',
    title: {
      en: 'Compress repeated letters',
      bn: 'পরপর একই অক্ষর গুনে ছোট করো',
    },
    prompt: {
      en: 'The text holds only the letters a to z. Scan it from left to right and replace every run of the same letter with that letter followed by how many times it repeats. For example "aaabbc" becomes "a3b2c1". Return the new string. An empty string gives an empty string.',
      bn: 'টেক্সটে শুধু a থেকে z অক্ষর আছে। স্ট্রিংটা বাম থেকে ডানে স্ক্যান করো, আর পরপর থাকা একই অক্ষরের প্রতিটি দলের জায়গায় লেখো অক্ষরটা আর সেটা কয়বার আছে। যেমন "aaabbc" হয়ে যায় "a3b2c1"। নতুন স্ট্রিংটা ফেরত দাও। খালি স্ট্রিং দিলে খালি স্ট্রিংই ফেরত যাবে।',
    },
    fn: 'compress',
    starter: `function compress(text) {
  // walk the string by index and count each run of equal letters
}
`,
    solution: `function compress(text) {
  let result = '';
  let i = 0;
  while (i < text.length) {
    let count = 1;
    while (i + count < text.length && text[i + count] === text[i]) {
      count++;
    }
    result += text[i] + count;
    i += count; // jump to the first letter of the next run
  }
  return result;
}
`,
    tests: [
      { args: ['aaabbc'], expect: 'a3b2c1' },
      { args: [''], expect: '' },
      { args: ['z'], expect: 'z1' },
      { args: ['abc'], expect: 'a1b1c1' },
      { args: ['aabaa'], expect: 'a2b1a2' },
      { args: ['kkkkkkkkkkkk'], expect: 'k12' },
    ],
    hint: {
      en: 'Stand on the first letter of a run, count forward while the next letter is the same, then jump past the whole run.',
      bn: 'একটা দলের প্রথম অক্ষরে দাঁড়াও, পরের অক্ষর একই থাকা পর্যন্ত সামনে গুনে যাও, তারপর পুরো দলটা টপকে পরের দলে চলে যাও।',
    },
  },
];
