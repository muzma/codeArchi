# All Stories Summary - mermaid-to-excalidraw v2.0

**Total Stories**: 25
**Total Story Points**: 115
**Estimated Duration**: 16 weeks

---

## Epic 1: New Mermaid Diagram Type Support (31 pts)

### STORY-1.1: Architecture Diagram Parser and Converter ⭐
**Points**: 5 | **Priority**: Critical | **Sprint**: 1
**Status**: ✅ Full card created

**User Story**: As a developer, I want to convert Mermaid Architecture diagrams to Excalidraw format.

**Key AC**:
- Parser extracts services, edges, groups from architecture syntax
- Converter creates rectangles (services), arrows (edges), frames (groups)
- 80%+ test coverage
- Performance: 50 services render in < 2s

---

### STORY-1.2: GitGraph Diagram Parser and Converter
**Points**: 5 | **Priority**: High | **Sprint**: 1

**User Story**: As a developer documenting Git workflows, I want to convert Mermaid GitGraph diagrams.

**Key AC**:
- Parser extracts commits, branches, merges, cherry-picks
- Converter creates circles (commits), lines (branches), curved arrows (merges)
- Supports multiple parallel branches
- Test coverage 80%+

**Reference**: https://mermaid.js.org/syntax/gitgraph.html

---

### STORY-1.3: Entity Relationship Diagram (ERD) Parser and Converter
**Points**: 5 | **Priority**: High | **Sprint**: 1

**User Story**: As a database designer, I want to convert Mermaid ERD syntax to Excalidraw.

**Key AC**:
- Parser extracts entities, attributes, relationships
- Converter creates rectangles (entities) with text lists (attributes), labeled arrows (relationships)
- Supports cardinality: 1:1, 1:N, M:N
- Handles 10+ entities with 5+ attributes each

**Reference**: https://mermaid.js.org/syntax/entityRelationshipDiagram.html

---

### STORY-1.4: ZenUML Diagram Parser and Converter
**Points**: 5 | **Priority**: Medium | **Sprint**: 1

**User Story**: As a software architect, I want to convert ZenUML sequence diagrams.

**Key AC**:
- Parser extracts participants, messages, control structures (loops, alt/opt)
- Converter creates participant boxes, message arrows, frame boxes
- Supports sync/async messages, activation bars, nested structures
- Coexists with existing Mermaid sequence parser

**Reference**: https://mermaid.js.org/syntax/zenuml.html

---

### STORY-1.5: Packet Diagram Parser and Converter
**Points**: 5 | **Priority**: Medium | **Sprint**: 1

**User Story**: As a network engineer, I want to convert Mermaid Packet diagrams.

**Key AC**:
- Parser extracts packet bit ranges, labels, field descriptions
- Converter creates grid layout with labeled sections
- Supports variable bit widths (8-bit, 16-bit, 32-bit)
- Renders with clear bit numbering (0-31 for 32-bit words)

**Reference**: https://mermaid.js.org/syntax/packet.html

---

### STORY-1.6: Diagram Type Detection and Routing Enhancement
**Points**: 3 | **Priority**: Critical | **Sprint**: 1

**User Story**: As a library maintainer, I want automatic detection of new diagram types.

**Key AC**:
- Extend `parseMermaid()` to detect: architecture, gitGraph, erDiagram, zenuml, packet
- Route each type to corresponding parser
- Clear error messages for unsupported types
- Integration test validates all 8 types (3 existing + 5 new)

**Dependencies**: Blocked by Stories 1.1-1.5

---

### STORY-1.7: Comprehensive Regression Testing and Documentation
**Points**: 3 | **Priority**: Critical | **Sprint**: 1

**User Story**: As a library consumer, I want confidence that new diagram types don't break existing functionality.

**Key AC**:
- Regression test suite for all existing diagrams
- README.md updated with examples for 5 new types
- CHANGELOG.md documents changes
- Playground test cases (2+ examples per type)
- CI pipeline validates all types

**Dependencies**: Blocked by Stories 1.1-1.6

---

## Epic 2: Insert Menu & UI Framework (19 pts)

### STORY-2.1: Insert Menu Core Component and Navigation
**Points**: 5 | **Priority**: Critical | **Sprint**: 2

**User Story**: As a playground user, I want a prominent Insert menu in the toolbar.

**Key AC**:
- `InsertMenu.tsx` component with dropdown/modal interface
- 5 submenu options: AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon
- Accessible via toolbar button and keyboard shortcut (Ctrl/Cmd+I)
- Responsive design (desktop 1920px, tablet 768px)
- State persists during session

---

### STORY-2.2: Diagram as Code Submenu with Syntax Templates
**Points**: 5 | **Priority**: High | **Sprint**: 2

**User Story**: As a user new to Mermaid syntax, I want categorized diagram types with syntax examples.

**Key AC**:
- `DiagramAsCodeMenu.tsx` lists: Flow Chart, Cloud Architecture, BPMN, Entity Relationship, Sequence, Image-to-diagram
- Each type has description and "Create" button
- Templates insert with placeholder comments (e.g., `%% Add your entities here`)
- Confirmation prompt if code editor has content
- Links to Mermaid.js docs

---

### STORY-2.3: Shape Library Submenu
**Points**: 3 | **Priority**: Medium | **Sprint**: 2

**User Story**: As a user creating custom diagrams, I want visual previews of available shapes.

**Key AC**:
- `ShapeLibrary.tsx` displays 11 shapes: Rectangle, Ellipse, Diamond, Triangle, Oval, Parallelogram, Trapezoid, Cylinder, Document, Hexagon, Star
- Each shape has SVG preview + syntax example
- Click copies Mermaid syntax to clipboard with toast
- Organized by category: Basic, Flowchart, Special
- Responsive grid (3-4 columns desktop, 2 tablet)

---

### STORY-2.4: UI State Management and Persistence
**Points**: 3 | **Priority**: High | **Sprint**: 2

**User Story**: As a playground user, I want my Insert menu preferences to persist across sessions.

**Key AC**:
- React Context or Zustand store for Insert menu state
- localStorage stores: last submenu, recent templates, AI provider
- Graceful fallback if localStorage unavailable (Safari private mode)
- No unnecessary re-renders (React DevTools profiling)
- localStorage quota respected (< 1MB)

---

### STORY-2.5: Accessibility and Keyboard Navigation
**Points**: 3 | **Priority**: High | **Sprint**: 2

**User Story**: As a user relying on keyboard navigation, I want full keyboard access to Insert menu.

**Key AC**:
- Tab navigation for all options
- Arrow keys navigate submenu items
- Enter/Space activates items, Escape closes menu
- ARIA labels for all interactive elements
- Focus trap within modal
- Screen reader announces changes
- WCAG 2.1 Level AA compliance

---

## Epic 3: AI Diagram Generation (26 pts)

### STORY-3.1: AI Provider Abstraction Layer
**Points**: 5 | **Priority**: Critical | **Sprint**: 3

**User Story**: As a developer implementing AI features, I want a common interface for multiple LLM providers.

**Key AC**:
- `IAIProvider` interface with methods: `generateDiagram()`, `validateCredentials()`, `getRateLimits()`
- `BaseAIProvider` abstract class with error handling, retry logic, timeout
- Error types: `AIProviderError`, `RateLimitError`, `InvalidCredentialsError`, `TimeoutError`
- Provider factory function
- Unit tests with mocked responses

---

### STORY-3.2: OpenAI Provider Implementation
**Points**: 5 | **Priority**: Critical | **Sprint**: 3

**User Story**: As a user with an OpenAI API key, I want to generate diagrams using GPT-4 or GPT-3.5.

**Key AC**:
- `OpenAIProvider.ts` extends `BaseAIProvider`
- Supports GPT-4 and GPT-3.5-turbo models
- System prompt generates valid Mermaid syntax
- Parses OpenAI response, extracts code block
- Client-side rate limiting (10 req/min)
- Handles OpenAI errors: quota exceeded, invalid key, content policy

---

### STORY-3.3: Additional AI Provider Implementations (Claude, Deepseek, GLM)
**Points**: 8 | **Priority**: High | **Sprint**: 3

**User Story**: As a user preferring alternative AI providers, I want Claude, Deepseek, or GLM.

**Key AC**:
- `ClaudeProvider.ts` for Anthropic Claude API (Claude 3.5 Sonnet)
- `DeepseekProvider.ts` for Deepseek API
- `GLMProvider.ts` for GLM (Zhipu AI)
- Each follows `IAIProvider` interface
- Provider-specific config: model, temperature, max tokens
- Unit tests for each with mocked responses

---

### STORY-3.4: AI Diagram Dialog and User Experience
**Points**: 5 | **Priority**: Critical | **Sprint**: 3

**User Story**: As a playground user, I want an intuitive AI Diagram dialog.

**Key AC**:
- `AIDialogForm.tsx` modal with:
  - Prompt text area
  - Diagram type dropdown (Auto, Flowchart, Sequence, etc.)
  - AI provider dropdown
  - API key input (masked, save for session)
  - Generate button with loading state
- Preview pane shows generated code before insertion
- Allow editing before inserting
- Error states with actionable messages

---

### STORY-3.5: AI Settings and Credential Management
**Points**: 3 | **Priority**: High | **Sprint**: 3

**User Story**: As a user managing multiple AI providers, I want a settings panel.

**Key AC**:
- AI Settings panel with per-provider config:
  - API key input (masked, show/hide toggle)
  - Model selection dropdown
  - "Test Connection" button
  - Usage stats (requests this session)
- Settings stored in localStorage with security warning
- Clear all credentials option
- Help links to provider docs
- Export/import settings (JSON)

---

## Epic 4: Template Catalog & Icon Library (26 pts)

### STORY-4.1: Template Data Structure and Storage
**Points**: 5 | **Priority**: Critical | **Sprint**: 3

**User Story**: As a developer managing templates, I want a well-defined JSON schema.

**Key AC**:
- JSON schema for templates (id, title, category, description, tags, mermaidCode, previewImage, difficulty)
- Template JSON files in `playground/data/templates/` by category
- JSON schema validation in CI (Ajv)
- `TemplateLoader.ts` with: `getCategories()`, `getTemplatesByCategory()`, `getTemplateById()`, `searchTemplates()`
- Auto-generate SVG previews during build

---

### STORY-4.2: Template Catalog UI Component
**Points**: 5 | **Priority**: High | **Sprint**: 3

**User Story**: As a playground user, I want a browsable template catalog with search.

**Key AC**:
- `DiagramCatalog.tsx` with:
  - Category tabs: Data Models, Flow, Architecture, Sequence, All
  - Grid view (3-4 columns desktop)
  - Search bar (debounced 300ms)
  - Template detail view (larger preview, "Insert" button)
- Lazy load previews (Intersection Observer)
- Difficulty badges (beginner/intermediate/advanced)
- Keyboard navigation (arrow keys, Enter)

---

### STORY-4.3: Curated Template Content (70+ Templates)
**Points**: 8 | **Priority**: High | **Sprint**: 4

**User Story**: As a user seeking inspiration, I want high-quality, production-ready templates.

**Key AC**:
- **30+ Architecture templates**: Microservices patterns, cloud (AWS/Azure/GCP), CI/CD, network topologies
- **10+ Data Model templates**: E-commerce, social media, SaaS, blog, auth, CRM
- **10+ Sequence templates**: OAuth, payments, order fulfillment, API patterns
- **10+ Flowchart templates**: Decision trees, business processes, algorithms, error handling
- **10+ GitGraph templates**: Feature branch, gitflow, trunk-based
- All templates validated (render without errors)

---

### STORY-4.4: Icon Library Integration
**Points**: 5 | **Priority**: Medium | **Sprint**: 4

**User Story**: As a user creating detailed diagrams, I want 250+ icons.

**Key AC**:
- `IconBrowser.tsx` with:
  - Searchable icon grid (keyword search, debounced 300ms)
  - Category filters (Cloud, Database, Security, UI, Arrows, Shapes, Logos)
  - Icon preview on hover (larger size)
  - Click to copy/insert icon
- Icon data: id, name, category, keywords, svgPath, license
- Lazy load icon SVGs
- License audit (Heroicons/Lucide)
- Bundle size < 5MB

---

### STORY-4.5: Template and Icon Asset Optimization
**Points**: 3 | **Priority**: Medium | **Sprint**: 4

**User Story**: As a playground user on slow networks, I want fast asset loading.

**Key AC**:
- Optimize SVGs with SVGO (30-50% size reduction)
- CDN hosting (Vercel Edge/Cloudflare)
- Lazy loading for all images (Intersection Observer)
- Preload top 10 popular templates
- Service worker caching (optional)
- Bundle size analysis in CI (fail if templates > 10MB)

**Performance Targets**:
- Initial load increase < 500ms
- Catalog usable on 3G (< 5s load)

---

## Epic 5: Visual Style Modernization (13 pts)

### STORY-5.1: Straight Line Rendering Mode
**Points**: 5 | **Priority**: High | **Sprint**: 1

**User Story**: As a user creating professional diagrams, I want straight, clean lines.

**Key AC**:
- `applyStylePreferences()` utility sets `strokeSharpness: "sharp"`, `roughness: 0`
- Apply straight lines by default for all generated elements
- Toggle in settings: "Line Style" dropdown (Hand-drawn / Straight)
- Preference persists in localStorage
- Update `graphToExcalidraw()` converter
- All diagram types render consistently

---

### STORY-5.2: Canva Sans Font Integration
**Points**: 5 | **Priority**: High | **Sprint**: 1

**User Story**: As a user seeking modern typography, I want Canva Sans or clean sans-serif.

**Key AC**:
- Integrate Canva Sans via Google Fonts/CDN (or Inter fallback)
- Fallback stack: `'Canva Sans', 'Inter', 'Helvetica Neue', 'Arial', sans-serif`
- Update Excalidraw `fontFamily` property
- Font selector in settings (Canva Sans / Inter / Virgil)
- Preference persists in localStorage
- License compliance check
- Async font loading (`font-display: swap`)

---

### STORY-5.3: Style Preferences UI and Defaults
**Points**: 3 | **Priority**: Medium | **Sprint**: 1

**User Story**: As a playground administrator, I want clear UI for style preferences.

**Key AC**:
- "Appearance" section in settings:
  - Line Style: Hand-drawn / Straight (default: Straight)
  - Font: Canva Sans / Inter / Virgil (default: Canva Sans)
  - Font Size: Small / Medium / Large (default: Medium)
- Live preview of changes
- "Reset to Defaults" button
- Immediate re-render on change
- Help tooltips
- Keyboard accessible

---

## Story Dependencies Graph

```mermaid
graph TD
    S1.1[STORY-1.1 Architecture] --> S1.6[STORY-1.6 Routing]
    S1.2[STORY-1.2 GitGraph] --> S1.6
    S1.3[STORY-1.3 ERD] --> S1.6
    S1.4[STORY-1.4 ZenUML] --> S1.6
    S1.5[STORY-1.5 Packet] --> S1.6
    S1.6 --> S1.7[STORY-1.7 Regression]

    S2.1[STORY-2.1 Insert Menu] --> S2.2[STORY-2.2 Diagram as Code]
    S2.1 --> S2.3[STORY-2.3 Shape Library]
    S2.1 --> S2.4[STORY-2.4 State]
    S2.4 --> S3.4[STORY-3.4 AI Dialog]
    S2.4 --> S4.2[STORY-4.2 Catalog UI]

    S3.1[STORY-3.1 AI Abstraction] --> S3.2[STORY-3.2 OpenAI]
    S3.1 --> S3.3[STORY-3.3 Other Providers]
    S3.2 --> S3.4
    S3.3 --> S3.4
    S3.4 --> S3.5[STORY-3.5 AI Settings]

    S1.7 --> S4.3[STORY-4.3 Templates]
    S4.1[STORY-4.1 Template Data] --> S4.2
    S4.1 --> S4.3
    S4.2 --> S4.3
    S4.1 --> S4.5[STORY-4.5 Optimization]
    S4.4[STORY-4.4 Icons] --> S4.5
```

---

## Definition of Done (Global)

All stories must meet:
- [ ] All acceptance criteria met
- [ ] Code reviewed and approved
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] No regression in existing functionality
- [ ] Performance benchmarks met
- [ ] Accessibility standards met (where applicable)

---

**Created**: 2025-10-20
**Total Effort**: 115 story points
**Velocity Assumption**: 7-8 points/week (single developer)
**Timeline**: 16 weeks (4 sprints)
