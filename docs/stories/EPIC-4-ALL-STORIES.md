# Epic 4: Template Catalog & Icon Library - All Story Cards

**Epic**: Epic 4 - Template Catalog & Icon Library
**Total Story Points**: 26
**Sprint**: Sprint 3 (Weeks 9-12) & Sprint 4 (Weeks 13-16)
**Stories**: 5

---

## Table of Contents

- [STORY-4.1: Template Data Structure and Storage](#story-41-template-data-structure-and-storage) (5 pts)
- [STORY-4.2: Template Catalog UI Component](#story-42-template-catalog-ui-component) (5 pts)
- [STORY-4.3: Curated Template Content (70+ Templates)](#story-43-curated-template-content-70-templates) (8 pts)
- [STORY-4.4: Icon Library Integration](#story-44-icon-library-integration) (5 pts)
- [STORY-4.5: Template and Icon Asset Optimization](#story-45-template-and-icon-asset-optimization) (3 pts)

---

# STORY-4.1: Template Data Structure and Storage

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

---

## User Story

**As a** developer managing templates,
**I want** a well-defined JSON schema and storage system,
**so that** templates are structured consistently and easy to maintain.

---

## Business Value

- **Maintainability**: Consistent structure simplifies adding new templates
- **Quality Control**: JSON schema validation prevents malformed templates
- **Scalability**: Supports growing to 100+ templates without technical debt
- **Developer Experience**: Clear schema enables community contributions

---

## Acceptance Criteria

### AC1: Template JSON Schema Definition
- [ ] Create JSON schema `playground/data/schemas/template.schema.json` with structure:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Mermaid Template",
  "type": "object",
  "required": ["id", "title", "category", "description", "tags", "mermaidCode", "difficulty"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$",
      "description": "Unique template identifier (kebab-case)"
    },
    "title": {
      "type": "string",
      "minLength": 5,
      "maxLength": 60,
      "description": "Human-readable template title"
    },
    "category": {
      "type": "string",
      "enum": ["architecture", "data-model", "sequence", "flowchart", "gitgraph", "other"],
      "description": "Primary category for browsing"
    },
    "description": {
      "type": "string",
      "minLength": 20,
      "maxLength": 200,
      "description": "Brief description of what the template represents"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "minItems": 2,
      "maxItems": 8,
      "description": "Searchable keywords (e.g., 'microservices', 'aws', 'authentication')"
    },
    "mermaidCode": {
      "type": "string",
      "minLength": 50,
      "description": "Valid Mermaid diagram code"
    },
    "previewImage": {
      "type": "string",
      "pattern": "^[a-z0-9-]+\\.(svg|png)$",
      "description": "Filename of preview image in /public/templates/"
    },
    "difficulty": {
      "type": "string",
      "enum": ["beginner", "intermediate", "advanced"],
      "description": "Complexity level for users"
    },
    "author": {
      "type": "string",
      "description": "Template creator (optional)"
    },
    "license": {
      "type": "string",
      "default": "CC0-1.0",
      "description": "License for template content"
    },
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$",
      "default": "1.0.0",
      "description": "Template version (semver)"
    }
  }
}
```

- [ ] Schema validates all required fields
- [ ] Schema enforces data type constraints
- [ ] Schema includes helpful descriptions for contributors

### AC2: Template File Organization
- [ ] Create directory structure:

```
playground/data/templates/
├── architecture/
│   ├── microservices-basic.json
│   ├── aws-3-tier.json
│   ├── kubernetes-deployment.json
│   └── ...
├── data-model/
│   ├── ecommerce-erd.json
│   ├── blog-database.json
│   ├── user-auth-schema.json
│   └── ...
├── sequence/
│   ├── oauth-flow.json
│   ├── payment-processing.json
│   ├── api-request-cycle.json
│   └── ...
├── flowchart/
│   ├── decision-tree.json
│   ├── ci-cd-pipeline.json
│   ├── error-handling.json
│   └── ...
├── gitgraph/
│   ├── feature-branch-workflow.json
│   ├── gitflow-model.json
│   └── ...
└── other/
    └── ...
```

- [ ] Each template in separate JSON file (not monolithic file)
- [ ] File names match template `id` field
- [ ] Category folders match schema `category` enum

### AC3: TemplateLoader Utility Class
- [ ] Create `playground/services/templates/TemplateLoader.ts` with TypeScript class:

```typescript
export interface Template {
  id: string;
  title: string;
  category: 'architecture' | 'data-model' | 'sequence' | 'flowchart' | 'gitgraph' | 'other';
  description: string;
  tags: string[];
  mermaidCode: string;
  previewImage?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  author?: string;
  license?: string;
  version?: string;
}

export class TemplateLoader {
  private templates: Template[] = [];
  private categoriesCache: Set<string> = new Set();

  async loadTemplates(): Promise<void> {
    // Dynamically import all template JSON files
    // Use Vite's import.meta.glob for efficient bundling
  }

  getCategories(): string[] {
    return Array.from(this.categoriesCache);
  }

  getTemplatesByCategory(category: string): Template[] {
    return this.templates.filter(t => t.category === category);
  }

  getTemplateById(id: string): Template | undefined {
    return this.templates.find(t => t.id === id);
  }

  searchTemplates(query: string): Template[] {
    const lowerQuery = query.toLowerCase();
    return this.templates.filter(t =>
      t.title.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  getAllTemplates(): Template[] {
    return this.templates;
  }

  getTemplateCount(): number {
    return this.templates.length;
  }

  getTemplateCountByCategory(): Record<string, number> {
    const counts: Record<string, number> = {};
    this.templates.forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return counts;
  }
}
```

- [ ] Uses Vite's `import.meta.glob()` for efficient template loading
- [ ] Lazy loads templates only when needed (not all at app startup)
- [ ] Caches loaded templates in memory
- [ ] All methods are synchronous after initial load

### AC4: JSON Schema Validation in CI
- [ ] Install Ajv JSON schema validator (dev dependency): `npm install --save-dev ajv ajv-formats`
- [ ] Create validation script `scripts/validate-templates.js`:

```javascript
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import fs from 'fs/promises';
import path from 'path';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

async function validateTemplates() {
  const schemaPath = './playground/data/schemas/template.schema.json';
  const schema = JSON.parse(await fs.readFile(schemaPath, 'utf-8'));
  const validate = ajv.compile(schema);

  const categories = ['architecture', 'data-model', 'sequence', 'flowchart', 'gitgraph', 'other'];
  let totalTemplates = 0;
  let invalidTemplates = 0;

  for (const category of categories) {
    const categoryPath = `./playground/data/templates/${category}`;
    try {
      const files = await fs.readdir(categoryPath);

      for (const file of files) {
        if (!file.endsWith('.json')) continue;

        const templatePath = path.join(categoryPath, file);
        const templateData = JSON.parse(await fs.readFile(templatePath, 'utf-8'));

        totalTemplates++;

        if (!validate(templateData)) {
          invalidTemplates++;
          console.error(`❌ Invalid template: ${file}`);
          console.error(validate.errors);
        } else {
          console.log(`✓ Valid: ${file}`);
        }
      }
    } catch (error) {
      console.warn(`⚠️  Category folder not found: ${category}`);
    }
  }

  console.log(`\n📊 Validation Summary:`);
  console.log(`   Total templates: ${totalTemplates}`);
  console.log(`   Valid: ${totalTemplates - invalidTemplates}`);
  console.log(`   Invalid: ${invalidTemplates}`);

  if (invalidTemplates > 0) {
    process.exit(1);
  }
}

validateTemplates();
```

- [ ] Add npm script in `package.json`: `"validate:templates": "node scripts/validate-templates.js"`
- [ ] CI pipeline runs validation on every commit
- [ ] Build fails if any template is invalid

### AC5: Auto-Generate SVG Previews During Build
- [ ] Create build script `scripts/generate-previews.js`:

```javascript
import mermaid from 'mermaid';
import fs from 'fs/promises';
import path from 'path';
import { JSDOM } from 'jsdom';

async function generatePreviews() {
  const dom = new JSDOM('<!DOCTYPE html><div id="container"></div>');
  global.window = dom.window;
  global.document = dom.window.document;

  mermaid.initialize({ startOnLoad: false });

  const categories = ['architecture', 'data-model', 'sequence', 'flowchart', 'gitgraph', 'other'];

  for (const category of categories) {
    const categoryPath = `./playground/data/templates/${category}`;
    const files = await fs.readdir(categoryPath);

    for (const file of files) {
      if (!file.endsWith('.json')) continue;

      const templatePath = path.join(categoryPath, file);
      const template = JSON.parse(await fs.readFile(templatePath, 'utf-8'));

      try {
        const { svg } = await mermaid.render('preview', template.mermaidCode);
        const previewPath = `./public/templates/${template.id}.svg`;

        await fs.mkdir('./public/templates', { recursive: true });
        await fs.writeFile(previewPath, svg);

        console.log(`✓ Generated preview: ${template.id}.svg`);
      } catch (error) {
        console.error(`❌ Failed to generate preview for ${file}:`, error.message);
      }
    }
  }
}

generatePreviews();
```

- [ ] Add npm script: `"build:previews": "node scripts/generate-previews.js"`
- [ ] Preview generation runs during build process (before deployment)
- [ ] SVG previews saved to `public/templates/` folder
- [ ] Preview filenames match template IDs

### AC6: Example Template Files
- [ ] Create at least 3 example templates (one per major category):
  - `architecture/microservices-basic.json`
  - `data-model/ecommerce-erd.json`
  - `flowchart/ci-cd-pipeline.json`
- [ ] All example templates pass schema validation
- [ ] All example templates have valid Mermaid code (renders without error)
- [ ] Example templates demonstrate schema fields

---

## Integration Verification

### IV1: TemplateLoader Works with Vite Build
**Verification Steps**:
- [ ] Run `npm run build`
- [ ] Verify templates bundled correctly (check bundle size)
- [ ] Run playground in production mode
- [ ] Verify `TemplateLoader.loadTemplates()` succeeds
- [ ] Verify all templates accessible via API

**Test**: Build test and production verification

---

### IV2: Schema Validation Catches Errors
**Verification Steps**:
- [ ] Create invalid template (missing required field `category`)
- [ ] Run `npm run validate:templates`
- [ ] Verify validation fails with clear error message
- [ ] Fix template
- [ ] Verify validation passes

**Test**: CI pipeline test with intentionally invalid template

---

### IV3: Preview Generation Produces Valid SVGs
**Verification Steps**:
- [ ] Run `npm run build:previews`
- [ ] Check `public/templates/` folder has SVG files
- [ ] Open SVG in browser (verify renders correctly)
- [ ] Verify SVG file size reasonable (< 100KB per preview)

**Test**: Manual verification of generated previews

---

## Technical Implementation

### File Structure
```
playground/
├── data/
│   ├── schemas/
│   │   └── template.schema.json
│   └── templates/
│       ├── architecture/
│       │   ├── microservices-basic.json
│       │   └── ...
│       ├── data-model/
│       ├── sequence/
│       ├── flowchart/
│       ├── gitgraph/
│       └── other/
├── services/
│   └── templates/
│       ├── TemplateLoader.ts
│       └── __tests__/
│           └── TemplateLoader.test.ts
└── ...
scripts/
├── validate-templates.js
└── generate-previews.js
public/
└── templates/  (generated SVG previews)
```

### Dependencies
- **TypeScript 5.2.2** (existing)
- **Vite 5.2.8** (existing) - for `import.meta.glob()`
- **Ajv 8.12.0** (dev) - JSON schema validation
- **ajv-formats 2.1.1** (dev) - additional Ajv validation formats
- **JSDOM 24.0.0** (dev) - for server-side Mermaid rendering

### Example Template File

```json
{
  "id": "microservices-basic",
  "title": "Basic Microservices Architecture",
  "category": "architecture",
  "description": "Simple microservices pattern with API gateway, services, and shared database",
  "tags": ["microservices", "api-gateway", "backend", "architecture", "distributed-systems"],
  "mermaidCode": "architecture-beta\n    service api(internet)[API Gateway]\n    service auth[Auth Service]\n    service users[User Service]\n    service orders[Order Service]\n    service db[(Database)]\n    \n    api:R --> L:auth\n    api:R --> L:users\n    api:R --> L:orders\n    auth:B --> T:db\n    users:B --> T:db\n    orders:B --> T:db",
  "previewImage": "microservices-basic.svg",
  "difficulty": "beginner",
  "author": "mermaid-to-excalidraw",
  "license": "CC0-1.0",
  "version": "1.0.0"
}
```

### TemplateLoader Implementation (Vite-specific)

```typescript
// TemplateLoader.ts
import type { Template } from './types';

export class TemplateLoader {
  private templates: Template[] = [];
  private categoriesCache: Set<string> = new Set();
  private loaded: boolean = false;

  async loadTemplates(): Promise<void> {
    if (this.loaded) return; // Prevent duplicate loading

    // Vite's import.meta.glob for efficient bundling
    const templateModules = import.meta.glob<{ default: Template }>(
      '/playground/data/templates/**/*.json',
      { eager: false } // Lazy load
    );

    const loadPromises = Object.entries(templateModules).map(async ([path, importFn]) => {
      try {
        const module = await importFn();
        const template = module.default;

        this.templates.push(template);
        this.categoriesCache.add(template.category);
      } catch (error) {
        console.error(`Failed to load template from ${path}:`, error);
      }
    });

    await Promise.all(loadPromises);
    this.loaded = true;

    console.log(`✓ Loaded ${this.templates.length} templates from ${this.categoriesCache.size} categories`);
  }

  getCategories(): string[] {
    return Array.from(this.categoriesCache).sort();
  }

  getTemplatesByCategory(category: string): Template[] {
    return this.templates
      .filter(t => t.category === category)
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  getTemplateById(id: string): Template | undefined {
    return this.templates.find(t => t.id === id);
  }

  searchTemplates(query: string): Template[] {
    if (!query.trim()) return this.getAllTemplates();

    const lowerQuery = query.toLowerCase();
    return this.templates.filter(t =>
      t.title.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  getFilteredTemplates(filters: {
    category?: string;
    difficulty?: string;
    tags?: string[];
  }): Template[] {
    let results = this.templates;

    if (filters.category) {
      results = results.filter(t => t.category === filters.category);
    }

    if (filters.difficulty) {
      results = results.filter(t => t.difficulty === filters.difficulty);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter(t =>
        filters.tags!.some(tag => t.tags.includes(tag))
      );
    }

    return results.sort((a, b) => a.title.localeCompare(b.title));
  }

  getAllTemplates(): Template[] {
    return this.templates.sort((a, b) => a.title.localeCompare(b.title));
  }

  getTemplateCount(): number {
    return this.templates.length;
  }

  getTemplateCountByCategory(): Record<string, number> {
    const counts: Record<string, number> = {};
    this.templates.forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return counts;
  }

  getFeaturedTemplates(limit: number = 6): Template[] {
    // Return beginner-level templates as "featured"
    return this.templates
      .filter(t => t.difficulty === 'beginner')
      .slice(0, limit);
  }

  getPopularTags(limit: number = 10): string[] {
    const tagCounts: Record<string, number> = {};

    this.templates.forEach(t => {
      t.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag]) => tag);
  }
}

// Singleton instance
export const templateLoader = new TemplateLoader();
```

---

## Test Cases

### Test Case 1: Schema Validation (Valid Template)
**Environment**: CI pipeline

**Steps**:
1. Create template file with all required fields
2. Run `npm run validate:templates`

**Expected Output**:
- Validation passes with `✓ Valid: template-name.json`
- Exit code 0

---

### Test Case 2: Schema Validation (Invalid Template)
**Environment**: CI pipeline

**Steps**:
1. Create template missing `category` field
2. Run `npm run validate:templates`

**Expected Output**:
- Validation fails with error: `must have required property 'category'`
- Exit code 1

---

### Test Case 3: TemplateLoader API
**Environment**: Unit test

**Steps**:
1. Load templates with `templateLoader.loadTemplates()`
2. Call `templateLoader.getCategories()`
3. Call `templateLoader.searchTemplates('microservices')`
4. Call `templateLoader.getTemplateById('microservices-basic')`

**Expected Output**:
- `getCategories()` returns array: `['architecture', 'data-model', ...]`
- `searchTemplates()` returns matching templates
- `getTemplateById()` returns correct template object

---

### Test Case 4: Preview Generation
**Environment**: Build script

**Steps**:
1. Create template with valid Mermaid code
2. Run `npm run build:previews`
3. Check `public/templates/[template-id].svg`

**Expected Output**:
- SVG file generated
- SVG opens in browser and renders diagram
- File size < 100KB

---

### Test Case 5: Vite Bundle Size
**Environment**: Production build

**Steps**:
1. Add 20 templates to `data/templates/`
2. Run `npm run build`
3. Inspect bundle size (check `dist/` folder)

**Expected Output**:
- Templates bundled efficiently
- Total template data < 500KB (before gzip)
- Lazy loading works (not all templates loaded at startup)

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] JSON schema documented with examples
- [ ] TemplateLoader unit tests (85%+ coverage)
- [ ] Validation script tested with valid/invalid templates
- [ ] Preview generation script tested
- [ ] CI pipeline includes:
  - Template validation step
  - Preview generation step
  - Bundle size check (< 500KB for templates)
- [ ] Documentation includes:
  - Template contribution guide
  - Schema field descriptions
  - Example template walkthrough
- [ ] At least 3 example templates committed

---

## Dependencies

**Blocked By**: None (foundational story for Epic 4)

**Blocks**:
- STORY-4.2 (Template Catalog UI) - needs `TemplateLoader`
- STORY-4.3 (Curated Templates) - needs schema and validation

**External Dependencies**:
- Ajv (npm package) - JSON schema validation
- JSDOM (npm package) - server-side rendering

---

## Reference Documentation

- **PRD**: docs/prd.md (FR21, FR22)
- **Architecture**: docs/architecture.md (Section 5.4.1)
- **Epic**: docs/epics/epic-4-template-catalog-icons.md

---

## Notes for Developers

### JSON Schema Best Practices
1. **Required Fields**: Only mark truly essential fields as required
2. **Validation Rules**: Use `minLength`, `maxLength`, `pattern` for quality control
3. **Enums**: Use enums for categories/difficulty to enforce consistency
4. **Descriptions**: Add helpful descriptions for contributors

### Vite `import.meta.glob()` Usage
```typescript
// Eager loading (all at once)
const modules = import.meta.glob('./templates/**/*.json', { eager: true });

// Lazy loading (on-demand)
const modules = import.meta.glob('./templates/**/*.json', { eager: false });
await modules['./templates/arch/example.json']();
```

### Template Contribution Workflow
1. Fork repo
2. Create template JSON (follow schema)
3. Run `npm run validate:templates` locally
4. Run `npm run build:previews` to generate SVG
5. Submit PR with template + preview
6. CI validates automatically

---

## Story Points Breakdown

- **JSON Schema Design**: 1 point
- **TemplateLoader Implementation**: 1.5 points
- **Validation Script**: 0.75 points
- **Preview Generation Script**: 1 point
- **Example Templates & Testing**: 0.75 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-4.2: Template Catalog UI Component

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

---

## User Story

**As a** playground user,
**I want** a browsable template catalog with search and filtering,
**so that** I can quickly find and insert relevant diagram templates.

---

## Business Value

- **User Productivity**: Templates save time vs. creating from scratch
- **Inspiration**: Browsing templates sparks ideas for users
- **Onboarding**: Beginners learn Mermaid syntax from examples
- **Professional Quality**: High-quality templates elevate user output

---

## Acceptance Criteria

### AC1: DiagramCatalog Component Structure
- [ ] Create `playground/components/InsertMenu/DiagramCatalog.tsx` component
- [ ] Component opened from Insert Menu → "Diagram Catalog"
- [ ] Modal/panel layout (full-screen on mobile, 80% viewport on desktop)
- [ ] Three main sections:
  - **Header**: Title, search bar, filter controls, close button
  - **Sidebar** (desktop only): Category tabs, difficulty filter
  - **Main area**: Template grid with cards
- [ ] Responsive breakpoints:
  - Desktop (1920px+): 3-4 columns, sidebar visible
  - Tablet (768px-1919px): 2-3 columns, collapsible sidebar
  - Mobile (< 768px): 1 column, drawer-style sidebar

### AC2: Category Tabs with Counts
- [ ] Category tabs display:
  - "All" (default, shows all templates)
  - "Architecture" (shows count, e.g., "Architecture (24)")
  - "Data Models" (shows count)
  - "Sequence" (shows count)
  - "Flowchart" (shows count)
  - "GitGraph" (shows count)
  - "Other" (shows count)
- [ ] Active tab highlighted (border or background color)
- [ ] Click tab filters templates to that category
- [ ] Tab counts update dynamically based on search results
- [ ] Keyboard navigation: Arrow keys move between tabs, Enter activates

### AC3: Search Bar with Debounced Input
- [ ] Search bar in header:
  - Placeholder: "Search templates..."
  - Search icon inside input field
  - Clear button (X) appears when text entered
- [ ] Search triggers on:
  - Input change (debounced 300ms)
  - Enter key press (immediate, no debounce)
- [ ] Search matches:
  - Template title (case-insensitive)
  - Template description
  - Template tags
- [ ] Search results highlight matched terms (optional enhancement)
- [ ] Empty search shows all templates
- [ ] No results state: "No templates found for '[query]'. Try different keywords."

### AC4: Template Card Design
- [ ] Template card displays:
  - **Preview Image**: SVG/PNG thumbnail (150px × 100px)
  - **Title**: Template title (truncated if > 50 chars)
  - **Difficulty Badge**: Beginner/Intermediate/Advanced with color coding:
    - Beginner: Green
    - Intermediate: Yellow
    - Advanced: Red
  - **Category Badge**: Small badge showing category
  - **Description**: First 100 characters (truncated with "...")
  - **Tags**: Up to 3 tags displayed as small pills
- [ ] Hover state:
  - Slight shadow increase
  - "View Details" button appears
  - Border highlight
- [ ] Click card opens detail view (modal or expanded card)
- [ ] Card aspect ratio consistent (prevents layout shift)

### AC5: Template Detail View
- [ ] Click card opens detail modal with:
  - **Large Preview**: Full-size diagram preview (400px × 300px)
  - **Title & Metadata**:
    - Template title
    - Category, difficulty, author (if available)
  - **Full Description**: Complete description text
  - **All Tags**: All tags displayed
  - **Mermaid Code Preview**: Code snippet (syntax-highlighted, read-only)
  - **Action Buttons**:
    - "Insert Template" (primary)
    - "Copy Code" (secondary)
    - "Close" (tertiary)
- [ ] "Insert Template" button:
  - Inserts Mermaid code into code editor
  - Shows confirmation if editor has existing content
  - Closes catalog modal after insertion
- [ ] "Copy Code" button:
  - Copies Mermaid code to clipboard
  - Shows toast: "Code copied to clipboard"
  - Keeps modal open
- [ ] Keyboard shortcuts:
  - Escape: Close detail modal
  - Enter: Insert template
  - Ctrl+C: Copy code

### AC6: Lazy Loading with Intersection Observer
- [ ] Template cards lazy load as user scrolls
- [ ] Initial load: Render first 12 cards only
- [ ] As user scrolls near bottom (within 200px):
  - Load next 12 cards
  - Show loading spinner during load
- [ ] Intersection Observer used for scroll detection
- [ ] Performance target: Smooth scrolling at 60fps
- [ ] Preview images lazy loaded (not all at once)

### AC7: Difficulty Filter
- [ ] Difficulty filter in sidebar (checkboxes):
  - [ ] Beginner (checked by default)
  - [ ] Intermediate (checked by default)
  - [ ] Advanced (checked by default)
- [ ] Unchecking filters out templates of that difficulty
- [ ] Filter works in combination with category tabs and search
- [ ] Filter state persists during session (sessionStorage)
- [ ] "Reset Filters" button clears all filters

### AC8: Keyboard Navigation & Accessibility
- [ ] Catalog is keyboard-accessible:
  - Tab navigates through search, tabs, cards
  - Arrow keys navigate between cards in grid
  - Enter opens card detail view
  - Escape closes catalog
- [ ] ARIA attributes:
  - `role="tablist"` for category tabs
  - `role="search"` for search input
  - `aria-label` for filter checkboxes
  - `aria-live="polite"` for search results count
- [ ] Focus management:
  - Opening catalog focuses search bar
  - Closing catalog returns focus to Insert Menu button
  - Modal traps focus (can't Tab outside)
- [ ] Screen reader announces:
  - Template count when filtering changes
  - "Loading more templates" when lazy loading

---

## Integration Verification

### IV1: Works with TemplateLoader
**Verification Steps**:
- [ ] Verify `TemplateLoader.loadTemplates()` called on catalog mount
- [ ] Verify templates displayed correctly from `TemplateLoader` data
- [ ] Test search uses `TemplateLoader.searchTemplates()`
- [ ] Test category filter uses `TemplateLoader.getTemplatesByCategory()`

**Test**: Integration test with real template data

---

### IV2: Insertion Flow to Code Editor
**Verification Steps**:
- [ ] Open catalog, select template
- [ ] Click "Insert Template"
- [ ] Verify Mermaid code appears in code editor
- [ ] Verify code is editable after insertion
- [ ] Test with existing content (shows confirmation)

**Test**: End-to-end test from catalog to editor

---

### IV3: Performance with 100+ Templates
**Verification Steps**:
- [ ] Load catalog with 100 templates
- [ ] Measure initial render time (should be < 1s)
- [ ] Scroll through entire catalog
- [ ] Verify lazy loading works (check Network tab)
- [ ] Verify 60fps scrolling (Chrome DevTools Performance)

**Test**: Performance benchmark with large dataset

---

## Technical Implementation

### File Structure
```
playground/components/InsertMenu/
├── DiagramCatalog.tsx            # Main catalog component
├── TemplateCategoryTabs.tsx      # Category navigation
├── TemplateSearchBar.tsx         # Search input
├── TemplateGrid.tsx              # Grid layout with lazy loading
├── TemplateCard.tsx              # Individual template card
├── TemplateDetailModal.tsx       # Detail view modal
├── TemplateDifficultyFilter.tsx  # Difficulty checkboxes
└── styles/
    └── DiagramCatalog.scss
```

### Dependencies
- React 18.2.0 (existing)
- TemplateLoader (from STORY-4.1)
- Intersection Observer API (browser built-in)

### DiagramCatalog Component Implementation

```typescript
// DiagramCatalog.tsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { templateLoader } from '../../services/templates/TemplateLoader';
import type { Template } from '../../services/templates/types';
import { TemplateCategoryTabs } from './TemplateCategoryTabs';
import { TemplateSearchBar } from './TemplateSearchBar';
import { TemplateGrid } from './TemplateGrid';
import { TemplateDetailModal } from './TemplateDetailModal';
import { TemplateDifficultyFilter } from './TemplateDifficultyFilter';
import './styles/DiagramCatalog.scss';

interface DiagramCatalogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertTemplate: (mermaidCode: string) => void;
  hasExistingContent: boolean;
}

export const DiagramCatalog: React.FC<DiagramCatalogProps> = ({
  isOpen,
  onClose,
  onInsertTemplate,
  hasExistingContent,
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [difficultyFilters, setDifficultyFilters] = useState({
    beginner: true,
    intermediate: true,
    advanced: true,
  });
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Load templates on mount
  useEffect(() => {
    const loadTemplates = async () => {
      setLoading(true);
      await templateLoader.loadTemplates();
      setTemplates(templateLoader.getAllTemplates());
      setLoading(false);
    };

    if (isOpen && templates.length === 0) {
      loadTemplates();
    }
  }, [isOpen]);

  // Focus search bar when catalog opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        document.getElementById('template-search')?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Filtered templates based on search, category, difficulty
  const filteredTemplates = useMemo(() => {
    let results = templates;

    // Apply search
    if (searchQuery.trim()) {
      results = templateLoader.searchTemplates(searchQuery);
    }

    // Apply category filter
    if (activeCategory !== 'all') {
      results = results.filter(t => t.category === activeCategory);
    }

    // Apply difficulty filter
    results = results.filter(t => difficultyFilters[t.difficulty]);

    return results;
  }, [templates, searchQuery, activeCategory, difficultyFilters]);

  const handleInsertTemplate = useCallback((template: Template) => {
    if (hasExistingContent) {
      const confirmed = confirm('Your current diagram will be replaced. Continue?');
      if (!confirmed) return;
    }

    onInsertTemplate(template.mermaidCode);
    setSelectedTemplate(null);
    onClose();
  }, [hasExistingContent, onInsertTemplate, onClose]);

  const handleCopyCode = useCallback((template: Template) => {
    navigator.clipboard.writeText(template.mermaidCode);
    // Show toast (implement toast system separately)
    alert('Code copied to clipboard');
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('all');
    setDifficultyFilters({
      beginner: true,
      intermediate: true,
      advanced: true,
    });
  }, []);

  const categoryCounts = useMemo(() => {
    return templateLoader.getTemplateCountByCategory();
  }, [templates]);

  if (!isOpen) return null;

  return (
    <div className="diagram-catalog-overlay" onClick={onClose}>
      <div className="diagram-catalog" onClick={(e) => e.stopPropagation()}>
        <div className="diagram-catalog__header">
          <h2>Diagram Catalog</h2>
          <button className="diagram-catalog__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="diagram-catalog__controls">
          <TemplateSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search templates..."
          />

          <div className="diagram-catalog__results-count" aria-live="polite">
            {filteredTemplates.length} {filteredTemplates.length === 1 ? 'template' : 'templates'} found
          </div>
        </div>

        <div className="diagram-catalog__body">
          <aside className="diagram-catalog__sidebar">
            <TemplateCategoryTabs
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              categoryCounts={categoryCounts}
            />

            <TemplateDifficultyFilter
              filters={difficultyFilters}
              onChange={setDifficultyFilters}
            />

            <button onClick={resetFilters} className="diagram-catalog__reset">
              Reset Filters
            </button>
          </aside>

          <main className="diagram-catalog__main">
            {loading ? (
              <div className="diagram-catalog__loading">Loading templates...</div>
            ) : filteredTemplates.length === 0 ? (
              <div className="diagram-catalog__empty">
                <p>No templates found for "{searchQuery}".</p>
                <p>Try different keywords or <button onClick={resetFilters}>reset filters</button>.</p>
              </div>
            ) : (
              <TemplateGrid
                templates={filteredTemplates}
                onTemplateClick={setSelectedTemplate}
              />
            )}
          </main>
        </div>

        {selectedTemplate && (
          <TemplateDetailModal
            template={selectedTemplate}
            onClose={() => setSelectedTemplate(null)}
            onInsert={() => handleInsertTemplate(selectedTemplate)}
            onCopy={() => handleCopyCode(selectedTemplate)}
          />
        )}
      </div>
    </div>
  );
};
```

### TemplateGrid Component with Lazy Loading

```typescript
// TemplateGrid.tsx
import { useState, useEffect, useRef } from 'react';
import type { Template } from '../../services/templates/types';
import { TemplateCard } from './TemplateCard';

interface TemplateGridProps {
  templates: Template[];
  onTemplateClick: (template: Template) => void;
}

export const TemplateGrid: React.FC<TemplateGridProps> = ({
  templates,
  onTemplateClick,
}) => {
  const [visibleCount, setVisibleCount] = useState(12);
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < templates.length) {
          setVisibleCount(prev => Math.min(prev + 12, templates.length));
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [visibleCount, templates.length]);

  // Reset visible count when templates change
  useEffect(() => {
    setVisibleCount(12);
  }, [templates]);

  const visibleTemplates = templates.slice(0, visibleCount);

  return (
    <div className="template-grid">
      {visibleTemplates.map(template => (
        <TemplateCard
          key={template.id}
          template={template}
          onClick={() => onTemplateClick(template)}
        />
      ))}

      {visibleCount < templates.length && (
        <div ref={loaderRef} className="template-grid__loader">
          Loading more templates...
        </div>
      )}
    </div>
  );
};
```

### TemplateCard Component

```typescript
// TemplateCard.tsx
import type { Template } from '../../services/templates/types';

interface TemplateCardProps {
  template: Template;
  onClick: () => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onClick }) => {
  const difficultyColors = {
    beginner: '#4caf50',
    intermediate: '#ff9800',
    advanced: '#f44336',
  };

  return (
    <div className="template-card" onClick={onClick} tabIndex={0} role="button">
      <div className="template-card__preview">
        {template.previewImage ? (
          <img
            src={`/templates/${template.previewImage}`}
            alt={template.title}
            loading="lazy"
          />
        ) : (
          <div className="template-card__preview-placeholder">No Preview</div>
        )}
      </div>

      <div className="template-card__content">
        <div className="template-card__header">
          <h3 className="template-card__title" title={template.title}>
            {template.title.length > 50
              ? `${template.title.substring(0, 47)}...`
              : template.title}
          </h3>
          <span
            className="template-card__difficulty"
            style={{ backgroundColor: difficultyColors[template.difficulty] }}
          >
            {template.difficulty}
          </span>
        </div>

        <p className="template-card__description">
          {template.description.length > 100
            ? `${template.description.substring(0, 97)}...`
            : template.description}
        </p>

        <div className="template-card__tags">
          {template.tags.slice(0, 3).map(tag => (
            <span key={tag} className="template-card__tag">
              {tag}
            </span>
          ))}
          {template.tags.length > 3 && (
            <span className="template-card__tag-more">
              +{template.tags.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

## Test Cases

### Test Case 1: Search Functionality
**Environment**: Playground with templates loaded

**Steps**:
1. Open Diagram Catalog
2. Type "microservices" in search bar
3. Wait 300ms (debounce)
4. Observe filtered results

**Expected Output**:
- Only templates with "microservices" in title/description/tags shown
- Results count updates: "5 templates found"
- Typing additional characters continues filtering

---

### Test Case 2: Category Filtering
**Environment**: Playground

**Steps**:
1. Open catalog (shows "All" by default)
2. Click "Architecture" tab
3. Observe templates

**Expected Output**:
- Only architecture templates shown
- Tab shows count: "Architecture (24)"
- Other categories hidden

---

### Test Case 3: Template Insertion
**Environment**: Playground with empty editor

**Steps**:
1. Open catalog
2. Click a template card
3. Click "Insert Template" in detail view

**Expected Output**:
- Mermaid code inserted into editor
- Catalog closes
- Editor shows template code (editable)

---

### Test Case 4: Lazy Loading Performance
**Environment**: Playground with 100 templates

**Steps**:
1. Open catalog
2. Check Network tab (DevTools)
3. Scroll down slowly

**Expected Output**:
- Initial load: 12 template cards rendered
- Preview images lazy loaded (not all 100 at once)
- Scrolling near bottom loads next 12
- Smooth 60fps scrolling

---

### Test Case 5: Keyboard Navigation
**Environment**: Playground

**Steps**:
1. Open catalog
2. Press Tab (should focus search bar)
3. Type search query
4. Press Tab multiple times (navigate cards)
5. Press Enter on a card

**Expected Output**:
- Tab cycles through: search → tabs → cards
- Enter on card opens detail view
- Escape closes catalog
- Focus returns to Insert Menu button

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC8)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests for all components (80%+ coverage)
- [ ] Integration test with `TemplateLoader`
- [ ] Performance tested with 100+ templates:
  - Initial render < 1s
  - Lazy loading smooth (60fps)
  - Memory usage reasonable (< 100MB)
- [ ] Accessibility tested:
  - Keyboard navigation works
  - Screen reader announces changes
  - WCAG 2.1 Level AA compliance
- [ ] Responsive design tested:
  - Desktop (1920px)
  - Tablet (768px)
  - Mobile (375px)
- [ ] Documentation includes:
  - Component API docs
  - Usage examples

---

## Dependencies

**Blocked By**:
- STORY-4.1 (Template Data Structure) - needs `TemplateLoader` and template data
- STORY-2.1 (Insert Menu) - catalog launched from Insert menu

**Blocks**:
- STORY-4.3 (Curated Templates) - UI to display template content

**External Dependencies**: None (uses browser APIs)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR22, FR28)
- **Architecture**: docs/architecture.md (Section 5.4.2)
- **Epic**: docs/epics/epic-4-template-catalog-icons.md

---

## Notes for Developers

### Performance Optimization Tips
1. **Lazy Loading**: Use Intersection Observer API (not scroll events)
2. **Image Loading**: Use `loading="lazy"` attribute on `<img>`
3. **Virtual Scrolling**: Consider react-window for 500+ templates
4. **Debouncing**: 300ms for search is sweet spot (not too fast, not too slow)

### Responsive Design Breakpoints
```scss
// Desktop: 1920px+
@media (min-width: 1920px) {
  .template-grid { grid-template-columns: repeat(4, 1fr); }
}

// Tablet: 768px-1919px
@media (min-width: 768px) and (max-width: 1919px) {
  .template-grid { grid-template-columns: repeat(2, 1fr); }
}

// Mobile: < 768px
@media (max-width: 767px) {
  .template-grid { grid-template-columns: 1fr; }
}
```

### Accessibility Checklist
- [ ] All interactive elements keyboard-accessible
- [ ] Modal traps focus (can't Tab outside)
- [ ] ARIA labels on all form controls
- [ ] Screen reader announces filter changes
- [ ] Focus visible (outline on focus)

---

## Story Points Breakdown

- **Catalog Layout & Structure**: 1 point
- **Search & Filtering Logic**: 1 point
- **Template Grid with Lazy Loading**: 1.5 points
- **Template Detail Modal**: 1 point
- **Accessibility & Polish**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-4.3: Curated Template Content (70+ Templates)

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.3
**Priority**: High
**Effort**: 8 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 4

---

## User Story

**As a** user seeking inspiration,
**I want** 70+ high-quality, production-ready diagram templates,
**so that** I can quickly create professional diagrams without starting from scratch.

---

## Business Value

- **User Value**: Templates save hours of diagram creation time
- **Quality Signal**: Curated templates demonstrate tool capability
- **Learning Resource**: Templates teach Mermaid syntax by example
- **Competitive Advantage**: Most tools lack extensive template libraries

---

## Acceptance Criteria

### AC1: Architecture Templates (30+ templates)
- [ ] **Microservices Patterns** (8 templates):
  - Basic microservices with API gateway
  - Event-driven architecture with message bus
  - CQRS pattern with separate read/write services
  - Saga pattern for distributed transactions
  - Circuit breaker pattern
  - Service mesh architecture (Istio-style)
  - Sidecar pattern
  - API gateway with BFF (Backend for Frontend)

- [ ] **Cloud Infrastructure** (10 templates):
  - **AWS**: 3-tier web app (ALB + EC2 + RDS)
  - **AWS**: Serverless architecture (API Gateway + Lambda + DynamoDB)
  - **AWS**: S3-based static website with CloudFront
  - **Azure**: App Service with Azure SQL
  - **Azure**: Event-driven with Event Grid
  - **GCP**: Compute Engine with Cloud SQL
  - **GCP**: Cloud Run with Cloud Functions
  - Multi-cloud architecture (AWS + GCP)
  - Hybrid cloud (on-premise + cloud)
  - Edge computing architecture

- [ ] **DevOps & CI/CD** (6 templates):
  - Basic CI/CD pipeline (source → build → test → deploy)
  - GitOps workflow with ArgoCD
  - Multi-stage deployment (dev → staging → prod)
  - Blue-green deployment
  - Canary deployment
  - Infrastructure as Code workflow (Terraform)

- [ ] **Network & Security** (6 templates):
  - VPC architecture with public/private subnets
  - Zero-trust architecture
  - DMZ network topology
  - Firewall rules diagram
  - Load balancer setup
  - Content delivery network (CDN) architecture

- [ ] Each architecture template includes:
  - Clear service labels
  - Connection types (HTTP, gRPC, message queue, database)
  - Grouping (e.g., VPC, availability zones)
  - Comments explaining key design decisions

### AC2: Data Model Templates (10+ templates)
- [ ] **E-commerce ERD** (2 templates):
  - Basic: Users, Products, Orders, Payments
  - Advanced: + Reviews, Wishlists, Inventory, Shipping

- [ ] **Social Media ERD** (2 templates):
  - Basic: Users, Posts, Comments, Likes
  - Advanced: + Followers, Notifications, Messages, Hashtags

- [ ] **SaaS Application ERD** (2 templates):
  - Multi-tenant: Organizations, Users, Subscriptions, Billing
  - Advanced: + Roles, Permissions, Audit Logs, API Keys

- [ ] **Blog/CMS ERD** (1 template):
  - Posts, Authors, Categories, Tags, Media

- [ ] **Authentication System ERD** (1 template):
  - Users, Sessions, Tokens, OAuth Providers, MFA

- [ ] **CRM System ERD** (1 template):
  - Contacts, Companies, Deals, Tasks, Activities

- [ ] **Inventory Management ERD** (1 template):
  - Products, Warehouses, Stock, Suppliers, Orders

- [ ] Each ERD template includes:
  - Proper cardinality (1:1, 1:N, M:N)
  - Primary keys (PK) and foreign keys (FK) marked
  - Attribute data types (where applicable)
  - Meaningful relationship labels

### AC3: Sequence Diagram Templates (10+ templates)
- [ ] **Authentication Flows** (3 templates):
  - OAuth 2.0 authorization code flow
  - JWT token authentication
  - SAML SSO flow

- [ ] **Payment Processing** (2 templates):
  - Credit card payment with 3D Secure
  - Refund process

- [ ] **Order Fulfillment** (1 template):
  - E-commerce order → payment → shipping → delivery

- [ ] **API Patterns** (4 templates):
  - REST API request/response with caching
  - GraphQL query execution
  - Webhook callback pattern
  - Long polling vs WebSocket

- [ ] Each sequence template includes:
  - Activation bars (showing active processing)
  - Sync vs async messages (solid vs dashed arrows)
  - Alt/opt/loop constructs where applicable
  - Error handling paths

### AC4: Flowchart Templates (10+ templates)
- [ ] **Decision Trees** (3 templates):
  - Customer support escalation
  - Bug triage workflow
  - Loan approval process

- [ ] **Business Processes** (3 templates):
  - Employee onboarding
  - Invoice approval workflow
  - Customer feedback handling

- [ ] **Algorithms** (2 templates):
  - Binary search algorithm
  - Merge sort visualization

- [ ] **Error Handling** (2 templates):
  - HTTP error handling (4xx, 5xx)
  - Retry logic with exponential backoff

- [ ] Each flowchart template includes:
  - Clear start/end nodes
  - Decision diamonds for conditionals
  - Process rectangles for actions
  - Meaningful labels on all paths

### AC5: GitGraph Templates (5+ templates)
- [ ] **Feature Branch Workflow** (1 template):
  - Main branch with feature branches merging back

- [ ] **Gitflow Model** (2 templates):
  - Basic: main, develop, feature branches
  - Advanced: + release branches, hotfix branches

- [ ] **Trunk-Based Development** (1 template):
  - Single main branch with short-lived feature branches

- [ ] **Release Workflow** (1 template):
  - Version tags, release branches, production deployments

- [ ] Each GitGraph template includes:
  - Commits with meaningful messages
  - Branch naming conventions
  - Merge vs rebase examples
  - Cherry-pick examples (where applicable)

### AC6: Template Quality Standards
- [ ] **All templates must**:
  - Render without errors in Mermaid 10.9.4
  - Have valid syntax (pass parser validation)
  - Include comments explaining complex parts
  - Use consistent naming conventions
  - Follow Mermaid best practices

- [ ] **All templates validated by**:
  - Automated syntax checking (npm script)
  - Manual visual inspection
  - Peer review from another developer

- [ ] **Template metadata complete**:
  - Title (clear, descriptive)
  - Description (20-200 chars, explains use case)
  - Tags (2-8 relevant keywords)
  - Difficulty (appropriate level)
  - Category (correct classification)

### AC7: Template Documentation
- [ ] Create `playground/data/templates/README.md` with:
  - Overview of template collection
  - Template by category breakdown
  - Contribution guidelines
  - Naming conventions
  - Example template walkthrough

- [ ] Each category folder has `README.md` with:
  - Category description
  - Template list with brief descriptions
  - Common use cases

---

## Integration Verification

### IV1: All Templates Render Successfully
**Verification Steps**:
- [ ] Load all 70+ templates in catalog
- [ ] Click each template to view detail
- [ ] Verify preview image generated correctly
- [ ] Verify no Mermaid syntax errors

**Test**: Automated test iterating through all templates

---

### IV2: Templates Work in Conversion Pipeline
**Verification Steps**:
- [ ] Select 10 random templates from different categories
- [ ] Insert each into playground
- [ ] Trigger conversion to Excalidraw
- [ ] Verify all convert successfully (no crashes)
- [ ] Verify resulting Excalidraw diagrams are usable

**Test**: End-to-end test with template insertion + conversion

---

### IV3: Search & Filtering Finds Relevant Templates
**Verification Steps**:
- [ ] Search "microservices" → verify relevant architecture templates returned
- [ ] Search "authentication" → verify sequence + ERD templates returned
- [ ] Filter by "architecture" category → verify only architecture templates shown
- [ ] Filter by "beginner" difficulty → verify appropriate templates shown

**Test**: Functional test of search/filter with real template data

---

## Technical Implementation

### Template Creation Workflow

1. **Research Phase**: Identify common use cases for category
2. **Design Phase**: Sketch diagram structure
3. **Implementation**:
   ```bash
   # Create template JSON file
   nano playground/data/templates/architecture/microservices-basic.json
   ```

4. **Validation**:
   ```bash
   # Validate JSON schema
   npm run validate:templates

   # Generate preview
   npm run build:previews
   ```

5. **Test**:
   - Load in catalog
   - Insert into playground
   - Convert to Excalidraw

6. **Review**: Peer review for quality

### Example High-Quality Template

```json
{
  "id": "aws-3-tier-webapp",
  "title": "AWS 3-Tier Web Application",
  "category": "architecture",
  "description": "Classic 3-tier architecture on AWS with ALB, EC2 Auto Scaling, and RDS Multi-AZ for high availability and scalability.",
  "tags": ["aws", "cloud", "3-tier", "web-app", "high-availability", "scalability", "load-balancer"],
  "mermaidCode": "architecture-beta\n    group vpc[VPC]\n    \n    group public[Public Subnet]\n    service alb(internet)[Application Load Balancer]\n    \n    group private_app[Private Subnet - App Tier]\n    service web1[Web Server 1]\n    service web2[Web Server 2]\n    service asg[Auto Scaling Group]\n    \n    group private_data[Private Subnet - Data Tier]\n    service rds_primary[(RDS Primary)]\n    service rds_standby[(RDS Standby)]\n    \n    %% Connections\n    alb:R --> L:web1\n    alb:R --> L:web2\n    web1:B --> T:rds_primary\n    web2:B --> T:rds_primary\n    rds_primary -.-> rds_standby\n    \n    %% Comments\n    %%  ALB distributes traffic across multiple web servers\n    %%  Auto Scaling ensures capacity matches demand\n    %%  RDS Multi-AZ provides automatic failover",
  "previewImage": "aws-3-tier-webapp.svg",
  "difficulty": "intermediate",
  "author": "mermaid-to-excalidraw",
  "license": "CC0-1.0",
  "version": "1.0.0"
}
```

### Template Contribution Guide

Include in `playground/data/templates/README.md`:

```markdown
## Contributing Templates

### Requirements
- Diagram must render without errors in Mermaid 10.9.4
- Template must follow JSON schema (see `/playground/data/schemas/template.schema.json`)
- Preview image must be generated (run `npm run build:previews`)
- Template must pass validation (`npm run validate:templates`)

### Template Structure
\`\`\`json
{
  "id": "kebab-case-unique-id",
  "title": "Human-Readable Title (Max 60 chars)",
  "category": "architecture|data-model|sequence|flowchart|gitgraph|other",
  "description": "Brief description (20-200 chars)",
  "tags": ["keyword1", "keyword2", "keyword3"],
  "mermaidCode": "...",
  "difficulty": "beginner|intermediate|advanced",
  "author": "Your Name (optional)",
  "license": "CC0-1.0",
  "version": "1.0.0"
}
\`\`\`

### Mermaid Code Best Practices
- Include comments explaining complex parts
- Use meaningful node IDs and labels
- Follow consistent indentation (2 spaces)
- Add newlines for readability
- Use grouping for related components

### Submission Process
1. Fork repository
2. Create template JSON file in appropriate category folder
3. Run `npm run validate:templates`
4. Run `npm run build:previews`
5. Test in playground
6. Submit pull request with template + preview
```

---

## Test Cases

### Test Case 1: All Templates Valid JSON
**Environment**: CI pipeline

**Steps**:
1. Run `npm run validate:templates`
2. Check exit code

**Expected Output**:
- All 70+ templates pass validation
- Exit code 0
- No schema errors

---

### Test Case 2: All Templates Render
**Environment**: Playground

**Steps**:
1. Open Diagram Catalog
2. Iterate through each template
3. Click "View Details" for each
4. Check preview image loads

**Expected Output**:
- All templates have preview images
- No "No Preview" placeholders
- All previews load without errors

---

### Test Case 3: Complex Template Conversion
**Environment**: Playground

**Steps**:
1. Insert "AWS 3-Tier Web Application" template
2. Click "Convert to Excalidraw"
3. Inspect resulting diagram

**Expected Output**:
- Diagram converts successfully
- All nodes visible (ALB, EC2, RDS)
- Connections preserved
- Grouping (VPC, subnets) represented

---

### Test Case 4: Search Finds Templates by Tag
**Environment**: Playground

**Steps**:
1. Open catalog
2. Search "oauth"
3. Observe results

**Expected Output**:
- Returns "OAuth 2.0 Authorization Code Flow" template
- Returns other templates tagged "oauth"
- No false positives

---

### Test Case 5: Category Counts Accurate
**Environment**: Playground

**Steps**:
1. Open catalog
2. Check category tabs

**Expected Output**:
- "Architecture (30+)"
- "Data Models (10+)"
- "Sequence (10+)"
- "Flowchart (10+)"
- "GitGraph (5+)"
- Counts match actual template count

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Minimum 70 templates created and validated
- [ ] All templates pass JSON schema validation
- [ ] All templates have generated preview images
- [ ] All templates tested in playground (sample insertion)
- [ ] Templates organized by category (6 categories)
- [ ] Difficulty levels balanced:
  - Beginner: 30%
  - Intermediate: 50%
  - Advanced: 20%
- [ ] Documentation complete:
  - Main README with overview
  - Category READMEs
  - Contribution guide
- [ ] Peer review completed for all templates
- [ ] Code reviewed and approved

---

## Dependencies

**Blocked By**:
- STORY-4.1 (Template Data Structure) - need schema and TemplateLoader
- STORY-4.2 (Template Catalog UI) - need UI to display templates
- STORY-1.1-1.7 (New Diagram Types) - need all parsers for template coverage

**Blocks**: None (content creation story)

**External Dependencies**:
- Mermaid 10.9.4 documentation (for syntax reference)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR21, FR22)
- **Architecture**: docs/architecture.md (Section 5.4.1)
- **Epic**: docs/epics/epic-4-template-catalog-icons.md
- **Mermaid Docs**: https://mermaid.js.org/intro/

---

## Notes for Developers

### Template Creation Tips
1. **Start with Real Use Cases**: Base templates on actual production systems
2. **Keep It Simple**: Beginner templates should have 5-10 nodes max
3. **Add Value Through Comments**: Explain *why*, not *what*
4. **Test Conversion**: Always test template → Excalidraw conversion
5. **Use Consistent Patterns**: Follow established naming conventions

### Time Estimation by Category
- Architecture (30 templates): 3 hours (6 min per template)
- Data Models (10 templates): 2 hours (12 min per template)
- Sequence (10 templates): 2 hours (12 min per template)
- Flowchart (10 templates): 1.5 hours (9 min per template)
- GitGraph (5 templates): 1 hour (12 min per template)
- Validation & Review: 3 hours
- **Total**: ~12-13 hours

### Quality Checklist for Each Template
- [ ] Renders without errors
- [ ] Meaningful labels (not "A", "B", "C")
- [ ] Comments explain complex parts
- [ ] Tags are relevant and searchable
- [ ] Difficulty matches complexity
- [ ] Description explains use case
- [ ] Preview image generated and looks good

---

## Story Points Breakdown

- **Architecture Templates (30)**: 2.5 points
- **Data Model Templates (10)**: 1.5 points
- **Sequence Templates (10)**: 1.5 points
- **Flowchart Templates (10)**: 1 point
- **GitGraph Templates (5)**: 0.5 points
- **Validation, Review & Documentation**: 1 point
- **Total**: 8 points

---

**Created**: 2025-10-20
**Estimated Hours**: 32-40 hours

---
---

# STORY-4.4: Icon Library Integration

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.4
**Priority**: Medium
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 4

---

## User Story

**As a** user creating detailed diagrams,
**I want** access to 250+ categorized icons,
**so that** I can visually enrich my diagrams with recognizable symbols.

---

## Business Value

- **Visual Communication**: Icons improve diagram clarity and professionalism
- **Productivity**: Ready-made icons save time vs. searching external sources
- **Consistency**: Curated library ensures visual coherence
- **Competitive Feature**: Icon libraries are standard in premium diagramming tools

---

## Acceptance Criteria

### AC1: Icon Data Structure and Storage
- [ ] Create icon data schema `playground/data/schemas/icon.schema.json`:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Icon",
  "type": "object",
  "required": ["id", "name", "category", "keywords", "svgPath"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$"
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 40
    },
    "category": {
      "type": "string",
      "enum": ["cloud", "database", "security", "ui", "arrows", "shapes", "logos", "network"]
    },
    "keywords": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 2
    },
    "svgPath": {
      "type": "string",
      "description": "SVG path data or inline SVG"
    },
    "source": {
      "type": "string",
      "description": "Icon source (e.g., 'heroicons', 'lucide')"
    },
    "license": {
      "type": "string",
      "description": "License (e.g., 'MIT', 'Apache-2.0')"
    },
    "size": {
      "type": "number",
      "description": "Original icon size (e.g., 24)"
    }
  }
}
```

- [ ] Create icon JSON file structure:

```
playground/data/icons/
├── cloud.json           # Cloud provider icons
├── database.json        # Database icons
├── security.json        # Security/auth icons
├── ui.json              # UI/UX icons
├── arrows.json          # Arrow icons
├── shapes.json          # Shape icons
├── logos.json           # Tech logos
└── network.json         # Network icons
```

- [ ] Each category JSON contains array of icons
- [ ] Icons stored in single file per category (not individual files)

### AC2: Icon Collection (250+ icons)
- [ ] **Cloud Icons** (40+ icons):
  - AWS: EC2, S3, Lambda, RDS, DynamoDB, API Gateway, CloudFront, etc.
  - Azure: VM, Blob Storage, Functions, SQL Database, Cosmos DB, etc.
  - GCP: Compute Engine, Cloud Storage, Cloud Functions, Cloud SQL, etc.
  - Generic: Server, Storage, Function, Database, CDN, Load Balancer

- [ ] **Database Icons** (25+ icons):
  - Relational: PostgreSQL, MySQL, SQL Server, Oracle, MariaDB
  - NoSQL: MongoDB, Redis, Cassandra, DynamoDB, Couchbase
  - Graph: Neo4j, ArangoDB
  - Time-series: InfluxDB, TimescaleDB
  - Generic: Database, Table, Schema

- [ ] **Security Icons** (30+ icons):
  - Authentication: Key, Lock, Shield, Fingerprint, Face ID, 2FA
  - Authorization: Badge, Certificate, Token, API Key
  - Encryption: Encrypted, Decrypted, Hash, SSL/TLS
  - Threats: Virus, Firewall, Alert, Warning
  - Tools: VPN, WAF, IDS/IPS

- [ ] **UI/UX Icons** (50+ icons):
  - Actions: Click, Drag, Drop, Swipe, Pinch, Zoom
  - Navigation: Menu, Home, Back, Forward, Search
  - Status: Success, Error, Warning, Info, Loading
  - Common: User, Settings, Notifications, Bell, Star, Heart
  - Forms: Input, Checkbox, Radio, Dropdown, Calendar, Upload

- [ ] **Arrows Icons** (30+ icons):
  - Directional: Up, Down, Left, Right, Diagonal
  - Types: Straight, Curved, Dashed, Double-headed
  - Styles: Thin, Bold, Outline, Filled
  - Special: Circular, Loop, Merge, Split

- [ ] **Shapes Icons** (25+ icons):
  - Basic: Circle, Square, Triangle, Rectangle, Pentagon, Hexagon
  - Flowchart: Process, Decision, Document, Database, Start/End
  - Special: Star, Heart, Cloud, Speech Bubble

- [ ] **Logo Icons** (30+ icons):
  - Languages: JavaScript, TypeScript, Python, Java, Go, Rust
  - Frameworks: React, Vue, Angular, Node.js, Django, Flask
  - Tools: Docker, Kubernetes, Git, GitHub, GitLab, Jenkins
  - Databases: (same as Database category but logo versions)

- [ ] **Network Icons** (20+ icons):
  - Devices: Router, Switch, Firewall, Server, Desktop, Mobile
  - Connections: Ethernet, WiFi, Bluetooth, 5G, Satellite
  - Topology: Hub, Node, Gateway, Proxy

### AC3: IconBrowser Component
- [ ] Create `playground/components/InsertMenu/IconBrowser.tsx` modal component
- [ ] Component opened from Insert Menu → "Icon"
- [ ] Component structure:
  - **Header**: Title, search bar, close button
  - **Sidebar**: Category filters (checkboxes)
  - **Main area**: Icon grid (6-8 columns on desktop)
  - **Footer**: License info, "Clear Filters" button

- [ ] Search functionality:
  - Search by icon name (case-insensitive)
  - Search by keywords (e.g., "database" finds PostgreSQL, MySQL, etc.)
  - Debounced input (300ms)
  - Highlights matched keywords

- [ ] Category filtering:
  - Multiple categories selectable
  - Checkbox for each category
  - "All" checkbox (selects/deselects all)
  - Filter count badge (e.g., "Cloud (42)")

### AC4: Icon Display and Interaction
- [ ] Icon grid displays icons as:
  - SVG rendered at 32px × 32px
  - Icon name below (truncated if > 15 chars)
  - Hover state: Scale up to 48px, show full name in tooltip

- [ ] Click icon action options:
  - **Option 1 (MVP)**: Copy SVG to clipboard + toast notification
  - **Option 2 (Future)**: Insert icon into diagram (if Mermaid supports custom SVGs)

- [ ] Icon preview on hover:
  - Larger icon (64px × 64px)
  - Full name
  - Keywords
  - License info

### AC5: Icon Data Loading and Management
- [ ] Create `IconLoader.ts` service:

```typescript
export interface Icon {
  id: string;
  name: string;
  category: string;
  keywords: string[];
  svgPath: string;
  source?: string;
  license?: string;
  size?: number;
}

export class IconLoader {
  private icons: Icon[] = [];
  private categoriesCache: Set<string> = new Set();

  async loadIcons(): Promise<void> {
    // Load all category JSON files
    const modules = import.meta.glob('/playground/data/icons/*.json');
    // Flatten into single icon array
  }

  getCategories(): string[] {
    return Array.from(this.categoriesCache);
  }

  getIconsByCategory(category: string): Icon[] {
    return this.icons.filter(i => i.category === category);
  }

  searchIcons(query: string): Icon[] {
    const lowerQuery = query.toLowerCase();
    return this.icons.filter(i =>
      i.name.toLowerCase().includes(lowerQuery) ||
      i.keywords.some(k => k.toLowerCase().includes(lowerQuery))
    );
  }

  getIconById(id: string): Icon | undefined {
    return this.icons.find(i => i.id === id);
  }

  getAllIcons(): Icon[] {
    return this.icons;
  }

  getIconCount(): number {
    return this.icons.length;
  }

  getIconCountByCategory(): Record<string, number> {
    const counts: Record<string, number> = {};
    this.icons.forEach(i => {
      counts[i.category] = (counts[i.category] || 0) + 1;
    });
    return counts;
  }
}
```

- [ ] Icons lazy loaded (not all at app startup)
- [ ] SVG paths cached in memory after load

### AC6: Icon License Audit and Compliance
- [ ] Audit all 250+ icons for license compliance
- [ ] Use only icons from:
  - **Heroicons** (MIT License, 292 icons)
  - **Lucide Icons** (ISC License, 1300+ icons)
  - **Simple Icons** (CC0 1.0, tech logos)
- [ ] Document license for each icon in JSON
- [ ] Display license info in icon preview
- [ ] Add attribution footer in IconBrowser:
  - "Icons from Heroicons, Lucide, and Simple Icons. See licenses."

### AC7: Bundle Size Optimization
- [ ] Icon SVG paths optimized with SVGO
- [ ] Total icon bundle size < 5MB (uncompressed)
- [ ] Lazy load icon data (not in main bundle)
- [ ] Use SVG sprites for frequently used icons
- [ ] Measure and report bundle size in CI

---

## Integration Verification

### IV1: Icon Search Performance
**Verification Steps**:
- [ ] Load all 250+ icons
- [ ] Measure search latency for various queries
- [ ] Verify search completes < 50ms

**Test**: Performance benchmark with search queries

---

### IV2: Icon Rendering Performance
**Verification Steps**:
- [ ] Open IconBrowser with all icons
- [ ] Scroll through icon grid
- [ ] Measure frame rate (should be 60fps)
- [ ] Check memory usage (should be < 50MB)

**Test**: Chrome DevTools Performance profiling

---

### IV3: License Compliance Verification
**Verification Steps**:
- [ ] Run license audit script
- [ ] Verify all icons have valid license field
- [ ] Check attribution text is correct
- [ ] Verify no GPL/AGPL licensed icons (copyleft)

**Test**: Automated license checker script

---

## Technical Implementation

### File Structure
```
playground/
├── data/
│   ├── schemas/
│   │   └── icon.schema.json
│   └── icons/
│       ├── cloud.json
│       ├── database.json
│       ├── security.json
│       ├── ui.json
│       ├── arrows.json
│       ├── shapes.json
│       ├── logos.json
│       └── network.json
├── services/
│   └── icons/
│       ├── IconLoader.ts
│       └── __tests__/
│           └── IconLoader.test.ts
└── components/
    └── InsertMenu/
        ├── IconBrowser.tsx
        ├── IconGrid.tsx
        ├── IconCard.tsx
        └── styles/
            └── IconBrowser.scss
```

### Dependencies
- **Heroicons 2.1.1** (npm package, dev dependency) - source for icons
- **Lucide Icons 0.344.0** (npm package, dev dependency) - source for icons
- **SVGO 3.2.0** (dev) - SVG optimization
- TypeScript 5.2.2 (existing)
- React 18.2.0 (existing)

### Example Icon JSON File

```json
[
  {
    "id": "aws-ec2",
    "name": "AWS EC2",
    "category": "cloud",
    "keywords": ["aws", "cloud", "compute", "server", "ec2", "virtual-machine"],
    "svgPath": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M12 2L2 7v10l10 5 10-5V7L12 2z\"/></svg>",
    "source": "custom",
    "license": "MIT",
    "size": 24
  },
  {
    "id": "database",
    "name": "Database",
    "category": "database",
    "keywords": ["database", "storage", "data", "sql", "nosql"],
    "svgPath": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5\"/></svg>",
    "source": "lucide",
    "license": "ISC",
    "size": 24
  }
]
```

### IconBrowser Component Implementation

```typescript
// IconBrowser.tsx
import { useState, useEffect, useMemo } from 'react';
import { iconLoader, type Icon } from '../../services/icons/IconLoader';
import { IconGrid } from './IconGrid';
import './styles/IconBrowser.scss';

interface IconBrowserProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IconBrowser: React.FC<IconBrowserProps> = ({ isOpen, onClose }) => {
  const [icons, setIcons] = useState<Icon[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadIcons = async () => {
      await iconLoader.loadIcons();
      setIcons(iconLoader.getAllIcons());

      // Select all categories by default
      const categories = iconLoader.getCategories();
      setSelectedCategories(new Set(categories));
    };

    if (isOpen && icons.length === 0) {
      loadIcons();
    }
  }, [isOpen]);

  const filteredIcons = useMemo(() => {
    let results = icons;

    // Apply search
    if (searchQuery.trim()) {
      results = iconLoader.searchIcons(searchQuery);
    }

    // Apply category filter
    if (selectedCategories.size > 0) {
      results = results.filter(icon => selectedCategories.has(icon.category));
    }

    return results;
  }, [icons, searchQuery, selectedCategories]);

  const handleCopyIcon = (icon: Icon) => {
    navigator.clipboard.writeText(icon.svgPath);
    alert(`Copied "${icon.name}" SVG to clipboard`);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const categoryCounts = useMemo(() => {
    return iconLoader.getIconCountByCategory();
  }, [icons]);

  if (!isOpen) return null;

  return (
    <div className="icon-browser-overlay" onClick={onClose}>
      <div className="icon-browser" onClick={(e) => e.stopPropagation()}>
        <div className="icon-browser__header">
          <h2>Icon Library</h2>
          <input
            type="search"
            placeholder="Search icons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="icon-browser__search"
          />
          <button onClick={onClose}>×</button>
        </div>

        <div className="icon-browser__body">
          <aside className="icon-browser__sidebar">
            <h3>Categories</h3>
            {Object.entries(categoryCounts).map(([category, count]) => (
              <label key={category}>
                <input
                  type="checkbox"
                  checked={selectedCategories.has(category)}
                  onChange={() => toggleCategory(category)}
                />
                {category} ({count})
              </label>
            ))}
          </aside>

          <main className="icon-browser__main">
            <div className="icon-browser__count">
              {filteredIcons.length} icons found
            </div>
            <IconGrid icons={filteredIcons} onIconClick={handleCopyIcon} />
          </main>
        </div>

        <footer className="icon-browser__footer">
          Icons from Heroicons, Lucide, and Simple Icons. See <a href="#">licenses</a>.
        </footer>
      </div>
    </div>
  );
};
```

### Icon Optimization Script

```bash
# scripts/optimize-icons.sh
#!/bin/bash

# Optimize all SVG icons with SVGO
find playground/data/icons -name "*.svg" -print0 | while IFS= read -r -d '' file; do
  svgo "$file" --multipass --pretty --config '{
    "plugins": [
      "removeDoctype",
      "removeXMLProcInst",
      "removeComments",
      "removeMetadata",
      "removeEditorsNSData",
      "cleanupAttrs",
      "mergeStyles",
      "inlineStyles",
      "minifyStyles",
      "cleanupIDs",
      "removeUselessDefs",
      "cleanupNumericValues",
      "convertColors",
      "removeUnknownsAndDefaults",
      "removeNonInheritableGroupAttrs",
      "removeUselessStrokeAndFill",
      "removeViewBox",
      "cleanupEnableBackground",
      "removeHiddenElems",
      "removeEmptyText",
      "convertShapeToPath",
      "moveElemsAttrsToGroup",
      "moveGroupAttrsToElems",
      "collapseGroups",
      "convertPathData",
      "convertTransform",
      "removeEmptyAttrs",
      "removeEmptyContainers",
      "mergePaths",
      "removeUnusedNS",
      "sortAttrs",
      "removeTitle",
      "removeDesc"
    ]
  }'
done

echo "✓ Optimized all icon SVGs"
```

---

## Test Cases

### Test Case 1: Icon Search Functionality
**Environment**: Playground

**Steps**:
1. Open Icon Browser
2. Search "database"
3. Observe results

**Expected Output**:
- Returns PostgreSQL, MySQL, MongoDB, Redis, etc.
- Returns generic database icon
- Highlights keyword "database"

---

### Test Case 2: Category Filtering
**Environment**: Playground

**Steps**:
1. Open Icon Browser
2. Uncheck all categories except "Cloud"
3. Observe icons displayed

**Expected Output**:
- Only cloud icons shown (AWS, Azure, GCP)
- Count updates: "42 icons found"

---

### Test Case 3: Copy Icon to Clipboard
**Environment**: Playground

**Steps**:
1. Open Icon Browser
2. Click "AWS EC2" icon
3. Check clipboard

**Expected Output**:
- Toast: "Copied 'AWS EC2' SVG to clipboard"
- Clipboard contains SVG path data

---

### Test Case 4: Bundle Size Check
**Environment**: Build process

**Steps**:
1. Run `npm run build`
2. Check icon bundle size

**Expected Output**:
- Icon data < 5MB (uncompressed)
- Icons lazy loaded (not in main bundle)

---

### Test Case 5: License Audit
**Environment**: CI pipeline

**Steps**:
1. Run license audit script
2. Check all icons have license field

**Expected Output**:
- All 250+ icons have valid license
- No GPL/AGPL icons found
- Report generated

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Minimum 250 icons added
- [ ] Icons organized into 8 categories
- [ ] All icons pass schema validation
- [ ] Icon license audit complete (all MIT/ISC/CC0)
- [ ] IconBrowser component functional
- [ ] Search and filtering work correctly
- [ ] Copy to clipboard functionality tested
- [ ] Bundle size < 5MB
- [ ] Performance tested (search < 50ms, 60fps rendering)
- [ ] Documentation includes:
  - Icon usage guide
  - License information
  - Contribution guidelines

---

## Dependencies

**Blocked By**:
- STORY-2.1 (Insert Menu) - IconBrowser launched from Insert menu

**Blocks**:
- STORY-4.5 (Asset Optimization) - icons need optimization

**External Dependencies**:
- Heroicons npm package
- Lucide Icons npm package

---

## Reference Documentation

- **PRD**: docs/prd.md (FR23, FR28)
- **Architecture**: docs/architecture.md (Section 5.4.3)
- **Epic**: docs/epics/epic-4-template-catalog-icons.md
- **Heroicons**: https://heroicons.com/
- **Lucide Icons**: https://lucide.dev/

---

## Notes for Developers

### Icon Sources
1. **Heroicons**: https://github.com/tailwindlabs/heroicons (MIT)
2. **Lucide**: https://github.com/lucide-icons/lucide (ISC)
3. **Simple Icons**: https://github.com/simple-icons/simple-icons (CC0 1.0)

### SVGO Optimization
- Reduces SVG file size by 30-50%
- Removes unnecessary metadata
- Minifies paths
- Run: `svgo input.svg -o output.svg`

### License Compliance
- **MIT**: Permissive, attribution required
- **ISC**: Permissive, similar to MIT
- **CC0 1.0**: Public domain, no attribution required
- **Avoid**: GPL, AGPL (copyleft licenses)

---

## Story Points Breakdown

- **Icon Data Structure & Schema**: 0.5 points
- **Icon Collection (250+)**: 2 points
- **IconBrowser Component**: 1.5 points
- **IconLoader Service**: 0.5 points
- **License Audit**: 0.25 points
- **Optimization & Testing**: 0.25 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-4.5: Template and Icon Asset Optimization

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.5
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 4

---

## User Story

**As a** playground user on slow networks,
**I want** fast asset loading for templates and icons,
**so that** I can browse the catalog smoothly without waiting.

---

## Business Value

- **User Experience**: Fast loading improves satisfaction and reduces bounce rate
- **Global Accessibility**: Optimized assets work well on 3G networks
- **Performance**: Reduces bandwidth costs for users and CDN usage
- **Competitive Edge**: Faster than competitors = better UX

---

## Acceptance Criteria

### AC1: SVG Optimization with SVGO
- [ ] Install SVGO as dev dependency: `npm install --save-dev svgo`
- [ ] Create optimization script `scripts/optimize-svgs.js`:

```javascript
import { optimize } from 'svgo';
import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';

const svgoConfig = {
  plugins: [
    'preset-default',
    'removeDoctype',
    'removeXMLProcInst',
    'removeComments',
    'removeMetadata',
    'removeEditorsNSData',
    'cleanupAttrs',
    'mergeStyles',
    'inlineStyles',
    'minifyStyles',
    'cleanupIDs',
    'removeUselessDefs',
    'cleanupNumericValues',
    'convertColors',
    'removeUnknownsAndDefaults',
    'removeNonInheritableGroupAttrs',
    'removeUselessStrokeAndFill',
    'cleanupEnableBackground',
    'removeHiddenElems',
    'removeEmptyText',
    'convertShapeToPath',
    'convertPathData',
    'convertTransform',
    'removeEmptyAttrs',
    'removeEmptyContainers',
    'mergePaths',
    'removeUnusedNS',
    'sortAttrs',
    'removeTitle',
    'removeDesc',
  ],
};

async function optimizeSVGs() {
  const svgFiles = await glob('public/templates/**/*.svg');

  let totalOriginalSize = 0;
  let totalOptimizedSize = 0;

  for (const file of svgFiles) {
    const originalSVG = await fs.readFile(file, 'utf-8');
    const originalSize = Buffer.byteLength(originalSVG, 'utf-8');
    totalOriginalSize += originalSize;

    const result = optimize(originalSVG, {
      path: file,
      ...svgoConfig,
    });

    const optimizedSize = Buffer.byteLength(result.data, 'utf-8');
    totalOptimizedSize += optimizedSize;

    await fs.writeFile(file, result.data);

    const savings = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
    console.log(`✓ ${path.basename(file)}: ${originalSize}B → ${optimizedSize}B (${savings}% smaller)`);
  }

  const totalSavings = ((1 - totalOptimizedSize / totalOriginalSize) * 100).toFixed(1);
  console.log(`\n📊 Total: ${totalOriginalSize}B → ${totalOptimizedSize}B (${totalSavings}% reduction)`);
}

optimizeSVGs();
```

- [ ] Add npm script: `"optimize:svgs": "node scripts/optimize-svgs.js"`
- [ ] Run optimization as part of build process
- [ ] Target: 30-50% file size reduction

### AC2: CDN Hosting Setup
- [ ] Configure Vercel Edge Network (or Cloudflare CDN) for static assets
- [ ] Move template previews to `/public/templates/` (served by CDN)
- [ ] Move icon SVGs to `/public/icons/` (served by CDN)
- [ ] Configure CDN caching headers:
  - `Cache-Control: public, max-age=31536000, immutable` (1 year)
  - `Content-Type: image/svg+xml` for SVGs
- [ ] Use CDN URL in production build
- [ ] Fallback to local assets in development

### AC3: Lazy Loading with Intersection Observer
- [ ] Template preview images lazy loaded:
  - Use `<img loading="lazy" />` attribute
  - Intersection Observer for custom lazy loading
  - Load only when within 200px of viewport
- [ ] Icon SVGs lazy loaded:
  - Load icons on-demand when IconBrowser opened
  - Don't bundle all icons in main app bundle
- [ ] Measure lazy loading effectiveness:
  - Initial page load should not load all 100+ templates
  - Network tab shows images loaded as scrolled

### AC4: Preload Top 10 Popular Templates
- [ ] Identify top 10 most popular/useful templates:
  - Basic microservices architecture
  - AWS 3-tier web app
  - E-commerce ERD
  - OAuth flow sequence
  - CI/CD pipeline flowchart
  - GitFlow workflow
  - User authentication ERD
  - REST API sequence
  - Decision tree flowchart
  - Kubernetes deployment architecture

- [ ] Preload these 10 templates' preview images using `<link rel="preload">`:

```html
<link rel="preload" href="/templates/microservices-basic.svg" as="image" type="image/svg+xml">
<link rel="preload" href="/templates/aws-3-tier-webapp.svg" as="image" type="image/svg+xml">
<!-- ... 8 more -->
```

- [ ] Preloading only applies to initial page load
- [ ] Preload budget: < 500KB total for 10 templates

### AC5: Service Worker Caching (Optional Enhancement)
- [ ] Create service worker for offline asset caching:
  - Cache all template previews on first load
  - Cache all icon SVGs on first IconBrowser open
  - Cache template JSON data
  - Serve from cache when offline

- [ ] Service worker strategy:
  - **Stale-While-Revalidate** for templates/icons (serve cache, update in background)
  - **Network-First** for template JSON (always get latest if online)

- [ ] Service worker registration:

```typescript
// sw-register.ts
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then(reg => {
    console.log('Service worker registered:', reg);
  });
}
```

- [ ] Service worker implementation:

```javascript
// public/sw.js
const CACHE_NAME = 'mermaid-to-excalidraw-v1';
const ASSETS_TO_CACHE = [
  '/templates/',
  '/icons/',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/templates/') || event.request.url.includes('/icons/')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request).then((fetchResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, fetchResponse.clone());
            return fetchResponse;
          });
        });
      })
    );
  }
});
```

- [ ] **Note**: Service worker is optional enhancement, not MVP requirement

### AC6: Bundle Size Analysis in CI
- [ ] Install bundle analyzer: `npm install --save-dev rollup-plugin-visualizer`
- [ ] Configure Vite to generate bundle analysis:

```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: false,
      filename: 'dist/stats.html',
      gzipSize: true,
    }),
  ],
});
```

- [ ] Add npm script: `"analyze": "vite build && open dist/stats.html"`
- [ ] Add CI check for bundle size:
  - Fail build if templates + icons > 10MB (uncompressed)
  - Fail build if main bundle increases > 20% from baseline

- [ ] Create GitHub Action for bundle size tracking:

```yaml
name: Bundle Size Check

on: [pull_request]

jobs:
  check-size:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm run build
      - run: |
          TEMPLATE_SIZE=$(du -sb public/templates | cut -f1)
          ICON_SIZE=$(du -sb public/icons | cut -f1)
          TOTAL_SIZE=$((TEMPLATE_SIZE + ICON_SIZE))

          if [ $TOTAL_SIZE -gt 10485760 ]; then  # 10MB
            echo "❌ Asset bundle size exceeded: $TOTAL_SIZE bytes"
            exit 1
          fi

          echo "✓ Asset bundle size OK: $TOTAL_SIZE bytes"
```

### AC7: Performance Targets and Verification
- [ ] **Performance Targets**:
  - Initial page load increase < 500ms (with template catalog feature)
  - Template catalog usable on 3G network (< 5s to first meaningful paint)
  - Lazy loading reduces initial bundle size by > 50%
  - Total asset size < 10MB (templates + icons)

- [ ] **Verification Methods**:
  - Chrome DevTools Lighthouse audit (Performance score > 90)
  - WebPageTest.org test on 3G network
  - Bundle size tracking in CI
  - Manual testing on throttled network

---

## Integration Verification

### IV1: CDN Serves Assets Correctly
**Verification Steps**:
- [ ] Deploy to staging environment with CDN enabled
- [ ] Open Network tab in DevTools
- [ ] Load template catalog
- [ ] Verify assets served from CDN URL (e.g., `https://cdn.vercel-edge.com/...`)
- [ ] Check response headers include `Cache-Control`

**Test**: Integration test with staging deployment

---

### IV2: Lazy Loading Works on Slow Network
**Verification Steps**:
- [ ] Open Chrome DevTools
- [ ] Throttle network to "Slow 3G"
- [ ] Load template catalog
- [ ] Scroll down
- [ ] Verify images load incrementally (not all at once)
- [ ] Check initial page load < 5s

**Test**: Manual testing with network throttling

---

### IV3: Bundle Size Within Limits
**Verification Steps**:
- [ ] Run `npm run build`
- [ ] Run `npm run analyze`
- [ ] Check bundle size report
- [ ] Verify templates + icons < 10MB
- [ ] Verify main bundle didn't grow significantly

**Test**: Automated bundle size check in CI

---

## Technical Implementation

### File Structure
```
scripts/
├── optimize-svgs.js          # SVG optimization script
└── check-bundle-size.sh      # CI bundle size check

public/
├── templates/                # Template SVG previews (optimized)
└── icons/                    # Icon SVGs (optimized)

.github/
└── workflows/
    └── bundle-size.yml       # CI workflow

vite.config.ts                # Bundle analyzer config
```

### Dependencies
- **SVGO 3.2.0** (dev) - SVG optimization
- **rollup-plugin-visualizer 5.12.0** (dev) - Bundle analysis
- **glob 10.3.10** (dev) - File globbing

### CDN Configuration (Vercel Example)

```json
// vercel.json
{
  "headers": [
    {
      "source": "/templates/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/icons/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### Preload Implementation

```tsx
// App.tsx or index.html
const popularTemplates = [
  'microservices-basic',
  'aws-3-tier-webapp',
  'ecommerce-erd',
  'oauth-flow',
  'ci-cd-pipeline',
  'gitflow',
  'user-auth-erd',
  'rest-api-sequence',
  'decision-tree',
  'k8s-deployment',
];

export function App() {
  useEffect(() => {
    // Preload popular templates
    popularTemplates.forEach(id => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.type = 'image/svg+xml';
      link.href = `/templates/${id}.svg`;
      document.head.appendChild(link);
    });
  }, []);

  return <YourApp />;
}
```

---

## Test Cases

### Test Case 1: SVG Optimization Reduces File Size
**Environment**: Build script

**Steps**:
1. Generate template previews (unoptimized)
2. Run `npm run optimize:svgs`
3. Compare file sizes

**Expected Output**:
- File size reduced by 30-50%
- SVGs still render correctly
- No visual degradation

---

### Test Case 2: Lazy Loading Reduces Initial Load
**Environment**: Chrome DevTools

**Steps**:
1. Open playground in incognito mode
2. Open Network tab
3. Disable cache
4. Load page
5. Count image requests before scrolling

**Expected Output**:
- Initial load: ~12 images (only visible templates)
- Scrolling triggers more loads
- Total images loaded eventually: 100+

---

### Test Case 3: CDN Caching Headers
**Environment**: Production deployment

**Steps**:
1. Deploy to staging
2. Fetch template preview: `curl -I https://your-app.vercel.app/templates/example.svg`
3. Check response headers

**Expected Output**:
```
HTTP/2 200
cache-control: public, max-age=31536000, immutable
content-type: image/svg+xml
```

---

### Test Case 4: Performance on 3G Network
**Environment**: Chrome DevTools Lighthouse

**Steps**:
1. Open Lighthouse
2. Select "Mobile" device
3. Select "Simulated Throttling (Slow 4G)"
4. Run audit

**Expected Output**:
- Performance score > 85
- First Contentful Paint < 3s
- Time to Interactive < 5s

---

### Test Case 5: Bundle Size CI Check
**Environment**: CI pipeline

**Steps**:
1. Create PR with 50 new templates
2. Push to GitHub
3. Check CI status

**Expected Output**:
- If total size < 10MB: ✓ Check passes
- If total size > 10MB: ❌ Check fails with error message

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] SVG optimization reduces size by 30%+ (verified)
- [ ] CDN configured and tested (Vercel/Cloudflare)
- [ ] Lazy loading implemented and tested
- [ ] Preloading configured for top 10 templates
- [ ] Bundle size analysis in CI
- [ ] Performance targets met:
  - Initial load < 500ms increase
  - 3G load < 5s
  - Asset bundle < 10MB
- [ ] Lighthouse audit score > 90 (Performance)
- [ ] Documentation includes:
  - Optimization process
  - CDN configuration guide
  - Performance benchmarks

---

## Dependencies

**Blocked By**:
- STORY-4.3 (Curated Templates) - need template SVG previews to optimize
- STORY-4.4 (Icon Library) - need icon SVGs to optimize

**Blocks**: None (final story for Epic 4)

**External Dependencies**:
- CDN provider (Vercel Edge, Cloudflare)

---

## Reference Documentation

- **PRD**: docs/prd.md (NFR2, NFR3)
- **Architecture**: docs/architecture.md (Section 5.4.4)
- **Epic**: docs/epics/epic-4-template-catalog-icons.md

---

## Notes for Developers

### SVGO Best Practices
- Always test optimized SVGs visually (some plugins may cause issues)
- Keep a backup of originals before optimization
- Use `--multipass` for better optimization (runs multiple times)
- Avoid removing `viewBox` (needed for responsive SVGs)

### CDN Caching Strategy
- **Immutable Assets**: Templates/icons are versioned (can cache forever)
- **Dynamic Data**: Template JSON should use shorter cache (1 hour)
- **Cache Busting**: Use content hashes in filenames for updates

### Performance Optimization Tips
1. **Lazy Loading**: Use Intersection Observer (better than scroll events)
2. **Preloading**: Only preload critical resources (< 500KB)
3. **Compression**: Enable gzip/brotli on server
4. **Image Formats**: SVG preferred over PNG for icons (smaller, scalable)

### Measuring Performance
```bash
# Lighthouse CLI (automated testing)
npm install -g lighthouse
lighthouse https://your-app.vercel.app --output html --output-path report.html --throttling-method=simulate --throttling.cpuSlowdownMultiplier=4

# WebPageTest (real-world testing)
# Visit https://www.webpagetest.org/
# Enter URL, select "3G" network, run test
```

---

## Story Points Breakdown

- **SVG Optimization**: 0.75 points
- **CDN Configuration**: 0.5 points
- **Lazy Loading Implementation**: 0.5 points
- **Preloading Setup**: 0.25 points
- **Bundle Size Analysis & CI**: 0.5 points
- **Performance Testing & Verification**: 0.5 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Estimated Hours**: 12-15 hours

---

**End of Epic 4 Story Cards**
