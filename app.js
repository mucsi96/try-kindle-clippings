// ── Sample clipping data ─────────────────────────────────────────────
// Each word can optionally be flagged as "warning" (e.g. already known,
// duplicate, low-confidence OCR, etc.).

const sampleClipping = {
  title: "Atomic Habits — James Clear",
  text: "You do not rise to the level of your goals. You fall to the level of your systems.",
  warningWords: ["rise", "fall", "level"],
};

// ── State ────────────────────────────────────────────────────────────

const selectedWords = new Set(); // words chosen for card creation
let activeMenuSpan = null; // span that the context menu was opened on

// ── DOM refs ─────────────────────────────────────────────────────────

const clippingTextEl = document.getElementById("clipping-text");
const cardListEl = document.getElementById("card-list");
const createCardsBtn = document.getElementById("create-cards-btn");
const contextMenu = document.getElementById("context-menu");
const ctxRemoveBtn = document.getElementById("ctx-remove");

// ── Render clipping text as clickable spans ──────────────────────────

function renderClipping({ text, warningWords }) {
  clippingTextEl.innerHTML = "";

  const words = text.split(/\s+/);
  words.forEach((raw, i) => {
    const span = document.createElement("span");
    span.classList.add("word");
    span.textContent = raw;
    span.dataset.word = raw.toLowerCase().replace(/[^a-z'-]/g, "");

    if (warningWords.includes(span.dataset.word)) {
      span.classList.add("warning");
    }

    // Auto-select non-warning words by default
    if (!span.classList.contains("warning")) {
      span.classList.add("selected");
      selectedWords.add(span.dataset.word);
    }

    span.addEventListener("click", onSpanClick);
    span.addEventListener("contextmenu", onSpanContextMenu);

    clippingTextEl.appendChild(span);

    // Add whitespace between words
    if (i < words.length - 1) {
      clippingTextEl.appendChild(document.createTextNode(" "));
    }
  });

  refreshCardList();
}

// ── Span click — toggle selection ────────────────────────────────────

function onSpanClick(e) {
  // If context menu is open, ignore this click (it will be closed by the
  // document-level listener).
  if (!contextMenu.hidden) return;

  const span = e.currentTarget;
  const word = span.dataset.word;

  if (span.classList.contains("warning")) {
    // For warning spans, open context menu on left-click too
    showContextMenu(span, e.clientX, e.clientY);
    return;
  }

  // Normal toggle
  if (selectedWords.has(word)) {
    selectedWords.delete(word);
    syncSpanStates(word, false);
  } else {
    selectedWords.add(word);
    syncSpanStates(word, true);
  }

  refreshCardList();
}

// ── Right-click context menu on any span ─────────────────────────────

function onSpanContextMenu(e) {
  e.preventDefault();
  showContextMenu(e.currentTarget, e.clientX, e.clientY);
}

function showContextMenu(span, x, y) {
  activeMenuSpan = span;
  contextMenu.hidden = false;
  contextMenu.style.left = `${x}px`;
  contextMenu.style.top = `${y}px`;

  // Keep menu within viewport
  requestAnimationFrame(() => {
    const rect = contextMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      contextMenu.style.left = `${window.innerWidth - rect.width - 8}px`;
    }
    if (rect.bottom > window.innerHeight) {
      contextMenu.style.top = `${window.innerHeight - rect.height - 8}px`;
    }
  });
}

function hideContextMenu() {
  contextMenu.hidden = true;
  activeMenuSpan = null;
}

// ── "Remove" action from context menu ────────────────────────────────

ctxRemoveBtn.addEventListener("click", () => {
  if (!activeMenuSpan) return;

  const word = activeMenuSpan.dataset.word;

  // Remove from selection set
  selectedWords.delete(word);

  // Update all matching spans in the clipping
  syncSpanStates(word, false);

  refreshCardList();
  hideContextMenu();
});

// ── Helpers ──────────────────────────────────────────────────────────

/** Sync the "selected" class on every span that shares the given word. */
function syncSpanStates(word, isSelected) {
  clippingTextEl.querySelectorAll(".word").forEach((s) => {
    if (s.dataset.word === word) {
      s.classList.toggle("selected", isSelected);
    }
  });
}

/** Rebuild the visible card list and toggle the bulk-create button. */
function refreshCardList() {
  cardListEl.innerHTML = "";

  const sorted = [...selectedWords].sort();
  sorted.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    cardListEl.appendChild(li);
  });

  createCardsBtn.disabled = selectedWords.size === 0;
}

// ── Close context menu on outside click / Escape ─────────────────────

document.addEventListener("click", (e) => {
  if (!contextMenu.contains(e.target)) {
    hideContextMenu();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    hideContextMenu();
  }
});

// ── Bulk create cards ────────────────────────────────────────────────

createCardsBtn.addEventListener("click", () => {
  const words = [...selectedWords].sort();
  alert(`Creating ${words.length} card(s):\n\n${words.join(", ")}`);
});

// ── Init ─────────────────────────────────────────────────────────────

renderClipping(sampleClipping);
