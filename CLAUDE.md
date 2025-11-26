# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Node.js utility that transforms AI-generated HTML documentation into semantically structured, professionally styled pages with Tailwind CSS. Parses HTML using jsdom, applies pattern-based transformations, and formats output with Prettier.

## Commands

```bash
# Install dependencies
npm install

# Transform a single HTML file
node transform.js path/to/file.html

# Transform with quiet mode (less output)
node transform.js path/to/file.html --quiet

# Run test transformation on example file
npm test
```

## Architecture

The project consists of a single main module (`transform.js`) with a `DocsHTMLTransformer` class that:

1. Parses HTML files using jsdom
2. Looks for `<article class="docs-content">` as the transformation target
3. Applies these transformations in order:
   - **Callouts**: Detects `Note:`, `Tip:`, `Warning:`, `Important:`, `Caution:`, `Best Practice:`, `Optimization:` patterns in paragraphs
   - **Steps**: Transforms `<h3>Step N: Title</h3>` into numbered step containers with badges
   - **UI Paths**: Converts `Menu > Submenu > Item` into breadcrumb chips
   - **Lists**: Adds icons to `<ul>` (checkmarks) and `<ol>` (numbered circles)
   - **Section Overviews**: Wraps Overview/Prerequisites/Introduction h2 sections in cards
   - **Table of Contents**: Auto-generates TOC from h2/h3 headings (if ≥3 headings)
4. Formats final HTML with Prettier

Key design decisions:
- **Idempotent**: Already-transformed elements are detected by class presence and skipped
- **Static output**: No client-side JavaScript; all transformations produce pure HTML/CSS
- **Tailwind classes**: Output uses Tailwind CSS utility classes; no separate stylesheet needed

## Dependencies

- `jsdom`: HTML parsing and DOM manipulation
- `prettier`: Output formatting for clean, git-reviewable diffs
