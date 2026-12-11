# Japanese Practice

A small static website for learning Japanese: kana games and a study roadmap, with more Japanese learning tools to come. No framework, no build step, no backend.

## Files

| File | What it is |
|---|---|
| `index.html` | Home page: pick a script (step 1), then a game (steps 2 and 3) |
| `kana.html` | **Kana typing**: one kana is shown, the learner types its romaji |
| `words.html` | Three word games in one file, picked by URL: `?m=write` **Write words** (romaji → kana, on-screen kana keys, a Japanese keyboard or handwriting; the default), `?m=read` **Read words** (kana → romaji), `?m=cards` **Word flashcards** (either direction, saved as `cdir`). Real words made only from the selected rows. Each has its own nav entry and home card |
| `vocab.html` | **Vocab review**: Anki-style spaced repetition. The learner exports a deck from Anki as "Notes in Plain Text" and loads it here (`parse()` reads Anki's `#separator:`/`#html:`/`#… column:` headers and quoted fields, `guess()` picks the columns, furigana `漢字[かんじ]` is handled; deck HTML is only read through `DOMParser`, never `innerHTML`). Day intervals with ease like Anki: Again (back in this session), Good, Easy (`next()`). New words come in deck order, `nNew` a day. A `.zip` (one .txt plus sound files, read by `unzip()` with no library) adds word audio: files go to IndexedDB, cards keep the `[sound:…]` name in `a`, and `say()` plays it, or the browser's Japanese voice when there is none. `dir` picks the side shown first (Japanese or meaning); meaning-first cards have their own progress (key prefixed `r\t`, like Anki reverse cards) and their audio waits for the back. The first tag of a note (Anki's `#tags column:`) is kept as `t`, shown on the card as its lesson (`Lesson_01` → "Lesson 1", `lab()`), and `les` limits new words to one tag. Optional example sentence and meaning columns (`s`, `e`) feed the **Word list** view (`list()`, one lesson at a time, `ll`): each word's audio and its example read by the browser's Japanese voice (`play()`). No word data or audio is stored in the repo |
| `roadmap.html` | **Roadmap** from kana to JLPT N4 (Minna no Nihongo I and II). Kana milestones tick themselves from `kanaLog.v1` (thresholds in `M`: a round of 20+ questions with those row groups fully selected, passed on 2 different days); textbook steps are ticked by hand |
| `kanji.html` | **Kanji**: 270 N5/N4 kanji in 27 themed groups of 10 (tags like `N5_01_numbers`). Each card: meaning, on/kun readings, two example words with furigana, a simple example sentence (Anki furigana ` 漢字[かんじ]`), all read aloud by the browser's Japanese voice, and stroke order drawn from KanjiVG paths (`STROKES`, CC BY-SA 3.0, credited in the footer). The rows live in `DATA` (tab-separated); "download the list" turns them into an Anki plain-text file for Vocab review. Check new sentences give every kanji a reading |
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
- The header (`.top`) carries the same `<nav class="nav">` on every page. When adding a page, add it to the nav in **all** pages and mark the current one with `aria-current="page"`. Each link has a long label (`.lg`) and a short phone label (`.sm`) so the nav stays on one line below 600px.
- Correct answers get the vermilion "maru" circle and a chime; wrong answers shake and must be retyped before continuing.
- Works on phones: 44px tap targets, layouts stack below 600px, nothing may widen a 360px screen.
- Respect `prefers-reduced-motion`.

## Data and logic

- **Scripts**: the site-wide choice is `localStorage` key `kanaScript` (`hira`, `kata` or `both`), set on the home page or any game's settings. Rows and kana are stored **in hiragana**; katakana is derived with `toKata()`, and every lookup (`ALL`, `ALT`, `KUN`, `DAKU`…) uses the hiragana form (`toHira()`, or `q.h` in kana.html).
- **Kana rows** are defined in the `ROWS` array in each game (basic rows, dakuten rows, yōon combination rows, and the katakana-only "foreign sounds" row ふぁ/てぃ/しぇ… marked `kata:1`; `words.html` also has "extra" rows for small っ and the katakana long-vowel bar ー). Rows marked `kata:1` are hidden when the script is hiragana (`visRows()`).
- **Spelling styles**: Hepburn (default) or Kunrei. Alternatives live in `ALT` (kana.html) and `KUN` (words.html). を accepts wo/o and ん accepts n/nn in both games.
- **Word lists**: `WORDS_RAW` (hiragana) and `KATA_RAW` (katakana, mostly loanwords) in `words.html`, format `kana|English meaning;` separated by semicolons. A word is only offered when every kana unit in it belongs to a selected row (see `units()` and `pool()`). Romaji is generated from the kana by `roma()`, so never store romaji by hand. ー is romanised by repeating the vowel (コーヒー → koohii; ko-hi- and kōhī are also accepted). Check new words are real, common Japanese in the usual script. Avoid words where は/へ/を are particles (the romaji would be wrong).
- **Mistake hints**: `diagnose()` in both games (and `diagnoseR()` for hiragana → romaji in words.html). Look-alike kana tips are in `LOOK`.
- **Saved data** is in `localStorage` (always wrapped in try/catch):
  - kana.html: `hiraganaTyping.v1` (settings), `hiraganaTyping.pb.*` (personal bests per row selection)
  - words.html: `hiraganaWords.v1` (settings), `hiraganaWords.pb.*`
  - kana.html and words.html append each timed, non-drill round to `kanaLog.v1` (last 500): `{d, g:'kana'|'read'|'write', s, full:[row groups fully selected], n, acc, avg}`; roadmap.html reads it
  - vocab.html: `vocab.v1` (`{cards:[{f,x,m,a,t,s,e}], name, nNew, auto, dir:'jp'|'vi', les, ll}`: front, extra back line, meaning, sound file name, first tag, example sentence and its meaning; `les` is the tag new words come from, '' for all; `ll` is the lesson open in the word list; `auto` plays audio when a card appears), IndexedDB `vocab.audio` (store `f`: sound file name → Blob), `vocab.p.v1` (`{p:{'front\tmeaning':{d:due date,i:interval days,e:ease,l:lapses}}, day, nw}`). Progress is keyed by front + meaning, so re-importing a deck keeps it
  - kanji.html: `kanji.v1` (`{g: group tag}`, the open group)
  - roadmap.html: `roadmap.v1` (`{stepId: date}` for ticked steps)
  - all pages: `kanaScript`. Personal-best keys get a `.kata` or `.both` suffix for those scripts (hiragana keys are unchanged).
  If you change the shape of saved settings, keep old saved values working (merge with defaults, as the code does now).
- **Typing box** (words.html), kept steady for phone keyboards and handwriting input:
  - The squares are one fixed-height row (`.sheet`, `--n` squares, at least 8 when writing). It must never wrap or change height while typing, or the input below jumps.
  - The input text is left-aligned so earlier characters don't shift as new ones arrive.
  - While an IME or handwriting candidate is composing, the answer is not checked, Enter does not submit, and the box is not cleared (`comp`, `pend`, `advance()`).
  - When writing, an exact match is accepted without Enter. Wrong answers still need Enter.
  - With on-screen keys, `.fb` reserves room for a tip so the keys don't move.
- **Sound** uses the Web Audio API and is unlocked on any tap or key press (browsers block audio until then). Don't remove `unlock()`.

## Before finishing a change

1. `node tools/check.mjs` passes.
2. Open each changed page and play a short round: a correct answer, a wrong answer plus retype, the results screen, and the ↻ restart button.
3. Check a narrow (phone) width and dark mode.

## Origin

Both games were first built as Claude artifacts, then combined here into one site. The artifact versions are not updated automatically: this folder is now the source of truth.
