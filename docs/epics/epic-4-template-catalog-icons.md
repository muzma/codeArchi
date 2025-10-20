# Epic 4: Template Catalog & Icon Library

<!-- Powered by BMAD™ Core -->

**Epic ID**: EPIC-4
**Status**: Planned
**Priority**: Medium
**Estimated Effort**: 5 Stories, 4 Weeks
**Dependencies**: Epic 1 (Diagram Types), Epic 2 (Insert Menu UI)
**Target Release**: v2.0.0 Phase 3-4

---

## Epic Goal

Provide 100+ curated diagram templates across multiple categories and integrate a searchable icon library with 250+ icons, enabling users to jumpstart diagram creation and enhance visual richness.

---

## Business Value

- **Productivity**: Users create diagrams 10x faster using templates vs. from scratch
- **Learning Resource**: Templates serve as Mermaid syntax examples for education
- **Quality**: Curated templates ensure best-practice diagram patterns
- **Visual Enhancement**: 250+ icons enable richer, more professional diagrams
- **Community Building**: Template catalog can accept community contributions

---

## Integration Requirements

- Static template storage in JSON format with SVG/PNG previews
- Lazy loading of template previews to optimize bundle size
- Icon library with keyword search and category browsing
- Template insertion integrates with existing code editor
- CDN hosting for assets if bundle size exceeds limits

---

## Technical Approach

### Data Architecture

```
playground/data/
├── templates/
│   ├── architecture/
│   │   ├── templates.json          # Metadata for 30+ templates
│   │   └── previews/
│   │       ├── microservices-01.svg
│   │       ├── event-driven-02.svg
│   │       └── ...
│   ├── sequence/
│   │   ├── templates.json          # 10+ templates
│   │   └── previews/
│   ├── flowchart/
│   │   ├── templates.json          # 10+ templates
│   │   └── previews/
│   ├── datamodel/
│   │   ├── templates.json          # 10+ templates
│   │   └── previews/
│   └── gitgraph/
│       ├── templates.json          # 10+ templates (optional)
│       └── previews/
├── icons/
│   ├── icon-registry.json          # 250+ icon metadata
│   └── svg/
│       ├── cloud/
│       ├── database/
│       ├── security/
│       └── ...
└── schemas/
    ├── template.schema.json        # JSON schema for templates
    └── icon.schema.json            # JSON schema for icons
```

### Template Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string", "pattern": "^[a-z0-9-]+$" },
    "title": { "type": "string", "minLength": 3, "maxLength": 100 },
    "category": {
      "type": "string",
      "enum": ["architecture", "sequence", "flowchart", "datamodel", "gitgraph", "erd"]
    },
    "description": { "type": "string", "minLength": 10, "maxLength": 500 },
    "tags": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 1,
      "maxItems": 10
    },
    "mermaidCode": { "type": "string", "minLength": 10 },
    "previewImage": { "type": "string", "format": "uri-reference" },
    "author": { "type": "string", "default": "mermaid-to-excalidraw" },
    "difficulty": {
      "type": "string",
      "enum": ["beginner", "intermediate", "advanced"]
    },
    "createdAt": { "type": "string", "format": "date-time" },
    "updatedAt": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "title", "category", "description", "tags", "mermaidCode"]
}
```

### Icon Schema

```json
{
  "id": "aws-s3",
  "name": "AWS S3 Bucket",
  "category": "cloud",
  "subcategory": "aws",
  "keywords": ["amazon", "storage", "bucket", "s3", "cloud"],
  "svgPath": "/icons/svg/cloud/aws-s3.svg",
  "license": "MIT",
  "attribution": "Open Source Icon Library"
}
```

---

## User Stories

### Story 4.1: Template Data Structure and Storage

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Define JSON schema for templates (see schema above)
2. Create template JSON files organized by category in `playground/data/templates/`:
   - `architecture/templates.json` (30+ templates)
   - `sequence/templates.json` (10+ templates)
   - `flowchart/templates.json` (10+ templates)
   - `datamodel/templates.json` (10+ templates)
3. JSON schema validation in CI pipeline using Ajv:
   - Invalid template JSON fails build
   - All required fields present
   - Mermaid code syntax validation
4. Template loader utility (`playground/services/templates/TemplateLoader.ts`) with methods:
   - `getCategories(): string[]`
   - `getTemplatesByCategory(category: string): Template[]`
   - `getTemplateById(id: string): Template | null`
   - `searchTemplates(query: string): Template[]`
5. Generate SVG previews automatically from Mermaid code during build:
   - Use Mermaid CLI or headless browser
   - Optimize SVGs with SVGO
   - Store in `previews/` directory

**Integration Verification**:
- IV1: Template JSON files are bundled correctly by Vite (dynamic imports)
- IV2: Invalid template JSON fails CI build with clear error messages
- IV3: Template loader handles missing previews gracefully (fallback placeholder image)

**Build Process**:
```bash
# Generate template previews
npm run build:templates
  - Read all templates.json files
  - For each template, render Mermaid to SVG
  - Optimize SVGs with SVGO
  - Write to previews/ directory

# Validate templates
npm run validate:templates
  - Run Ajv schema validation
  - Validate Mermaid syntax with mermaid.parse()
  - Check preview images exist
```

---

### Story 4.2: Template Catalog UI Component

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `DiagramCatalog.tsx` component with:
   - **Category Tabs**: Data Models, Flow Diagrams, Architecture, Sequence, GitGraph, All
   - **Grid View**: Template cards (3-4 columns desktop, 2 tablet, 1 mobile)
   - **Search Bar**: Filter by title, description, tags (debounced 300ms)
   - **Template Card**: Preview thumbnail, title, description (truncated), difficulty badge
   - **Template Detail View**: Modal/side panel on card click
     - Larger preview
     - Full description
     - Tags as clickable filters
     - Mermaid code preview (syntax highlighted)
     - "Insert Template" button
     - "Copy Code" button
2. Lazy load template previews as user scrolls:
   - Use Intersection Observer API
   - Load images only when within 200px of viewport
   - Skeleton loading state while images load
3. Display template difficulty badge:
   - Beginner: Green badge
   - Intermediate: Yellow badge
   - Advanced: Red badge
4. "Insert Template" button behavior:
   - If code editor is empty: insert directly
   - If code editor has content: show confirmation dialog
   - After insertion: close catalog, focus code editor
5. Keyboard navigation:
   - Arrow keys to navigate grid
   - Enter to open template detail
   - Escape to close detail view

**Integration Verification**:
- IV1: Template insertion clears existing code only after user confirmation
- IV2: Catalog loads quickly even with 100+ templates (virtualized scrolling if >50 templates visible)
- IV3: Search is responsive (debounced, results update within 300ms)

**UI Mockup**:
```
┌─────────────────────────────────────────────────────┐
│  Template Catalog                            [X]     │
├─────────────────────────────────────────────────────┤
│  Search: [_________________________] 🔍             │
│                                                      │
│  [All] [Architecture] [Sequence] [Flow] [Data]      │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ Preview  │  │ Preview  │  │ Preview  │          │
│  │  Image   │  │  Image   │  │  Image   │          │
│  ├──────────┤  ├──────────┤  ├──────────┤          │
│  │ Title    │  │ Title    │  │ Title    │          │
│  │ Desc...  │  │ Desc...  │  │ Desc...  │          │
│  │ [Inter]  │  │ [Beginner│  │ [Advanced│          │
│  └──────────┘  └──────────┘  └──────────┘          │
│                                                      │
│  [Load More...]                                     │
└─────────────────────────────────────────────────────┘
```

---

### Story 4.3: Curated Template Content (70+ Templates)

**Priority**: High
**Effort**: 8 points (content creation intensive)
**Acceptance Criteria**:

**30+ Architecture Diagram Templates**:
1. Microservices patterns:
   - API Gateway with microservices
   - Event-driven architecture (pub/sub)
   - Service mesh (Istio-style)
   - CQRS and Event Sourcing
2. Cloud architecture (AWS, Azure, GCP):
   - Three-tier web application
   - Serverless architecture (Lambda/Cloud Functions)
   - Multi-region deployment
   - CDN + S3/Blob storage
3. CI/CD pipelines:
   - GitHub Actions workflow
   - Jenkins pipeline
   - GitLab CI/CD
4. Network topologies:
   - VPC with subnets
   - Hub-and-spoke network
   - Multi-zone deployment

**10+ Data Model Templates**:
1. E-commerce: Users, Products, Orders, Payments, Reviews
2. Social media: Users, Posts, Comments, Likes, Follows
3. SaaS application: Tenants, Subscriptions, Usage, Billing
4. Blog system: Authors, Posts, Categories, Tags, Comments
5. Authentication: Users, Roles, Permissions, Sessions
6. CRM: Contacts, Companies, Deals, Activities

**10+ Sequence Diagram Templates**:
1. Authentication flows:
   - OAuth 2.0 authorization code flow
   - JWT authentication
   - SSO with SAML
2. Payment processing:
   - Stripe payment flow
   - PayPal checkout
   - 3D Secure verification
3. Order fulfillment:
   - E-commerce checkout
   - Inventory reservation
4. API patterns:
   - Request/response with retry
   - Circuit breaker pattern
   - Saga pattern

**10+ Flowchart Templates**:
1. Decision trees:
   - Customer support triage
   - Bug severity classification
2. Business processes:
   - Employee onboarding
   - Approval workflows
   - Incident response
3. Algorithm visualizations:
   - Binary search
   - Merge sort
4. Error handling flows:
   - Exception handling
   - Retry with exponential backoff

**10+ GitGraph Templates** (optional):
1. Git workflows:
   - Feature branch workflow
   - Gitflow (master, develop, feature, hotfix)
   - Trunk-based development
   - Forking workflow

**Validation**:
- All templates must render without errors in playground
- Templates include descriptive metadata (title, description, tags)
- Templates represent current best practices (reviewed by domain experts if possible)
- Template variety covers common use cases per category

**Integration Verification**:
- IV1: All 70+ templates render without errors in playground
- IV2: Templates cover diverse use cases (validated by user research if available)
- IV3: Template bundle size < 10MB (compressed)

---

### Story 4.4: Icon Library Integration

**Priority**: Medium
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `IconBrowser.tsx` component with:
   - **Search Bar**: Keyword search (debounced 300ms)
   - **Category Filters**: Cloud, Database, Security, UI, Arrows, Shapes, Logos
   - **Icon Grid**: 4-6 columns desktop, 3 tablet, 2 mobile
   - **Icon Card**: SVG preview, name, category badge
   - **Icon Preview on Hover**: Larger size (2x), tooltip with keywords
   - **Click to Copy**: Copy icon syntax or insert into diagram
2. Icon data structure (see schema above)
3. Lazy load icon SVGs:
   - Bundle icon metadata (JSON registry)
   - Load SVG files on-demand when icon visible
   - Cache loaded SVGs in memory
4. Support icon resizing in diagrams:
   - Small (16x16), Medium (24x24), Large (32x32)
   - Syntax: `icon:aws-s3:medium` or fallback
5. License audit for icon source:
   - Option 1: Use Heroicons (MIT license, 300+ icons)
   - Option 2: Use Lucide (ISC license, 1000+ icons)
   - Option 3: Use custom open-source icon set
   - **Decision**: Document chosen library and verify license compatibility
6. Fallback if Mermaid does not natively support icon syntax:
   - Insert as comment: `%% Icon: aws-s3`
   - Or insert as external image reference if Mermaid supports images

**Integration Verification**:
- IV1: Icon library does not exceed 5MB bundle size (use CDN if needed)
- IV2: Icon search returns results within 300ms
- IV3: Inserted icons render correctly in Excalidraw (may require custom rendering logic)

**Icon Categories and Examples**:
- **Cloud**: AWS (S3, EC2, Lambda), Azure (VM, Blob), GCP (Compute, Storage)
- **Database**: PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch
- **Security**: Lock, Shield, Key, Certificate, Firewall
- **UI**: Button, Input, Dropdown, Modal, Notification
- **Arrows**: Up, Down, Left, Right, Bidirectional, Curved
- **Shapes**: Rectangle, Circle, Diamond, Hexagon, Star
- **Logos**: GitHub, Docker, Kubernetes, Jenkins, Terraform

**License Decision**:
```yaml
Icon Library Selection:
  - Primary: Lucide (1000+ icons, ISC license, actively maintained)
  - Fallback: Heroicons (300+ icons, MIT license, simpler)
  - Custom: Add cloud provider icons (AWS, Azure, GCP) with proper attribution
```

---

### Story 4.5: Template and Icon Asset Optimization

**Priority**: Medium
**Effort**: 3 points
**Acceptance Criteria**:
1. Optimize SVG assets with SVGO:
   - Remove unnecessary metadata
   - Minify paths
   - Remove comments and hidden elements
   - Target 30-50% size reduction
2. Implement CDN hosting for template previews and icons:
   - Option 1: Vercel Edge CDN (free tier)
   - Option 2: Cloudflare CDN
   - Option 3: GitHub Pages for static assets
   - Configure proper CORS headers
3. Lazy loading for all images:
   - Intersection Observer for template previews
   - On-demand loading for icons
   - Skeleton/placeholder while loading
4. Preload critical templates:
   - Top 10 most popular templates loaded on playground startup
   - Based on analytics or manual curation
5. Implement service worker caching for offline access (optional):
   - Cache template metadata JSON
   - Cache frequently used icon SVGs
   - Offline-first strategy
6. Bundle size analysis in CI:
   - Fail build if templates exceed 10MB uncompressed
   - Warn if bundle increase > 20% from previous version
   - Generate bundle size report

**Integration Verification**:
- IV1: Initial playground load time increases by < 500ms with templates/icons
- IV2: Template catalog usable on 3G network speeds (< 5s load time)
- IV3: CDN assets load with proper CORS headers (no console errors)

**Optimization Targets**:
```yaml
Performance Targets:
  - Template JSON: < 500KB total (all categories combined)
  - Template Previews: < 50KB per SVG (SVGO optimized)
  - Icon Registry JSON: < 100KB
  - Icon SVGs: < 5KB per icon
  - Total Bundle Size Increase: < 3MB (templates + icons)
  - Lazy Loading: Load only visible assets (90% reduction in initial load)
```

**CDN Configuration**:
```javascript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.includes('templates/') || assetInfo.name.includes('icons/')) {
            return 'assets/[name]-[hash][extname]'; // CDN-friendly naming
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
```

---

## Success Metrics

- **Template Coverage**: 70+ templates across 5 categories
- **Icon Library**: 250+ icons across 6 categories
- **Usage Rate**: 60%+ of users insert at least one template
- **Search Performance**: < 300ms search results
- **Bundle Size**: < 3MB increase from v1.1.0
- **Loading Performance**: < 500ms initial catalog load

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Template content creation takes longer than estimated | Medium | Prioritize top 30 templates, crowdsource community contributions |
| Icon licensing issues (Eraser.io icons are proprietary) | High | Use Lucide or Heroicons (open-source), document attribution |
| Bundle size explosion with 100+ templates | High | Aggressive lazy loading, CDN hosting, SVGO optimization |
| Template quality inconsistency | Medium | Define quality standards, peer review process |
| Search performance degrades with large catalog | Low | Implement fuzzy search with Fuse.js, index tags |

---

## Dependencies

**Upstream**:
- Epic 1 (Diagram Types) - Need diagram types to create templates for them
- Epic 2 (Insert Menu UI) - Provides UI framework for catalog browser

**Downstream**:
- None

**External**:
- Icon library (Lucide or Heroicons)
- CDN for asset hosting (Vercel or Cloudflare)
- SVGO for SVG optimization

---

## Template Creation Workflow

### For Contributors

1. **Create Template**:
   - Write Mermaid code in playground
   - Test rendering and verify syntax
   - Export to template JSON

2. **Add Metadata**:
   ```json
   {
     "id": "arch-microservices-api-gateway",
     "title": "Microservices with API Gateway",
     "category": "architecture",
     "description": "Typical microservices architecture pattern with centralized API gateway routing to user, order, and notification services backed by PostgreSQL.",
     "tags": ["microservices", "api-gateway", "cloud", "postgresql"],
     "mermaidCode": "architecture-beta\n...",
     "difficulty": "intermediate"
   }
   ```

3. **Generate Preview**:
   - Run `npm run build:templates`
   - Preview auto-generated from Mermaid code

4. **Submit PR**:
   - Add template to appropriate `templates.json`
   - CI validates schema and syntax
   - Maintainers review for quality

---

## Acceptance Criteria for Epic Completion

- ✅ 70+ templates across 5 categories (Architecture 30+, Sequence 10+, Flowchart 10+, Data Model 10+, GitGraph 10+)
- ✅ 250+ icons organized in searchable library
- ✅ Template catalog UI with search and filtering
- ✅ Icon browser with category filtering
- ✅ Lazy loading for assets (< 500ms initial load)
- ✅ CDN hosting for assets with CORS configured
- ✅ Bundle size increase < 3MB
- ✅ All assets optimized (SVGO for SVGs)

---

**Epic Owner**: Content Team + Frontend Team
**Stakeholders**: UX Designer, DevOps (CDN setup), Community Contributors
