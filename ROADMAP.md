# AlgoViz — Build Roadmap

One small, complete, tested feature per change. Checkboxes mark what is live.
Tick items off as they land.

## Week 1 — Sorting core
- [x] Project scaffold: landing page, dark theme, README, roadmap
- [x] Playback engine: frames, play / pause / step, speed + size controls
- [x] Bubble sort visualizer (+ synced pseudocode)
- [x] Selection sort visualizer
- [x] Insertion sort visualizer
- [x] Merge sort visualizer
- [x] Quick sort visualizer (pivot highlighting)
- [x] Heap sort visualizer
- [x] Sorting: "race mode" — two algorithms side by side
- [x] Custom array input (type your own numbers)
- [x] Sound-free step counter + best/average/worst case notes per algorithm

## Week 2 — Searching & linear structures
- [x] Linear search visualizer
- [x] Binary search visualizer (mid-pointer focus)
- [x] Stack visualizer (push / pop / peek animations)
- [x] Queue visualizer (enqueue / dequeue)
- [x] Linked list visualizer (nodes + pointer arrows, insert/delete)
- [x] Doubly linked list traversal animation

## Week 3 — Trees & hashing
- [x] BST: insert + search animations on a node canvas
- [x] BST traversals (inorder / preorder / postorder walk-through)
- [x] AVL rotations (LL, RR, LR, RL) step animations
- [x] Hash table: hash function + chaining collisions visualizer
- [x] Heap: min/max heap insert & extract with tree + array views

## Week 4 — Graphs, pathfinding & recursion
- [x] Graph canvas: BFS traversal animation
- [x] Graph canvas: DFS traversal animation
- [x] Dijkstra shortest path on a weighted grid
- [x] A* pathfinding with draggable walls
- [x] Tower of Hanoi animation
- [x] Recursion tree: Fibonacci call-stack visualizer

## Polish (ongoing)
- [x] GitHub Pages deployment + live demo link in README
- [x] Screenshots / GIFs in README
- [x] Mobile layout pass
- [x] Keyboard shortcuts (Space = play/pause, → = step, ← = restart, S = shuffle)
- [x] Complexity comparison table page
- [x] Shareable links — "Copy link" captures the current algorithm (+ race B) and the exact array on screen in the URL, so a link replays the same visualization; bad links load the default view — polish, added after the roadmap was complete
- [x] Array presets — Sorted / Reversed / Nearly sorted buttons next to Shuffle, so best / worst / almost-sorted behaviour is one click away; a preset is a custom array, so it is captured by share links — polish, added after the roadmap was complete
- [x] Shell Sort visualizer (halving gap sequence, insertion sort per gap, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Counting Sort visualizer (non-comparison sort: count frequencies, prefix sums, stable placement, write-back; O(n + k), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Radix Sort visualizer (LSD base-10, one stable counting-sort pass per digit, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Bucket Sort visualizer (equal-width value-range buckets, insertion sort per bucket, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Cocktail Shaker Sort visualizer (bidirectional bubble sort: forward pass locks the largest, backward pass locks the smallest, early exit, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Gnome Sort visualizer (single-index walk: step forward in order, swap + step back on an inversion, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Odd-Even Sort visualizer (alternating odd/even phases over disjoint pairs, early exit, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Comb Sort visualizer (bubble sort with a gap shrinking by 1.3, wide comparisons first, gap-1 bubble finish, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Pancake Sort visualizer (prefix-flip sorting: largest remaining value flipped to the front, then flipped into place, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Cycle Sort visualizer (rank-counting cycles, each element written at most once, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Strand Sort visualizer (increasing strands pulled from the tail and merged into the sorted prefix, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Stooge Sort visualizer (recursive overlapping two-thirds: compare the ends, sort first 2/3, last 2/3, first 2/3 again; O(n^2.71), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Tim Sort visualizer (natural runs, descending runs reversed, short runs extended to 8 by insertion sort, pairwise stable merges, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Pigeonhole Sort visualizer (one hole per value in [min, max], elements dropped in and read back in order, O(n + range), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Bitonic Sort visualizer (Batcher network: bitonic sequences merged by power-of-two compare-exchanges, any array length, O(n log² n), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Tree Sort visualizer (insert into a binary search tree, inorder traversal written back, duplicates go right, O(n log n) average / O(n²) on sorted input, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Flash Sort visualizer (~0.43n rank classes over [min, max], class counts + prefix sums, in-place cycle-leader permutation into each class region, insertion-sort finish; O(n) average on uniform data, O(n²) skewed, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Intro Sort visualizer (quicksort with median-of-three pivot, heapsort fallback past depth 2·floor(log2 n), insertion sort for runs of 16 or fewer; guaranteed O(n log n), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Library Sort visualizer (gapped insertion sort on a 2n shelf: binary-search the spot, shift neighbours toward the nearest gap, rebalance after 1, 2, 4, 8… insertions; expected O(n log n), O(n²) worst, stable, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] American Flag Sort visualizer (in-place MSD radix: each digit 0–9 owns a bucket of the range, values swap into their own bucket, buckets recurse on the next digit; O(d·n), not stable, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Bead Sort visualizer (gravity sort: each value is a row of beads, every column's beads drop to the bottom rows, rows read back in order; O(S) in the sum of values, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Play button state sync — the button flips back to "▶ Play" (with `aria-pressed`) when playback finishes on its own, when a rebuild reloads the frames, and when Step pauses a run, instead of staying on "⏸ Pause"; in race mode it stays on Pause until both players stop — polish, added after the roadmap was complete
- [x] Bingo Sort visualizer (selection sort that places every copy of the minimum in one sweep; O(n·m) in distinct values m, O(n) all-equal, O(n²) all-distinct, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Tournament Sort visualizer (knockout bracket over the array, champion swaps into the sorted prefix, only the champion's path to the root replays; O(n log n), O(n) bracket, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Dual-Pivot Quick Sort visualizer (two end pivots partition three ways in one scan, both pivots highlighted, equal pivots finish the middle in one pass; O(n log n) average, O(n²) sorted with end pivots, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Three-Way Quick Sort visualizer (Dutch national flag partition: < pivot / = pivot / > pivot in one scan, median-of-three pivot, duplicates finish together, O(n) all-equal, synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Binary Insertion Sort visualizer (upper-bound binary search for the insertion point, stable, comparisons O(n log n) while shifts stay O(n²), synced pseudocode + complexity row) — polish, added after the roadmap was complete
- [x] Double Selection Sort visualizer (one scan finds both the minimum and maximum of the unsorted middle, two swaps lock both ends per pass; O(n²) comparisons, O(n) swaps, synced pseudocode + complexity row) — polish, added after the roadmap was complete
