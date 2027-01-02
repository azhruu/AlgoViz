/* AlgoViz — UI wiring, including race mode (two algorithms, one array). */
"use strict";

const $ = (id) => document.getElementById(id);
const ALGO_NAMES = {
  bubble: "Bubble Sort", selection: "Selection Sort", insertion: "Insertion Sort",
  merge: "Merge Sort", quick: "Quick Sort", heap: "Heap Sort", shell: "Shell Sort",
  counting: "Counting Sort", radix: "Radix Sort", bucket: "Bucket Sort", cocktail: "Cocktail Shaker Sort", gnome: "Gnome Sort", oddeven: "Odd-Even Sort", comb: "Comb Sort", pancake: "Pancake Sort", cycle: "Cycle Sort", strand: "Strand Sort", stooge: "Stooge Sort", tim: "Tim Sort", pigeonhole: "Pigeonhole Sort", bitonic: "Bitonic Sort", tree: "Tree Sort", flash: "Flash Sort", intro: "Intro Sort", library: "Library Sort", americanflag: "American Flag Sort", bead: "Bead Sort", bingo: "Bingo Sort", tournament: "Tournament Sort", dualpivot: "Dual-Pivot Quick Sort", threeway: "Three-Way Quick Sort", binaryinsertion: "Binary Insertion Sort", doubleselection: "Double Selection Sort",
  linear: "Linear Search", binary: "Binary Search",
  stack: "Stack", queue: "Queue", linkedlist: "Linked List",
  doublylinkedlist: "Doubly Linked List", bst: "Binary Search Tree",
  avl: "AVL Tree", hashtable: "Hash Table", heapviz: "Heap",
  graph: "Graph — BFS / DFS / Dijkstra / A*", hanoi: "Tower of Hanoi",
  fibonacci: "Fibonacci Recursion Tree",
};

const player = new Player($("stage"), {
  steps: $("statStep"),
  comparisons: $("statComparisons"),
  swaps: $("statSwaps"),
  complexity: $("statComplexity"),
  status: $("statStatus"),
});
const playerB = new Player($("stageB"), {
  steps: $("statStepB"),
  comparisons: $("statComparisonsB"),
  swaps: $("statSwapsB"),
  complexity: $("statComplexityB"),
  status: $("statStatusB"),
});

/* Interactive stack and queue panels (structures.js); reset on each
   build into them. */
const stackViz = initStackViz();
const queueViz = initQueueViz();
const linkedListViz = initLinkedListViz();
const doublyLinkedListViz = initDoublyLinkedListViz();
const bstViz = initBstViz();
const avlViz = initAvlViz();
const hashViz = initHashViz();
const heapViz = initHeapViz();
const graphViz = initGraphViz();
const hanoiViz = initHanoiViz();
const fibViz = initFibViz();
/* Switching BFS / DFS swaps the pseudocode and case notes to match
   the selected traversal — but only while the graph panel is showing. */
graphViz.onModeChange = () => {
  if ($("algoSelect").value !== "graph") return;
  const info = graphViz.info;
  pseudoLines = info.pseudocode.split("\n");
  $("pseudocode").textContent = info.pseudocode;
  renderCaseNotes($("caseNotes"), info.cases);
};

let pseudoLines = [];
let pseudoLinesB = [];
let raceMode = false;
let raceDeclared = false;
/* Set by "Apply array"; null means a fresh random array each build. */
let customArray = null;
/* The array currently on screen (custom or random) — what a share link replays. */
let currentArray = null;
/* Search target typed by the user; null means auto-pick a value from the
   array (so the demo usually finds something) on each build. */
let targetOverride = null;
const MAX_CUSTOM_SIZE = 120;
const MAX_CUSTOM_VALUE = 999;

/* Parse a comma/space-separated list of whole numbers.
   Returns { values } on success, or { error } with a plain message. */
const SORTING_KEYS = ["bubble", "selection", "insertion", "merge", "quick", "heap", "shell", "counting", "radix", "bucket", "cocktail", "gnome", "oddeven", "comb", "pancake", "cycle", "strand", "stooge", "tim", "pigeonhole", "bitonic", "tree", "flash", "intro", "library", "americanflag", "bead", "bingo", "tournament", "dualpivot", "threeway", "binaryinsertion", "doubleselection"];

/* Share links: encode the current algorithm (+ race B) and the array on
   screen into the URL hash, so a link replays the same visualization.
   Format: #algo=bubble&arr=42,7,19
           #algo=bubble&race=1&algoB=quick&arr=42,7,19
   decodeShareState returns null for anything malformed or unknown, so a
   bad link just loads the default view. */
function encodeShareState(algo, algoB, race, values) {
  const parts = ["algo=" + encodeURIComponent(algo)];
  if (race && SORTING_KEYS.includes(algo) && SORTING_KEYS.includes(algoB)) {
    parts.push("race=1", "algoB=" + encodeURIComponent(algoB));
  }
  if (values && values.length > 0) parts.push("arr=" + values.join(","));
  return "#" + parts.join("&");
}

function decodeShareState(hash) {
  if (!hash || hash.charAt(0) !== "#") return null;
  const params = new URLSearchParams(hash.slice(1));
  const algo = params.get("algo");
  if (!algo || !Object.prototype.hasOwnProperty.call(ALGO_NAMES, algo)) return null;
  const out = { algo, race: false, algoB: null, values: null };
  const arr = params.get("arr");
  if (arr !== null) {
    const parsed = parseCustomArray(arr);
    if (parsed.error) return null;
    out.values = parsed.values;
  }
  if (params.get("race") === "1") {
    const algoB = params.get("algoB");
    if (!SORTING_KEYS.includes(algo) || !SORTING_KEYS.includes(algoB)) return null;
    out.race = true;
    out.algoB = algoB;
  }
  return out;
}

function parseCustomArray(text) {
  const parts = text.split(/[\s,;]+/).filter((p) => p.length > 0);
  if (parts.length < 2)
    return { error: "Enter at least 2 numbers, e.g. 42, 7, 19, 3, 88." };
  if (parts.length > MAX_CUSTOM_SIZE)
    return { error: `At most ${MAX_CUSTOM_SIZE} numbers — you entered ${parts.length}.` };
  const values = [];
  for (const part of parts) {
    if (!/^-?\d+$/.test(part))
      return { error: `"${part}" is not a whole number.` };
    const n = parseInt(part, 10);
    if (n < 0 || n > MAX_CUSTOM_VALUE)
      return { error: `Numbers must be between 0 and ${MAX_CUSTOM_VALUE} — got ${n}.` };
    values.push(n);
  }
  return { values };
}

function showCustomError(message) {
  const el = $("customError");
  el.textContent = message;
  el.hidden = false;
}

function clearCustomError() {
  $("customError").hidden = true;
  $("customError").textContent = "";
}

player.onLine = (line) => {
  $("pseudocode").innerHTML = pseudoLines
    .map((l, i) => (i === line ? `<span class="hl">▸ ${l}</span>` : `  ${l}`))
    .join("\n");
};
playerB.onLine = (line) => {
  $("pseudocodeB").innerHTML = pseudoLinesB
    .map((l, i) => (i === line ? `<span class="hl">▸ ${l}</span>` : `  ${l}`))
    .join("\n");
};

/* The winner is decided by total frames (fewer steps = faster finish);
   equal frames fall back to fewer comparisons, then a dead heat. */
function declareWinner() {
  if (!raceMode || raceDeclared) return;
  const doneA = player.pos >= player.frames.length - 1;
  const doneB = playerB.pos >= playerB.frames.length - 1;
  if (!doneA || !doneB) return;
  raceDeclared = true;
  const framesA = player.frames.length, framesB = playerB.frames.length;
  const nameA = ALGO_NAMES[$("algoSelect").value];
  const nameB = ALGO_NAMES[$("algoSelectB").value];
  const lastA = player.frames[framesA - 1] || { comparisons: 0 };
  const lastB = playerB.frames[framesB - 1] || { comparisons: 0 };
  const el = $("raceResult");
  let text, winner = null;
  if (framesA < framesB) {
    text = `🏆 ${nameA} wins — ${framesA} steps vs ${framesB} for ${nameB}.`;
    winner = "A";
  } else if (framesB < framesA) {
    text = `🏆 ${nameB} wins — ${framesB} steps vs ${framesA} for ${nameA}.`;
    winner = "B";
  } else if (lastA.comparisons !== lastB.comparisons) {
    const aWins = lastA.comparisons < lastB.comparisons;
    text = `🏆 ${aWins ? nameA : nameB} wins on comparisons `
      + `(${Math.min(lastA.comparisons, lastB.comparisons)} vs `
      + `${Math.max(lastA.comparisons, lastB.comparisons)}) — same ${framesA} steps.`;
    winner = aWins ? "A" : "B";
  } else {
    text = `Dead heat — ${nameA} and ${nameB} both finished in ${framesA} steps `
      + `with ${lastA.comparisons} comparisons.`;
  }
  el.textContent = text;
  el.hidden = false;
  if (winner === "A") $("stageWrapA").classList.add("winner");
  if (winner === "B") $("stageWrapB").classList.add("winner");
  if (!winner) {
    $("stageWrapA").classList.add("winner");
    $("stageWrapB").classList.add("winner");
  }
}
player.onFinish = declareWinner;
playerB.onFinish = declareWinner;

/* Render the best / average / worst case notes for one algorithm. */
function renderCaseNotes(el, cases) {
  el.innerHTML = "";
  [["Best", cases.best], ["Average", cases.average], ["Worst", cases.worst]]
    .forEach(([label, text]) => {
      const row = document.createElement("div");
      const tag = document.createElement("span");
      tag.textContent = label;
      const value = document.createElement("strong");
      value.textContent = text;
      row.append(tag, value);
      el.appendChild(row);
    });
  const note = document.createElement("p");
  note.className = "case-note";
  note.textContent = cases.note;
  el.appendChild(note);
}

function build() {
  const size = parseInt($("sizeRange").value, 10);
  // A custom array overrides the size slider until it is cleared
  // (shuffle, or moving the size slider, goes back to random arrays).
  const arr = customArray || randomArray(size);   // one shared array: a fair race
  currentArray = arr;
  const algo = $("algoSelect").value;

  // Searching runs on one stage only: race mode is a sorting feature.
  // The stack and queue are interactive, not playback: each has its
  // own panel.
  const isSearch = Object.prototype.hasOwnProperty.call(SEARCHING, algo);
  const isStack = algo === "stack";
  const isQueue = algo === "queue";
  const isLinkedList = algo === "linkedlist";
  const isDoublyLinkedList = algo === "doublylinkedlist";
  const isBst = algo === "bst";
  const isAvl = algo === "avl";
  const isHash = algo === "hashtable";
  const isHeap = algo === "heapviz";
  const isGraph = algo === "graph";
  const isHanoi = algo === "hanoi";
  const isFib = algo === "fibonacci";
  const isStructure = isStack || isQueue || isLinkedList || isDoublyLinkedList || isBst || isAvl || isHash || isHeap || isGraph || isHanoi || isFib;
  if ((isSearch || isStructure) && raceMode) {
    raceMode = false;
    $("raceToggle").checked = false;
  }
  $("targetLabel").hidden = !isSearch;
  $("raceToggle").closest("label").hidden = isSearch || isStructure;
  document.body.classList.toggle("racing", raceMode);
  $("stackPanel").hidden = !isStack;
  $("queuePanel").hidden = !isQueue;
  $("linkedListPanel").hidden = !isLinkedList;
  $("doublyLinkedListPanel").hidden = !isDoublyLinkedList;
  $("bstPanel").hidden = !isBst;
  $("avlPanel").hidden = !isAvl;
  $("hashPanel").hidden = !isHash;
  $("heapPanel").hidden = !isHeap;
  $("graphPanel").hidden = !isGraph;
  $("hanoiPanel").hidden = !isHanoi;
  $("fibPanel").hidden = !isFib;
  $("stagesWrap").hidden = isStructure;
  $("statsA").hidden = isStructure;
  $("sizeLabel").hidden = isStructure;
  $("customLabel").hidden = isStructure;
  $("applyArrayBtn").hidden = isStructure;
  $("shuffleBtn").hidden = isStructure;
  $("presetGroup").hidden = isStructure;
  $("shareBtn").hidden = isStructure;
  $("speedLabel").hidden = isStructure;
  $("playBtn").hidden = isStructure;
  $("stepBtn").hidden = isStructure;
  if (!raceMode) {
    $("algoBLabel").hidden = true;
    $("stageWrapB").hidden = true;
    $("statsB").hidden = true;
    $("caseNotesB").hidden = true;
    $("pseudocodeB").hidden = true;
  }

  if (isStack) {
    pseudoLines = STACK_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = STACK_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), STACK_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    stackViz.reset();
    return;
  }

  if (isQueue) {
    pseudoLines = QUEUE_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = QUEUE_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), QUEUE_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    queueViz.reset();
    return;
  }

  if (isLinkedList) {
    pseudoLines = LINKED_LIST_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = LINKED_LIST_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), LINKED_LIST_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    linkedListViz.reset();
    return;
  }

  if (isDoublyLinkedList) {
    pseudoLines = DOUBLY_LINKED_LIST_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = DOUBLY_LINKED_LIST_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), DOUBLY_LINKED_LIST_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    doublyLinkedListViz.reset();
    return;
  }

  if (isAvl) {
    pseudoLines = AVL_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = AVL_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), AVL_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    avlViz.reset();
    return;
  }

  if (isHash) {
    pseudoLines = HASH_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = HASH_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), HASH_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    hashViz.reset();
    return;
  }

  if (isHeap) {
    pseudoLines = HEAP_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = HEAP_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), HEAP_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    heapViz.reset();
    return;
  }

  if (isGraph) {
    const info = graphViz.info;
    pseudoLines = info.pseudocode.split("\n");
    $("pseudocode").textContent = info.pseudocode;
    renderCaseNotes($("caseNotes"), info.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    graphViz.reset();
    return;
  }

  if (isHanoi) {
    pseudoLines = HANOI_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = HANOI_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), HANOI_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    hanoiViz.reset();
    return;
  }

  if (isFib) {
    pseudoLines = FIB_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = FIB_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), FIB_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    fibViz.reset();
    return;
  }

  if (isBst) {
    pseudoLines = BST_INFO.pseudocode.split("\n");
    $("pseudocode").textContent = BST_INFO.pseudocode;
    renderCaseNotes($("caseNotes"), BST_INFO.cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    player.stop();
    playerB.stop();
    bstViz.reset();
    return;
  }

  if (isSearch) {
    // No typed target: pick a random element so the demo usually finds it.
    let target = targetOverride;
    if (target === null) {
      target = arr[Math.floor(Math.random() * arr.length)];
      $("targetInput").value = target;
    }
    const { frames, complexity, pseudocode, cases, foundIndex } = SEARCHING[algo](arr, target);
    pseudoLines = pseudocode.split("\n");
    player.speed = parseInt($("speedRange").value, 10);
    player.endStatus = foundIndex === -1
      ? `Not found — ${target} is not in the array`
      : `Found ✓ — ${target} at index ${foundIndex}`;
    player.load(frames, complexity);
    $("pseudocode").textContent = pseudocode;
    $("stageLabelA").textContent = `${ALGO_NAMES[algo]} — target ${target}`
      + (algo === "binary" ? " · array sorted first" : "");
    renderCaseNotes($("caseNotes"), cases);
    raceDeclared = false;
    $("raceResult").hidden = true;
    $("raceResult").textContent = "";
    $("stageWrapA").classList.remove("winner");
    $("stageWrapB").classList.remove("winner");
    playerB.stop();
    return;
  }

  player.endStatus = null;
  const { frames, complexity, pseudocode, cases } = SORTING[algo](arr);
  pseudoLines = pseudocode.split("\n");
  player.speed = parseInt($("speedRange").value, 10);
  player.load(frames, complexity);
  $("pseudocode").textContent = pseudocode;
  $("stageLabelA").textContent = ALGO_NAMES[algo];
  renderCaseNotes($("caseNotes"), cases);

  raceDeclared = false;
  $("raceResult").hidden = true;
  $("raceResult").textContent = "";
  $("stageWrapA").classList.remove("winner");
  $("stageWrapB").classList.remove("winner");

  if (raceMode) {
    const algoB = $("algoSelectB").value;
    const resB = SORTING[algoB](arr);
    pseudoLinesB = resB.pseudocode.split("\n");
    playerB.speed = player.speed;
    playerB.load(resB.frames, resB.complexity);
    $("pseudocodeB").textContent = resB.pseudocode;
    $("stageLabelB").textContent = ALGO_NAMES[algoB];
    renderCaseNotes($("caseNotesB"), resB.cases);
  } else {
    playerB.stop();
  }
}

$("algoSelect").addEventListener("change", build);
$("algoSelectB").addEventListener("change", build);
$("sizeRange").addEventListener("input", () => {
  customArray = null;              // back to random arrays
  $("customArrayInput").value = "";
  clearCustomError();
  build();
});
$("shuffleBtn").addEventListener("click", shuffle);
function shuffle() {
  customArray = null;
  $("customArrayInput").value = "";
  clearCustomError();
  build();
}
/* Array presets — one click loads a sorted, reversed or nearly sorted
   array at the current size, so best / worst / almost-sorted behaviour
   is visible without typing numbers. A preset is a custom array: it
   survives rebuilds and is captured by share links, until shuffle or
   the size slider goes back to random arrays. */
function applyPreset(kind) {
  const size = parseInt($("sizeRange").value, 10);
  const sorted = randomArray(size).sort((a, b) => a - b);
  if (kind === "sorted") {
    customArray = sorted;
  } else if (kind === "reversed") {
    customArray = sorted.slice().reverse();
  } else {
    // Nearly sorted: a sorted array with ~10% of adjacent pairs swapped.
    customArray = sorted.slice();
    const swaps = Math.max(1, Math.floor(size / 10));
    for (let i = 0; i < swaps; i++) {
      const j = Math.floor(Math.random() * (size - 1));
      const tmp = customArray[j];
      customArray[j] = customArray[j + 1];
      customArray[j + 1] = tmp;
    }
  }
  $("customArrayInput").value = customArray.join(", ");
  clearCustomError();
  build();
}
$("presetSortedBtn").addEventListener("click", () => applyPreset("sorted"));
$("presetReversedBtn").addEventListener("click", () => applyPreset("reversed"));
$("presetNearlyBtn").addEventListener("click", () => applyPreset("nearly"));
$("applyArrayBtn").addEventListener("click", () => {
  const { values, error } = parseCustomArray($("customArrayInput").value);
  if (error) {
    showCustomError(error);
    return;
  }
  customArray = values;
  clearCustomError();
  build();
});
/* Copy a link that replays this exact visualization: same algorithm
   (and race B), same array. Falls back to a temporary textarea when the
   clipboard API is unavailable (e.g. non-secure contexts). */
$("shareBtn").addEventListener("click", async () => {
  const btn = $("shareBtn");
  const url = window.location.origin + window.location.pathname
    + encodeShareState($("algoSelect").value, $("algoSelectB").value, raceMode, currentArray);
  let copied = false;
  try {
    await navigator.clipboard.writeText(url);
    copied = true;
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
    document.body.removeChild(ta);
  }
  const label = btn.textContent;
  btn.textContent = copied ? "✓ Link copied" : "Copy failed — copy the URL manually";
  setTimeout(() => { btn.textContent = label; }, 2000);
});
$("targetInput").addEventListener("change", (e) => {
  const n = parseInt(e.target.value, 10);
  targetOverride = Number.isInteger(n) && n >= 0 && n <= MAX_CUSTOM_VALUE ? n : null;
  if (Object.prototype.hasOwnProperty.call(SEARCHING, $("algoSelect").value)) build();
});
$("speedRange").addEventListener("input", (e) => {
  player.speed = parseInt(e.target.value, 10);
  playerB.speed = player.speed;
});
$("raceToggle").addEventListener("change", (e) => {
  raceMode = e.target.checked;
  $("algoBLabel").hidden = !raceMode;
  $("stageWrapB").hidden = !raceMode;
  $("statsB").hidden = !raceMode;
  $("caseNotesB").hidden = !raceMode;
  $("pseudocodeB").hidden = !raceMode;
  document.body.classList.toggle("racing", raceMode);
  build();
});
/* The play button always mirrors the players' real state: it flips back
   to "▶ Play" when playback finishes on its own, when a rebuild (shuffle,
   algorithm or size change) reloads the frames, and when Step pauses a
   running animation — not only when the button itself is clicked. In race
   mode it stays on Pause until both players have stopped. */
function syncPlayButton() {
  const playing = player.playing || (raceMode && playerB.playing);
  const btn = $("playBtn");
  btn.textContent = playing ? "⏸ Pause" : "▶ Play";
  btn.setAttribute("aria-pressed", playing ? "true" : "false");
}
player.onStateChange = syncPlayButton;
playerB.onStateChange = syncPlayButton;

/* The same actions the buttons run, shared with the keyboard shortcuts. */
function togglePlay() {
  if (raceMode) {
    if (player.playing || playerB.playing) { player.stop(); playerB.stop(); }
    else { player.play(); playerB.play(); }
  } else {
    player.toggle();
  }
}
function stepOnce() {
  player.stop();
  player.step();
  if (raceMode) { playerB.stop(); playerB.step(); }
}
function restartPlayback() {
  player.restart();
  if (raceMode) playerB.restart();
}
$("playBtn").addEventListener("click", togglePlay);
$("stepBtn").addEventListener("click", stepOnce);

/* Keyboard shortcuts — Space play/pause, → step, ← restart, S shuffle.
   Ignored while typing in a field, so Space still types spaces there;
   a focused button is blurred first so Space does not also click it. */
document.addEventListener("keydown", (e) => {
  const t = e.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (t && t.tagName === "BUTTON") t.blur();
  if (e.key === " ") {
    e.preventDefault();
    if (!$("playBtn").hidden) togglePlay();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    if (!$("stepBtn").hidden) stepOnce();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    if (!$("playBtn").hidden) restartPlayback();
  } else if (e.key === "s" || e.key === "S") {
    if (!$("shuffleBtn").hidden) shuffle();
  }
});

/* A shared link restores its algorithm, array and race setup before the
   first build, so the link replays exactly what was shared. */
const shared = decodeShareState(window.location.hash);
if (shared) {
  $("algoSelect").value = shared.algo;
  if (shared.race) {
    raceMode = true;
    $("raceToggle").checked = true;
    $("algoSelectB").value = shared.algoB;
  }
  if (shared.values) {
    customArray = shared.values;
    $("customArrayInput").value = shared.values.join(", ");
  }
}

build();
