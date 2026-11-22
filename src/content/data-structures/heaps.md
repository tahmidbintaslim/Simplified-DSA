# Heaps and Priority Queues

A heap is the structure to reach for when you keep asking one question: "what is the smallest thing I have right now?" It answers in a single step, and it lets you add a value or take the smallest one out in about `log n` steps, even while the data keeps changing. By the end of this lesson you will be able to explain how a tree can live in a plain array with no pointers, why a heap gets away with being only half sorted, and why that is exactly what makes it fast.

> **Analogy:** A hospital emergency room. Patients are not seen in the order they arrived, and nobody lines the whole waiting room up from most urgent to least urgent either. At any moment the staff need to know just one thing: who is the most urgent person right now?

## The Problem

A **priority queue** is a collection with three jobs: add a value, look at the smallest value, and remove the smallest value. ("Smallest" stands for "most urgent": priority 1 goes before priority 5. Flip the comparison and you get "largest first".)

You already know two ways to build one, and each is good at one job by being bad at another.

- **An unsorted array.** Adding is an append, `O(1)`. But finding the smallest means looking at every value, `O(n)`.
- **A sorted array.** The smallest sits at one end, `O(1)`. But adding a value means shifting others to make room, `O(n)`.

With a million values, the slow job can take a million steps either way. A heap does both jobs in about 20.

## The Core Idea

A heap is a binary tree that obeys two rules.

1. **Shape:** the tree is **complete**. Every level is full, except possibly the last one, and the last one fills from the left with no gaps.
2. **Order:** every parent is less than or equal to its children. (This is a **min-heap**. Turn the comparison around and you have a **max-heap**.)

```text
          2
        /   \
      5       3
     / \     / \
    9   7   8   4
```

Check the order rule at 5: its children are 9 and 7, both bigger. Now notice what the rule does **not** say. 5 is on the left and the smaller 3 is on the right. 9 sits a level above 4. Nothing compares a left child with a right child, or one branch with another. A heap is not sorted.

It promises one thing only: walk down any path and the values never get smaller. So the smallest value of all has nowhere to be except the root.

Compare that with a binary search tree, whose rule sorts left against right. That stronger rule is what lets you search a BST. A heap's rule only looks up and down, so you cannot search a heap quickly, but the rule is much cheaper to keep true.

```quiz
Q: A min-heap holds 7 different values. Where can the second-smallest value be?
- Only in the root's left child
  Why not: Left and right children are never compared with each other. In the heap above, the second-smallest value, 3, is the right child.
* In either child of the root
- Anywhere below the root
  Why not: A value two or more levels down has a parent that is not the root. That parent and the root are both smaller than it, so it is at best third-smallest.
Why: Only one value is smaller than the second-smallest, so its parent must be that one value: the root. It can be on either side.
```

## A Tree With No Pointers

In the binary search tree lesson, every node carried pointers to its children. A heap needs none. The shape rule leaves no gaps, so you can read the tree level by level, left to right, and write the values straight into an array.

```cells
values: 2 5 3 9 7 8 4
highlight: 0
done: 1 2
note: Level 0 is index 0 (gold). Level 1 is indexes 1 and 2 (teal). Level 2 is indexes 3 to 6. Each level is twice as long as the one before it.
```

Because each level is exactly twice as long as the last, family members are found by arithmetic. For the value at index `i`:

- its children are at `2i + 1` and `2i + 2`,
- its parent is at `(i - 1) // 2` (`//` means divide and drop the remainder).

Check it on 5, at index 1: its children should be at indexes 3 and 4, and those hold 9 and 7. If a child index lands past the end of the array, that child does not exist.

Below is a heap of ten values, drawn both ways. Click a cell, or walk with the buttons. Try to get from the root down to 11 using only the "go to child" buttons, and watch the arithmetic each time.

```widget
heap-index
```

You just walked around a tree that has no pointers in it. Going to a child was a doubling, going to the parent was a halving, and a value whose child indexes fall past the end of the array is a leaf. The whole tree is one block of memory, like the arrays in the first lesson: nothing extra to store and nothing to follow.

```quiz
Q: A heap is stored in an array of 10 values. Which indexes hold the children of index 3?
- 4 and 5
  Why not: Those are the next two cells, but children are not neighbours. Index 4 is the sibling of index 3, and index 5 belongs to a different parent.
* 7 and 8
- 6 and 7
  Why not: That is 2i and 2i + 1, the formula for arrays that count from 1. Counting from 0, the children are at 2i + 1 and 2i + 2.
Why: 2 × 3 + 1 = 7 and 2 × 3 + 2 = 8. Both are below 10, so both children exist.
```

## Adding A Value: Sift Up

A new value has to go somewhere, and the shape rule leaves exactly one legal place: the next free slot, at the end of the array. That may break the order rule, but only between the new value and its parent. So compare the two, swap if the child is smaller, and repeat from the new position. This is called **sift up**. Add `1` to the heap.

```cells
values: 2 5 3 9 7 8 4 1
highlight: 7
note: Put 1 at the end, index 7. The shape is still complete. The order is broken in one place: 1 is under 9.
```

```cells
values: 2 5 3 1 7 8 4 9
highlight: 3
done: 7
note: The parent of index 7 is (7 - 1) // 2 = 3, which held 9. 1 < 9, so they swap.
```

```cells
values: 2 1 3 5 7 8 4 9
highlight: 1
done: 3
note: The parent of index 3 is (3 - 1) // 2 = 1, which held 5. 1 < 5, so they swap.
```

```cells
values: 1 2 3 5 7 8 4 9
highlight: 0
done: 1
note: The parent of index 1 is index 0, which held 2. 1 < 2, so they swap. 1 is at the root with nothing above it: done in 3 swaps.
```

A swap never causes trouble off to the side. When 1 took the place of 5, it also became the parent of 7. But 7 was already no smaller than 5, and 1 is smaller still.

Each swap lifts the value one level, and it cannot go higher than the root. A complete tree of `n` values has about `log₂ n` levels, and unlike a binary search tree it can never grow into a line, because the shape rule forbids it. A million values means 20 levels, so at most 19 swaps.

```quiz
Q: A heap holds 1,000 values and you add one more, at index 1000. What is the largest number of swaps the add can take?
* 9
- 500
  Why not: That halves the index once. Every swap halves it again: 1000, 499, 249, 124, and so on. It reaches 0 long before 500 swaps.
- 1,000
  Why not: That would be sliding past every value, like inserting into a sorted array. Sift up only touches the values on the path to the root.
Why: The parents of index 1000 are 499, 249, 124, 61, 30, 14, 6, 2 and 0. That is nine parents, so at most nine swaps.
```

## Removing The Smallest: Sift Down

The smallest value is at the root, so taking it leaves a hole at the top. The shape rule says the slot that has to disappear is the last one. So move the last value into the root, then repair the order going down: compare it with its children, swap it with the **smaller** child, and repeat. This is **sift down**. Remove `1` from the heap you just made.

```cells
values: 9 2 3 5 7 8 4 _
highlight: 0
note: 1 is taken out. The last value, 9, moves into index 0, and the array is one slot shorter.
```

```cells
values: 2 9 3 5 7 8 4 _
highlight: 1
done: 0
note: The children of index 0 are 2 and 3. The smaller is 2, and 2 < 9, so they swap.
```

```cells
values: 2 5 3 9 7 8 4 _
highlight: 3
done: 1
note: The children of index 1 are 5 and 7. The smaller is 5, and 5 < 9, so they swap.
```

```cells
values: 2 5 3 9 7 8 4 _
done: 3
note: The children of index 3 would be at 7 and 8, past the end. 9 is a leaf, so it stops: done in 2 swaps.
```

```quiz
Q: 9 is at the root with children 2 and 3. Suppose you swap it with 3, the larger child, instead. What goes wrong?
- Nothing: 3 is smaller than 9, so the order is fixed
  Why not: The swap does fix 3 against 9. But the new root has to be no bigger than both of its children, and the other child is 2.
* 3 becomes the parent of 2, which breaks the order rule
- 9 gets stuck and never reaches a leaf
  Why not: 9 would carry on sifting down the right side without any problem. The damage is at the top, where 3 now sits above 2.
Why: Whichever child moves up becomes the parent of the other child. Only the smaller of the two is guaranteed to be no bigger than both.
```

Looking at the smallest value without removing it is called **peek**, and it is one read of index 0: `O(1)`.

> **Key idea:** A heap promises very little: each parent is no bigger than its children. Because the promise is so small, one change can only break it along one path between the root and a leaf, and that path is about `log₂ n` long. A sorted array promises far more, and pays `O(n)` on every insert to keep its word.

## Try It

Push a value smaller than everything in the heap and count the swaps. Push a large one and watch it stay where it lands. Then pop again and again, and read the order the values come out in. Each button loads the steps of one operation: press Step or Play to walk through them.

```demo
```

## Building A Heap All At Once

Say you are handed an array of `n` values in any order. You could push them into an empty heap one by one, which is `n` pushes at `O(log n)` each. There is a faster way that needs no second array.

Any array already has the right shape: read it as a tree and it is complete. Only the order is wrong. So fix the order from the bottom up: sift down every value that has a child, starting at the last parent (index `n // 2 - 1`) and working back to index 0. Type `9 4 7 1 8 2` into the demo above and press "Build heap": four swaps later the array is `[1, 4, 2, 9, 8, 7]`, a heap.

This costs `O(n)` in total, not `O(n log n)`. The deep dive below shows where the saving comes from.

## What Heaps Are Used For

- **Priority queues.** Task schedulers, "which event happens next" in a simulation, and "which place is closest" in shortest-path algorithms.
- **Heap sort.** Build a heap, then remove the top `n` times. That is `O(n log n)` however the input is arranged, and it can be done inside the array itself, with no extra memory. It is not stable: equal values may come out in a different order than they went in.
- **Top k.** To find the `k` largest of `n` values, keep a min-heap of only `k` values. Push each new value, and whenever the heap holds more than `k`, remove the smallest. What survives is the `k` largest, in `O(n log k)` time and `k` slots of memory.

> **When to use it:** You repeatedly need the smallest (or largest) item of a collection that keeps changing: "the next most urgent", "the k largest", "merge these sorted lists". If you need everything in order once, just sort. If you need to look up arbitrary values, use a hash table or a binary search tree.

> **Watch out:** The array inside a heap is not sorted, and printing it does not give sorted output: only index 0 is guaranteed. Searching a heap for some other value is `O(n)`. Also check which way your language's heap points. Python's `heapq` and Java's `PriorityQueue` keep the smallest on top; C++'s `std::priority_queue` keeps the largest on top.

## Cost Cheat Sheet

| Operation | Cost | Why |
| --- | --- | --- |
| Peek at the smallest | `O(1)` | It is always at index 0 |
| Add a value | `O(log n)` | Sift up: at most one swap per level |
| Remove the smallest | `O(log n)` | Sift down: at most one swap per level |
| Build from `n` values | `O(n)` | Most values sit near the bottom and barely move |
| Search for any other value | `O(n)` | The order rule says nothing about left against right |
| Heap sort | `O(n log n)` | `n` removals at `O(log n)` each |

```deep-dive
title: Deep dive: why building a heap costs O(n), not O(n log n)
Count how far each value can fall when you build a heap of 15 values, which is four full levels.

- The bottom level has 8 values. They are leaves, so they move 0 levels.
- The level above has 4 values. Each can fall at most 1 level: 4 swaps.
- The next has 2 values, each falling at most 2 levels: 4 swaps.
- The root can fall 3 levels: 3 swaps.

That is at most 4 + 4 + 3 = **11 swaps for 15 values**. The pattern holds at any size: half the values are leaves and cost nothing, a quarter cost at most one swap, an eighth at most two. The long falls belong to the few values near the top, and the total always stays below `n`.

Pushing the values one at a time gets this backwards. Sift up makes the value at the **bottom** travel, and the bottom is where the crowd is. Push 15 values in the worst order and you pay 34 swaps instead of 11, and the gap keeps widening as `n` grows.

This is why libraries offer a separate "build" operation. Python's `heapq.heapify` is documented as turning a list into a heap in place, in linear time.
```

> **Interview tip:** "The k largest", "the k closest", "merge k sorted lists" and "running median" are all heap questions. For the k **largest**, say you will keep a **min**-heap of size k. It sounds backwards, but the value you need to throw away each time is the smallest one you kept.

## What To Remember

- A heap is a complete binary tree stored in an array: children of `i` are at `2i + 1` and `2i + 2`, and the parent is at `(i - 1) // 2`.
- Its only promise is "a parent is no bigger than its children". The smallest value is at index 0; the rest is not sorted.
- Add: put the value at the end and sift up. Remove the smallest: move the last value to the root and sift down, always swapping with the smaller child. Both are `O(log n)`, and peek is `O(1)`.
- Building a heap from an array is `O(n)`. Heap sort is `O(n log n)`, and "top k" is `O(n log k)`.

## Practice Prompt

Start with the min-heap `[3, 6, 4, 10, 8]`. Add `2`, then remove the smallest value twice. Write the array after each of the three operations.

```answer
Add 2: it goes to index 5. Its parent is index 2, which holds 4, and 2 < 4, so they swap. Its next parent is index 0, which holds 3, and 2 < 3, so they swap again. The array is [2, 6, 3, 10, 8, 4].

Remove the smallest (2): the last value, 4, moves to index 0, giving [4, 6, 3, 10, 8]. Its children are 6 and 3; the smaller is 3, and 3 < 4, so they swap. Index 2 has no children now. The array is [3, 6, 4, 10, 8].

Remove the smallest (3): the last value, 8, moves to index 0, giving [8, 6, 4, 10]. Its children are 6 and 4; the smaller is 4, and 4 < 8, so they swap. The array is [4, 6, 8, 10].
```

## Sources Checked

- [Python docs: heapq, heap queue algorithm](https://docs.python.org/3/library/heapq.html)
- [Princeton Algorithms, 4th edition: Priority Queues](https://algs4.cs.princeton.edu/24pq/)
- [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [cppreference: std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue)
- [Wikipedia: Heapsort](https://en.wikipedia.org/wiki/Heapsort)
