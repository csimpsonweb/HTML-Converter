# Quick Start Guide

## Get Started in 30 Seconds

```bash
# 1. Navigate to the project
cd /home/carl/Documents/html-docs-transformer

# 2. Transform your HTML file
node transform.js path/to/your-file.html

# 3. Review the changes
# The file is transformed in-place with Prettier formatting
```

## What Just Happened?

Your AI-generated HTML was transformed with:

- **Callout boxes** for Note, Tip, Warning, Important, etc.
- **Step containers** with numbered badges
- **UI breadcrumbs** for navigation paths
- **Enhanced lists** with icons
- **Section cards** for Overview/Prerequisites
- **Table of contents** auto-generated

## Example Commands

```bash
# Transform a single file
node transform.js docs/guide.html

# Transform all HTML files in a directory
for file in docs/**/*.html; do
  node transform.js "$file"
done

# Use npm script
npm test  # Tests on examples/transformed-example.html
```

## File Structure

```
/home/carl/Documents/html-docs-transformer/
├── transform.js          # Main transformer (ready to use)
├── package.json          # Dependencies (already installed)
├── README.md             # Full documentation
├── QUICKSTART.md         # This file
├── node_modules/         # Dependencies (jsdom, prettier)
└── examples/
    ├── visual-demo.html      # Visual before/after demo
    └── transformed-example.html  # Real-world example
```

## View Examples

```bash
# Open visual demo in browser
xdg-open examples/visual-demo.html

# Open transformed example
xdg-open examples/transformed-example.html
```

## Workflow

1. **AI generates HTML** → Plain, unstyled documentation
2. **Run transformer** → `node transform.js file.html`
3. **Review in git** → `git diff file.html`
4. **Commit** → `git add file.html && git commit`
5. **Deploy** → Use your normal deployment process

## Next Steps

- Open a new Claude session in this directory
- Run `code .` to open in VS Code
- Read `README.md` for complete documentation
- Test on your own HTML files

## Need Help?

All documentation is in `README.md`. The transformer is production-ready and tested.
