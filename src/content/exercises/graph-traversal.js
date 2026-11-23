export default [
  {
    id: 'bfs-order',
    title: {
      en: 'Breadth-first visit order',
      bn: 'BFS-এর ভিজিটের ক্রম',
    },
    prompt: {
      en: 'The graph is an object: each key is a node name and its value is the list of that node’s neighbours, for example { A: ["B", "C"], B: ["A"], C: ["A"] }. Run breadth-first search from start and return the node names in the order they are visited. Take the neighbours in the order the lists give them, and mark a node as seen the moment it joins the queue. Nodes that cannot be reached are left out.',
      bn: 'গ্রাফটা একটা অবজেক্ট: প্রতিটি কী একটা নোডের নাম, আর তার মান হলো সেই নোডের প্রতিবেশীদের লিস্ট, যেমন { A: ["B", "C"], B: ["A"], C: ["A"] }। start থেকে BFS চালাও, আর যে ক্রমে নোডগুলো ভিজিট হয় সেই ক্রমে তাদের নাম ফেরত দাও। প্রতিবেশীদের নাও লিস্টে যে ক্রমে দেওয়া আছে সেই ক্রমে, আর কোনো নোড কিউতে ঢোকার মুহূর্তেই তাতে চিহ্ন দাও। যেসব নোডে পৌঁছানো যায় না সেগুলো বাদ থাকবে।',
    },
    fn: 'bfsOrder',
    starter: `function bfsOrder(graph, start) {
  // a queue of waiting nodes and a Set of nodes already seen
}
`,
    solution: `function bfsOrder(graph, start) {
  const order = [];
  const seen = new Set([start]);
  const queue = [start];
  let front = 0; // move the front index instead of shifting the array
  while (front < queue.length) {
    const node = queue[front];
    front++;
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!seen.has(neighbour)) {
        seen.add(neighbour); // mark when it joins the queue
        queue.push(neighbour);
      }
    }
  }
  return order;
}
`,
    tests: [
      {
        args: [{ A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'D'], D: ['B', 'C', 'E'], E: ['D'] }, 'A'],
        expect: ['A', 'B', 'C', 'D', 'E'],
      },
      {
        args: [{ A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'D'], D: ['B', 'C', 'E'], E: ['D'] }, 'E'],
        expect: ['E', 'D', 'B', 'C', 'A'],
      },
      { args: [{ A: [] }, 'A'], expect: ['A'] },
      { args: [{ A: ['B'], B: ['A'], C: [] }, 'A'], expect: ['A', 'B'] },
      { args: [{ A: ['C', 'B'], B: ['A'], C: ['A'] }, 'A'], expect: ['A', 'C', 'B'] },
      { args: [{ A: ['B', 'C'], B: ['A', 'C'], C: ['A', 'B'] }, 'B'], expect: ['B', 'A', 'C'] },
      { args: [{ A: ['B', 'C'], B: ['A', 'D'], C: ['A'], D: ['B'] }, 'A'], expect: ['A', 'B', 'C', 'D'] },
    ],
    hint: {
      en: 'Always take the node that has waited longest, and add a neighbour to the queue only if it has no mark yet.',
      bn: 'সবসময় সেই নোডটা নাও যে সবচেয়ে বেশিক্ষণ অপেক্ষা করছে, আর কোনো প্রতিবেশীকে কিউতে ঢোকাও কেবল তখনই যখন তাতে এখনো চিহ্ন পড়েনি।',
    },
  },
  {
    id: 'grid-shortest-steps',
    title: {
      en: 'Fewest steps through a grid',
      bn: 'গ্রিডে সবচেয়ে কম ধাপের পথ',
    },
    prompt: {
      en: 'The grid is a list of rows, and each cell is 0 (open) or 1 (wall). Start in the top-left cell and reach the bottom-right cell, moving one cell up, down, left or right at a time and never onto a wall. Return the fewest steps needed, or -1 if the goal cannot be reached. The start and the goal are always open, and a grid of one cell needs 0 steps.',
      bn: 'গ্রিডটা কয়েকটা সারির একটা লিস্ট, আর প্রতিটি ঘর হয় 0 (খোলা) নয়তো 1 (দেয়াল)। একদম ওপরের বাম ঘর থেকে শুরু করে একদম নিচের ডান ঘরে পৌঁছাও; প্রতিবারে এক ঘর ওপরে, নিচে, বামে বা ডানে যাওয়া যায়, কিন্তু দেয়ালে নয়। সবচেয়ে কম যত ধাপ লাগে তা ফেরত দাও, আর লক্ষ্যে পৌঁছানো না গেলে -1। শুরু আর লক্ষ্যের ঘর সবসময় খোলা, আর এক ঘরের গ্রিডে লাগে 0 ধাপ।',
    },
    fn: 'shortestSteps',
    starter: `function shortestSteps(grid) {
  // BFS from [0, 0]; remember how many steps it took to reach each cell
}
`,
    solution: `function shortestSteps(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  // steps[r][c] is -1 until the cell is seen, so it doubles as the mark.
  const steps = grid.map((row) => row.map(() => -1));
  steps[0][0] = 0;
  const queue = [[0, 0]];
  let front = 0;
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (front < queue.length) {
    const [r, c] = queue[front];
    front++;
    if (r === rows - 1 && c === cols - 1) return steps[r][c];
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      const inside = nr >= 0 && nr < rows && nc >= 0 && nc < cols;
      if (inside && grid[nr][nc] === 0 && steps[nr][nc] === -1) {
        steps[nr][nc] = steps[r][c] + 1;
        queue.push([nr, nc]);
      }
    }
  }
  return -1; // the queue emptied before the goal was found
}
`,
    tests: [
      { args: [[[0]]], expect: 0 },
      { args: [[[0, 0], [0, 0]]], expect: 2 },
      { args: [[[0, 1], [1, 0]]], expect: -1 },
      { args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], expect: 4 },
      { args: [[[0, 1, 0], [0, 1, 0], [0, 0, 0]]], expect: 4 },
      { args: [[[0, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]]], expect: 5 },
      { args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]]], expect: 10 },
    ],
    hint: {
      en: 'BFS reaches cells in rings, so the first time it takes the goal out of the queue, the step count stored for that cell is the answer.',
      bn: 'BFS ঘরগুলোতে পৌঁছায় বৃত্তে বৃত্তে, তাই লক্ষ্যের ঘরটা প্রথমবার কিউ থেকে বের হওয়ার সময় তার জন্য জমা রাখা ধাপের সংখ্যাই উত্তর।',
    },
  },
];
