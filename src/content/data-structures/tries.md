# Tries (Prefix Trees)

A trie is a tree that stores words one letter per step, so words that start the same way share the start of their path. By the end of this lesson you will be able to say why finding a word costs the length of the word and not the number of words stored, what the "a word ends here" mark is for, why autocomplete is the job a trie does better than a hash table, and what it costs in memory.

> **Analogy:** The highway out of Dhaka. Buses to Chattogram and to Cox's Bazar drive the same road for hours and only split near the end. Nobody builds two separate roads for them. A trie stores `card` and `care` the same way: one shared road for `c`, `a`, `r`, then a fork.

The name comes from the middle of the word re**trie**val. It is usually said "try", so that it does not sound like "tree".

## The Problem

You keep a set of words, and you get two kinds of question:

1. Is `care` one of my words?
2. Which of my words start with `ca`?

A hash table (the Hash Tables lesson) answers the first one well. It cannot answer the second. Hashing scrambles a word into a bucket number, so `car` and `card` land in unrelated buckets, and the only way to find "everything starting with `ca`" is to look at every stored word. The contact search on your phone asks the second kind of question on every key you press.

## The Core Idea

Give each word a path of nodes from the root, one node per letter. Before creating a node, check whether the path already has one. Six words, `car`, `card`, `care`, `cat`, `do` and `dog`, give this trie:

```text
(root)
├── c
│   └── a
│       ├── r ●        car
│       │   ├── d ●    card
│       │   └── e ●    care
│       └── t ●        cat
└── d
    └── o ●            do
        └── g ●        dog
```

The six words have 19 letters between them, but the trie has only 9 nodes below the root. `car`, `card`, `care` and `cat` all walk through the same `c` and `a`. Each node stands for one prefix: the node reached by `c`, `a`, `r` **is** the prefix `car`. The `●` is the end-of-word mark, and it gets its own section below.

A node holds two things: links to its children, one per next letter, and that mark. The letters themselves live on the links.

```quiz
Q: A trie holds only `card` and `care`. How many nodes does it have, not counting the root?
- 2
  Why not: That counts words. A node is one letter-step on a path, and each of these words is four steps long.
* 5
- 8
  Why not: That is 4 + 4, every letter of both words. The first three letters, c, a and r, are the same for both, so those three nodes are built once and shared.
Why: c, a, r are shared (3 nodes), then the path forks into d and e (2 nodes). 3 + 2 = 5.
```

## Why Lookup Costs The Word's Length

To look for `care`, start at the root and read the word one letter at a time. Each letter is one question: "does this node have a link for that letter?"

```cells
values: c a r e
highlight: 0
note: At the root. Is there a 'c' link? Yes: step down. The whole 'd' branch (do, dog) is now out of the picture.
```

```cells
values: c a r e
done: 0
highlight: 1
note: At node "c". Is there an 'a' link? Yes: step down to "ca".
```

```cells
values: c a r e
done: 0 1
highlight: 2
note: At node "ca". Is there an 'r' link? Yes: step down to "car". The 't' branch (cat) is skipped.
```

```cells
values: c a r e
done: 0 1 2
highlight: 3
note: At node "car". Is there an 'e' link? Yes: step down to "care".
```

```cells
values: c a r e
done: 0 1 2 3
note: The letters are used up. The node "care" has an end mark, so the word is stored. Four letters, four steps.
```

Nothing in that walk depended on how many words the trie holds. Add a million more words and `care` still takes four steps, because each step follows one link and ignores every other branch. Write `L` for the length of the word: a lookup is `O(L)`.

Compare that with the Binary Search Trees lesson, where the cost was the height of the tree, and the height grew as values were added. A trie's depth is set by the longest word, not by the number of words.

```quiz
Q: A trie holds 1,000,000 words. You look up `care`, which is stored. How many links does the search follow?
* 4
- About 20
  Why not: That is log₂ of a million, the cost of a balanced binary search tree or a binary search. A trie does not halve the words; it follows one link per letter.
- Up to 1,000,000
  Why not: That would be checking the words one by one. The search never looks at another word, only at the links for c, a, r and e.
Why: One link per letter. `care` has 4 letters, so 4 links, whether the trie holds six words or a million.
```

A miss is often cheaper still. Looking for `cow` stops at the second letter: node `c` has no `o` link, so no stored word starts with `co`, and the search is over.

## The End-Of-Word Mark

Here is the classic trie bug. Insert only `card`. The nodes for `c`, `ca` and `car` now exist, because `card` needed them. Now search for `car`. Every link is there, and the walk reaches the node `car` without trouble. But nobody inserted `car`.

So "the path exists" cannot mean "the word is stored". Each node needs one extra bit, the **end mark**, that is switched on by insert at the last letter of a word, and only there. Search must finish by reading it.

Search for each word below, then switch on the bug and search for `car` again.

```widget
end-mark
```

With the marks, `car` and `d` are correctly refused: their nodes exist only because longer words pass through them. Without the marks, the trie cannot tell `car` from `card`, and it answers "yes" to every prefix of every word. Notice `do` as well: its mark sits in the middle of the path to `dog`. A word can end where another word keeps going.

```quiz
Q: A trie holds `card` and `care`. You insert `car`. How many new nodes are created?
* 0
- 1
  Why not: The end mark is not a node. It is a yes/no flag inside the node "car", which is already there.
- 3
  Why not: That counts the letters of `car`. The nodes for c, ca and car were all built earlier, by `card`.
Why: The walk c, a, r finds every node in place. Insert only switches on the end mark of the node "car".
```

> **Watch out:** Returning `true` as soon as the letters run out is the bug above. The last line of search is "return this node's end mark", not "return true". The mirror-image mistake is in delete: to remove `car`, switch its mark off and leave the nodes alone, because `card` and `care` still walk through them.

## Prefix Search: Where A Trie Wins

"Which words start with `ca`?" takes two moves. Walk down `c`, `a`, exactly like a lookup. Then every word below that node starts with `ca`, and no word anywhere else does. Collect them like this: look at the node, then go into each of its children and do the same thing there, keeping each node that has an end mark. The in-order walk in the Binary Search Trees lesson went through a tree branch by branch in the same way; this kind of walk is called depth-first.

Take the children in alphabetical order and the results come out sorted for free: `car`, `card`, `care`, `cat`.

> **Key idea:** In a trie, a prefix is a place. All the words that share a prefix sit together under one node, so finding them never touches a word that does not match.

```quiz
Q: The trie holds car, card, care, cat, do and dog. How many words does a prefix search for `ca` return?
- 3
  Why not: That leaves out `car`. Its node has children, but it also has an end mark, so it is a stored word and it starts with "ca".
* 4
- 6
  Why not: That is every word in the trie. `do` and `dog` hang under the 'd' link at the root, a branch the search never enters.
Why: Under the node "ca" there are four end marks: car, card, care and cat.
```

The cost is `O(L)` to walk the prefix, plus the size of the branch below it. A hash table has to test all `n` words every time.

## Try It

Insert words and step through each walk. Search for `ca`, then insert `ca` and search again: only the mark changed. Try "Starts with" on `c`, `ca` and `d`, and watch how much of the trie each one leaves untouched.

```demo
```

## The Price Is Memory

A node has to hold a link for each letter that might come next. The simplest design gives every node an array of 26 slots, one for each of `a` to `z`. On a 64-bit machine a link is 8 bytes, so that is 26 × 8 = 208 bytes for a node that stands for a single letter, and most of the 26 slots are empty.

The other design keeps a small hash map in each node, holding only the links that exist. It wastes less, but each step is now a hash lookup instead of an array index.

For Bangla the 26-slot array does not work at all. `কর`, `করা` and `করিম` share the path `ক`, `র` just as `car` and `card` share theirs, but Bangla has far more than 26 symbols, and each one is a separate Unicode character (the `ি` in `করিম` is a step of its own). A map in each node, keyed by character, handles that without change.

Sharing helps only when words really do share prefixes. If they do not, a trie has one node per letter of every word, and each node is far bigger than the letter it stands for.

## When Something Else Is Better

- **Only "is this word stored?"** Use a hash set. Hashing a word also reads its `L` characters, so the speed is in the same class, and the memory is much smaller.
- **A fixed list that never changes.** Sort it once and keep it in an array. Binary search finds the first word starting with `ca`, and the rest sit right after it. It is compact and needs no pointers.

> **When to use it:** Many words, and questions about how they start: autocomplete, "does any word start with this?", spell checkers, word games, and matching the longest known prefix (how a router picks a route for an IP address).

## Cost Cheat Sheet

`L` is the length of the word or prefix, `n` the number of stored words.

| Operation | Trie | Hash set | Sorted array | Why |
| --- | --- | --- | --- | --- |
| Is this word stored? | `O(L)` | `O(L)` average | `O(L log n)` | Trie: one link per letter. Hash: read `L` characters to hash. Array: `log n` comparisons of up to `L` characters each |
| Insert a word | `O(L)` | `O(L)` average | `O(n)` | The array has to shift later words to make room |
| All words with a prefix | `O(L)` + the branch below | `O(n · L)` | `O(L log n)` + the matches | Trie and array keep matches together; a hash set must test every word |
| Memory | a node per distinct prefix, each with links | the words | the words | Links cost far more than letters |

```deep-dive
title: Deep dive: long chains, and the radix tree
Insert the single word `banana` into an empty trie and you get six nodes in a row. Five of them have exactly one child and make no decision at all: there is only one way to go.

A **radix tree** (also called a compressed trie) removes that waste. Every node that is an only child is merged into its parent (unless a word ends at the parent), so a link can carry a run of letters instead of one. `banana` becomes one link labelled `banana`. Add `band` and the link splits at the point where the words part: `ban`, then `ana` and `d`.

The steps of a search stay the same idea: follow the link that matches, then check the end mark. What changes is the number of nodes, which now grows with the number of words and forks instead of the number of letters. Routers store IP address prefixes in compressed tries of this kind.
```

> **Interview tip:** If the question mentions prefixes, autocomplete or "starts with", say trie. Describe a node as "a map from letter to child, plus an is-end flag", and say out loud that search returns the flag, not `true`.

## What To Remember

- One node per distinct prefix. Words that share a prefix share those nodes.
- Insert and lookup cost `O(L)`, the length of the word, however many words are stored.
- Reaching the end of a path proves only that a prefix exists. The end mark says whether the word was stored.
- A prefix is a place in the trie: everything under that node matches, and nothing else does.
- The price is memory. For plain "is it stored?" a hash set is the better tool.

## Practice Prompt

Insert `to`, `tea`, `ten` and `team` into an empty trie, in that order. How many nodes are there below the root? Which nodes carry an end mark? What does a search for `te` return, and what does a prefix search for `te` return?

```answer
Nodes: t, to, te, tea, ten, team. That is 6, for 12 letters of input. `to` builds t and o. `tea` reuses t and adds e and a. `ten` reuses t and e and adds n. `team` reuses t, e and a and adds m.

End marks: to, tea, ten, team. The nodes t and te have none.

A search for `te` returns false. The path t, e exists, but the node "te" has no end mark: it is there only because tea, ten and team pass through it.

A prefix search for `te` walks to that same node and collects the end marks below it, children in alphabetical order: tea, team, ten.
```

## Sources Checked

- [Algorithms, 4th Edition: 5.2 Tries](https://algs4.cs.princeton.edu/52trie/)
- [Wikipedia: Trie](https://en.wikipedia.org/wiki/Trie)
- [Wikipedia: Radix tree](https://en.wikipedia.org/wiki/Radix_tree)
- [Shafaet's Planet: ট্রাই (প্রিফিক্স ট্রি)](https://www.shafaetsplanet.com/?p=1679)
