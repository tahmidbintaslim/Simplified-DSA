export default [
  {
    id: 'apply-undo',
    title: {
      en: 'Replay actions with undo',
      bn: 'undo সহ কাজগুলো আবার চালাও',
    },
    prompt: {
      en: 'You get a list of strings in the order they happened. Each one is a word that was typed, or the string "undo", which removes the most recent word that is still there. An undo with nothing left to remove does nothing. Use a stack and return the words that remain, oldest first.',
      bn: 'তোমাকে কিছু স্ট্রিংয়ের একটা লিস্ট দেওয়া হবে, যে ক্রমে সেগুলো ঘটেছে। প্রতিটি হয় টাইপ করা একটা শব্দ, নয়তো "undo", যা এখনো টিকে থাকা সবচেয়ে শেষের শব্দটা সরিয়ে দেয়। সরানোর মতো কিছু না থাকলে undo কিছুই করে না। একটা স্ট্যাক ব্যবহার করো, আর যে শব্দগুলো থেকে যায় সেগুলো ফেরত দাও, সবচেয়ে পুরোনোটা আগে।',
    },
    fn: 'applyUndo',
    starter: `function applyUndo(actions) {
  // push each word, pop on "undo"
}
`,
    solution: `function applyUndo(actions) {
  const stack = [];
  for (const action of actions) {
    if (action === 'undo') {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(action);
    }
  }
  return stack;
}
`,
    tests: [
      { args: [['a', 'b', 'undo', 'c']], expect: ['a', 'c'] },
      { args: [[]], expect: [] },
      { args: [['undo']], expect: [] },
      { args: [['a', 'undo', 'undo', 'b']], expect: ['b'] },
      { args: [['x', 'x', 'undo']], expect: ['x'] },
      { args: [['a', 'b', 'c', 'undo', 'undo', 'undo']], expect: [] },
    ],
    hint: {
      en: 'Undo always removes the newest word, and the newest word is exactly what sits on top of a stack.',
      bn: 'undo সবসময় সবচেয়ে নতুন শব্দটা সরায়, আর স্ট্যাকের ওপরে ঠিক সেই সবচেয়ে নতুন শব্দটাই থাকে।',
    },
  },
  {
    id: 'evaluate-postfix',
    title: {
      en: 'Evaluate a postfix expression',
      bn: 'পোস্টফিক্স এক্সপ্রেশনের মান বের করো',
    },
    prompt: {
      en: 'In postfix notation the operator comes after its two numbers: ["2", "3", "+"] means 2 + 3. The tokens are strings: whole numbers and the operators "+", "-" and "*". Read them left to right with a stack: push each number, and for an operator pop two numbers, apply it, and push the result. The number popped second is the left side, so ["10", "4", "-"] is 6. Return the final number. The expression is always valid.',
      bn: 'পোস্টফিক্স লেখায় অপারেটর আসে তার দুটি সংখ্যার পরে: ["2", "3", "+"] মানে 2 + 3। টোকেনগুলো স্ট্রিং: পূর্ণসংখ্যা আর "+", "-", "*" অপারেটর। একটা স্ট্যাক নিয়ে বাম থেকে ডানে পড়ো: সংখ্যা পেলে push করো, আর অপারেটর পেলে দুটি সংখ্যা pop করে হিসাবটা করো, তারপর ফলটা push করো। যে সংখ্যাটা পরে pop হয় সেটা বাম পাশের, তাই ["10", "4", "-"] হলো 6। শেষের সংখ্যাটা ফেরত দাও। এক্সপ্রেশন সবসময় ঠিকঠাক থাকবে।',
    },
    fn: 'evaluatePostfix',
    starter: `function evaluatePostfix(tokens) {
  // push numbers; on an operator pop two, combine them, push the result
}
`,
    solution: `function evaluatePostfix(tokens) {
  const stack = [];
  for (const token of tokens) {
    if (token === '+' || token === '-' || token === '*') {
      const right = stack.pop(); // the newest number is the right side
      const left = stack.pop();
      if (token === '+') stack.push(left + right);
      else if (token === '-') stack.push(left - right);
      else stack.push(left * right);
    } else {
      stack.push(Number(token));
    }
  }
  return stack.pop();
}
`,
    tests: [
      { args: [['2', '3', '+']], expect: 5 },
      { args: [['7']], expect: 7 },
      { args: [['10', '4', '-']], expect: 6 },
      { args: [['4', '10', '-']], expect: -6 },
      { args: [['2', '3', '+', '4', '*']], expect: 20 },
      { args: [['3', '3', '*', '3', '3', '*', '+']], expect: 18 },
      { args: [['5', '1', '2', '+', '4', '*', '+', '3', '-']], expect: 14 },
    ],
    hint: {
      en: 'An operator always works on the two most recent unfinished numbers, so pop twice and remember that the first pop is the right-hand number.',
      bn: 'অপারেটর সবসময় সবচেয়ে শেষের দুটি সংখ্যা নিয়ে কাজ করে, তাই দুবার pop করো, আর মনে রেখো প্রথম pop-এ পাওয়া সংখ্যাটা ডান পাশের।',
    },
  },
];
