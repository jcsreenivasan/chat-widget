/* ============================================================
   CHAT WIDGET — chat-widget.js

   Button animation sequence (runs once on page load):
     0s  – 2s  : Logo only
     2s  – 4s  : Logo + "Ask AI Advisor" (fades in)
     4s+       : "Ask AI Advisor" fades out → questions type one by one
     After Q3  : Type-area fades out → back to logo only
   ============================================================ */

(function () {
  'use strict';

  // ── Image paths (update these if your images live in a subfolder) ──
  const LAUNCHER_LOGO_SRC = 'ai-logo.png';   // bottom-right logo button
  const CHAT_LOGO_SRC     = 'logo.png';      // chat popup header logo

  // ── CSS injection ──────────────────────────────────────────────
  const _style = document.createElement('style');
  _style.textContent = `/* ============================================================
   CHAT WIDGET — chat-widget.css
   ============================================================ */

/* ── Design tokens ─────────────────────────────────────────── */
:root {
  /* Glass (chat popup) */
  --cw-glass-bg:       rgba(8, 8, 22, 0.96);
  --cw-glass-border:   rgba(139, 92, 246, 0.22);
  --cw-glass-divider:  rgba(255, 255, 255, 0.07);

  /* Button shadows */
  --cw-shadow-btn:       0 2px 12px rgba(0, 0, 0, 0.10),
                         0 1px 3px  rgba(0, 0, 0, 0.07);
  --cw-shadow-btn-hover: 0 6px 24px rgba(0, 0, 0, 0.14),
                         0 2px 6px  rgba(0, 0, 0, 0.09);

  --cw-spring:    cubic-bezier(0.34, 1.42, 0.64, 1);
  --cw-ease-out:  cubic-bezier(0.22, 1, 0.36, 1);
}

/* ── Chat popup ─────────────────────────────────────────────── */
.cw-chat {
  position: fixed;
  bottom: 96px;
  right: 28px;
  width: 340px;
  height: 480px;
  border-radius: 20px;
  background: var(--cw-glass-bg);
  border: 1px solid var(--cw-glass-border);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.10),
              0 12px 40px rgba(0, 0, 0, 0.30);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  z-index: 9998;

  opacity: 0;
  transform: scale(0.92) translateY(14px);
  transform-origin: bottom right;
  pointer-events: none;
  visibility: hidden;
  transition: opacity 220ms ease,
              transform 340ms var(--cw-spring),
              visibility 0ms 340ms;
}

.cw-chat--open {
  opacity: 1;
  transform: scale(1) translateY(0);
  pointer-events: auto;
  visibility: visible;
  transition: opacity 200ms ease,
              transform 340ms var(--cw-spring),
              visibility 0ms 0ms;
}

.cw-chat__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 14px 13px;
  border-bottom: 1px solid var(--cw-glass-divider);
  flex-shrink: 0;
}

.cw-chat__logo {
  width: 26px;
  height: 26px;
  object-fit: contain;
  flex-shrink: 0;
}

.cw-chat__title {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  flex: 1;
  -webkit-font-smoothing: antialiased;
}

.cw-chat__close {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.45);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 150ms ease, color 150ms ease;
}

.cw-chat__close:hover {
  background: rgba(255, 255, 255, 0.13);
  color: rgba(255, 255, 255, 0.80);
}

.cw-chat__body {
  flex: 1;
}

/* ── Widget wrapper ─────────────────────────────────────────── */
.cw-widget {
  position: fixed;
  bottom: 28px;
  right: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  z-index: 9999;
  pointer-events: none;
}

.cw-widget > * {
  pointer-events: auto;
}

/* ── Launcher button ────────────────────────────────────────── */
.cw-launcher-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cw-launcher-row > * {
  align-self: center;
}

.cw-launcher {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 16px 0 12px;
  border-radius: 26px;
  border: 1.5px solid rgba(0, 0, 0, 0.10);
  cursor: pointer;
  background: #FFFFFF;
  color: #111827;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  box-shadow: var(--cw-shadow-btn);
  white-space: nowrap;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  user-select: none;

  transition: opacity 250ms ease,
              transform 200ms var(--cw-ease-out),
              box-shadow 200ms var(--cw-ease-out),
              background 150ms ease,
              border-color 150ms ease,
              width 320ms var(--cw-ease-out);
}

.cw-launcher:hover {
  transform: translateY(-2px) scale(1.02);
  background: #F5F5FA;
  border-color: rgba(79, 70, 229, 0.20);
  box-shadow: var(--cw-shadow-btn-hover);
}

.cw-launcher:active {
  transform: scale(0.98);
  background: #EDEDF8;
  box-shadow: var(--cw-shadow-btn);
  transition-duration: 80ms;
}

.cw-launcher:focus-visible {
  outline: 3px solid rgba(79, 70, 229, 0.35);
  outline-offset: 3px;
}

.cw-logo {
  width: 63px;
  height: 63px;
  object-fit: contain;
  flex-shrink: 0;
  cursor: pointer;
  opacity: 0;
  transform: translateY(20px);
  animation: cw-launcher-enter 520ms var(--cw-spring) 200ms forwards;
}

/* Static "Ask AI Advisor" label */
.cw-launcher__label {
  transition: opacity 180ms ease;
}

/* ── Inline typing area (inside button) ─────────────────────── */
.cw-launcher__type-area {
  display: none; /* JS sets to inline-flex */
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.cw-launcher__prefix {
  font-size: 15px;
  font-weight: 700;
  color: #4F46E5;
  flex-shrink: 0;
  letter-spacing: -0.01em;
  margin-right: 6px;
}

.cw-launcher__typed-text {
  font-size: 15px;
  font-weight: 500;
  color: #111827;
  letter-spacing: -0.01em;
}

/* Cursor on white background — brand indigo, no glow */
.cw-launcher__cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: #4F46E5;
  margin-left: 2px;
  vertical-align: text-bottom;
  flex-shrink: 0;
  animation: cw-cursor-blink 530ms step-end infinite;
}

/* ── Button entry class (Phase 2 smooth slide-in from right) ── */
.cw-launcher--entering {
  animation: cw-button-enter 780ms var(--cw-ease-out) both;
}

/* ── Keyframes ──────────────────────────────────────────────── */

@keyframes cw-button-enter {
  from {
    opacity: 0;
    transform: translateX(22px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes cw-launcher-enter {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes cw-cursor-blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}

/* ── Responsive ─────────────────────────────────────────────── */
@media (max-width: 480px) {
  .cw-widget {
    bottom: 16px;
    right: 16px;
  }

  .cw-launcher {
    font-size: 14px;
    height: 48px;
    padding: 0 14px 0 10px;
  }

  .cw-chat {
    width: calc(100vw - 32px);
    right: 16px;
    bottom: 80px;
  }
}

/* Respect reduced-motion */
@media (prefers-reduced-motion: reduce) {
  .cw-logo,
  .cw-launcher__cursor {
    animation: none !important;
  }

  .cw-logo {
    opacity: 1;
    transform: none;
  }
}`;
  document.head.appendChild(_style);

  const QUESTIONS = [
    "What are today's rates?",
    'How much can I afford?',
    '30 yr vs 15 yr rates?',
  ];

  const CONFIG = {
    typeSpeed:     28,    // ms per character (forward)
    eraseSpeed:    9,     // ms per character (backspace)
    readPause:     1600,  // ms to hold completed question
    thinkingPause: 380,   // ms cursor blinks between questions
  };

  // ── Utilities ───────────────────────────────────────────────

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function forceReflow(el) { void el.offsetHeight; }

  // ── Typewriter engine ────────────────────────────────────────

  async function typeText(el, text, speed, isStopped) {
    for (let i = 1; i <= text.length; i++) {
      if (isStopped()) return false;
      el.textContent = text.slice(0, i);
      if (i < text.length) await wait(speed);
    }
    return true;
  }

  async function eraseText(el, speed, isStopped) {
    let text = el.textContent;
    while (text.length > 0) {
      if (isStopped()) return false;
      text = text.slice(0, -1);
      el.textContent = text;
      await wait(speed);
    }
    return true;
  }

  // ── Main sequence ────────────────────────────────────────────

  async function startSequence(launcher, onOpen, registerStop) {
    const labelEl = document.getElementById('cw-launcher-label');
    if (!labelEl) return;

    // Build the inline type-area (hidden until phase 3)
    const typeArea = document.createElement('span');
    typeArea.className = 'cw-launcher__type-area';

    const prefixEl = document.createElement('span');
    prefixEl.className = 'cw-launcher__prefix';
    prefixEl.textContent = 'Ask: ';

    const textEl = document.createElement('span');
    textEl.className = 'cw-launcher__typed-text';

    const cursorEl = document.createElement('span');
    cursorEl.className = 'cw-launcher__cursor';

    typeArea.appendChild(prefixEl);
    typeArea.appendChild(textEl);
    typeArea.appendChild(cursorEl);
    launcher.appendChild(typeArea);

    /**
     * Synchronously measure the button's natural pixel width for a given
     * content state. All DOM changes are restored before any repaint.
     *
     * @param {boolean}     showLabel    — whether label is visible
     * @param {string|null} questionText — full question text, or null to hide type-area
     */
    function measureWidth(showLabel, questionText) {
      const sd = launcher.style.display;
      const sl = labelEl.style.display;
      const so = labelEl.style.opacity;
      const st = typeArea.style.display;
      const sx = textEl.textContent;
      const sw = launcher.style.width;

      launcher.style.display = 'flex'; // ensure visible for measurement
      labelEl.style.display  = showLabel ? '' : 'none';
      labelEl.style.opacity  = '1';
      typeArea.style.display = questionText != null ? 'inline-flex' : 'none';
      if (questionText != null) textEl.textContent = questionText;
      launcher.style.width = 'auto';
      forceReflow(launcher);
      const w = launcher.offsetWidth;

      launcher.style.display = sd;
      labelEl.style.display  = sl;
      labelEl.style.opacity  = so;
      typeArea.style.display = st;
      textEl.textContent     = sx;
      launcher.style.width   = sw;

      return w + 2; // 2px safety margin
    }

    // ── State ──
    let stopped = false;
    let currentFullText = '';

    function stopAnimation() {
      if (stopped) return;
      stopped = true;
      textEl.textContent = currentFullText;
      cursorEl.style.animation = 'none';
      cursorEl.style.opacity   = '0';
    }

    registerStop(stopAnimation);

    // ════════════════════════════════════════════════════════════
    // PHASE 1 — Logo only (2 seconds)
    // ════════════════════════════════════════════════════════════
    launcher.style.display = 'none';
    labelEl.style.display  = 'none';

    await wait(2000);
    if (stopped) return;

    // ════════════════════════════════════════════════════════════
    // PHASE 2 — Spring-in button showing "Ask AI Advisor" (2 seconds)
    // ════════════════════════════════════════════════════════════
    const labelW = measureWidth(true, null);

    // Prepare button at target width, then trigger spring entrance
    labelEl.style.display  = '';
    labelEl.style.opacity  = '1';
    launcher.style.width   = labelW + 'px';
    launcher.style.display = 'flex';
    launcher.classList.add('cw-launcher--entering');
    forceReflow(launcher); // ensure animation starts from scratch

    await wait(2000); // hold "Ask AI Advisor" for 2 seconds
    launcher.classList.remove('cw-launcher--entering');
    if (stopped) return;

    // ════════════════════════════════════════════════════════════
    // PHASE 3 — Questions type one by one (single pass, no loop)
    // ════════════════════════════════════════════════════════════

    // Fade out label while simultaneously resizing to Q1 width
    const q0W = measureWidth(false, QUESTIONS[0]);
    labelEl.style.opacity = '0';
    launcher.style.width  = q0W + 'px';

    await wait(200); // label fade-out completes
    if (stopped) return;
    labelEl.style.display = 'none';

    // Fade in type-area
    typeArea.style.display  = 'inline-flex';
    typeArea.style.opacity  = '0';
    forceReflow(typeArea);
    typeArea.style.transition = 'opacity 180ms ease';
    typeArea.style.opacity    = '1';

    await wait(350); // fade-in + brief cursor blink before first char
    if (stopped) return;

    for (let i = 0; i < QUESTIONS.length; i++) {
      if (stopped) break;

      const text = QUESTIONS[i];
      currentFullText = text;

      // For Q2 and Q3: resize button to exact width, wait for transition
      if (i > 0) {
        launcher.style.width = measureWidth(false, text) + 'px';
        await wait(CONFIG.thinkingPause);
        if (stopped) break;
      }

      const typeDone = await typeText(textEl, text, CONFIG.typeSpeed, () => stopped);
      if (!typeDone || stopped) break;

      await wait(CONFIG.readPause);
      if (stopped) break;

      const eraseDone = await eraseText(textEl, CONFIG.eraseSpeed, () => stopped);
      if (!eraseDone || stopped) break;
    }

    if (stopped) return;

    // ════════════════════════════════════════════════════════════
    // PHASE 4 — Return to logo only
    // ════════════════════════════════════════════════════════════
    typeArea.style.transition = 'opacity 200ms ease';
    typeArea.style.opacity    = '0';

    await wait(220);
    typeArea.style.display   = 'none';
    cursorEl.style.animation = 'none';

    // Fade out and hide button, leaving just the logo
    launcher.style.opacity = '0';
    await wait(270); // opacity transition (250ms) completes
    launcher.style.display = 'none';
    launcher.style.width   = '';
  }

  // ── HTML injection ────────────────────────────────────────────

  function injectMarkup() {
    if (document.getElementById('cw-launcher')) return; // guard: already in page

    // Chat popup
    const chatEl = document.createElement('div');
    chatEl.id = 'cw-chat';
    chatEl.className = 'cw-chat';
    chatEl.setAttribute('aria-hidden', 'true');
    chatEl.setAttribute('role', 'dialog');
    chatEl.setAttribute('aria-label', 'AI Advisor Chat');
    chatEl.innerHTML =
      '<div class="cw-chat__header">' +
        '<img src="' + CHAT_LOGO_SRC + '" class="cw-chat__logo" alt="" width="26" height="26" />' +
        '<span class="cw-chat__title">Ask AI Advisor</span>' +
        '<button id="cw-chat-close" class="cw-chat__close" aria-label="Close chat" type="button">' +
          '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">' +
            '<path d="M1 1L11 11M11 1L1 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '</svg>' +
        '</button>' +
      '</div>' +
      '<div class="cw-chat__body"></div>';

    // Widget wrapper
    const widgetEl = document.createElement('div');
    widgetEl.id = 'cw-widget';
    widgetEl.className = 'cw-widget';
    widgetEl.innerHTML =
      '<div class="cw-launcher-row">' +
        '<img id="cw-logo" class="cw-logo" src="' + LAUNCHER_LOGO_SRC + '" alt="AI Advisor" width="63" height="63" />' +
        '<button id="cw-launcher" class="cw-launcher" aria-label="Ask AI Advisor" type="button">' +
          '<span id="cw-launcher-label" class="cw-launcher__label">Ask AI Advisor</span>' +
        '</button>' +
      '</div>';

    document.body.appendChild(chatEl);
    document.body.appendChild(widgetEl);
  }

  // ── Init ─────────────────────────────────────────────────────

  function init() {
    injectMarkup();

    const launcher  = document.getElementById('cw-launcher');
    const chatEl    = document.getElementById('cw-chat');
    const chatClose = document.getElementById('cw-chat-close');

    const logoEl    = document.getElementById('cw-logo');

    if (!launcher || !chatEl) {
      console.warn('[chat-widget] Required elements not found.');
      return;
    }

    let stopBubble = null;

    function openChat() {
      chatEl.setAttribute('aria-hidden', 'false');
      chatEl.classList.add('cw-chat--open');
    }

    function closeChat() {
      chatEl.setAttribute('aria-hidden', 'true');
      chatEl.classList.remove('cw-chat--open');
    }

    launcher.addEventListener('click', function () {
      if (stopBubble) stopBubble();
      if (chatEl.classList.contains('cw-chat--open')) {
        closeChat();
      } else {
        openChat();
      }
    });

    if (chatClose) {
      chatClose.addEventListener('click', closeChat);
    }

    if (logoEl) {
      logoEl.addEventListener('click', function () {
        if (stopBubble) stopBubble();
        if (chatEl.classList.contains('cw-chat--open')) {
          closeChat();
        } else {
          openChat();
        }
      });
    }

    startSequence(
      launcher,
      openChat,
      function (fn) { stopBubble = fn; }
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
