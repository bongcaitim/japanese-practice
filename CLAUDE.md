# Hiragana Practice

A small static website with two hiragana learning games. No framework, no build step, no backend.

## Files

| File | What it is |
|---|---|
| `index.html` | Home page linking both games |
| `kana.html` | **Kana typing**: one hiragana is shown, the learner types its romaji |
| `words.html` | Three word games in one file, picked by URL: `?m=write` **Write words** (romaji → hiragana, on-screen kana keys or a Japanese keyboard; the default), `?m=read` **Read words** (hiragana → romaji), `?m=cards` **Word flashcards** (either direction, saved as `cdir`). Real words made only from the selected rows. Each has its own nav entry and home card |
| `tools/check.mjs` | Syntax check for the inline scripts (`node tools/check.mjs`) |

Each page is one self-contained HTML file: its CSS is in `<style>`, its JavaScript is in one `<script>` at the end of `<body>`, wrapped in `{ }`. Keep it that way unless asked to split things up. The only external resource is Google Fonts (Klee One for kana, Zen Kaku Gothic New for UI text).

## Running it

Open `index.html` in a browser, or serve the folder:

```
npx serve .
# or
python -m http.server 8000
```

## Design rules (keep consistent across all pages)

- Colours are CSS variables in `:root` using `light-dark()`: white paper, indigo `--ai`, vermilion `--verm`, practice-grid `--grid`. Dark mode follows the system and `data-theme` on `<html>`.
- Kana are always set in **Klee One** (textbook stroke shapes). UI text uses Zen Kaku Gothic New.
- The header (`.top`) carries the same `<nav class="nav">` on every page. When adding a page, add it to the nav in **all** pages and mark the current one with `aria-current="page"`.
- Correct answers get the vermilion "maru" circle and a chime; wrong answers shake and must be retyped before continuing.
- Works on phones: 44px tap targets, layouts stack below 600px, nothing may widen a 360px screen.
- Respect `prefers-reduced-motion`.

## Data and logic

- **Kana rows** are defined in the `ROWS` array in each game (basic rows, dakuten rows, yōon combination rows; `words.html` also has an "extra" row for small っ).
- **Spelling styles**: Hepburn (default) or Kunrei. Alternatives live in `ALT` (kana.html) and `KUN` (words.html). を accepts wo/o and ん accepts n/nn in both games.
- **Word list**: `WORDS_RAW` in `words.html`, format `kana|English meaning;` separated by semicolons. A word is only offered when every kana unit in it belongs to a selected row (see `units()` and `pool()`). Romaji is generated from the kana by `roma()`, so never store romaji by hand. Check new words are real, common Japanese written in hiragana.
- **Mistake hints**: `diagnose()` in both games (and `diagnoseR()` for hiragana → romaji in words.html). Look-alike kana tips are in `LOOK`.
- **Saved data** is in `localStorage` (always wrapped in try/catch):
  - kana.html: `hiraganaTyping.v1` (settings), `hiraganaTyping.pb.*` (personal bests per row selection)
  - words.html: `hiraganaWords.v1` (settings), `hiraganaWords.pb.*`
  If you change the shape of saved settings, keep old saved values working (merge with defaults, as the code does now).
- **Sound** uses the Web Audio API and is unlocked on any tap or key press (browsers block audio until then). Don't remove `unlock()`.

## Before finishing a change

1. `node tools/check.mjs` passes.
2. Open each changed page and play a short round: a correct answer, a wrong answer plus retype, the results screen, and the ↻ restart button.
3. Check a narrow (phone) width and dark mode.

## Origin

Both games were first built as Claude artifacts, then combined here into one site. The artifact versions are not updated automatically: this folder is now the source of truth.
