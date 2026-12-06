// Claude Jump Back
// Click a quoted snippet in one of YOUR messages -> scroll to where that text
// appears in an earlier answer, highlight it, and show a "Back" button.

// Created by : Ashutosh Aswani (Connect with me over here https://www.linkedin.com/in/ashutoshaswani/)


(() => {
  // ---- Selectors (verified against claude.ai markup, Dec 2026) ----
  const QUOTE_WRAP = '[data-cds="MessageAttachmentsQuote"]';
  // -----------------------------------------------------------------

  const style = document.createElement("style");
  style.textContent = `
    ::highlight(jb-highlight) { background: #ffd54a; color: #000; }
    ${QUOTE_WRAP} { cursor: pointer; }
    #jb-back {
      position: fixed; right: 20px; bottom: 110px; z-index: 99999;
      padding: 8px 14px; border: 0; border-radius: 999px;
      background: #d97757; color: #fff; font: 600 13px system-ui, sans-serif;
      cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.3);
    }`;
  document.head.appendChild(style);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (t) => t.replace(/\s+/g, " ").trim().toLowerCase();

  function scrollParent(el) {
    let p = el.parentElement;
    while (p) {
      const o = getComputedStyle(p).overflowY;
      if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p;
      p = p.parentElement;
    }
    return document.scrollingElement;
  }

  // Searchable string of page text, skipping quote blocks, inputs, our button.
  function buildIndex(quoteEl) {
    let text = "";
    const map = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest(`script,style,textarea,[contenteditable='true'],#jb-back,${QUOTE_WRAP}`))
          return NodeFilter.FILTER_REJECT;
        if (
          quoteEl.isConnected &&
          quoteEl.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING
        )
          return NodeFilter.FILTER_REJECT; // only text before the clicked quote
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let node;
    while ((node = walker.nextNode())) {
      const s = node.nodeValue;
      for (let i = 0; i < s.length; i++) {
        if (/\s/.test(s[i])) {
          if (text.length && text[text.length - 1] !== " ") {
            text += " ";
            map.push({ node, off: i });
          }
        } else {
          text += s[i].toLowerCase();
          map.push({ node, off: i });
        }
      }
    }
    return { text, map };
  }

  function needleFrom(quoteEl) {
    const raw = quoteEl.textContent || "";
    const parts = raw.split(/…|\.\.\./).map(norm).filter(Boolean);
    if (!parts.length) return "";
    return parts.sort((a, b) => b.length - a.length)[0].replace(/^["“”']+|["“”']+$/g, "");
  }

  function findRange(quoteEl, needle) {
    if (needle.length < 8) return null;
    const { text, map } = buildIndex(quoteEl);
    let idx = text.lastIndexOf(needle);
    let len = needle.length;
    if (idx === -1 && needle.length > 60) {
      const short = needle.slice(0, 60);
      idx = text.lastIndexOf(short);
      len = short.length;
    }
    if (idx === -1) return null;
    const a = map[idx];
    const b = map[idx + len - 1];
    const range = document.createRange();
    range.setStart(a.node, a.off);
    range.setEnd(b.node, b.off + 1);
    return range;
  }

  // Animated scroll that re-measures the target every frame, so layout shifts
  // (rows being measured/rendered mid-scroll) are absorbed instead of breaking it.
  async function stableScroll(sc, getTarget) {
    const t0 = performance.now();
    let still = 0;
    while (performance.now() - t0 < 5000) {
      const t = getTarget();
      if (!t) return false;
      const r = t.getBoundingClientRect();
      const c =
        sc === document.scrollingElement
          ? { top: 0, height: window.innerHeight }
          : sc.getBoundingClientRect();
      const delta = r.top + r.height / 2 - (c.top + c.height / 2);
      const abs = Math.abs(delta);
      if (abs < 2) {
        if (++still >= 8) return true;
      } else {
        still = 0;
        // ease-out: 15% of remaining distance per frame, capped, never below 2px
        const step = Math.sign(delta) * Math.min(abs, Math.max(2, Math.min(abs * 0.15, 160)));
        sc.scrollBy({ top: step, behavior: "instant" });
      }
      await new Promise(requestAnimationFrame);
    }
    return true;
  }

  let backBtn = null;
  let clearTimer = null;
  let busy = false;

  function showBack(sc, savedTop, turnKey) {
    if (backBtn) backBtn.remove();
    backBtn = document.createElement("button");
    backBtn.id = "jb-back";
    backBtn.textContent = "↓ Back to my question";
    backBtn.onclick = async () => {
      const btn = backBtn;
      backBtn = null;
      btn.remove();
      const find = () => (turnKey ? document.querySelector(`[data-turn-key="${turnKey}"]`) : null);
      // Row may be unloaded: jump near the saved spot first, then lock onto the row.
      if (!find()) {
        sc.scrollTo({ top: savedTop, behavior: "instant" });
        await sleep(150);
      }
      const done = await stableScroll(sc, find);
      if (!done) sc.scrollTo({ top: savedTop, behavior: "instant" });
    };
    document.body.appendChild(backBtn);
  }

  document.addEventListener(
    "click",
    async (e) => {
      const wrap = e.target.closest && e.target.closest(QUOTE_WRAP);
      if (!wrap || busy) return;
      const quoteEl = wrap.querySelector("blockquote");
      if (!quoteEl) return;

      busy = true;
      try {
        const needle = needleFrom(quoteEl);
        const sc = scrollParent(quoteEl);
        const savedTop = sc.scrollTop;

        let range = findRange(quoteEl, needle);
        // Old messages may be unloaded: scroll up in steps until the text appears.
        for (let i = 0; !range && i < 40; i++) {
          const before = sc.scrollTop;
          sc.scrollBy({ top: -sc.clientHeight * 0.8 });
          await sleep(200);
          range = findRange(quoteEl, needle);
          if (!range && sc.scrollTop === before) break; // reached the top
        }

        if (!range) {
          sc.scrollTo({ top: savedTop }); // not found: put the user back
          return;
        }

        const turnKey = (quoteEl.closest("[data-turn-key]") || {}).dataset?.turnKey;
        let cur = range;
        const getRange = () => {
          if (!cur || !cur.startContainer.isConnected) cur = findRange(quoteEl, needle);
          return cur;
        };
        await stableScroll(sc, getRange);
        range = getRange() || range;
        if (window.CSS && CSS.highlights) {
          CSS.highlights.set("jb-highlight", new Highlight(range));
          clearTimeout(clearTimer);
          clearTimer = setTimeout(() => CSS.highlights.delete("jb-highlight"), 4000);
        }
        showBack(sc, savedTop, turnKey);
      } finally {
        busy = false;
      }
    },
    true
  );
})();
