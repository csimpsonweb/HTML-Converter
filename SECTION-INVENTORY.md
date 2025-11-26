# Section Inventory

Standardised section types identified across documentation pages. Each section type has consistent styling patterns to ensure visual uniformity across all 60+ pages.

## Section Types

### 1. Overview / Featured Boxout
**Purpose**: Introduce the page topic and key outcomes
**Detection**: `## Overview` heading or first major section after title
**Styling**:
- White background with yellow top border (`border-t-4 border-yellow-500`)
- Shadow (`shadow-sm`)
- Generous padding (`p-8`)
- Larger paragraph text (`text-lg`)

### 2. Meta Pills
**Purpose**: Display page metadata (time, difficulty, category)
**Detection**: Frontmatter fields `estimated_time`, `difficulty`, `type`
**Styling**:
- Rounded pills with icon + text
- Color-coded: blue (time), amber (difficulty), green (category)
- Flexbox with gap-3

### 3. Prerequisites Grid
**Purpose**: Visual checklist of requirements before starting
**Detection**: `## Prerequisites` heading
**Styling**:
- 2-column grid on desktop
- Cards with gradient backgrounds (blue, purple, green, amber variants)
- Icon box (colored square) + title + description
- Hover shadow effect

### 4. Quick Mapping Table
**Purpose**: Regulation-to-action reference tables
**Detection**: Tables within Overview section
**Styling**:
- White background with rounded corners
- Gray header row (`bg-gray-100`)
- Hover effect on rows
- Clean borders

### 5. Step Timeline
**Purpose**: Numbered step-by-step instructions
**Detection**: `### Step N:` pattern in h3 headings
**Styling**:
- Yellow top border on each step card (`border-t-4 border-yellow-500`)
- Square yellow number badge (40x40px)
- White background with shadow
- Nested ordered lists with manual numbering

### 6. Callout Boxes
**Purpose**: Highlight important information
**Detection**: Patterns like `Note:`, `Tip:`, `Warning:`, `Important:`
**Variants**:

| Type | Background | Border | Text Color |
|------|------------|--------|------------|
| Note | `bg-blue-50` | `border-blue-400` | `text-blue-800` |
| Tip | `bg-green-50` | `border-green-400` | `text-green-800` |
| Warning | `bg-yellow-500` | `border-amber-600` | `text-brown` |
| Important | `bg-red-50` | `border-red-500` | `text-red-800` |
| Info Box | `border-4 border-yellow-500` | — | `text-charcoal` |

### 7. Verification Checklist
**Purpose**: Validation steps after completing instructions
**Detection**: `## Verification` heading followed by grouped lists
**Styling**:
- White cards with orange "REQUIRED" badge
- Yellow checkbox markers (`border-yellow-500`)
- Gray background on items (`bg-gray-50`)
- Hover state (`hover:bg-orange-50`)

### 8. Issues Accordion
**Purpose**: Troubleshooting common problems
**Detection**: `## Common Issues` heading
**Styling**:
- Collapsible panels with severity badges
- Top border color matches severity (yellow=warning, orange=critical, gray=info)
- Expand/collapse chevron
- Solution lists with colored bullets matching severity

### 9. Code Blocks
**Purpose**: Display commands, paths, or code snippets
**Variants**:
- **Inline code**: Dark background (`bg-charcoal`), yellow text (`text-yellow-500`)
- **Block code**: Full-width pre with syntax highlighting
- **UI paths**: Breadcrumb-style chips (`Menu › Submenu › Item`)

### 10. Hexagon Bullet Lists
**Purpose**: General purpose lists with brand styling
**Detection**: `<ul>` within featured sections or prerequisites
**Styling**:
- Orange hexagon SVG marker
- `pl-8` padding for marker space
- `space-y-3` vertical spacing

---

## Brand Colors Reference

| Name | Hex | Usage |
|------|-----|-------|
| Orange | `#F26423` | Primary action, links, critical badges |
| Yellow | `#F1BC1B` | Step badges, warning callouts, top borders |
| Charcoal | `#2C2C2C` | Body text, headings |
| Brown | `#442204` | Warning callout text |
| Off-white | `#FAFAFA` | Page background |

## Typography

- **Font**: Inter Tight
- **H1**: 36px bold
- **H2**: 30px bold (section headers)
- **H3**: 24px bold (step titles)
- **Body**: 16px, line-height 1.5-1.75
- **Small**: 14px (meta pills, badges)

## Spacing Rhythm

- Section margin: `mb-8` to `mb-10`
- Card padding: `p-6` to `p-8`
- List item spacing: `space-y-2` to `space-y-4`
- Grid gaps: `gap-4` to `gap-6`
