# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Brief

Convert 60+ pages of AI-generated HTML documentation into:
1. **Semantically perfect HTML** with consistent Tailwind CSS styling
2. **Laravel Blade templates** ready for PR submission

The goal is to identify content sections by their purpose, apply standardised styling patterns, and ensure visual consistency across all pages.

## Design Principles

Apply Mastra agent learnings on design, layout, and graphic design:
- **Visual hierarchy**: Clear heading progression, proper spacing rhythm
- **Consistency**: Identical section types must render identically across all 60+ pages
- **Accessibility**: WCAG 2.1 AA compliance, semantic HTML structure
- **Scannability**: Callouts, steps, and key info should be visually distinct

## Workflow

```
AI HTML Output → Transform → Review → Convert to Blade → PR
```

1. Run transformer on raw HTML files
2. Review diff for consistency
3. Extract reusable Blade components
4. Submit PR with standardised templates

## Commands

```bash
npm install                           # Install dependencies
node transform.js path/to/file.html   # Transform single file
node transform.js file.html --quiet   # Quiet mode
npm test                              # Test on example file

# Batch transform
for file in docs/**/*.html; do node transform.js "$file"; done
```

## Architecture

Single `DocsHTMLTransformer` class in `transform.js`:

1. Parses HTML using jsdom
2. Targets `<article class="docs-content">`
3. Applies transformations in order:
   - **Callouts**: `Note:`, `Tip:`, `Warning:`, `Important:`, `Caution:`, `Best Practice:`, `Optimization:`
   - **Steps**: `<h3>Step N: Title</h3>` → numbered containers with badges
   - **UI Paths**: `Menu > Submenu > Item` → breadcrumb chips
   - **Lists**: Icons for `<ul>` (checkmarks) and `<ol>` (numbered circles)
   - **Section Overviews**: Overview/Prerequisites/Introduction → cards
   - **TOC**: Auto-generated from h2/h3 headings (≥3 headings required)
4. Formats with Prettier

**Key behaviours:**
- Idempotent (safe to re-run; skips already-transformed elements)
- Static output (no client-side JS)
- Tailwind utility classes only

## Section Identification Patterns

When adding new section types, detect by:
- Heading text patterns (regex matching)
- Structural patterns (e.g., `<h3>` followed by `<p>` and `<ul>`)
- Content keywords in first paragraph

## Blade Template Strategy

Extract common patterns as Blade components:
- `@include('docs.partials.callout', ['type' => 'note', 'content' => $content])`
- `@include('docs.partials.step', ['number' => 1, 'title' => $title])`
- `@include('docs.partials.toc', ['headings' => $headings])`

## Dependencies

- `jsdom`: HTML parsing and DOM manipulation
- `prettier`: Output formatting for clean diffs
