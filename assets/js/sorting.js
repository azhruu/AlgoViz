/* Sorting algorithms — each returns { frames, complexity, pseudocode }.
   Frames are snapshots so playback is deterministic and step-able. */
"use strict";

function baseFrame(arr, extra) {
  return Object.assign(
    { arr: arr.slice(), compare: null, swap: null, pivot: null, done: [], line: 0, comparisons: 0, swaps: 0 },
    extra || {}
  );
}

function bubbleSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, i + 1], done: done.slice(), line: 2, comparisons, swaps }));
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swaps++;
        swapped = true;
        frames.push(baseFrame(a, { swap: [i, i + 1], done: done.slice(), line: 3, comparisons, swaps }));
      }
    }
    done.push(end);
    // A whole pass with no swap means the rest is already sorted.
    if (!swapped) {
      for (let i = 0; i < end; i++) done.push(i);
      break;
    }
  }
  done.push(0);
  frames.push(baseFrame(a, { done: done.slice(), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n²)", cases: {
    best: "O(n) — one pass, no swaps (early exit)",
    average: "O(n²)",
    worst: "O(n²) — reverse-sorted input",
    note: "Adaptive: nearly-sorted input finishes in a single pass; swaps are at most O(n²).",
  }, pseudocode:
`for end = n-1 … 1
  for i = 0 … end-1
    if a[i] > a[i+1]        ← compare
      swap a[i], a[i+1]     ← swap
  last element is locked in place
  no swap in a whole pass → stop early (already sorted)` };
}

function selectionSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [min, j], done: done.slice(), line: 3, comparisons, swaps }));
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      swaps++;
      frames.push(baseFrame(a, { swap: [i, min], done: done.slice(), line: 5, comparisons, swaps }));
    }
    done.push(i);
  }
  done.push(a.length - 1);
  frames.push(baseFrame(a, { done: done.slice(), line: 6, comparisons, swaps }));
  return { frames, complexity: "O(n²)", cases: {
    best: "O(n²) — the whole unsorted part is scanned every pass",
    average: "O(n²)",
    worst: "O(n²)",
    note: "Input order never helps, but it swaps at most once per pass (O(n) swaps total).",
  }, pseudocode:
`for i = 0 … n-2
  min = i
  for j = i+1 … n-1
    if a[j] < a[min]  →  min = j   ← scan for minimum
  swap a[i], a[min]                ← one swap per pass` };
}

function insertionSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [j, j + 1], done: done.slice(), line: 3, comparisons, swaps }));
      if (a[j] <= key) break;
      a[j + 1] = a[j];
      swaps++;
      frames.push(baseFrame(a, { swap: [j, j + 1], done: done.slice(), line: 4, comparisons, swaps }));
      j--;
    }
    a[j + 1] = key;
    frames.push(baseFrame(a, { done: done.slice(), line: 5, comparisons, swaps }));
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 6, comparisons, swaps }));
  return { frames, complexity: "O(n²)", cases: {
    best: "O(n) — already sorted, one comparison per element",
    average: "O(n²)",
    worst: "O(n²) — reverse-sorted input",
    note: "Adaptive and stable: excellent for nearly-sorted data, poor for shuffled input.",
  }, pseudocode:
`for i = 1 … n-1
  key = a[i]
  j = i - 1
  while j ≥ 0 and a[j] > key     ← shift bigger elements right
    a[j+1] = a[j];  j--
  a[j+1] = key                   ← insert key into the gap` };
}

function mergeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // swaps counts merged writes back into the array
  frames.push(baseFrame(a, {}));
  function merge(lo, mid, hi) {
    const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [lo + i, mid + 1 + j], line: 4, comparisons, swaps }));
      if (left[i] <= right[j]) { a[k] = left[i]; i++; }
      else { a[k] = right[j]; j++; }
      swaps++;
      frames.push(baseFrame(a, { swap: [k], line: 4, comparisons, swaps }));
      k++;
    }
    while (i < left.length) {
      a[k] = left[i]; i++;
      swaps++;
      frames.push(baseFrame(a, { swap: [k], line: 4, comparisons, swaps }));
      k++;
    }
    while (j < right.length) {
      a[k] = right[j]; j++;
      swaps++;
      frames.push(baseFrame(a, { swap: [k], line: 4, comparisons, swaps }));
      k++;
    }
  }
  function sort(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid + 1, hi);
    merge(lo, mid, hi);
  }
  sort(0, a.length - 1);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    note: "Always the same cost whatever the input; stable, but needs O(n) extra space for the merge.",
  }, pseudocode:
`mergeSort(a, lo, hi)
  if lo >= hi: return
  mid = (lo + hi) / 2
  mergeSort(a, lo, mid); mergeSort(a, mid+1, hi)
  merge the two sorted halves     ← compare heads, write smaller
array fully sorted` };
}

function quickSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  function partition(lo, hi) {
    const pivot = a[hi];
    frames.push(baseFrame(a, { pivot: [hi], done: done.slice(), line: 5, comparisons, swaps }));
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [j], pivot: [hi], done: done.slice(), line: 7, comparisons, swaps }));
      if (a[j] < pivot) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          swaps++;
          frames.push(baseFrame(a, { swap: [i, j], pivot: [hi], done: done.slice(), line: 8, comparisons, swaps }));
        }
      }
    }
    if (i + 1 !== hi) {
      [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
      swaps++;
    }
    frames.push(baseFrame(a, { swap: [i + 1, hi], pivot: [i + 1], done: done.slice(), line: 9, comparisons, swaps }));
    return i + 1;
  }
  function sort(lo, hi) {
    if (lo >= hi) return;
    const p = partition(lo, hi);
    done.push(p);
    frames.push(baseFrame(a, { done: done.slice(), line: 2, comparisons, swaps }));
    sort(lo, p - 1);
    sort(p + 1, hi);
  }
  sort(0, a.length - 1);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 10, comparisons, swaps }));
  return { frames, complexity: "O(n log n) avg", cases: {
    best: "O(n log n) — pivot splits the array evenly",
    average: "O(n log n)",
    worst: "O(n²) — already-sorted input (pivot is the last element)",
    note: "Fast in practice, but pivot choice matters: sorted input is its worst case with a last-element pivot.",
  }, pseudocode:
`quickSort(a, lo, hi)
  if lo < hi
    p = partition(a, lo, hi)   ← pivot = a[hi]
    quickSort(a, lo, p-1); quickSort(a, p+1, hi)
partition(a, lo, hi)
  pivot = a[hi]; i = lo-1
  for j = lo … hi-1
    if a[j] < pivot
      i++; swap a[i], a[j]
  swap a[i+1], a[hi]; return i+1
array fully sorted` };
}

function heapSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Sift the element at i down until the heap property holds in a[0..end).
  // line 1 = build-heap phase, line 4 = extraction phase.
  function siftDown(i, end, line) {
    while (true) {
      const left = 2 * i + 1, right = left + 1;
      let largest = i;
      if (left < end) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [largest, left], done: done.slice(), line, comparisons, swaps }));
        if (a[left] > a[largest]) largest = left;
      }
      if (right < end) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [largest, right], done: done.slice(), line, comparisons, swaps }));
        if (a[right] > a[largest]) largest = right;
      }
      if (largest === i) break;
      [a[i], a[largest]] = [a[largest], a[i]];
      swaps++;
      frames.push(baseFrame(a, { swap: [i, largest], done: done.slice(), line, comparisons, swaps }));
      i = largest;
    }
  }
  // Build a max-heap: heapify every parent, bottom-up.
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) siftDown(i, a.length, 1);
  // Repeatedly move the root (the max) to the end and restore the heap.
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    swaps++;
    frames.push(baseFrame(a, { swap: [0, end], done: done.slice(), line: 3, comparisons, swaps }));
    done.push(end);
    siftDown(0, end, 4);
  }
  if (a.length) done.push(0);
  frames.push(baseFrame(a, { done: done.slice(), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    note: "Guaranteed O(n log n) in place with O(1) extra space; not stable, and usually slower than quick sort in practice.",
  }, pseudocode:
`buildMaxHeap(a)                  ← heapify every parent, bottom-up
  siftDown(a, i, n)              ← largest child bubbles up
for end = n-1 … 1
  swap a[0], a[end]              ← root is the max, lock it in place
  siftDown(a, 0, end)            ← restore the heap
array fully sorted` };
}

function shellSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Halving gap sequence: insertion-sort each gap-spaced subsequence,
  // so far-apart elements move into place early and the final gap-1
  // pass (plain insertion sort) runs on a nearly sorted array.
  for (let gap = Math.floor(a.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    frames.push(baseFrame(a, { line: 2, comparisons, swaps }));
    for (let i = gap; i < a.length; i++) {
      const temp = a[i];
      let j = i;
      while (j >= gap) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [j - gap, j], line: 5, comparisons, swaps }));
        if (a[j - gap] <= temp) break;
        a[j] = a[j - gap];
        swaps++;
        frames.push(baseFrame(a, { swap: [j - gap, j], line: 6, comparisons, swaps }));
        j -= gap;
      }
      if (j !== i) {
        a[j] = temp;
        frames.push(baseFrame(a, { swap: [j], line: 7, comparisons, swaps }));
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 9, comparisons, swaps }));
  return { frames, complexity: "O(n log n) – O(n²)", cases: {
    best: "O(n log n) — already sorted, one comparison per element per gap",
    average: "O(n^1.5) — the gap sequence decides the exact bound",
    worst: "O(n²) — the halving gap sequence",
    note: "Insertion sort with a shrinking gap: far-apart elements move into place early, so the final gap-1 pass is nearly sorted; not stable.",
  }, pseudocode:
`gap = n / 2
while gap > 0
  for i = gap … n-1
    temp = a[i]; j = i
    while j ≥ gap and a[j-gap] > temp   ← compare
      a[j] = a[j-gap]; j -= gap         ← shift
    a[j] = temp                        ← insert
  gap = gap / 2
array fully sorted` };
}

function countingSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // no comparisons: it counts values, never compares them
  frames.push(baseFrame(a, {}));
  // Counting sort only works on non-negative integers, which is what
  // the app generates (random 5..99, custom 0..999); k is the value range.
  const max = a.length ? Math.max.apply(null, a) : 0;
  const count = new Array(max + 1).fill(0);
  // 1. Count how often each value occurs.
  for (let i = 0; i < a.length; i++) {
    count[a[i]]++;
    frames.push(baseFrame(a, { compare: [i], line: 1, comparisons, swaps }));
  }
  // 2. Prefix sums: count[v] becomes the end position of value v.
  for (let v = 1; v <= max; v++) count[v] += count[v - 1];
  frames.push(baseFrame(a, { line: 2, comparisons, swaps }));
  // 3. Stable placement: walk the input right to left, so equal values
  //    keep their original order, and drop each one into its slot.
  const out = new Array(a.length);
  for (let i = a.length - 1; i >= 0; i--) out[--count[a[i]]] = a[i];
  frames.push(baseFrame(a, { line: 3, comparisons, swaps }));
  // 4. Copy the sorted output back, one bar at a time; each position
  //    written is final.
  const done = [];
  for (let k = 0; k < a.length; k++) {
    a[k] = out[k];
    swaps++;
    done.push(k);
    frames.push(baseFrame(a, { swap: [k], done: done.slice(), line: 4, comparisons, swaps }));
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n + k)", cases: {
    best: "O(n + k) — k is the value range, so it is linear when the range is small",
    average: "O(n + k)",
    worst: "O(n + k) — a huge value range (k >> n) makes the count array dominate",
    note: "Not a comparison sort: it counts how often each value occurs, so it needs non-negative integers and O(n + k) extra space; stable, and linear when the value range is small.",
  }, pseudocode:
`count[value]++ for each element  ← counting pass
prefix sums over count            ← end position of each value
place each element, right to left ← stable: equal values keep order
copy the sorted output back       ← one bar at a time, each final
array fully sorted` };
}

function radixSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // no comparisons: it sorts digits, never compares values
  frames.push(baseFrame(a, {}));
  // Radix sort only works on non-negative integers, which is what
  // the app generates (random 5..99, custom 0..999). One stable
  // counting-sort pass per decimal digit, least significant first.
  const max = a.length ? Math.max.apply(null, a) : 0;
  const passes = max > 0 ? String(max).length : 0;
  for (let exp = 1, pass = 0; pass < passes; exp *= 10, pass++) {
    frames.push(baseFrame(a, { line: 1, comparisons, swaps }));
    // 1. Count how often each digit (0..9) occurs at this place.
    const count = new Array(10).fill(0);
    for (let i = 0; i < a.length; i++) {
      count[Math.floor(a[i] / exp) % 10]++;
      frames.push(baseFrame(a, { compare: [i], line: 2, comparisons, swaps }));
    }
    // 2. Prefix sums: count[d] becomes the end position of digit d.
    for (let d = 1; d < 10; d++) count[d] += count[d - 1];
    frames.push(baseFrame(a, { line: 3, comparisons, swaps }));
    // 3. Stable placement: walk the input right to left, so equal
    //    digits keep their original order, and drop each one into its slot.
    const out = new Array(a.length);
    for (let i = a.length - 1; i >= 0; i--) out[--count[Math.floor(a[i] / exp) % 10]] = a[i];
    frames.push(baseFrame(a, { line: 4, comparisons, swaps }));
    // 4. Copy the digit-sorted output back, one bar at a time.
    for (let k = 0; k < a.length; k++) {
      a[k] = out[k];
      swaps++;
      frames.push(baseFrame(a, { swap: [k], line: 5, comparisons, swaps }));
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 6, comparisons, swaps }));
  return { frames, complexity: "O(d·(n + k))", cases: {
    best: "O(d·(n + k)) — d is the digit count, k = 10 here, so it is linear in the number of digits",
    average: "O(d·(n + k))",
    worst: "O(d·(n + k)) — long numbers (many digits) add a pass per digit",
    note: "Not a comparison sort: it sorts digit by digit with a stable counting sort per digit, so it needs non-negative integers and O(n + k) extra space; stable, and linear when numbers have few digits.",
  }, pseudocode:
`for exp = 1, 10, 100 … while max / exp > 0   ← one digit place per pass
  count digit (a[i] / exp) % 10 for each element  ← counting pass
  prefix sums over count                          ← end position of each digit
  place each element, right to left               ← stable: equal digits keep order
  copy the digit-sorted output back               ← one bar at a time
array fully sorted` };
}

function bucketSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // swaps counts write-back writes
  frames.push(baseFrame(a, {}));
  // Split the value range into k equal-width buckets (k ~ sqrt(n), so a
  // typical bucket stays small), sort each bucket on its own, then read
  // the buckets back in order. Works best when values spread evenly.
  const max = a.length ? Math.max.apply(null, a) : 0;
  const k = Math.max(1, Math.floor(Math.sqrt(a.length)));
  const width = Math.floor(max / k) + 1;
  const buckets = Array.from({ length: k }, () => []);
  frames.push(baseFrame(a, { line: 0, comparisons, swaps }));
  // 1. Distribute: each value lands in the bucket for its value range.
  for (let i = 0; i < a.length; i++) {
    buckets[Math.min(k - 1, Math.floor(a[i] / width))].push(a[i]);
    frames.push(baseFrame(a, { compare: [i], line: 1, comparisons, swaps }));
  }
  // 2. Sort each bucket with insertion sort (stable, and buckets are
  //    small, so its O(m^2) cost per bucket stays cheap).
  for (const bucket of buckets) {
    for (let i = 1; i < bucket.length; i++) {
      const key = bucket[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons++;
        if (bucket[j] <= key) break;
        bucket[j + 1] = bucket[j];
        j--;
      }
      bucket[j + 1] = key;
    }
    if (bucket.length > 1) frames.push(baseFrame(a, { line: 2, comparisons, swaps }));
  }
  // 3. Copy the buckets back in order, one bar at a time; every
  //    position written is final.
  const done = [];
  let pos = 0;
  for (const bucket of buckets) {
    for (const value of bucket) {
      a[pos] = value;
      swaps++;
      done.push(pos);
      frames.push(baseFrame(a, { swap: [pos], done: done.slice(), line: 3, comparisons, swaps }));
      pos++;
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n + k) avg", cases: {
    best: "O(n + k) — values spread evenly, so each bucket holds about one element",
    average: "O(n + k) — k buckets, each sorted on its own",
    worst: "O(n\u00b2) — every value lands in one bucket and insertion sort does all the work",
    note: "Distribution sort: it needs values spread over a known range and O(n + k) extra space; stable here because the bucket sort is insertion sort, and linear when the input is roughly uniform.",
  }, pseudocode:
`buckets = k empty lists            \u2190 k \u2248 \u221an, equal-width value ranges
for each x: buckets[x / width].push(x)  \u2190 distribute by value range
sort each bucket (insertion sort)  \u2190 small buckets, so this stays cheap
copy the buckets back in order     \u2190 one bar at a time, each final
array fully sorted` };
}

function cocktailSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Bubble sort in both directions: a forward pass locks the largest
  // remaining value at the right end, a backward pass locks the
  // smallest at the left, so small values ("turtles") no longer crawl
  // one step per pass. A pass with no swap ends early.
  let start = 0, end = a.length - 1;
  while (start < end) {
    let swapped = false;
    for (let i = start; i < end; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, i + 1], done: done.slice(), line: 1, comparisons, swaps }));
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swaps++; swapped = true;
        frames.push(baseFrame(a, { swap: [i, i + 1], done: done.slice(), line: 2, comparisons, swaps }));
      }
    }
    done.push(end--);
    if (!swapped) break;
    swapped = false;
    for (let i = end; i > start; i--) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i - 1, i], done: done.slice(), line: 3, comparisons, swaps }));
      if (a[i - 1] > a[i]) {
        [a[i - 1], a[i]] = [a[i], a[i - 1]];
        swaps++; swapped = true;
        frames.push(baseFrame(a, { swap: [i - 1, i], done: done.slice(), line: 4, comparisons, swaps }));
      }
    }
    done.push(start++);
    if (!swapped) break;
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n) \u2014 one forward pass, no swaps (early exit)",
    average: "O(n\u00b2)",
    worst: "O(n\u00b2) \u2014 reverse-sorted input",
    note: "Bidirectional bubble sort: alternating passes lock both ends each round, so small values near the right move home fast; stable and adaptive, but still quadratic.",
  }, pseudocode:
`while start < end
  forward pass: bubble the largest value to end   \u2190 compare + swap
  end--  (largest remaining value locked in place)
  backward pass: bubble the smallest value to start
  start++  (smallest remaining value locked in place)
  no swap in a whole pass \u2192 stop early (already sorted)` };
}

function gnomeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // One index walks the array like a garden gnome sorting flower pots:
  // step forward while the pair behind is in order; on an inversion,
  // swap and step back to re-check. No nested loops, just backtracking.
  let i = 0;
  while (i < a.length) {
    if (i === 0) { i++; continue; }
    comparisons++;
    frames.push(baseFrame(a, { compare: [i - 1, i], line: 1, comparisons, swaps }));
    if (a[i - 1] <= a[i]) {
      i++;
      frames.push(baseFrame(a, { compare: [i - 1], line: 2, comparisons, swaps }));
    } else {
      [a[i - 1], a[i]] = [a[i], a[i - 1]];
      swaps++;
      frames.push(baseFrame(a, { swap: [i - 1, i], line: 3, comparisons, swaps }));
      i--;
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, j) => j), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n) \u2014 already sorted, one forward walk with no swaps",
    average: "O(n\u00b2)",
    worst: "O(n\u00b2) \u2014 reverse-sorted input backtracks after every swap",
    note: "Insertion sort with a single index: it steps forward while pairs are in order and swaps + steps back on an inversion; stable, adaptive and O(1) space, but still quadratic.",
  }, pseudocode:
`i = 0
while i < n: compare a[i - 1] and a[i]   \u2190 the pair behind the gnome
  in order  \u2192 i++ (step forward)
  inverted  \u2192 swap them, i-- (step back and re-check)
array fully sorted` };
}

function oddEvenSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Brick sort: alternate odd and even phases. Each phase compares
  // disjoint neighbouring pairs, so every pair in a phase could be
  // compared (and swapped) in parallel -- the idea behind parallel
  // sorting networks. Stop when a full odd+even round swaps nothing.
  let sorted = false;
  while (!sorted) {
    sorted = true;
    for (let phase = 0; phase < 2; phase++) {
      for (let i = phase; i + 1 < a.length; i += 2) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [i, i + 1], line: phase + 1, comparisons, swaps }));
        if (a[i] > a[i + 1]) {
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          swaps++; sorted = false;
          frames.push(baseFrame(a, { swap: [i, i + 1], line: 3, comparisons, swaps }));
        }
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n) \u2014 one odd + even round, no swaps (early exit)",
    average: "O(n\u00b2)",
    worst: "O(n\u00b2) \u2014 reverse-sorted input needs about n rounds",
    note: "Alternating odd/even phases compare disjoint pairs, so each phase is parallel-friendly (the basis of sorting networks); stable and adaptive, but still quadratic sequentially.",
  }, pseudocode:
`repeat until a full round swaps nothing
  odd phase:  compare pairs (1,2), (3,4), \u2026  \u2190 disjoint pairs
  even phase: compare pairs (0,1), (2,3), \u2026  \u2190 disjoint pairs
  swap any inverted pair
array fully sorted` };
}

function combSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Bubble sort with a wide comb: compare elements a whole gap apart
  // first, so small values near the right ("turtles") jump home in a
  // few swaps instead of crawling one step per pass. The gap shrinks
  // by 1.3 each pass; once it reaches 1 this is plain bubble sort,
  // and a clean gap-1 pass proves the array is sorted.
  let gap = a.length, sorted = false;
  while (gap > 1 || !sorted) {
    gap = Math.max(1, Math.floor(gap / 1.3));
    sorted = true;
    frames.push(baseFrame(a, { line: 1, comparisons, swaps }));
    for (let i = 0; i + gap < a.length; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, i + gap], line: 2, comparisons, swaps }));
      if (a[i] > a[i + gap]) {
        [a[i], a[i + gap]] = [a[i + gap], a[i]];
        swaps++; sorted = false;
        frames.push(baseFrame(a, { swap: [i, i + gap], line: 3, comparisons, swaps }));
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n log n) \u2014 the gap still shrinks through every pass, even when sorted",
    average: "O(n\u00b2) \u2014 in practice far fewer comparisons than bubble sort",
    worst: "O(n\u00b2) \u2014 still quadratic in the worst case",
    note: "Bubble sort with a shrinking gap (divide by 1.3 each pass): wide comparisons move small values home fast, then a gap-1 bubble finish proves it sorted; not stable.",
  }, pseudocode:
`gap = n, sorted = false
while gap > 1 or not sorted: gap = max(1, floor(gap / 1.3))  \u2190 shrink the comb
  for i in 0..n-gap-1: compare a[i] and a[i + gap]  \u2190 the comb's teeth
    inverted \u2192 swap them, sorted = false
gap = 1 and a clean pass \u2192 array fully sorted` };
}

function pancakeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Only one move is allowed: flip a prefix of the array (reverse it),
  // like sliding a spatula under a stack of pancakes. Each round finds
  // the largest value still unsorted, flips it to the front, then flips
  // the whole unsorted prefix so it lands in its final slot. The swaps
  // counter counts flips -- each flip reverses a whole prefix at once.
  const flip = (end, line) => {
    for (let i = 0, j = end; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
    swaps++;
    frames.push(baseFrame(a, { swap: [0, end], done: done.slice(), line, comparisons, swaps }));
  };
  for (let size = a.length; size > 1; size--) {
    let max = 0;
    for (let j = 1; j < size; j++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [max, j], done: done.slice(), line: 1, comparisons, swaps }));
      if (a[j] > a[max]) max = j;
    }
    if (max !== size - 1) {
      if (max !== 0) flip(max, 2);
      flip(size - 1, 3);
    }
    done.push(size - 1);
  }
  done.push(0);
  frames.push(baseFrame(a, { done: done.slice(), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n\u00b2) \u2014 even sorted input is scanned for each maximum (but needs no flips)",
    average: "O(n\u00b2) \u2014 at most two flips per element placed",
    worst: "O(n\u00b2)",
    note: "Sorts using only prefix reversals (flips): bring the largest remaining value to the front, then flip it into place. At most 2n flips, O(1) space, not stable; the counter counts flips.",
  }, pseudocode:
`for size = n \u2026 2
  find the largest value in a[0..size-1]   \u2190 scan
  flip its prefix \u2192 largest value is now at the front
  flip a[0..size-1] \u2192 largest value locked in place
array fully sorted` };
}

function cycleSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  const markDone = (i) => { if (!done.includes(i)) done.push(i); };
  frames.push(baseFrame(a, {}));
  // Every element belongs to a cycle of positions. Count how many
  // smaller values sit after the cycle start -- that rank is exactly
  // where the held value belongs. Swap it home, pick up the displaced
  // value, and repeat until the cycle closes. Each value is written
  // at most once, the fewest writes of any sorting algorithm here;
  // the swaps counter counts those placements.
  for (let start = 0; start < a.length - 1; start++) {
    let pos = start;
    for (let i = start + 1; i < a.length; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [start, i], done: done.slice(), line: 1, comparisons, swaps }));
      if (a[i] < a[start]) pos++;
    }
    if (pos === start) { markDone(start); continue; }
    while (pos < a.length && a[pos] === a[start]) pos++;
    while (pos !== start) {
      [a[start], a[pos]] = [a[pos], a[start]];
      swaps++;
      markDone(pos);
      frames.push(baseFrame(a, { swap: [start, pos], done: done.slice(), line: 3, comparisons, swaps }));
      pos = start;
      for (let i = start + 1; i < a.length; i++) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [start, i], done: done.slice(), line: 1, comparisons, swaps }));
        if (a[i] < a[start]) pos++;
      }
      while (pos < a.length && pos !== start && a[pos] === a[start]) pos++;
    }
    markDone(start);
  }
  if (a.length) markDone(a.length - 1);
  frames.push(baseFrame(a, { done: done.slice(), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n\u00b2) \u2014 ranks are still counted even when sorted (but nothing is written)",
    average: "O(n\u00b2) \u2014 quadratic comparisons, at most n writes",
    worst: "O(n\u00b2)",
    note: "Follows cycles of positions: a value's rank among the rest is its final home, so each element is written at most once \u2014 the fewest writes possible. O(1) space, not stable; the counter counts placements.",
  }, pseudocode:
`for start = 0 \u2026 n-2: item = a[start]
  pos = start + count of smaller values after start   \u2190 its rank
  pos == start \u2192 item already home, move to the next cycle
  swap item into a[pos]; the displaced value becomes the new item
repeat until the cycle closes \u2192 array fully sorted` };
}

function strandSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Pull an increasing subsequence (a "strand") out of the unsorted
  // tail, then merge it into the sorted prefix. The first strand is
  // already the sorted prefix; every later strand merges in like the
  // merge step of merge sort. Sorted input is a single strand, so it
  // finishes in one scan; reversed input yields one-element strands.
  // The swaps counter counts elements written back during merges.
  let sortedLen = 0;
  while (sortedLen < a.length) {
    const strand = [a[sortedLen]];
    const rest = [];
    for (let i = sortedLen + 1; i < a.length; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [sortedLen + strand.length - 1, i], done: Array.from({length: sortedLen}, (_, k) => k), line: 1, comparisons, swaps }));
      if (a[i] >= strand[strand.length - 1]) strand.push(a[i]);
      else rest.push(a[i]);
    }
    const merged = [];
    let i = 0, j = 0;
    while (i < sortedLen && j < strand.length) {
      comparisons++;
      if (a[i] <= strand[j]) merged.push(a[i++]);
      else merged.push(strand[j++]);
    }
    while (i < sortedLen) merged.push(a[i++]);
    while (j < strand.length) merged.push(strand[j++]);
    swaps += merged.length;
    for (let k = 0; k < merged.length; k++) a[k] = merged[k];
    for (let k = 0; k < rest.length; k++) a[merged.length + k] = rest[k];
    sortedLen = merged.length;
    frames.push(baseFrame(a, { done: Array.from({length: sortedLen}, (_, k) => k), line: 2, comparisons, swaps }));
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 3, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n) \u2014 sorted input is one strand, taken in a single scan",
    average: "O(n\u00b2) \u2014 each strand merge rescans what is left",
    worst: "O(n\u00b2) \u2014 reversed input gives one-element strands",
    note: "Repeatedly pulls an increasing subsequence (a strand) from the unsorted tail and merges it into the sorted prefix. Stable, O(n) extra space in this version; the counter counts elements written during merges.",
  }, pseudocode:
`while unsorted tail remains:
  strand = increasing subsequence pulled from the tail  \u2190 scan
  merge strand into the sorted prefix, like merge sort
array fully sorted` };
}

function stoogeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Compare the two ends of the range, then recursively sort the first
  // two-thirds, the last two-thirds, and the first two-thirds again.
  // The overlap is what makes it correct — and notoriously slow: three
  // recursive calls on 2n/3 elements give O(n^log1.5(3)) = O(n^2.71),
  // worse than bubble sort, with no early exit even on sorted input.
  function sort(lo, hi) {
    if (lo >= hi) return;
    comparisons++;
    frames.push(baseFrame(a, { compare: [lo, hi], line: 1, comparisons, swaps }));
    if (a[lo] > a[hi]) {
      [a[lo], a[hi]] = [a[hi], a[lo]];
      swaps++;
      frames.push(baseFrame(a, { swap: [lo, hi], line: 1, comparisons, swaps }));
    }
    if (hi - lo + 1 > 2) {
      const t = Math.floor((hi - lo + 1) / 3);
      sort(lo, hi - t);
      sort(lo + t, hi);
      sort(lo, hi - t);
    }
  }
  sort(0, a.length - 1);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 7, comparisons, swaps }));
  return { frames, complexity: "O(n^2.71)", cases: {
    best: "O(n^2.71) \u2014 the recursion runs in full even on sorted input",
    average: "O(n^2.71) \u2014 three calls on two-thirds of the range each time",
    worst: "O(n^2.71) \u2014 slower than bubble sort; a cautionary tale, not a tool",
    note: "Swaps the ends into order, then sorts the first two-thirds, the last two-thirds, and the first two-thirds again. The overlapping thirds guarantee correctness at O(n^log1.5(3)) \u2248 O(n^2.71). O(log n) stack space, not stable.",
  }, pseudocode:
`stoogeSort(lo, hi):
  if a[lo] > a[hi] swap them        \u2190 compare the two ends
  if hi - lo + 1 > 2:
    t = floor((hi - lo + 1) / 3)
    stoogeSort(lo, hi - t)          \u2190 first two-thirds
    stoogeSort(lo + t, hi)          \u2190 last two-thirds
    stoogeSort(lo, hi - t)          \u2190 first two-thirds again
array fully sorted` };
}

function timSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // TimSort (the sort behind Python and Java): find natural runs that
  // are already in order, extend short runs to a minimum length with
  // insertion sort, then merge runs together. Sorted input is a single
  // run, so it finishes in one scan. This version merges runs pairwise
  // and omits galloping; the swaps counter counts writes.
  const MIN_RUN = 8;
  const runs = [];
  let start = 0;
  while (start < a.length) {
    let end = start + 1;
    if (end < a.length) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [start, end], line: 1, comparisons, swaps }));
      const descending = a[end] < a[start];
      end++;
      while (end < a.length) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [end - 1, end], line: 1, comparisons, swaps }));
        if (descending ? a[end] < a[end - 1] : a[end] >= a[end - 1]) end++;
        else break;
      }
      if (descending) {
        // Strictly descending, so reversing keeps the sort stable.
        for (let i = start, j = end - 1; i < j; i++, j--) {
          [a[i], a[j]] = [a[j], a[i]];
          swaps++;
        }
        frames.push(baseFrame(a, { swap: [start, end - 1], line: 1, comparisons, swaps }));
      }
    }
    const target = Math.min(a.length, start + MIN_RUN);
    for (let i = end; i < target; i++) {
      const value = a[i];
      let j = i - 1;
      while (j >= start) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [j, i], line: 2, comparisons, swaps }));
        if (a[j] <= value) break;
        a[j + 1] = a[j];
        swaps++;
        j--;
      }
      a[j + 1] = value;
      swaps++;
      frames.push(baseFrame(a, { swap: [j + 1, i], line: 2, comparisons, swaps }));
    }
    end = Math.max(end, target);
    runs.push([start, end]);
    frames.push(baseFrame(a, { done: Array.from({ length: end - start }, (_, k) => start + k), line: 2, comparisons, swaps }));
    start = end;
  }
  while (runs.length > 1) {
    const mergedRuns = [];
    for (let r = 0; r < runs.length; r += 2) {
      if (r + 1 >= runs.length) { mergedRuns.push(runs[r]); continue; }
      const [lo, mid] = runs[r];
      const hi = runs[r + 1][1];
      const left = a.slice(lo, mid), right = a.slice(mid, hi);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [lo + i, mid + j], line: 3, comparisons, swaps }));
        a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
        swaps++;
      }
      while (i < left.length) { a[k++] = left[i++]; swaps++; }
      while (j < right.length) { a[k++] = right[j++]; swaps++; }
      frames.push(baseFrame(a, { done: Array.from({ length: hi - lo }, (_, t) => lo + t), line: 3, comparisons, swaps }));
      mergedRuns.push([lo, hi]);
    }
    runs.length = 0;
    runs.push(...mergedRuns);
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n) \u2014 sorted input is one natural run, taken in a single scan",
    average: "O(n log n) \u2014 runs are extended, then merged pairwise",
    worst: "O(n log n) \u2014 even random input merges in log n passes",
    note: "Finds runs already in order (reversing strictly descending ones), extends short runs to 8 with insertion sort, then merges runs stably. The adaptive sort behind Python and Java; this version merges pairwise and omits galloping. O(n) space, stable; the counter counts writes.",
  }, pseudocode:
`while input remains:
  run = next natural run (reverse it if strictly descending)
  extend short runs to length 8 with insertion sort
merge neighbouring runs, pairwise, until one run remains
array fully sorted` };
}

function pigeonholeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // no comparisons: values go straight to their hole
  frames.push(baseFrame(a, {}));
  if (a.length) {
    // One hole per value in [min, max]; offsetting by min means the
    // hole count is the value range, not the largest value. Unlike
    // counting sort, the holes hold the elements themselves.
    const min = Math.min.apply(null, a), max = Math.max.apply(null, a);
    const holes = Array.from({ length: max - min + 1 }, () => []);
    frames.push(baseFrame(a, { line: 1, comparisons, swaps }));
    for (let i = 0; i < a.length; i++) {
      holes[a[i] - min].push(a[i]);
      frames.push(baseFrame(a, { compare: [i], line: 2, comparisons, swaps }));
    }
    // Read the holes back in order; every position written is final.
    const done = [];
    let k = 0;
    for (const hole of holes) {
      for (const value of hole) {
        a[k] = value;
        swaps++;
        done.push(k);
        frames.push(baseFrame(a, { swap: [k], done: done.slice(), line: 4, comparisons, swaps }));
        k++;
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n + range)", cases: {
    best: "O(n + range) \u2014 linear when the value range is close to n",
    average: "O(n + range)",
    worst: "O(n + range) \u2014 a huge range makes mostly-empty holes dominate",
    note: "One hole per value between min and max, elements dropped in, then read back in order. Needs integer values and O(n + range) space; stable, since equal values share a hole in input order. The counter counts writes.",
  }, pseudocode:
`find min and max; range = max - min + 1
holes = range empty lists, one per value
for each x: holes[x - min].push(x)   \u2190 drop into its hole
i = 0
for each hole in order, for x in hole: a[i++] = x  \u2190 read back, each final
array fully sorted` };
}

function bitonicSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Batcher's bitonic sort: build bitonic sequences (one rising run
  // followed by one falling run), then merge each one. The merge
  // compares elements a power-of-two distance apart, so the same
  // compare-exchange network runs whatever the values are -- which
  // is why it maps so well onto parallel hardware. The generalised
  // form below handles any length, not just powers of two: the
  // first half is sorted against the target direction, and a merge
  // steps by the largest power of two smaller than its length.
  function merge(lo, n, ascending) {
    if (n <= 1) return;
    let step = 1;
    while (step * 2 < n) step *= 2;
    for (let i = lo; i < lo + n - step; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, i + step], line: 3, comparisons, swaps }));
      if ((a[i] > a[i + step]) === ascending) {
        [a[i], a[i + step]] = [a[i + step], a[i]];
        swaps++;
        frames.push(baseFrame(a, { swap: [i, i + step], line: 3, comparisons, swaps }));
      }
    }
    merge(lo, step, ascending);
    merge(lo + step, n - step, ascending);
  }
  function sort(lo, n, ascending) {
    if (n <= 1) return;
    const half = Math.floor(n / 2);
    sort(lo, half, !ascending);
    sort(lo + half, n - half, ascending);
    frames.push(baseFrame(a, { compare: [lo, lo + n - 1], line: 2, comparisons, swaps }));
    merge(lo, n, ascending);
  }
  sort(0, a.length, true);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n log\u00b2 n)", cases: {
    best: "O(n log\u00b2 n) \u2014 the network is fixed, sorted input changes nothing",
    average: "O(n log\u00b2 n)",
    worst: "O(n log\u00b2 n) \u2014 no input can make it do more work",
    note: "Builds bitonic sequences (rising then falling), then merges each with compare-exchanges a power-of-two distance apart. The comparisons never depend on the values, so it runs beautifully in parallel; in serial it does more comparisons than merge sort. O(log n) stack, not stable.",
  }, pseudocode:
`bitonicSort(lo, n, dir):
  sort first half against dir, second half with dir  \u2190 bitonic sequence
  bitonicMerge(lo, n, dir): compare-exchange pairs a
    power-of-two step apart, then merge both parts
array fully sorted` };
}

function treeSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Tree sort inserts every value into a binary search tree, then an
  // inorder traversal (left, node, right) visits the values in
  // ascending order, so writing them back sorts the array. Equal
  // values go right, which keeps their original order. The catch is
  // balance: already-sorted input builds a degenerate, list-shaped
  // tree and insertion degrades to O(n^2) -- a balanced tree (AVL,
  // red-black) is what guarantees O(n log n).
  let root = null;
  for (let i = 0; i < a.length; i++) {
    const node = { value: a[i], src: i, left: null, right: null };
    if (!root) { root = node; frames.push(baseFrame(a, { compare: [i], line: 0, comparisons, swaps })); continue; }
    let cur = root;
    for (;;) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, cur.src], line: 1, comparisons, swaps }));
      if (node.value < cur.value) {
        if (!cur.left) { cur.left = node; break; }
        cur = cur.left;
      } else {
        if (!cur.right) { cur.right = node; break; }
        cur = cur.right;
      }
    }
  }
  const sorted = [];
  (function inorder(node) {
    if (!node) return;
    inorder(node.left);
    sorted.push(node.value);
    inorder(node.right);
  })(root);
  frames.push(baseFrame(a, { line: 2, comparisons, swaps }));
  const done = [];
  for (let k = 0; k < sorted.length; k++) {
    a[k] = sorted[k];
    swaps++;
    done.push(k);
    frames.push(baseFrame(a, { swap: [k], done: done.slice(), line: 3, comparisons, swaps }));
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n) \u2014 a balanced tree from shuffled input",
    average: "O(n log n)",
    worst: "O(n\u00b2) \u2014 sorted or reverse-sorted input makes a degenerate tree",
    note: "Inserts every value into a binary search tree, then writes an inorder traversal back over the array. Simple, and equal values keep their order, but it needs O(n) extra space and only stays O(n log n) if the tree stays balanced.",
  }, pseudocode:
`insert each value into a binary search tree
  smaller goes left, larger-or-equal goes right  \u2190 compare
inorder traversal: left, node, right  \u2190 ascending order
  write each visited value back  \u2190 next final position
array fully sorted` };
}

function flashSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // swaps counts permutation writes + insertion shifts
  frames.push(baseFrame(a, {}));
  // Flash sort is a distribution sort: it estimates where each value
  // belongs from its rank in [min, max]. Values are split into
  // m ~ 0.43n equal-width classes; counting class sizes and taking
  // prefix sums gives every class an end position in the array, then
  // a cycle-leader permutation drops each value into its own class
  // region in place. After that every element is already close to
  // home, so a final insertion sort -- fast on nearly sorted input --
  // finishes the job. It shines on roughly uniform data and degrades
  // when almost everything lands in one class.
  const n = a.length;
  if (n > 1) {
    let min = a[0], max = a[0];
    for (const x of a) { if (x < min) min = x; if (x > max) max = x; }
    if (min < max) {
      const m = Math.max(2, Math.floor(0.43 * n));
      const klass = x => Math.floor((m - 1) * (x - min) / (max - min));
      const end = new Array(m).fill(0);
      for (let i = 0; i < n; i++) {
        end[klass(a[i])]++;
        frames.push(baseFrame(a, { compare: [i], line: 0, comparisons, swaps }));
      }
      for (let k = 1; k < m; k++) end[k] += end[k - 1];
      frames.push(baseFrame(a, { line: 1, comparisons, swaps }));
      // Cycle-leader permutation: follow each displaced value to the
      // end of its own class until the cycle closes back at j. The
      // value in hand briefly lives outside the array, so a frame can
      // show a duplicate bar while its predecessor is being carried.
      let moved = 0, j = 0, k = m - 1;
      while (moved < n - 1) {
        while (j > end[k] - 1) { j++; k = klass(a[j]); }
        let held = a[j];
        while (j !== end[k]) {
          k = klass(held);
          const target = end[k] - 1;
          const displaced = a[target];
          a[target] = held;
          held = displaced;
          end[k]--;
          moved++;
          swaps++;
          frames.push(baseFrame(a, { swap: [target], line: 2, comparisons, swaps }));
        }
      }
      // Insertion sort finish: each class region is small and nearly
      // in place, so almost every element shifts only a few slots.
      for (let i = 1; i < n; i++) {
        const key = a[i];
        let t = i - 1;
        while (t >= 0) {
          comparisons++;
          frames.push(baseFrame(a, { compare: [t, t + 1], line: 3, comparisons, swaps }));
          if (a[t] <= key) break;
          a[t + 1] = a[t];
          swaps++;
          frames.push(baseFrame(a, { swap: [t, t + 1], line: 4, comparisons, swaps }));
          t--;
        }
        a[t + 1] = key;
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n) avg", cases: {
    best: "O(n) \u2014 values spread evenly over the classes",
    average: "O(n) \u2014 roughly uniform input lands near home in one pass",
    worst: "O(n\u00b2) \u2014 skewed input piles into one class and insertion sort does the work",
    note: "Distribution sort: classifies values by rank in [min, max] into ~0.43n classes, permutes each into its class region in place, then finishes with insertion sort. Needs O(n) class counts; not stable.",
  }, pseudocode:
`m = 0.43n classes over [min, max]; count each value's class  \u2190 classify
prefix sums \u2192 each class's end position in the array
cycle-leader permutation: drop each value at its class end  \u2190 move
insertion sort finish \u2014 every element is already near home  \u2190 compare
  shift larger values right, insert the key  \u2190 shift
array fully sorted` };
}

function introSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Introsort is quicksort with a safety net, and it is what C++'s
  // std::sort does: partition around a median-of-three pivot while
  // recursion stays shallow, switch a run to heapsort if the depth
  // passes 2*floor(log2 n) (the partitions are going bad, so the
  // O(n^2) worst case is cut off), and finish runs of 16 or fewer
  // with insertion sort, which beats partitioning at that size.
  // The result keeps quicksort's speed with a guaranteed
  // O(n log n) worst case, in place; not stable.
  const SMALL = 16;
  function swap(i, j, line) {
    if (i === j) return;
    [a[i], a[j]] = [a[j], a[i]];
    swaps++;
    frames.push(baseFrame(a, { swap: [i, j], line, comparisons, swaps }));
  }
  function insertion(lo, hi) {
    for (let i = lo + 1; i <= hi; i++) {
      let j = i;
      while (j > lo) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [j - 1, j], line: 1, comparisons, swaps }));
        if (a[j - 1] <= a[j]) break;
        swap(j - 1, j, 1);
        j--;
      }
    }
  }
  function heap(lo, hi) {
    const n = hi - lo + 1;
    const siftDown = (root, size) => {
      for (;;) {
        let largest = root;
        const left = 2 * root + 1, right = left + 1;
        if (left < size) {
          comparisons++;
          frames.push(baseFrame(a, { compare: [lo + largest, lo + left], line: 2, comparisons, swaps }));
          if (a[lo + left] > a[lo + largest]) largest = left;
        }
        if (right < size) {
          comparisons++;
          frames.push(baseFrame(a, { compare: [lo + largest, lo + right], line: 2, comparisons, swaps }));
          if (a[lo + right] > a[lo + largest]) largest = right;
        }
        if (largest === root) break;
        swap(lo + root, lo + largest, 2);
        root = largest;
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i, n);
    for (let end = n - 1; end > 0; end--) {
      swap(lo, lo + end, 2);
      siftDown(0, end);
    }
  }
  function sort(lo, hi, depthLimit) {
    while (hi - lo + 1 > SMALL) {
      if (depthLimit === 0) { heap(lo, hi); return; }
      depthLimit--;
      // Median of three: order lo/mid/hi, then pivot on the median.
      const mid = lo + Math.floor((hi - lo) / 2);
      comparisons += 3;
      frames.push(baseFrame(a, { compare: [lo, mid], pivot: [hi], line: 3, comparisons, swaps }));
      if (a[mid] < a[lo]) swap(lo, mid, 3);
      if (a[hi] < a[lo]) swap(lo, hi, 3);
      if (a[hi] < a[mid]) swap(mid, hi, 3);
      swap(mid, hi, 3); // median now at hi, the Lomuto pivot slot
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        frames.push(baseFrame(a, { compare: [j, hi], pivot: [hi], line: 3, comparisons, swaps }));
        if (a[j] <= a[hi]) { swap(i, j, 3); i++; }
      }
      swap(i, hi, 3);
      // Recurse into the smaller side, loop on the larger, so the
      // call stack stays O(log n) even before the depth limit bites.
      if (i - lo < hi - i) { sort(lo, i - 1, depthLimit); lo = i + 1; }
      else { sort(i + 1, hi, depthLimit); hi = i - 1; }
      frames.push(baseFrame(a, { compare: [lo, hi], line: 4, comparisons, swaps }));
    }
    insertion(lo, hi);
  }
  if (a.length > 1) sort(0, a.length - 1, 2 * Math.floor(Math.log2(a.length)));
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 6, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n) \u2014 balanced median-of-three partitions",
    average: "O(n log n) \u2014 quicksort speed on ordinary input",
    worst: "O(n log n) \u2014 the depth limit hands bad runs to heapsort",
    note: "Quicksort with a safety net (what C++ std::sort does): median-of-three partitions, heapsort if recursion passes 2\u00b7floor(log2 n), insertion sort for runs of 16 or fewer. In place apart from O(log n) stack; not stable.",
  }, pseudocode:
`introsort(lo, hi, depthLimit = 2\u00b7floor(log2 n)):
  run of 16 or fewer \u2192 insertion sort it  \u2190 compare / swap
  depthLimit = 0 \u2192 heapsort the run  \u2190 fallback, worst case capped
  else partition around the median-of-three pivot  \u2190 compare
    recurse into the smaller side, loop on the larger
  (depthLimit drops by one per partition level)
array fully sorted` };
}

function librarySort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // swaps counts shelf writes: inserts, shifts, rebalance moves
  frames.push(baseFrame(a, {}));
  // Library sort is insertion sort on a shelf with gaps, the way a
  // librarian leaves space between books so new arrivals slot in
  // without moving the whole row. The shelf here has 2n slots for n
  // values (gaps are drawn as empty, zero-height bars). Each value
  // binary-searches the occupied slots for its place; if the slot
  // it wants is taken, neighbours shift toward the nearest gap
  // instead of everything shuffling one step. After 1, 2, 4, 8, ...
  // insertions the shelf is rebalanced -- everything spread evenly
  // again -- so gaps stay where future insertions need them. On
  // random input the shifts stay short and it runs in expected
  // O(n log n); insertions that all cluster in one spot degrade it
  // to O(n^2). Equal values insert after existing ones, so it is
  // stable; the shelf costs O(n) extra space.
  const n = a.length;
  if (n > 1) {
    const S = 2 * n;
    const shelf = new Array(S).fill(null);
    const slots = []; // occupied shelf indices, ascending, values nondecreasing
    const view = () => shelf.map(v => v === null ? 0 : v);
    function rebalance() {
      const m = slots.length;
      const values = slots.map(s => shelf[s]);
      const next = values.map((_, k) => Math.floor((k + 0.5) * S / m));
      shelf.fill(null);
      next.forEach((s, k) => { shelf[s] = values[k]; if (s !== slots[k]) swaps++; });
      slots.splice(0, slots.length, ...next);
      frames.push(baseFrame(view(), { swap: next.slice(), line: 4, comparisons, swaps }));
    }
    function insert(x) {
      // Upper-bound binary search: x lands after any equal values.
      let lo = 0, hi = slots.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        comparisons++;
        frames.push(baseFrame(view(), { compare: [slots[mid]], line: 1, comparisons, swaps }));
        if (shelf[slots[mid]] <= x) lo = mid + 1; else hi = mid;
      }
      const r = lo;
      const leftBound = r > 0 ? slots[r - 1] : -1;
      const rightBound = r < slots.length ? slots[r] : S;
      let target;
      if (rightBound - leftBound > 1) {
        // A gap sits between the neighbours: take its middle so
        // room is left on both sides.
        target = Math.floor((leftBound + rightBound) / 2);
      } else {
        // Neighbours are adjacent (or the shelf edge is reached):
        // shift the block toward whichever gap is nearer.
        let leftFree = -1;
        for (let s = leftBound - 1; s >= 0; s--) if (shelf[s] === null) { leftFree = s; break; }
        let rightFree = -1;
        for (let s = rightBound + 1; s < S; s++) if (shelf[s] === null) { rightFree = s; break; }
        const leftShifts = leftFree < 0 ? Infinity
          : slots.filter(s => s > leftFree && s <= leftBound).length;
        const rightShifts = rightFree < 0 ? Infinity
          : slots.filter(s => s >= rightBound && s < rightFree).length;
        if (leftShifts <= rightShifts) {
          for (let k = 0; k < slots.length; k++) {
            if (slots[k] > leftFree && slots[k] <= leftBound) {
              shelf[slots[k] - 1] = shelf[slots[k]];
              shelf[slots[k]] = null;
              slots[k]--;
              swaps++;
              frames.push(baseFrame(view(), { swap: [slots[k], slots[k] + 1], line: 2, comparisons, swaps }));
            }
          }
          target = leftBound;
        } else {
          for (let k = slots.length - 1; k >= 0; k--) {
            if (slots[k] >= rightBound && slots[k] < rightFree) {
              shelf[slots[k] + 1] = shelf[slots[k]];
              shelf[slots[k]] = null;
              slots[k]++;
              swaps++;
              frames.push(baseFrame(view(), { swap: [slots[k] - 1, slots[k]], line: 2, comparisons, swaps }));
            }
          }
          target = rightBound;
        }
      }
      shelf[target] = x;
      swaps++;
      slots.splice(r, 0, target);
      frames.push(baseFrame(view(), { swap: [target], line: 3, comparisons, swaps }));
    }
    let nextRebalance = 1;
    for (let i = 0; i < n; i++) {
      insert(a[i]);
      if (slots.length === nextRebalance && i < n - 1) {
        rebalance();
        nextRebalance *= 2;
      }
    }
    const sorted = slots.map(s => shelf[s]);
    frames.push(baseFrame(view(), { done: slots.slice(), line: 5, comparisons, swaps }));
    for (let k = 0; k < n; k++) a[k] = sorted[k];
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 6, comparisons, swaps }));
  return { frames, complexity: "O(n log n) avg", cases: {
    best: "O(n log n) \u2014 binary search per insert, even when a gap is waiting",
    average: "O(n log n) expected \u2014 random insertions land near a gap, shifts stay short",
    worst: "O(n\u00b2) \u2014 insertions cluster in one spot and shifting dominates",
    note: "Insertion sort on a shelf with gaps (2n slots here): binary-search the spot, shift neighbours into the nearest gap if it is taken, and rebalance after 1, 2, 4, 8\u2026 insertions. O(n) extra space; stable.",
  }, pseudocode:
`shelf = 2n slots, gaps left between the books
binary-search the occupied slots for x's place  \u2190 compare
spot taken \u2192 shift neighbours toward the nearest gap  \u2190 shift
drop x into the free slot  \u2190 insert
after 1, 2, 4, 8\u2026 inserts: rebalance, spread evenly  \u2190 rebalance
read the shelf left to right  \u2190 already in order
array fully sorted` };
}

function americanFlagSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // no comparisons: it reads digits, never compares values
  frames.push(baseFrame(a, {}));
  // American flag sort is radix sort turned around: most significant
  // digit first, and in place. Each digit 0-9 owns a contiguous
  // bucket of the current range (sized by counting how many values
  // carry that digit), values are swapped directly into their own
  // bucket -- no output array, unlike LSD radix -- and each bucket
  // is then sorted recursively on the next digit down. The price of
  // doing it in place is stability: swaps scramble equal values.
  // Like counting/radix it needs non-negative integers, which is
  // what the app generates (random 5..99, custom 0..999).
  const done = [];
  const digit = (v, exp) => Math.floor(v / exp) % 10;
  function sort(lo, hi, exp) {
    if (hi - lo <= 1 || exp === 0) {
      for (let i = lo; i < hi; i++) if (!done.includes(i)) done.push(i);
      return;
    }
    const count = new Array(10).fill(0);
    for (let i = lo; i < hi; i++) {
      count[digit(a[i], exp)]++;
      frames.push(baseFrame(a, { compare: [i], done: done.slice(), line: 1, comparisons, swaps }));
    }
    // Bucket boundaries: digit d owns [start[d], end[d]).
    const start = [], end = [], next = [];
    let pos = lo;
    for (let d = 0; d < 10; d++) {
      start[d] = pos; next[d] = pos; pos += count[d]; end[d] = pos;
    }
    frames.push(baseFrame(a, { done: done.slice(), line: 2, comparisons, swaps }));
    // In-place permutation: walk each bucket; a value sitting in the
    // wrong bucket is swapped into the next free slot of its own
    // bucket, and whatever lands here is checked again. A value
    // whose digit is an earlier bucket cannot appear -- that bucket
    // is already full of its own digit -- so next[dv] is always a
    // free slot inside bucket dv.
    for (let d = 0; d < 10; d++) {
      while (next[d] < end[d]) {
        const dv = digit(a[next[d]], exp);
        if (dv === d) { next[d]++; continue; }
        const target = next[dv]++;
        [a[next[d]], a[target]] = [a[target], a[next[d]]];
        swaps++;
        frames.push(baseFrame(a, { swap: [next[d], target], done: done.slice(), line: 3, comparisons, swaps }));
      }
    }
    for (let d = 0; d < 10; d++) {
      if (end[d] - start[d] > 1 && exp > 1) {
        frames.push(baseFrame(a, { compare: [start[d], end[d] - 1], done: done.slice(), line: 4, comparisons, swaps }));
      }
      sort(start[d], end[d], Math.floor(exp / 10));
    }
  }
  if (a.length > 1) {
    const max = Math.max.apply(null, a);
    let exp = 1;
    while (exp * 10 <= max) exp *= 10;
    sort(0, a.length, exp);
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(d\u00b7n)", cases: {
    best: "O(d\u00b7n) \u2014 d is the digit count; every digit level touches each value once",
    average: "O(d\u00b7n)",
    worst: "O(d\u00b7n) \u2014 long numbers (many digits) add a level per digit",
    note: "Radix sort most-significant-digit first and in place: each digit 0-9 owns a bucket of the range, values swap straight into their own bucket, then each bucket recurses on the next digit. Needs non-negative integers; O(d) stack plus the 10 counters, but not stable.",
  }, pseudocode:
`americanFlag(lo, hi, exp = highest digit place):
  count how many values have each digit 0-9 at exp  \u2190 counting pass
  digit d owns the next count[d] slots \u2014 its bucket
  swap each value into its own digit's bucket, in place  \u2190 swap
  recurse into each bucket with exp / 10
array fully sorted` };
}

function beadSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0; // no comparisons; swaps counts beads dropped
  frames.push(baseFrame(a, {}));
  // Bead sort (gravity sort) turns each value into a row of that
  // many beads on a frame, one bead per column, then lets gravity
  // pull every column's beads down to the bottom rows. A column
  // holding c beads ends with beads in exactly the bottom c rows,
  // and columns further right hold no more beads than the ones
  // before them, so reading the rows back gives the values in
  // ascending order -- no value is ever compared with another.
  // The simulation keeps only the bead count per column (O(max)
  // space, where a physical frame needs an n by max grid) and
  // rebuilds the rows column by column, so the work is O(S) in
  // the sum S of the values, at most n * max. Like counting sort
  // it needs non-negative integers, which is what the app
  // generates (random 5..99, custom 0..999); zero is an empty row.
  const n = a.length;
  if (n > 1) {
    const max = Math.max.apply(null, a);
    const columnBeads = new Array(max).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < a[i]; j++) columnBeads[j]++;
      frames.push(baseFrame(a, { compare: [i], line: 1, comparisons, swaps }));
    }
    const dropped = new Array(n).fill(0);
    for (let j = 0; j < max; j++) {
      const c = columnBeads[j];
      const rows = [];
      for (let i = n - c; i < n; i++) { dropped[i]++; rows.push(i); }
      swaps += c;
      frames.push(baseFrame(dropped, { swap: rows, line: 2, comparisons, swaps }));
    }
    frames.push(baseFrame(dropped, { done: dropped.map((_, i) => i), line: 3, comparisons, swaps }));
    for (let i = 0; i < n; i++) a[i] = dropped[i];
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(S), S = sum of values", cases: {
    best: "O(S) \u2014 S is the sum of the values; every bead is counted and dropped once",
    average: "O(S)",
    worst: "O(S), at most O(n\u00b7max) \u2014 large values mean tall bead columns",
    note: "Gravity does the sorting: each value is a row of beads, each column's beads fall to the bottom rows, and the rows read back in order. Needs non-negative integers; O(max) column counts here (a physical frame is an n\u00d7max grid), and equal values are indistinguishable beads.",
  }, pseudocode:
`beads: value v is a row of v beads, one per column
count the beads standing in each column  \u2190 counting pass
let gravity drop each column's beads to the bottom rows  \u2190 drop
read the rows back: bead counts are now in order
array fully sorted` };
}

function bingoSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Bingo sort is selection sort that cashes in duplicates: instead
  // of placing one minimum per pass, it finds the smallest value
  // still unsorted -- the "bingo" value -- then sweeps the rest of
  // the array once, swapping every copy of that value into the
  // sorted prefix in the same pass. With m distinct values it makes
  // m passes over a shrinking tail, so O(n*m): linear when every
  // value is equal, quadratic when all are distinct (where it is
  // just selection sort with an extra sweep). In place, not stable:
  // a swapped-out element jumps over equals further along.
  let pos = 0;
  while (pos < a.length) {
    let minIdx = pos;
    for (let i = pos + 1; i < a.length; i++) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i, minIdx], done: done.slice(), line: 1, comparisons, swaps }));
      if (a[i] < a[minIdx]) minIdx = i;
    }
    const bingo = a[minIdx];
    for (let i = pos; i < a.length; i++) {
      comparisons++;
      if (a[i] === bingo) {
        if (i !== pos) {
          [a[pos], a[i]] = [a[i], a[pos]];
          swaps++;
        }
        done.push(pos);
        frames.push(baseFrame(a, { swap: [pos, i], done: done.slice(), line: 2, comparisons, swaps }));
        pos++;
      } else {
        frames.push(baseFrame(a, { compare: [i], done: done.slice(), line: 2, comparisons, swaps }));
      }
    }
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b7m), m = distinct values", cases: {
    best: "O(n) \u2014 every value equal: one scan finds the bingo value and one sweep places them all",
    average: "O(n\u00b7m) \u2014 m distinct values means m passes over the unsorted tail",
    worst: "O(n\u00b2) \u2014 all values distinct, so it degenerates to selection sort with an extra sweep per pass",
    note: "Selection sort that places every copy of the minimum in one pass: find the smallest unsorted value, then swap all of its copies into the sorted prefix. The fewer distinct values, the faster; in place, but not stable.",
  }, pseudocode:
`bingoSort(a):
  scan the unsorted tail for its smallest value (the bingo value)  \u2190 compare
  sweep the tail, swapping every copy of it into the sorted prefix  \u2190 swap
  repeat on what is left until nothing is unsorted
array fully sorted` };
}

function tournamentSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Tournament sort runs a knockout bracket over the array: adjacent
  // values play a match, the smaller advances, and the bracket winner
  // (the champion) is the smallest value left. The champion swaps
  // into the sorted prefix, its leaf is retired, and only the matches
  // on the path back to the root are replayed -- log n matches per
  // extraction, so O(n log n) overall like heapsort, at the cost of
  // an O(n) bracket. Leaves past the end of the array are byes
  // (sentinel -1, value Infinity) so any length works. In place here,
  // which makes it unstable: the champion swap jumps elements over
  // equals.
  const n = a.length;
  let size = 1;
  while (size < n) size *= 2;
  const tree = new Array(2 * size).fill(-1);
  for (let i = 0; i < n; i++) tree[size + i] = i;
  const play = (x, y, line) => {
    if (x === -1) return y;
    if (y === -1) return x;
    comparisons++;
    frames.push(baseFrame(a, { compare: [x, y], done: done.slice(), line, comparisons, swaps }));
    return a[x] <= a[y] ? x : y;
  };
  for (let node = size - 1; node >= 1; node--) {
    tree[node] = play(tree[2 * node], tree[2 * node + 1], 1);
  }
  const replay = leaf => {
    for (let node = (size + leaf) >> 1; node >= 1; node >>= 1) {
      tree[node] = play(tree[2 * node], tree[2 * node + 1], 3);
    }
  };
  for (let pos = 0; pos < n; pos++) {
    const champ = tree[1];
    if (champ !== pos) {
      [a[pos], a[champ]] = [a[champ], a[pos]];
      swaps++;
    }
    done.push(pos);
    frames.push(baseFrame(a, { swap: [pos, champ], done: done.slice(), line: 2, comparisons, swaps }));
    if (pos === n - 1) break;
    // Retire the filled slot's leaf; the champion's leaf now holds
    // the value displaced by the swap, so both paths replay.
    tree[size + pos] = -1;
    replay(pos);
    if (champ !== pos) replay(champ);
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 4, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n) \u2014 the bracket is built and replayed the same way whatever the input order",
    average: "O(n log n)",
    worst: "O(n log n) \u2014 each extraction replays only log n matches on the champion's path",
    note: "A knockout bracket over the array: smaller value wins each match, the champion is the smallest left, then only its path to the root replays. Same O(n log n) guarantee as heapsort but needs an O(n) bracket; not stable in this in-place form.",
  }, pseudocode:
`tournamentSort(a): build a knockout bracket over the array
  play each match: the smaller value advances  \u2190 compare
  champion (smallest left) swaps into the sorted prefix  \u2190 swap
  retire the filled leaf, replay its path to the root  \u2190 compare
array fully sorted` };
}

function dualPivotQuickSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Dual-pivot quicksort (Yaroslavskiy) partitions around TWO pivots
  // at once: order the ends so p = a[lo] <= q = a[hi], then one scan
  // splits the middle three ways -- below p, between p and q, above
  // q -- and all three parts recurse. Balanced pivots give the same
  // O(n log n) average as quicksort with fewer comparisons in
  // practice, which is why Java's Arrays.sort uses it for primitive
  // arrays (with sampled pivots and an insertion-sort cutoff; this
  // visualizer keeps the plain end pivots so every step is visible,
  // which makes sorted input its O(n^2) worst case). When p == q
  // everything left in the middle equals the pivots, so it is
  // already in place and only the outer parts recurse -- all-equal
  // input finishes in one O(n) pass. In place, not stable.
  const swap = (i, j, line, pivots) => {
    if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; swaps++; }
    frames.push(baseFrame(a, { swap: [i, j], pivot: pivots, done: done.slice(), line, comparisons, swaps }));
  };
  const sort = (lo, hi) => {
    if (lo > hi) return;
    if (lo === hi) { done.push(lo); return; }
    comparisons++;
    if (a[lo] > a[hi]) swap(lo, hi, 1, [lo, hi]);
    else frames.push(baseFrame(a, { compare: [lo, hi], pivot: [lo, hi], done: done.slice(), line: 1, comparisons, swaps }));
    const p = a[lo], q = a[hi];
    let lt = lo + 1, gt = hi - 1, i = lo + 1;
    while (i <= gt) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i], pivot: [lo, hi], done: done.slice(), line: 2, comparisons, swaps }));
      if (a[i] < p) {
        swap(lt, i, 3, [lo, hi]);
        lt++; i++;
      } else if (a[i] > q) {
        while (i < gt && a[gt] > q) { comparisons++; gt--; }
        swap(i, gt, 3, [lo, hi]);
        gt--;
      } else {
        i++;
      }
    }
    lt--; gt++;
    swap(lo, lt, 4, [lt, gt]);
    swap(hi, gt, 4, [lt, gt]);
    done.push(lt);
    if (gt !== lt) done.push(gt);
    if (p === q) {
      // The whole middle equals the pivots: already in final place.
      for (let k = lt + 1; k < gt; k++) done.push(k);
      sort(lo, lt - 1);
      sort(gt + 1, hi);
    } else {
      sort(lo, lt - 1);
      sort(lt + 1, gt - 1);
      sort(gt + 1, hi);
    }
  };
  sort(0, a.length - 1);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n log n) — pivots near the terciles split the array into three balanced parts (O(n) when every value is equal)",
    average: "O(n log n) — fewer comparisons than single-pivot quicksort in practice",
    worst: "O(n²) — sorted or reverse-sorted input with end pivots leaves almost everything in the middle part",
    note: "Two pivots partition three ways in one scan: below p, between p and q, above q. Java's Arrays.sort uses this for primitive arrays, with sampled pivots to dodge the sorted-input worst case; in place, not stable.",
  }, pseudocode:
`dualPivotQuickSort(a, lo, hi): two pivots split three ways
  order the ends so p = a[lo] \u2264 q = a[hi]  \u2190 pivots
  compare a[i] against both pivots  \u2190 compare
  a[i] < p: swap into the left part \u00b7 a[i] > q: swap into the right part \u00b7 else middle  \u2190 swap
  swap both pivots into their final places, recurse left / middle / right  \u2190 swap
array fully sorted` };
}

function threeWayQuickSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Three-way quicksort (Dutch national flag partition) splits each
  // range into < pivot, = pivot and > pivot in one scan, so every
  // copy of the pivot lands in its final place at once and only the
  // outer parts recurse. That makes duplicate-heavy input fast --
  // all-equal input finishes in a single O(n) pass, where plain
  // two-way quicksort keeps re-partitioning equals. The pivot is the
  // median of the first, middle and last values, which keeps sorted
  // and reverse-sorted input balanced; a crafted input can still
  // force O(n^2). In place, not stable.
  const swap = (i, j, line, pivotIdx) => {
    if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; swaps++; }
    frames.push(baseFrame(a, { swap: [i, j], pivot: pivotIdx, done: done.slice(), line, comparisons, swaps }));
  };
  const sort = (lo, hi) => {
    if (lo > hi) return;
    if (lo === hi) { done.push(lo); return; }
    const mid = (lo + hi) >> 1;
    comparisons += 3;
    const pivot = [a[lo], a[mid], a[hi]].sort((x, y) => x - y)[1];
    frames.push(baseFrame(a, { compare: [lo, mid, hi], pivot: [mid], done: done.slice(), line: 1, comparisons, swaps }));
    let lt = lo, i = lo, gt = hi;
    while (i <= gt) {
      comparisons++;
      frames.push(baseFrame(a, { compare: [i], pivot: [lt], done: done.slice(), line: 2, comparisons, swaps }));
      if (a[i] < pivot) { swap(lt, i, 3, [lt]); lt++; i++; }
      else if (a[i] > pivot) { swap(i, gt, 3, [lt]); gt--; }
      else i++;
    }
    for (let k = lt; k <= gt; k++) done.push(k);
    frames.push(baseFrame(a, { pivot: [lt, gt], done: done.slice(), line: 4, comparisons, swaps }));
    sort(lo, lt - 1);
    sort(gt + 1, hi);
  };
  sort(0, a.length - 1);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n log n)", cases: {
    best: "O(n) \u2014 every value equal: one Dutch-flag scan puts the whole array in the = pivot band",
    average: "O(n log n) \u2014 median-of-three pivots, and duplicates never recurse",
    worst: "O(n\u00b2) \u2014 a crafted input can still defeat median-of-three pivot choice",
    note: "One scan partitions < pivot / = pivot / > pivot (Dutch national flag), so all copies of the pivot finish together. The duplicate-friendly quicksort; in place, not stable.",
  }, pseudocode:
`threeWayQuickSort(a, lo, hi): Dutch national flag partition
  pivot = median of a[lo], a[mid], a[hi]  \u2190 compare
  scan i from lo to gt, comparing a[i] with the pivot  \u2190 compare
  a[i] < pivot: swap to lt \u00b7 a[i] > pivot: swap to gt \u00b7 equal: leave it  \u2190 swap
  the = pivot band [lt, gt] is final; recurse only outside it  \u2190 pivot band
array fully sorted` };
}

function binaryInsertionSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  frames.push(baseFrame(a, {}));
  // Binary insertion sort keeps the same sorted-prefix idea as plain
  // insertion sort, but finds each key's place with a binary search
  // (upper bound, so equal values keep their order and the sort stays
  // stable) instead of walking left one comparison at a time.
  // Comparisons drop to O(n log n) in every case; the shifts that
  // open the gap still cost O(n^2) moves, so the total stays O(n^2)
  // except on already-sorted input, where nothing shifts.
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let lo = 0, hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      comparisons++;
      frames.push(baseFrame(a, { compare: [mid, i], pivot: [i], line: 2, comparisons, swaps }));
      if (a[mid] <= key) lo = mid + 1;
      else hi = mid;
    }
    for (let j = i - 1; j >= lo; j--) {
      a[j + 1] = a[j];
      swaps++;
      frames.push(baseFrame(a, { swap: [j, j + 1], pivot: [lo], line: 3, comparisons, swaps }));
    }
    a[lo] = key;
    frames.push(baseFrame(a, { pivot: [lo], line: 4, comparisons, swaps }));
  }
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n\u00b2)", cases: {
    best: "O(n log n) \u2014 already sorted: binary search still runs, but nothing shifts",
    average: "O(n\u00b2) \u2014 comparisons are O(n log n), the shifts to open each gap dominate",
    worst: "O(n\u00b2) \u2014 reverse-sorted input shifts the whole prefix every time",
    note: "Insertion sort with a binary search for the insertion point (upper bound, so it stays stable): far fewer comparisons, the same number of moves. In place, O(1) extra space.",
  }, pseudocode:
`binaryInsertionSort(a): sorted prefix grows one by one
  for i = 1 \u2026 n-1: key = a[i]
    pos = upper bound of key in a[0..i-1] (binary search)  \u2190 compare
    shift a[pos..i-1] one place right  \u2190 shift
    a[pos] = key  \u2190 insert
array fully sorted` };
}

function doubleSelectionSort(input) {
  const a = input.slice(), frames = [];
  let comparisons = 0, swaps = 0;
  const done = [];
  frames.push(baseFrame(a, {}));
  // Double selection sort scans the unsorted middle once per pass
  // for BOTH its minimum and its maximum, then locks the minimum at
  // the left end and the maximum at the right end. Halving the
  // number of passes does not change the O(n^2) comparison total,
  // but it does at most two swaps per pass, so writes stay O(n).
  // Care is needed when the maximum sits at the left end: swapping
  // the minimum in moves the maximum to the minimum's old slot.
  const swap = (i, j, line) => {
    if (i === j) return;
    [a[i], a[j]] = [a[j], a[i]];
    swaps++;
    frames.push(baseFrame(a, { swap: [i, j], done: done.slice(), line, comparisons, swaps }));
  };
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    let min = lo, max = lo;
    for (let j = lo + 1; j <= hi; j++) {
      comparisons += 2;
      frames.push(baseFrame(a, { compare: [j], pivot: [min, max], done: done.slice(), line: 2, comparisons, swaps }));
      if (a[j] < a[min]) min = j;
      if (a[j] > a[max]) max = j;
    }
    swap(lo, min, 3);
    if (max === lo) max = min;
    swap(hi, max, 4);
    done.push(lo, hi);
    lo++; hi--;
  }
  if (lo === hi) done.push(lo);
  frames.push(baseFrame(a, { done: a.map((_, i) => i), line: 5, comparisons, swaps }));
  return { frames, complexity: "O(n²)", cases: {
    best: "O(n²) — every pass scans the whole unsorted middle for both extremes",
    average: "O(n²) — half as many passes as selection sort, the same comparison total",
    worst: "O(n²)",
    note: "Selection sort from both ends at once: one scan finds the minimum and the maximum, two swaps lock both in place. At most O(n) swaps total; in place, not stable.",
  }, pseudocode:
`doubleSelectionSort(a): lock both ends each pass
  lo = 0, hi = n-1
  while lo < hi: scan a[lo..hi] for min and max  ← compare
    swap a[lo], a[min]  (if max was at lo, it moved to min)  ← swap
    swap a[hi], a[max]; lo++, hi--  ← swap
array fully sorted` };
}

const SORTING = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, merge: mergeSort, quick: quickSort, heap: heapSort, shell: shellSort, counting: countingSort, radix: radixSort, bucket: bucketSort, cocktail: cocktailSort, gnome: gnomeSort, oddeven: oddEvenSort, comb: combSort, pancake: pancakeSort, cycle: cycleSort, strand: strandSort, stooge: stoogeSort, tim: timSort, pigeonhole: pigeonholeSort, bitonic: bitonicSort, tree: treeSort, flash: flashSort, intro: introSort, library: librarySort, americanflag: americanFlagSort, bead: beadSort, bingo: bingoSort, tournament: tournamentSort, dualpivot: dualPivotQuickSort, threeway: threeWayQuickSort, binaryinsertion: binaryInsertionSort, doubleselection: doubleSelectionSort };
