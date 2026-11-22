# Two Pointers

Two pointers is a way to search through ordered data by keeping two positions and moving them toward each other (or in the same direction) based on what you see. It turns many "check every pair" problems from `O(n²)` into `O(n)`. By the end of this lesson you will be able to trace it by hand, and explain the part that feels like cheating: how it can skip most of the pairs and still be sure it missed nothing.

> **Analogy:** Two people look for two books whose heights add up to exactly the height of a shelf. The books are sorted by height, and one person starts at each end. If their two books together are too short, the person at the short end moves inward to a taller book. Too tall? The person at the tall end moves inward. They never need to go back.

## The Problem

Given a **sorted** list, find two values that add up to a target.

```cells
values: 1 3 4 6 8 11
note: Find two values that add up to 10.
```

## Brute Force First

Try every pair: 1+3, 1+4, 1+6, … then 3+4, 3+6, … For 6 values that is 15 pairs. For 10,000 values it is about 50 million. The number of pairs grows with the square of the list, so this is `O(n²)`.

```quiz
Q: A list has 5 values. How many different pairs does brute force have to check in the worst case?
- 5
  Why not: That is one pair per value. But each value can pair with all 4 others, not with just one.
* 10
- 25
  Why not: 5 × 5 pairs every value with itself and counts each pair twice (1+3 and 3+1). Drop those and 10 remain.
Why: The first value pairs with 4 others, the next with 3 new ones, then 2, then 1: 4 + 3 + 2 + 1 = 10.
```

## The Core Idea

Brute force ignores the one thing we were given for free: the list is sorted. Put one pointer, `L`, on the smallest value and another, `R`, on the largest, and add them up.

If the sum is too small, look at the smaller value, the one under `L`. It is already paired with the biggest partner available. If even that is not enough, no other partner will be. That value can never be part of the answer, so move `L` right, past it.

If the sum is too big, the same argument runs the other way. The value under `R` is paired with the smallest partner available, and it is still too much, so move `R` left.

> **Key idea:** Sorted order tells you which way to move. If the sum is too small, the only way to grow it is to raise the smaller value. If the sum is too big, the only way to shrink it is to lower the bigger value.

## Worked Example

Start with `L` at the smallest value and `R` at the largest.

```cells
values: 1 3 4 6 8 11
pointers: L=0 R=5
highlight: 0 5
note: Step 1: 1 + 11 = 12, too big. 11 is too big with any partner (1 is the smallest), so move R left.
```

```cells
values: 1 3 4 6 8 11
pointers: L=0 R=4
highlight: 0 4
dim: 5
note: Step 2: 1 + 8 = 9, too small. 1 is too small with any remaining partner (8 is the largest left), so move L right.
```

```cells
values: 1 3 4 6 8 11
pointers: L=1 R=4
highlight: 1 4
dim: 0 5
note: Step 3: 3 + 8 = 11, too big. Move R left.
```

```cells
values: 1 3 4 6 8 11
pointers: L=1 R=3
highlight: 1 3
dim: 0 4 5
note: Step 4: 3 + 6 = 9, too small. Move L right.
```

```cells
values: 1 3 4 6 8 11
pointers: L=2 R=3
found: 2 3
dim: 0 1 4 5
note: Step 5: 4 + 6 = 10. Found it in 5 steps instead of up to 15 pairs.
```

Each step rules out one value for good, so the pointers meet after at most `n - 1` steps: `O(n)` time and `O(1)` extra space.

```quiz
Q: In `[2, 4, 7, 9]` you want a sum of 13. `L` is on 2 and `R` is on 9, so the sum is 11. What do you do?
* Move L right, to 4
- Move R left, to 7
  Why not: Moving R left picks a smaller value: 2 + 7 = 9. The sum would shrink further away from 13.
- Stop: there is no answer
  Why not: A sum of 11 only rules out the 2: even with the biggest partner it is too small. 4 and 7 can still pair with 9, so stopping now is too early.
Why: 11 is too small. Moving R left would only pick a smaller value and shrink the sum. Moving L right picks a bigger value: 4 + 9 = 13.
```

## Why Nothing Is Missed

Five steps looked at five sums. What about the other ten pairs? They were never added up, yet each one was ruled out. To see how, lay all 15 pairs out as a grid. Step through it with the two buttons, and try the wrong button once to see what it would throw away. Then switch the target to 13, which has no answer.

```widget
pair-grid
```

Each move crossed out a whole row or a whole column, not one square. Along a row the sums only shrink as you go left, so if the square you are on is too small, everything to its left in that row is too small as well. Down a column the sums only grow, so a too-big square rules out everything below it. One look, many pairs gone. With `n` values there are at most `n - 1` moves, and together they cover every square in the grid.

## Try It

Step through the search and read the pseudocode alongside. Change the target, or type your own list (it gets sorted for you). The line under the array compares the steps with a brute-force search.

```demo
```

## Other Shapes Of The Pattern

- **From both ends:** pair sums, "is this word a palindrome?" (compare the first and last letters, then move both inward), reversing an array in place, "container with most water".
- **Same direction, different speeds:** a slow pointer marks where to write and a fast pointer reads ahead. Used to remove duplicates from a sorted array in place, or to move all zeros to the end.
- **Fast and slow on a linked list:** one pointer moves two steps for every one step of the other. When the fast one reaches the end, the slow one is in the middle; if they ever meet, the list has a loop.

```quiz
Q: Why does pair-sum with two pointers need a sorted list?
- Sorting makes the list shorter
  Why not: Sorting keeps every value, so the list is just as long. It only changes the order.
* So moving a pointer reliably makes the sum bigger or smaller
- Two pointers only works on numbers that are all different
  Why not: Repeats are fine: in `[3, 3]`, the pair sums to 6 without trouble. The method depends on the order of the values, not on them being unique.
Why: On a sorted list, moving L right can only raise the sum and moving R left can only lower it. Without order, a move tells you nothing, and you would have to check every pair again.
```

> **When to use it:** The input is sorted (or sorting it first is fine), and the question is about pairs, a range or two ends: "two values that add up to", "closest pair", "is it a palindrome", "remove duplicates in place". It is also worth trying whenever a brute force would compare every pair.

> **Watch out:** If the list is not sorted and you must not sort it (for example, you need the original positions), use a hash map instead: walk once, remember each value with its position, and ask "have I seen target minus this value?".

## Cost Cheat Sheet

| Approach | Time | Extra space | Why |
| --- | --- | --- | --- |
| Brute force: every pair | `O(n²)` | `O(1)` | `n(n − 1)/2` pairs, each one added up |
| Hash map (unsorted input) | `O(n)` | `O(n)` | One pass, but it remembers every value seen |
| Two pointers (sorted input) | `O(n)` | `O(1)` | Each step retires one value, so at most `n − 1` steps |
| Sort first, then two pointers | `O(n log n)` | depends on the sort | The sort costs more than the search |

```deep-dive
title: Deep dive: the same-direction shape, step by step
Remove the repeats from the sorted list `[1, 1, 2, 3, 3]` without a second list. `slow` marks the last value we decided to keep; `fast` reads ahead. Both start at the left. `fast` reads the second 1: same as the value under `slow`, so skip it. `fast` reads 2: new, so move `slow` one step right and write 2 there. `fast` reads 3: new again, so move `slow` and write 3. `fast` reads the last 3: a repeat, skip. The list now begins `[1, 2, 3]`, and `slow` sits on the last value kept. Each pointer only ever moved right, so this is one pass: `O(n)` time and `O(1)` extra space. It works because sorting put equal values next to each other.
```

> **Interview tip:** Say the brute force out loud first ("checking every pair is `O(n²)`"), then the observation that unlocks the pattern ("because it is sorted, a too-small sum means the left value can never work"). That one sentence is what interviewers listen for.

## What To Remember

- Two positions, each move rules something out for good.
- Sorted order is what tells you which pointer to move.
- One sum rules out a whole row or column of pairs, so `n - 1` steps cover all of them.
- From both ends for pairs and palindromes; same direction for in-place rewriting.

## Practice Prompt

Check whether `racecar` and `rocket` are palindromes with two pointers. Write the two letters you compare at each step, and the step where `rocket` fails.

```answer
`racecar` has 7 letters. Compare r with r, a with a, then c with c. The middle `e` is left alone, so it is a palindrome.

`rocket` fails on the very first comparison: `r` at the start against `t` at the end.
```

## Sources Checked

- [USACO Guide: Two Pointers](https://usaco.guide/silver/two-pointers)
- [GeeksforGeeks: Two Pointers Technique](https://www.geeksforgeeks.org/dsa/two-pointers-technique/)
