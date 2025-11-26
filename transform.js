#!/usr/bin/env node

/**
 * Production-Grade Documentation HTML Transformer
 *
 * This script transforms AI-generated documentation HTML into production-grade,
 * semantically structured HTML with Tailwind CSS styling.
 *
 * Features:
 * - Detects and transforms callouts (Note, Tip, Warning, etc.)
 * - Enhances step-by-step procedures with numbered badges
 * - Highlights UI paths (System > Tools > Cache)
 * - Adds icons to lists
 * - Creates section overview cards
 * - Generates table of contents
 *
 * Usage:
 *   node transform-docs-html.js <file-path>
 *   node transform-docs-html.js 'resources/views/docs/**\/*.html'
 *
 * @author Claude Code
 * @license MIT
 */

const fs = require('fs').promises;
const path = require('path');
const { JSDOM } = require('jsdom');
const prettier = require('prettier');

class DocsHTMLTransformer {
  constructor(options = {}) {
    this.options = {
      indentSize: 2,
      printWidth: 100,
      verbose: true,
      ...options
    };

    // Track transformations for reporting
    this.stats = {
      callouts: 0,
      steps: 0,
      uiPaths: 0,
      lists: 0,
      sections: 0,
      tocs: 0
    };
  }

  /**
   * Transform a single HTML file
   */
  async transformFile(filePath) {
    try {
      const absolutePath = path.resolve(filePath);
      const html = await fs.readFile(absolutePath, 'utf-8');

      if (this.options.verbose) {
        console.log(`\n📄 Transforming: ${path.basename(filePath)}`);
      }

      const dom = new JSDOM(html);
      const document = dom.window.document;
      const article = document.querySelector('article.docs-content');

      if (!article) {
        console.log(`  ⚠️  No article.docs-content found, skipping...`);
        return false;
      }

      // Reset stats for this file
      const fileStats = {
        callouts: 0,
        steps: 0,
        uiPaths: 0,
        lists: 0,
        sections: 0,
        tocs: 0
      };

      // Run all transformations
      fileStats.callouts = this.transformCallouts(article, document);
      fileStats.steps = this.transformSteps(article, document);
      fileStats.uiPaths = this.transformUIPath(article, document);
      fileStats.lists = this.transformLists(article, document);
      fileStats.sections = this.transformSectionOverviews(article, document);
      fileStats.tocs = this.addTableOfContents(article, document);

      // Accumulate stats
      Object.keys(fileStats).forEach(key => {
        this.stats[key] += fileStats[key];
      });

      // Format output with Prettier
      const formatted = await prettier.format(dom.serialize(), {
        parser: 'html',
        printWidth: this.options.printWidth,
        tabWidth: this.options.indentSize,
        htmlWhitespaceSensitivity: 'ignore',
      });

      // Write back to file
      await fs.writeFile(absolutePath, formatted, 'utf-8');

      const total = Object.values(fileStats).reduce((a, b) => a + b, 0);

      if (this.options.verbose) {
        console.log(`  ✅ Transformed ${total} elements`);
        console.log(`     Callouts: ${fileStats.callouts} | Steps: ${fileStats.steps} | UI Paths: ${fileStats.uiPaths}`);
        console.log(`     Lists: ${fileStats.lists} | Sections: ${fileStats.sections} | TOCs: ${fileStats.tocs}`);
      }

      return true;
    } catch (error) {
      console.error(`  ❌ Error transforming ${filePath}:`, error.message);
      return false;
    }
  }

  /**
   * Transform callout paragraphs (Note:, Tip:, Warning:, etc.)
   */
  transformCallouts(article, document) {
    const calloutPattern = /^(Note|Tip|Warning|Important|Caution|Best Practice|Optimization)s?\s*[:–-]/i;
    const paragraphs = Array.from(article.querySelectorAll('p'));
    let count = 0;

    paragraphs.forEach(p => {
      const text = p.textContent.trim();
      const match = text.match(calloutPattern);

      if (match) {
        const type = match[1].toLowerCase().replace(/\s+/g, '-');
        const content = text.replace(calloutPattern, '').trim();
        const config = this.getCalloutConfig(type);
        const callout = this.createCallout(type, content, config, document);
        p.replaceWith(callout);
        count++;
      }
    });

    return count;
  }

  /**
   * Get callout configuration by type
   */
  getCalloutConfig(type) {
    const configs = {
      'note': {
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-500',
        textColor: 'text-blue-900',
        lightTextColor: 'text-blue-800',
        iconColor: 'text-blue-600',
        icon: 'info-circle',
        label: 'Note'
      },
      'tip': {
        bgColor: 'bg-green-50',
        borderColor: 'border-green-500',
        textColor: 'text-green-900',
        lightTextColor: 'text-green-800',
        iconColor: 'text-green-600',
        icon: 'lightbulb',
        label: 'Tip'
      },
      'warning': {
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-500',
        textColor: 'text-amber-900',
        lightTextColor: 'text-amber-800',
        iconColor: 'text-amber-600',
        icon: 'warning',
        label: 'Warning'
      },
      'important': {
        bgColor: 'bg-red-50',
        borderColor: 'border-red-500',
        textColor: 'text-red-900',
        lightTextColor: 'text-red-800',
        iconColor: 'text-red-600',
        icon: 'alert',
        label: 'Important'
      },
      'caution': {
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-500',
        textColor: 'text-orange-900',
        lightTextColor: 'text-orange-800',
        iconColor: 'text-orange-600',
        icon: 'alert-triangle',
        label: 'Caution'
      },
      'best-practice': {
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-500',
        textColor: 'text-purple-900',
        lightTextColor: 'text-purple-800',
        iconColor: 'text-purple-600',
        icon: 'star',
        label: 'Best Practice'
      },
      'optimization': {
        bgColor: 'bg-indigo-50',
        borderColor: 'border-indigo-500',
        textColor: 'text-indigo-900',
        lightTextColor: 'text-indigo-800',
        iconColor: 'text-indigo-600',
        icon: 'zap',
        label: 'Optimization'
      }
    };

    return configs[type] || configs['note'];
  }

  /**
   * Create callout element
   */
  createCallout(type, content, config, document) {
    const div = document.createElement('div');
    div.className = `callout callout-${type} ${config.bgColor} border-l-4 ${config.borderColor} p-4 mb-6 rounded-r-lg not-prose`;

    div.innerHTML = `
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 ${config.iconColor} mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          ${this.getIconPath(config.icon)}
        </svg>
        <div class="flex-1">
          <p class="font-semibold ${config.textColor} mb-1">${config.label}</p>
          <p class="${config.lightTextColor} text-sm leading-relaxed">${content}</p>
        </div>
      </div>
    `;

    return div;
  }

  /**
   * Get SVG icon path
   */
  getIconPath(icon) {
    const icons = {
      'info-circle': '<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>',
      'lightbulb': '<path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z"/>',
      'warning': '<path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>',
      'alert': '<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>',
      'alert-triangle': '<path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>',
      'star': '<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>',
      'zap': '<path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/>'
    };

    return icons[icon] || icons['info-circle'];
  }

  /**
   * Transform step headings (Step 1:, Step 2:, etc.)
   */
  transformSteps(article, document) {
    const stepPattern = /^Step\s+(\d+):\s*(.+)$/i;
    const headings = Array.from(article.querySelectorAll('h3'));
    let count = 0;

    headings.forEach(h3 => {
      const text = h3.textContent.trim();
      const match = text.match(stepPattern);

      if (match) {
        const stepNumber = match[1];
        const stepTitle = match[2];
        const stepId = h3.id || `step-${stepNumber}`;

        // Create step container
        const container = document.createElement('div');
        container.className = 'step-container bg-gradient-to-r from-orange-50 to-transparent border-l-4 border-orange-500 pl-6 pr-4 py-5 mb-8 rounded-r-lg not-prose';

        // Create header with badge
        const header = document.createElement('div');
        header.className = 'flex items-center gap-4 mb-4';
        header.innerHTML = `
          <div class="w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-md">
            ${stepNumber}
          </div>
          <h3 id="${stepId}" class="text-xl font-bold text-gray-900 m-0">
            ${stepTitle}
          </h3>
        `;

        container.appendChild(header);

        // Create content wrapper
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'step-content ml-14 space-y-4';

        // Move following siblings until next heading or step
        let nextSibling = h3.nextElementSibling;
        const siblings = [];

        while (nextSibling && !nextSibling.matches('h2, h3')) {
          siblings.push(nextSibling);
          nextSibling = nextSibling.nextElementSibling;
        }

        siblings.forEach(sibling => {
          contentWrapper.appendChild(sibling);
        });

        container.appendChild(contentWrapper);

        // Replace original heading
        h3.replaceWith(container);
        count++;
      }
    });

    return count;
  }

  /**
   * Transform UI paths (System > Tools > Cache)
   */
  transformUIPath(article, document) {
    const uiPathPattern = /([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)\s*>\s*/g;
    const textNodes = this.getTextNodes(article);
    let count = 0;

    textNodes.forEach(node => {
      const text = node.textContent;

      if (uiPathPattern.test(text)) {
        const span = document.createElement('span');
        const parts = [];
        let lastIndex = 0;
        let match;

        uiPathPattern.lastIndex = 0;
        const matches = [];

        while ((match = uiPathPattern.exec(text)) !== null) {
          matches.push({
            index: match.index,
            length: match[0].length,
            text: match[1]
          });
        }

        if (matches.length > 1) {
          let html = '';
          let currentIndex = 0;

          matches.forEach((m, i) => {
            // Add text before match
            if (m.index > currentIndex) {
              html += text.substring(currentIndex, m.index);
            }

            // Add path segment
            html += `<span class="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-800 rounded font-mono text-sm border border-gray-300">${m.text}</span>`;

            // Add separator if not last
            if (i < matches.length - 1) {
              html += '<svg class="inline w-3 h-3 text-gray-400 mx-0.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg>';
            }

            currentIndex = m.index + m.length;
          });

          // Add remaining text
          if (currentIndex < text.length) {
            html += text.substring(currentIndex);
          }

          span.innerHTML = html;
          node.replaceWith(span);
          count++;
        }
      }
    });

    return count;
  }

  /**
   * Get all text nodes in an element
   */
  getTextNodes(element) {
    const textNodes = [];
    const walker = element.ownerDocument.createTreeWalker(
      element,
      4, // NodeFilter.SHOW_TEXT
      null,
      false
    );

    let node;
    while ((node = walker.nextNode())) {
      // Skip empty text nodes and nodes in code blocks
      if (node.textContent.trim() && !node.parentElement.closest('code, pre')) {
        textNodes.push(node);
      }
    }

    return textNodes;
  }

  /**
   * Transform lists with icons
   */
  transformLists(article, document) {
    let count = 0;

    // Transform ordered lists
    const orderedLists = Array.from(article.querySelectorAll('ol'));
    orderedLists.forEach(ol => {
      // Skip if already transformed
      if (ol.classList.contains('space-y-3')) return;

      ol.className = 'space-y-3 list-none pl-0 my-6';

      const items = Array.from(ol.querySelectorAll('li'));
      items.forEach((li, index) => {
        const content = li.innerHTML;
        li.className = 'flex gap-3';
        li.innerHTML = `
          <span class="flex-shrink-0 w-6 h-6 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">
            ${index + 1}
          </span>
          <span class="flex-1">${content}</span>
        `;
        count++;
      });
    });

    // Transform unordered lists
    const unorderedLists = Array.from(article.querySelectorAll('ul'));
    unorderedLists.forEach(ul => {
      // Skip if already transformed
      if (ul.classList.contains('space-y-2')) return;

      ul.className = 'space-y-2 list-none pl-0 my-6';

      const items = Array.from(ul.querySelectorAll('li'));
      items.forEach(li => {
        const content = li.innerHTML;
        li.className = 'flex gap-3';
        li.innerHTML = `
          <svg class="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
          </svg>
          <span class="flex-1">${content}</span>
        `;
        count++;
      });
    });

    return count;
  }

  /**
   * Transform section overviews (Overview, Prerequisites)
   */
  transformSectionOverviews(article, document) {
    const overviewHeadings = Array.from(article.querySelectorAll('h2'));
    const targetSections = ['overview', 'prerequisites', 'introduction'];
    let count = 0;

    overviewHeadings.forEach(h2 => {
      const headingText = h2.textContent.toLowerCase().trim();
      const headingId = h2.id || headingText.replace(/\s+/g, '-');

      if (targetSections.includes(headingText)) {
        // Create overview card
        const card = document.createElement('div');
        card.className = 'section-overview bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl p-6 mb-8 shadow-sm not-prose';

        // Move heading into card
        const newH2 = document.createElement('h2');
        newH2.id = headingId;
        newH2.className = 'text-2xl font-bold text-gray-900 mb-3';
        newH2.textContent = h2.textContent;

        card.appendChild(newH2);

        // Collect following paragraphs and lists until next heading
        const content = [];
        let nextSibling = h2.nextElementSibling;

        while (nextSibling && !nextSibling.matches('h2, h3')) {
          if (nextSibling.matches('p, ul, ol')) {
            content.push(nextSibling);
            const temp = nextSibling.nextElementSibling;
            nextSibling = temp;
          } else {
            break;
          }
        }

        // Move content into card
        content.forEach(el => {
          if (el.tagName === 'P') {
            el.className = 'text-lg text-gray-700 leading-relaxed mb-4';
          }
          card.appendChild(el);
        });

        // Replace original heading
        h2.replaceWith(card);
        count++;
      }
    });

    return count;
  }

  /**
   * Add table of contents
   */
  addTableOfContents(article, document) {
    const headings = Array.from(article.querySelectorAll('h2, h3'));

    if (headings.length < 3) {
      return 0; // Don't add TOC for short pages
    }

    // Create TOC
    const toc = document.createElement('aside');
    toc.className = 'toc bg-white border border-gray-200 rounded-lg p-4 mb-8 not-prose';

    const title = document.createElement('h4');
    title.className = 'text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide';
    title.textContent = 'On This Page';

    const nav = document.createElement('nav');
    nav.className = 'space-y-2';

    headings.forEach(heading => {
      const id = heading.id || heading.textContent.toLowerCase().replace(/\s+/g, '-');
      if (!heading.id) {
        heading.id = id;
      }

      const link = document.createElement('a');
      link.href = `#${id}`;
      link.className = `block text-sm text-gray-600 hover:text-orange-600 transition-colors ${heading.tagName === 'H3' ? 'pl-4' : ''}`;
      link.textContent = heading.textContent.replace(/^Step \d+:\s*/, '');

      nav.appendChild(link);
    });

    toc.appendChild(title);
    toc.appendChild(nav);

    // Insert at beginning of article
    const firstElement = article.querySelector('h1, h2, p');
    if (firstElement) {
      firstElement.parentNode.insertBefore(toc, firstElement);
    }

    return 1;
  }

  /**
   * Print summary statistics
   */
  printStats() {
    const total = Object.values(this.stats).reduce((a, b) => a + b, 0);

    console.log('\n' + '='.repeat(50));
    console.log('📊 Transformation Summary');
    console.log('='.repeat(50));
    console.log(`Total transformations: ${total}`);
    console.log(`  • Callouts: ${this.stats.callouts}`);
    console.log(`  • Steps: ${this.stats.steps}`);
    console.log(`  • UI Paths: ${this.stats.uiPaths}`);
    console.log(`  • Lists: ${this.stats.lists}`);
    console.log(`  • Sections: ${this.stats.sections}`);
    console.log(`  • TOCs: ${this.stats.tocs}`);
    console.log('='.repeat(50) + '\n');
  }
}

// CLI Entry Point
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
Production-Grade Documentation HTML Transformer

Usage:
  node transform-docs-html.js <file-path>

Example:
  node transform-docs-html.js /path/to/page.html

Options:
  --verbose    Show detailed transformation logs (default: true)
  --quiet      Suppress detailed logs
  --help       Show this help message
    `);
    process.exit(0);
  }

  if (args.includes('--help')) {
    console.log('See usage above');
    process.exit(0);
  }

  const verbose = !args.includes('--quiet');
  const filePath = args.find(arg => !arg.startsWith('--'));

  if (!filePath) {
    console.error('❌ No file path provided');
    process.exit(1);
  }

  const transformer = new DocsHTMLTransformer({ verbose });

  console.log('🚀 Starting HTML transformation...\n');

  const success = await transformer.transformFile(filePath);

  if (success) {
    transformer.printStats();
    console.log('✅ Transformation complete!\n');
  } else {
    console.error('\n❌ Transformation failed\n');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = DocsHTMLTransformer;
