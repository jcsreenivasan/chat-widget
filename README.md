# Chat Widget

An animated AI advisor chat widget — zero dependencies, no build step, one `<script>` tag.

---

## Quick integration (under 5 minutes)

### Step 1 — Copy 3 files into your project

```
chat-widget.js
ai-logo.png
logo.png
```

All three files must be in the same folder (or update the paths — see below).

### Step 2 — Add one `<script>` tag before `</body>`

```html
<script src="/path/to/chat-widget.js"></script>
```

That's it. The widget injects its own CSS and HTML at runtime — no other changes needed.

---

## Update image paths

If the images live in a subfolder (e.g. `/assets/`), open `chat-widget.js` and update the two constants near the top of the file:

```js
const LAUNCHER_LOGO_SRC = 'ai-logo.png';   // bottom-right launcher logo
const CHAT_LOGO_SRC     = 'logo.png';      // chat popup header logo
```

Change them to match your paths, e.g.:

```js
const LAUNCHER_LOGO_SRC = '/assets/ai-logo.png';
const CHAT_LOGO_SRC     = '/assets/logo.png';
```

---

## Customisable values

All customisation is done inside `chat-widget.js`. No other files need editing.

| What | Where in the file | Default |
|---|---|---|
| Rotating questions in the launcher button | `QUESTIONS` array (~line 15) | 3 mortgage questions |
| Button label text | `'Ask AI Advisor'` string in `injectMarkup()` and the `cw-launcher__label` span | `Ask AI Advisor` |
| Chat popup title | `'Ask AI Advisor'` string in `cw-chat__title` span inside `injectMarkup()` | `Ask AI Advisor` |
| Typewriter speed | `CONFIG.typeSpeed` / `CONFIG.eraseSpeed` | 28ms / 9ms per character |
| How long each question is held | `CONFIG.readPause` | 1600ms |

---

## How it works

The widget runs a one-time animation sequence on page load:

1. **0 – 2 s** — Logo animates in (bottom-right corner)
2. **2 – 4 s** — "Ask AI Advisor" button springs in from the right
3. **4 s+** — Button cycles through the `QUESTIONS` array (typewriter effect)
4. **After last question** — Button fades out; logo remains as the click target

Clicking the logo or button at any point opens the chat popup and stops the animation.

---

## Live demo

Open `index.html` in a browser (no server needed) to see the full animation and chat popup in action. The demo page also loads `chat-widget.css` as a separate stylesheet — this is intentional so the CSS stays readable during development. The self-contained `chat-widget.js` includes all the same CSS inline.

---

## Files reference

| File | Purpose |
|---|---|
| `chat-widget.js` | Self-contained widget — include this in production |
| `chat-widget.css` | Standalone stylesheet — used by the demo only |
| `index.html` | Demo page — open locally to preview the widget |
| `ai-logo.png` | Launcher logo (bottom-right button) |
| `logo.png` | Chat popup header logo |
