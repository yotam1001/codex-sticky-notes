(() => {
  const MARK = "codexStickyNotes";
  const VERSION = "0.7.0";
  const NOTE_COLOR = "#ffd45a";
  const PANEL_WIDTH = 310;
  const PROMPT_MARKER_START = "--- Sticky notes from highlighted response excerpts ---";
  const PROMPT_MARKER_END = "--- End sticky notes ---";
  const STORAGE_KEY = "codex-sticky-notes:v1";

  if (window[MARK]?.destroy) {
    window[MARK].destroy();
  }

  const state = {
    notes: loadNotes(),
    activeRangeText: "",
    activeAnchor: null,
    dragging: null,
    autoAppending: false,
  };

  const style = document.createElement("style");
  style.dataset.codexStickyNotes = "style";
  style.textContent = `
    .csn-note-button,
    .csn-note-panel,
    .csn-chip,
    .csn-toast {
      font-family: "Aptos", "Calibri", "Helvetica Neue", Arial, sans-serif;
      box-sizing: border-box;
    }
    .csn-note-button {
      position: fixed;
      z-index: 2147483644;
      display: none;
      align-items: center;
      justify-content: center;
      height: 30px;
      padding: 0 11px;
      border: 1px solid #c69118;
      border-radius: 5px;
      background: ${NOTE_COLOR};
      color: #241800;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 8px 20px rgba(0,0,0,.18);
      cursor: pointer;
    }
    .csn-note-panel {
      position: fixed;
      z-index: 2147483645;
      width: min(${PANEL_WIDTH}px, calc(100vw - 20px));
      border: 1px solid #c69118;
      border-radius: 5px;
      background: ${NOTE_COLOR};
      color: #261a00;
      box-shadow: 0 11px 30px rgba(0,0,0,.22);
      overflow: hidden;
    }
    .csn-note-panel[data-positioning="true"] {
      opacity: 0;
      pointer-events: none;
    }
    .csn-note-panel header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 30px;
      padding: 0 10px;
      background: rgba(255,255,255,.12);
      border-bottom: 1px solid rgba(120, 76, 0, .16);
      cursor: grab;
      user-select: none;
    }
    .csn-note-panel strong {
      font-size: 13px;
      line-height: 1;
    }
    .csn-note-panel button {
      border: 1px solid rgba(38,26,0,.2);
      border-radius: 5px;
      background: rgba(255,255,255,.28);
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .csn-close {
      width: 24px;
      height: 24px;
      padding: 0;
      line-height: 1;
      border-color: transparent !important;
      background: transparent !important;
    }
    .csn-note-panel textarea {
      width: 100%;
      min-height: 82px;
      resize: vertical;
      border: 0;
      outline: 0;
      padding: 10px;
      background: rgba(255,255,255,.38);
      color: #261a00;
      font: 14px/1.4 "Aptos", "Calibri", "Helvetica Neue", Arial, sans-serif;
    }
    .csn-actions {
      display: flex;
      justify-content: flex-end;
      gap: 7px;
      padding: 7px 10px 9px;
    }
    .csn-actions button {
      min-height: 30px;
      padding: 0 10px;
      font-size: 13px;
      font-weight: 650;
    }
    .csn-primary {
      background: #3e2a00 !important;
      color: #fff6d6 !important;
      border-color: #3e2a00 !important;
    }
    .csn-chip {
      position: fixed;
      z-index: 2147483643;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border: 1px solid #b98810;
      border-radius: 6px;
      background: ${NOTE_COLOR};
      color: #241800;
      font-size: 12px;
      font-weight: 750;
      box-shadow: 0 3px 12px rgba(0,0,0,.16);
      cursor: pointer;
    }
    .csn-drawer {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 2147483642;
      width: min(380px, calc(100vw - 36px));
      max-height: min(520px, calc(100vh - 36px));
      display: grid;
      grid-template-rows: auto 1fr auto;
      border: 1px solid rgba(0,0,0,.18);
      border-radius: 8px;
      background: #171717;
      color: #f4f4f0;
      box-shadow: 0 16px 42px rgba(0,0,0,.28);
      overflow: hidden;
    }
    .csn-drawer[hidden] {
      display: none;
    }
    .csn-drawer header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 42px;
      padding: 0 12px;
      border-bottom: 1px solid rgba(255,255,255,.1);
    }
    .csn-drawer h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
    }
    .csn-drawer-list {
      overflow: auto;
      padding: 8px;
    }
    .csn-empty {
      padding: 14px 12px;
      color: #aaa;
      font-size: 13px;
      line-height: 1.4;
    }
    .csn-note-row {
      display: grid;
      gap: 6px;
      padding: 10px;
      border: 1px solid rgba(255,255,255,.1);
      border-radius: 7px;
      background: #202020;
    }
    .csn-note-row + .csn-note-row {
      margin-top: 8px;
    }
    .csn-note-row blockquote {
      margin: 0;
      color: #d8d4c7;
      font-size: 12px;
      line-height: 1.35;
      border-left: 2px solid ${NOTE_COLOR};
      padding-left: 8px;
    }
    .csn-note-row p {
      margin: 0;
      color: #fff7da;
      font-size: 13px;
      line-height: 1.4;
      white-space: pre-wrap;
    }
    .csn-row-actions {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
    }
    .csn-drawer button {
      border: 1px solid rgba(255,255,255,.14);
      border-radius: 6px;
      background: #2a2a2a;
      color: #f4f4f0;
      font: 650 12px/1 "Aptos", "Calibri", "Helvetica Neue", Arial, sans-serif;
      cursor: pointer;
    }
    .csn-drawer .csn-icon-button {
      width: 28px;
      height: 28px;
      padding: 0;
    }
    .csn-drawer footer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid rgba(255,255,255,.1);
    }
    .csn-drawer footer button {
      min-height: 32px;
      padding: 0 10px;
    }
    .csn-drawer footer button:first-child {
      background: ${NOTE_COLOR};
      border-color: ${NOTE_COLOR};
      color: #241800;
    }
    .csn-toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      z-index: 2147483646;
      padding: 9px 12px;
      border-radius: 7px;
      background: #181818;
      color: #f7f7f2;
      border: 1px solid rgba(255,255,255,.12);
      box-shadow: 0 10px 26px rgba(0,0,0,.26);
      font-size: 13px;
    }
    .csn-global-toggle {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 2147483641;
      min-width: 34px;
      height: 34px;
      border: 1px solid #b98810;
      border-radius: 8px;
      background: ${NOTE_COLOR};
      color: #241800;
      font: 750 14px/1 "Aptos", "Calibri", "Helvetica Neue", Arial, sans-serif;
      box-shadow: 0 10px 26px rgba(0,0,0,.2);
      cursor: pointer;
    }
    .csn-drawer:not([hidden]) + .csn-global-toggle {
      display: none;
    }
  `;
  document.head.append(style);

  const noteButton = el("button", "csn-note-button", "Add note");
  noteButton.type = "button";
  document.body.append(noteButton);

  const drawer = el("section", "csn-drawer");
  drawer.hidden = state.notes.length === 0;
  drawer.innerHTML = `
    <header>
      <h2>Sticky notes</h2>
      <button class="csn-icon-button" type="button" data-action="hide" title="Hide sticky notes">x</button>
    </header>
    <div class="csn-drawer-list"></div>
    <footer>
      <button type="button" data-action="send">Send all</button>
      <button type="button" data-action="copy">Copy prompt</button>
      <button type="button" data-action="clear">Clear</button>
    </footer>
  `;
  document.body.append(drawer);

  const toggle = el("button", "csn-global-toggle", "0");
  toggle.type = "button";
  toggle.title = "Show sticky notes";
  document.body.append(toggle);

  drawer.addEventListener("click", (event) => {
    const action = event.target?.dataset?.action;
    const id = event.target?.closest("[data-note-id]")?.dataset?.noteId;
    if (action === "hide") drawer.hidden = true;
    if (action === "copy") copyPrompt();
    if (action === "send") sendPrompt();
    if (action === "clear") clearNotes();
    if (action === "delete" && id) deleteNote(id);
    if (action === "edit" && id) editNote(id);
  });

  toggle.addEventListener("click", () => {
    drawer.hidden = false;
  });

  noteButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
  });

  noteButton.addEventListener("click", () => {
    if (!state.activeRangeText || !state.activeAnchor) return;
    openPanel({
      selectedText: state.activeRangeText,
      rect: state.activeAnchor,
    });
    noteButton.style.display = "none";
  });

  document.addEventListener("selectionchange", handleSelectionChange);
  document.addEventListener("pointerup", scheduleSelectionCheck, true);
  document.addEventListener("mouseup", scheduleSelectionCheck, true);
  document.addEventListener("keyup", scheduleSelectionCheck, true);
  document.addEventListener("click", handlePotentialSend, true);
  document.addEventListener("keydown", handleComposerKeydown, true);
  document.addEventListener("scroll", renderChips, true);
  window.addEventListener("resize", renderChips);

  renderAll();

  window[MARK] = {
    version: VERSION,
    notes: state.notes,
    destroy,
    send: sendPrompt,
    copy: copyPrompt,
    clear: clearNotes,
  };

  function handleSelectionChange() {
    window.clearTimeout(handleSelectionChange.timer);
    handleSelectionChange.timer = window.setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (!text || text.length < 2 || !selection.rangeCount) {
        clearActiveSelection();
        return;
      }

      const range = selection.getRangeAt(0);
      if (shouldIgnoreSelection(range)) {
        clearActiveSelection();
        return;
      }

      const rect = usefulSelectionRect(range);
      if (!rect) {
        clearActiveSelection();
        return;
      }

      state.activeRangeText = text;
      state.activeAnchor = {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        right: rect.right + window.scrollX,
        bottom: rect.bottom + window.scrollY,
        scrollRefs: captureScrollRefs(range),
      };

      positionButton(noteButton, state.activeAnchor);
      noteButton.style.display = "inline-flex";
    }, 80);
  }

  function scheduleSelectionCheck(event) {
    if (event.target?.closest?.(".csn-note-button, .csn-note-panel, .csn-drawer, .csn-global-toggle")) return;
    handleSelectionChange();
  }

  function openPanel({ selectedText, rect, existingNote }) {
    document.querySelectorAll(".csn-note-panel").forEach((node) => node.remove());
    noteButton.style.display = "none";
    const panel = el("form", "csn-note-panel");
    const noteText = existingNote?.note || "";
    panel.dataset.positioning = "true";
    panel.innerHTML = `
      <header>
        <strong>${existingNote ? "Edit note" : "Add note"}</strong>
        <button class="csn-close" type="button" title="Close note editor">x</button>
      </header>
      <textarea name="note" placeholder="Add note"></textarea>
      <div class="csn-actions">
        <button type="button" data-action="cancel">Cancel</button>
        <button class="csn-primary" type="submit">Save</button>
      </div>
    `;
    panel.querySelector("textarea").value = noteText;
    document.body.append(panel);
    positionPanel(panel, rect);
    panel.dataset.positioning = "false";
    panel.querySelector("textarea").focus();

    const header = panel.querySelector("header");
    header.addEventListener("pointerdown", (event) => startDrag(event, panel));

    panel.addEventListener("click", (event) => {
      if (event.target.matches(".csn-close,[data-action='cancel']")) {
        panel.remove();
        clearActiveSelection();
      }
    });

    panel.addEventListener("submit", (event) => {
      event.preventDefault();
      const note = panel.elements.note.value.trim();
      if (!note) return;
      if (existingNote) {
        existingNote.note = note;
        existingNote.updatedAt = Date.now();
      } else {
        state.notes.push({
          id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
          selectedText,
          note,
          anchor: rect,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          url: location.href,
          title: document.title,
        });
      }
      saveNotes();
      renderAll();
      drawer.hidden = false;
      panel.remove();
      toast(existingNote ? "Note updated" : "Note saved");
    });
  }

  function startDrag(event, panel) {
    if (event.target.closest("button, textarea, input, select, [data-action]")) return;
    event.preventDefault();
    const start = {
      x: event.clientX,
      y: event.clientY,
      left: panel.offsetLeft,
      top: panel.offsetTop,
    };
    state.dragging = { panel, start };
    panel.setPointerCapture?.(event.pointerId);
    document.addEventListener("pointermove", dragPanel);
    document.addEventListener("pointerup", stopDrag, { once: true });
  }

  function dragPanel(event) {
    if (!state.dragging) return;
    const { panel, start } = state.dragging;
    panel.style.left = `${Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, start.left + event.clientX - start.x))}px`;
    panel.style.top = `${Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, start.top + event.clientY - start.y))}px`;
  }

  function stopDrag() {
    state.dragging = null;
    document.removeEventListener("pointermove", dragPanel);
  }

  function renderAll() {
    renderDrawer();
    renderChips();
    toggle.textContent = String(state.notes.length);
    toggle.hidden = state.notes.length === 0;
  }

  function renderDrawer() {
    const list = drawer.querySelector(".csn-drawer-list");
    list.textContent = "";
    if (state.notes.length === 0) {
      const empty = el("div", "csn-empty", "Select text in a Codex response to add a note.");
      list.append(empty);
      drawer.hidden = true;
      return;
    }
    state.notes.forEach((note, index) => {
      const row = el("article", "csn-note-row");
      row.dataset.noteId = note.id;
      row.innerHTML = `
        <blockquote></blockquote>
        <p></p>
        <div class="csn-row-actions">
          <button type="button" data-action="edit">Edit</button>
          <button type="button" data-action="delete">Delete</button>
        </div>
      `;
      row.querySelector("blockquote").textContent = `${index + 1}. ${clip(note.selectedText, 180)}`;
      row.querySelector("p").textContent = note.note;
      list.append(row);
    });
  }

  function renderChips() {
    document.querySelectorAll(".csn-chip").forEach((chip) => chip.remove());
    state.notes.forEach((note, index) => {
      if (!note.anchor) return;
      const rect = viewportRectFromAnchor(note.anchor);
      const clip = visibleClipForAnchor(note.anchor);
      if (!rectIntersects(rect, clip)) return;
      const chip = el("button", "csn-chip", String(index + 1));
      chip.type = "button";
      chip.title = note.note;
      chip.dataset.noteId = note.id;
      chip.style.left = `${Math.max(8, Math.min(window.innerWidth - 42, rect.right + 6))}px`;
      chip.style.top = `${Math.max(8, Math.min(window.innerHeight - 30, rect.top))}px`;
      chip.addEventListener("click", () => editNote(note.id));
      document.body.append(chip);
    });
  }

  function buildPrompt() {
    const lines = [
      PROMPT_MARKER_START,
      "Treat the sticky notes below as separate annotated questions about your previous response.",
      "Keep them separate from any normal prompt text that appears before this block.",
      "If there is a normal prompt before this block, answer it first. Then add a separate section titled \"Sticky note answers\".",
      "In \"Sticky note answers\", answer each note independently and in order, using the same note numbers.",
      "Do not merge these sticky-note questions into the main answer unless a note explicitly asks you to change the main answer.",
      "Each note includes the exact highlighted excerpt for context, followed by my question or instruction.",
      "If sticky notes conflict with each other or with the normal prompt, call out the conflict briefly inside the relevant numbered sticky-note answer.",
      "",
      "Sticky notes:",
      ...state.notes.flatMap((note, index) => [
        `Note ${index + 1}`,
        "Highlighted excerpt:",
        quoteBlock(note.selectedText),
        "Instruction/question:",
        note.note,
        "",
      ]),
      PROMPT_MARKER_END,
    ];
    return lines.join("\n").trim();
  }

  function appendNotesToComposer(target) {
    const baseText = stripExistingStickyBlock(getComposerText(target)).trimEnd();
    const prompt = buildPrompt();
    const nextText = baseText ? `${baseText}\n\n${prompt}` : prompt;
    setComposerText(target, nextText);
  }

  function stripExistingStickyBlock(text) {
    const start = text.indexOf(PROMPT_MARKER_START);
    if (start === -1) return text;
    const end = text.indexOf(PROMPT_MARKER_END, start);
    if (end === -1) return text.slice(0, start).trimEnd();
    return `${text.slice(0, start)}${text.slice(end + PROMPT_MARKER_END.length)}`.trim();
  }

  async function copyPrompt() {
    if (state.notes.length === 0) return;
    await navigator.clipboard.writeText(buildPrompt());
    toast("Sticky-note prompt copied");
  }

  async function sendPrompt() {
    if (state.notes.length === 0) return;
    const target = findComposer();
    if (!target) {
      await navigator.clipboard.writeText(buildPrompt());
      toast("Could not find composer; copied prompt");
      return;
    }

    appendNotesToComposer(target);
    toast("Sticky notes appended to composer");
  }

  function handlePotentialSend(event) {
    if (state.notes.length === 0 || state.autoAppending) return;
    const trigger = event.target?.closest?.("button, [role='button'], [type='submit'], [aria-label], [title]");
    if (!trigger || trigger.closest(".csn-note-panel, .csn-drawer, .csn-global-toggle, .csn-note-button")) return;
    if (!isLikelySendTrigger(trigger)) return;
    const target = findComposer();
    if (!target) return;
    autoAppendNotes(target);
  }

  function handleComposerKeydown(event) {
    if (state.notes.length === 0 || state.autoAppending) return;
    if (event.key !== "Enter" || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
    const target = event.target?.closest?.("textarea, [contenteditable='true'], [role='textbox'], input[type='text']");
    if (!target || target.closest(".csn-note-panel, .csn-drawer")) return;
    autoAppendNotes(target);
  }

  function autoAppendNotes(target) {
    state.autoAppending = true;
    appendNotesToComposer(target);
    window.setTimeout(() => {
      state.autoAppending = false;
    }, 0);
  }

  function findComposer() {
    const selectors = [
      "textarea",
      "[contenteditable='true']",
      "[role='textbox']",
      "input[type='text']",
    ];
    const candidates = selectors.flatMap((selector) => Array.from(document.querySelectorAll(selector)));
    return candidates
      .filter((node) => isVisible(node) && !node.closest(".csn-note-panel") && !node.closest(".csn-drawer"))
      .sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
  }

  function isLikelySendTrigger(node) {
    if (node.disabled || node.getAttribute("aria-disabled") === "true") return false;
    const label = [
      node.getAttribute("aria-label"),
      node.getAttribute("title"),
      node.getAttribute("data-testid"),
      node.getAttribute("data-test-id"),
      node.textContent,
      node.type,
    ].filter(Boolean).join(" ").toLowerCase();
    if (/\b(send|submit)\b/.test(label)) return true;
    if (/\b(arrow|up|paper plane|paper-plane)\b/.test(label) && node.closest("form, footer, [role='form']")) return true;
    return false;
  }

  function getComposerText(target) {
    if (target.isContentEditable || target.getAttribute("role") === "textbox") {
      return target.textContent || "";
    }
    return target.value || "";
  }

  function setComposerText(target, text) {
    target.focus();
    if (target.isContentEditable || target.getAttribute("role") === "textbox") {
      target.textContent = text;
      target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
      return;
    }
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target), "value");
    if (descriptor?.set) descriptor.set.call(target, text);
    else target.value = text;
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function editNote(id) {
    const note = state.notes.find((item) => item.id === id);
    if (!note) return;
    openPanel({ selectedText: note.selectedText, rect: note.anchor, existingNote: note });
  }

  function deleteNote(id) {
    state.notes = state.notes.filter((item) => item.id !== id);
    saveNotes();
    renderAll();
  }

  function clearNotes() {
    state.notes = [];
    saveNotes();
    renderAll();
    toast("Sticky notes cleared");
  }

  function positionButton(button, rect) {
    button.style.display = "inline-flex";
    const margin = 10;
    const buttonWidth = button.offsetWidth || 82;
    const buttonHeight = button.offsetHeight || 30;
    const currentRect = viewportRectFromAnchor(rect);
    const viewportTop = currentRect.top;
    const viewportLeft = currentRect.left;
    const viewportRight = currentRect.right;
    const viewportBottom = currentRect.bottom;
    const centerX = (viewportLeft + viewportRight) / 2;
    const belowTop = viewportBottom + 7;
    const aboveTop = viewportTop - buttonHeight - 7;
    const top = belowTop + buttonHeight <= window.innerHeight - margin
      ? belowTop
      : Math.max(margin, aboveTop);
    const left = Math.max(
      margin,
      Math.min(window.innerWidth - buttonWidth - margin, centerX - buttonWidth / 2),
    );

    button.style.left = `${left}px`;
    button.style.top = `${top}px`;
  }

  function positionPanel(panel, rect) {
    const margin = 10;
    const panelWidth = panel.offsetWidth || Math.min(PANEL_WIDTH, window.innerWidth - margin * 2);
    const panelHeight = panel.offsetHeight || 150;
    const fallback = {
      top: 90,
      left: window.innerWidth / 2 - panelWidth / 2,
      right: window.innerWidth / 2 + panelWidth / 2,
      bottom: 130,
    };
    const anchor = rect ? viewportRectFromAnchor(rect) : fallback;
    const viewportTop = anchor.top;
    const viewportLeft = anchor.left;
    const viewportRight = anchor.right;
    const viewportBottom = anchor.bottom;
    const centerX = (viewportLeft + viewportRight) / 2;
    const belowTop = viewportBottom + 8;
    const aboveTop = viewportTop - panelHeight - 8;
    const top = belowTop + panelHeight <= window.innerHeight - margin
      ? belowTop
      : Math.max(margin, aboveTop);
    const left = Math.max(
      margin,
      Math.min(window.innerWidth - panelWidth - margin, centerX - panelWidth / 2),
    );

    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  function viewportRectFromAnchor(anchor) {
    const delta = scrollDeltaForAnchor(anchor);
    const left = anchor.left - window.scrollX - delta.x;
    const top = anchor.top - window.scrollY - delta.y;
    const right = anchor.right - window.scrollX - delta.x;
    const bottom = anchor.bottom - window.scrollY - delta.y;
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function scrollDeltaForAnchor(anchor) {
    return (anchor.scrollRefs || []).reduce((delta, ref) => {
      const element = resolveElementPath(ref.path);
      if (!element) return delta;
      return {
        x: delta.x + (element.scrollLeft - ref.scrollLeft),
        y: delta.y + (element.scrollTop - ref.scrollTop),
      };
    }, { x: 0, y: 0 });
  }

  function visibleClipForAnchor(anchor) {
    const clip = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
    (anchor.scrollRefs || []).forEach((ref) => {
      const element = resolveElementPath(ref.path);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      clip.left = Math.max(clip.left, rect.left);
      clip.top = Math.max(clip.top, rect.top);
      clip.right = Math.min(clip.right, rect.right);
      clip.bottom = Math.min(clip.bottom, rect.bottom);
    });
    return clip;
  }

  function rectIntersects(rect, clip) {
    return rect.right >= clip.left && rect.left <= clip.right && rect.bottom >= clip.top && rect.top <= clip.bottom;
  }

  function captureScrollRefs(range) {
    const node = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    const refs = [];
    let current = node;
    while (current && current !== document.body && current !== document.documentElement) {
      if (isScrollableContainer(current)) {
        refs.push({
          path: elementPath(current),
          scrollLeft: current.scrollLeft,
          scrollTop: current.scrollTop,
        });
      }
      current = current.parentElement;
    }
    return refs;
  }

  function isScrollableContainer(element) {
    const style = getComputedStyle(element);
    const overflow = `${style.overflow} ${style.overflowX} ${style.overflowY}`;
    if (!/(auto|scroll|overlay)/.test(overflow)) return false;
    return element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1;
  }

  function elementPath(element) {
    const path = [];
    let current = element;
    while (current && current !== document.documentElement) {
      const parent = current.parentElement;
      if (!parent) break;
      path.unshift(Array.prototype.indexOf.call(parent.children, current));
      current = parent;
    }
    return path;
  }

  function resolveElementPath(path) {
    if (!Array.isArray(path)) return null;
    let current = document.documentElement;
    for (const index of path) {
      current = current?.children?.[index] || null;
      if (!current) return null;
    }
    return current;
  }

  function clearActiveSelection() {
    state.activeRangeText = "";
    state.activeAnchor = null;
    noteButton.style.display = "none";
  }

  function shouldIgnoreSelection(range) {
    const node = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    if (!node) return true;
    if (node.closest(".csn-note-panel, .csn-drawer, .csn-global-toggle")) return true;
    if (isEditableNode(node)) return true;
    return false;
  }

  function isEditableNode(node) {
    const editable = node.closest("textarea, input, select, [contenteditable='true'], [contenteditable='plaintext-only']");
    if (editable) return true;
    const roleTextbox = node.closest("[role='textbox']");
    return Boolean(roleTextbox && (
      roleTextbox.isContentEditable ||
      roleTextbox.matches("textarea, input") ||
      roleTextbox.getAttribute("contenteditable") === "true" ||
      roleTextbox.getAttribute("aria-multiline") === "true"
    ));
  }

  function usefulSelectionRect(range) {
    const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
    if (rects.length === 0) {
      const rect = range.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? rect : null;
    }
    const left = Math.min(...rects.map((rect) => rect.left));
    const top = Math.min(...rects.map((rect) => rect.top));
    const right = Math.max(...rects.map((rect) => rect.right));
    const bottom = Math.max(...rects.map((rect) => rect.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function saveNotes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.notes));
    window[MARK].notes = state.notes;
  }

  function loadNotes() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function quoteBlock(text) {
    return text
      .split(/\r?\n/)
      .map((line) => `> ${line}`)
      .join("\n");
  }

  function clip(text, length) {
    return text.length > length ? `${text.slice(0, length - 1)}...` : text;
  }

  function isVisible(node) {
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function toast(message) {
    const existing = document.querySelector(".csn-toast");
    existing?.remove();
    const node = el("div", "csn-toast", message);
    document.body.append(node);
    window.setTimeout(() => node.remove(), 1800);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function destroy() {
    document.removeEventListener("selectionchange", handleSelectionChange);
    document.removeEventListener("pointerup", scheduleSelectionCheck, true);
    document.removeEventListener("mouseup", scheduleSelectionCheck, true);
    document.removeEventListener("keyup", scheduleSelectionCheck, true);
    document.removeEventListener("click", handlePotentialSend, true);
    document.removeEventListener("keydown", handleComposerKeydown, true);
    document.removeEventListener("scroll", renderChips, true);
    window.removeEventListener("resize", renderChips);
    document.querySelectorAll("[data-codex-sticky-notes], .csn-note-button, .csn-note-panel, .csn-chip, .csn-drawer, .csn-global-toggle, .csn-toast").forEach((node) => node.remove());
    delete window[MARK];
  }
})();
