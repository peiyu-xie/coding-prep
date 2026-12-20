# Coding Prep Log

A small static site that records the coding questions I've practiced: the question, my answer, a clean version, complexity, tips, mistakes, and follow-up questions.

**Live site:** https://peiyu-xie.github.io/coding-prep/

## Add a problem

1. Copy `problems/q02.md` to `problems/qNN.md` and edit it.
   - The header between `---` lines holds the metadata: `id`, `number`, `title`, `difficulty` (Easy / Medium / Hard), `topic`, `source`, `status` (solved / review / todo), `date`, `time`, `space`, `tags`.
   - Each `## Heading` becomes a section. Usual ones: **Question**, **My Answer**, **Clean Version**, **Complexity**, **Tips**, **Mistakes I Made**, **Follow-ups**.
   - In **Follow-ups**, start each question with `### ` and put the answer under it. They show as collapsible items.
2. Run `python build.py` to regenerate `data/problems.json`.
3. Commit and push. GitHub Pages updates in about a minute.

## Reference pages

`notes/data-structures.md` and `notes/functions.md` are Python cheat sheets, shown at `#/notes/data-structures` and `#/notes/functions`. Edit the markdown and push; no build step. Each `## ` heading becomes a card and a link at the top of the page. To add another page, add its file to `notes/` and its name to `NOTES` in `app.js`.

## Run locally

```
python -m http.server 8000
```
Then open http://localhost:8000. (Opening `index.html` directly as a file won't load the data.)

## How it works

Plain HTML, CSS and JavaScript with no build framework. `build.py` turns the markdown files into one JSON file; `app.js` renders the list, filters, topics and problem pages from it, using [marked](https://marked.js.org/) for markdown and [highlight.js](https://highlightjs.org/) for code.
