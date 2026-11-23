# Dynamic Programming

Dynamic programming (DP for short) is a way to solve a problem whose small sub-questions keep coming back: answer each one once, write the answer down, and reuse it. By the end of this lesson you will be able to say why a plain recursive solution can take millions of calls, how remembering answers cuts that to a handful, how to fill a table of answers in order, and how to tell when the technique does not apply at all.

> **Analogy:** Someone asks you what 17 × 24 is. You work it out on paper: 408. Ten minutes later they ask again. You do not multiply again, you read your note. Dynamic programming is that note, kept for every small question a big question depends on.

## The Core Idea

Take one small problem and keep it for the whole lesson. A staircase has `n` steps. With each move you climb 1 step or 2 steps. In how many different ways can you reach the top? With 3 steps there are three ways: 1+1+1, 1+2 and 2+1.

Listing them by hand gets hard quickly, so take `n = 5` and look at the **last move** instead. Whatever came before it, the last move onto step 5 was either a 1-step from step 4 or a 2-step from step 3. Those are the only two possibilities, and no way of climbing belongs to both. So:

```text
ways(5) = ways(4) + ways(3)
ways(n) = ways(n - 1) + ways(n - 2)
ways(0) = 1     the ground: one way to be there, which is to not move
ways(1) = 1     a single 1-step
```

The answer to the big question is built from the answers to smaller copies of the same question. Those smaller copies are the **sub-questions** (textbooks say *subproblems*). The two lines at the bottom are the **base cases**: the sub-questions small enough to answer without asking anything else.

## Why Plain Recursion Is Slow

The formula turns straight into a function that calls itself. Such a function is called **recursive**, and the technique **recursion** (the graph lesson's deep dive used it for depth-first search). Nothing special happens when a function calls itself: `ways(5)` starts `ways(4)` like any other function call, waits for the number that comes back, does the same with `ways(3)`, then adds the two. Every call asks about a smaller `n`, so sooner or later a call reaches a base case, which returns 1 without calling anything. That is what makes the calls stop.

```text
ways(n):
  if n <= 1: return 1
  return ways(n - 1) + ways(n - 2)
```

It is correct, and it is very slow. `ways(5)` asks for `ways(4)` and `ways(3)`. But `ways(4)` asks for `ways(3)` too, and nobody told it that the answer is already being worked out next door. Below is every call that `ways(5)` makes. Pick a number to light up all the calls asking that same question, then try a bigger `n`.

```widget
call-tree
```

Each circle is a call, and the same few questions fill the whole picture. There are only six different questions in the tree for `ways(5)` (`ways(0)` to `ways(5)`), yet it makes 15 calls. One more step and it is 25. Every extra step multiplies the work by about 1.6. Growth that multiplies with every step is called **exponential**, and it gets out of hand fast: `ways(30)` makes 2,692,537 calls to produce a single number. When the sub-questions repeat like this, we say they **overlap**.

```quiz
Q: In the call tree of ways(5), with nothing remembered, how many times is ways(2) worked out?
- 1
  Why not: That would be true if answers were remembered. Plain recursion keeps nothing, so every call that needs ways(2) works it out again.
- 2
  Why not: That is how often ways(3) appears: once under ways(5) and once under ways(4). ways(2) sits under each of those, and once more directly under ways(4).
* 3
Why: ways(2) is asked once by ways(4) and once by each of the two ways(3) calls. Three identical pieces of work, with three identical answers.
```

## Remember Each Answer

The fix is one small notebook. Before working out `ways(n)`, look in the notebook. If the answer is there, return it. If not, work it out, **write it down**, then return it.

```text
memo = {}                      a hash table: n -> answer

ways(n):
  if n <= 1: return 1
  if n in memo: return memo[n]
  memo[n] = ways(n - 1) + ways(n - 2)
  return memo[n]
```

This is called **memoization** (from "memo", a note to yourself), or **top-down** DP: you still start from the big question and work down, but each sub-question is worked out only the first time it is asked. Go back to the widget and switch on "Remember answers". Each repeated question becomes a single lookup, and the whole branch under it disappears.

For `ways(5)` that is 9 calls instead of 15. For `ways(30)` it is 59 calls instead of 2,692,537. Each `n` is worked out once and makes two calls when it is, so the count grows in a straight line with `n`: the work went from exponential to `O(n)`.

> **Key idea:** There were never many different questions, only many repeats of a few. Work out each different question once and the cost becomes "number of different sub-questions × work for one of them".

```quiz
Q: With answers remembered, how many calls does ways(6) make in total, counting lookups and base cases?
- 25
  Why not: That is the count with nothing remembered. With the notebook, the repeated questions stop there and the calls under them never happen.
* 11
- 7
  Why not: That is the number of different questions, ways(0) to ways(6). But each question from 2 to 6 still makes two calls when it is first worked out, and some of those are quick lookups or base cases. They are calls too.
Why: ways(6), ways(5), ways(4), ways(3) and ways(2) are each worked out once and each make 2 calls: 10 calls, plus the first call to ways(6) itself. 11.
```

## Fill The Table In Order

Look at the order in which the notebook gets filled: `ways(2)` first, then `ways(3)`, then `ways(4)`. Always small to large. So skip the recursion, and fill the answers in that order with a plain loop. Use an array called `ways`, where `ways[i]` is the number of ways to reach step `i`.

```cells
values: 1 1 _ _ _ _
done: 0 1
note: The base cases go in first: ways[0] = 1 and ways[1] = 1.
```

```cells
values: 1 1 2 _ _ _
done: 0 1
highlight: 2
note: ways[2] = ways[1] + ways[0] = 1 + 1 = 2. Both cells it needs are already filled.
```

```cells
values: 1 1 2 3 5 8
done: 0 1 2 3 4
found: 5
note: Keep going: 2 + 1 = 3, 3 + 2 = 5, 5 + 3 = 8. Four additions, and there are 8 ways to climb 5 steps.
```

This is called **tabulation**, or **bottom-up** DP: start at the base cases and build upward until you reach the question you were asked. It does the same additions as memoization, with no recursion at all.

## The Recipe

Every DP solution, large or small, answers the same four questions. Here they are with the staircase as the example.

1. **Define the sub-question.** Say in words what one cell means: "`ways[i]` is the number of ways to reach step `i`."
2. **Write how it depends on smaller ones.** `ways[i] = ways[i-1] + ways[i-2]`, from thinking about the last move.
3. **Set the base cases.** The cells that depend on nothing: `ways[0] = 1`, `ways[1] = 1`.
4. **Choose the order.** A cell must be filled after the cells it reads. Here, left to right.

Step 1 is the hard one. If you cannot say in one sentence what a cell holds, the formula in step 2 will not come.

## Two Dimensions: Grid Paths

Some questions need two numbers to say where you are. A robot stands in the top-left cell of a grid with 3 rows and 4 columns. It may only move **right** or **down**. How many different routes lead to the bottom-right cell? Follow the recipe.

1. **Sub-question:** `paths[r][c]` is the number of routes from the start to the cell in row `r`, column `c`.
2. **Dependence:** the last move into a cell came from the cell above or from the cell to the left, so `paths[r][c] = paths[r-1][c] + paths[r][c-1]`.
3. **Base cases:** `paths[0][0] = 1`. In the top row there is no cell above, and in the left column there is no cell to the left, so every cell there has exactly 1 route.
4. **Order:** row by row, left to right. Then the cell above and the cell to the left are always filled first.

Here is the table one row at a time.

```cells
values: 1 1 1 1
done: 0 1 2 3
note: Row 0. Along the top edge the only way in is from the left: 1 route to each cell.
```

```cells
values: 1 2 3 4
done: 0
highlight: 1 2 3
note: Row 1. First cell: only from above, 1. Then above + left: 1 + 1 = 2, then 1 + 2 = 3, then 1 + 3 = 4.
```

```cells
values: 1 3 6 10
done: 0
highlight: 1 2 3
note: Row 2. Above + left again: 2 + 1 = 3, then 3 + 3 = 6, then 4 + 6 = 10. The last cell is the answer.
```

Twelve cells, at most one addition each. Nobody listed a single route.

```quiz
Q: Add a fourth row under the table (row 2 is 1, 3, 6, 10). What goes in the last cell of the new row?
- 13
  Why not: That adds 3 to the cell above. A cell adds the cell above it and the cell to its left, and the cell to its left in the new row is 10.
- 16
  Why not: 4 × 4 counts the cells of the grid, not the routes through it.
* 20
Why: The new row is 1, then 3 + 1 = 4, then 6 + 4 = 10, then 10 + 10 = 20. The last cell reads the 10 above it and the 10 to its left.
```

## Try It

Fill a table yourself, one cell at a time. The gold cells are the earlier answers the new cell reads. Switch between the staircase, the grid (click a cell to block it, and see the routes through it vanish) and a third problem, fewest coins, where each cell tries several earlier cells and keeps the best.

```demo
```

## When It Does Not Apply

DP only pays when the same sub-question is asked more than once. Two checks before you reach for it:

- **Do the sub-questions overlap?** Merge sort also splits a problem into smaller ones, but its two halves are different lists, and no half is ever sorted twice. A notebook would be written to and never read. Binary search is the same: each step asks one new question.
- **Is a simpler rule enough?** Making change with coins of 1, 5 and 10, "always take the biggest coin that fits" gives the fewest coins every time. Such a rule is called **greedy**, and when it is correct there is nothing to tabulate. With coins of 1, 3 and 4 it fails: for 6 it takes 4 + 1 + 1 (three coins) when 3 + 3 (two coins) exists. Now the best choice depends on what is left over, and that is when you need the table. Try 6 in the demo.

> **When to use it:** The problem asks for a count ("how many ways"), a best value ("fewest", "longest", "cheapest") or a yes/no ("is it possible"), the answer can be built from answers to smaller versions of the same problem, and those smaller versions repeat.

> **Watch out:** The usual bugs are a missing base case (the recursion never stops, or a cell reads past the edge of the table), and filling in the wrong order (a cell reads a neighbour that is still empty). When a DP answer is wrong, check those two before anything else.

## Cost Cheat Sheet

| Approach | Time | Extra space | Why |
| --- | --- | --- | --- |
| Plain recursion, `ways(n)` | exponential, about 1.6× per extra step | `O(n)` | Every call makes two more, and nothing is reused. The space is the chain of unfinished calls |
| Memoization (top-down) | `O(n)` | `O(n)` | Each of the `n` sub-questions is worked out once. The notebook and the call chain both hold up to `n` entries |
| Tabulation (bottom-up) | `O(n)` | `O(n)` | One loop over `n` cells, one addition per cell |
| Grid paths, tabulated | `O(rows · columns)` | `O(rows · columns)` | Each cell is filled once from two neighbours |

```deep-dive
title: Deep dive: top-down or bottom-up, and do you need the whole table?
Both give the same answers at the same Big O cost, so pick by convenience.

**Top-down** is the recursion you already wrote, plus a notebook. It only works out the sub-questions it actually reaches, which helps when most of the table is never needed. Its weakness is depth: `ways(100000)` makes a chain of 100,000 unfinished calls, and languages limit that. Python raises `RecursionError`, others overflow the stack. Python can also write the notebook for you: put `@functools.cache` above the function and repeated calls with the same argument are answered from a dictionary.

**Bottom-up** has no recursion, so no depth limit, and a plain loop is usually a little faster. You must work out the filling order yourself, and it fills every cell whether needed or not.

Bottom-up also shows when the table is bigger than it needs to be. `ways[i]` only ever reads the two cells before it, so you can keep two variables instead of an array: `O(1)` space. The grid only reads the row above and the current row, so one row is enough instead of the whole table. The time does not change, only the memory.
```

## What To Remember

- DP = the same sub-questions keep coming back, so answer each one once and reuse the answer.
- Memoization keeps the recursion and adds a notebook (top-down). Tabulation fills a table from the base cases with loops (bottom-up).
- The recipe: define the sub-question, write how it depends on smaller ones, set the base cases, choose the order.
- Cost = number of different sub-questions × work for one. For the staircase that is `O(n)` instead of exponential.
- No overlap, or a greedy rule that is provably right: you do not need DP.

## Practice Prompt

Now the staircase allows moves of 1, 2 **or 3** steps. Write the four parts of the recipe, then fill the table up to `n = 6`.

```answer
1. Sub-question: `ways[i]` is the number of ways to reach step `i`.
2. Dependence: the last move was 1, 2 or 3 steps, so `ways[i] = ways[i-1] + ways[i-2] + ways[i-3]`.
3. Base cases: `ways[0] = 1`, `ways[1] = 1`, `ways[2] = 2` (1+1 or 2). Three base cases, because the formula reaches three cells back.
4. Order: left to right.

Table: `[1, 1, 2, 4, 7, 13, 24]`. Check one: ways[5] = 7 + 4 + 2 = 13. There are 24 ways to climb 6 steps.
```

## Sources Checked

- [CP-Algorithms: Introduction to Dynamic Programming](https://cp-algorithms.com/dynamic_programming/intro-to-dp.html)
- [USACO Guide: Introduction to DP](https://usaco.guide/gold/intro-dp)
- [Python docs: functools.cache](https://docs.python.org/3/library/functools.html#functools.cache)
- [Shafaet's Planet: Dynamic Programming 1 (Fibonacci)](https://www.shafaetsplanet.com/?p=1022)
