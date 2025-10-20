# mermaid-to-excalidraw Brownfield Enhancement PRD

<!-- Powered by BMAD™ Core -->

**Version**: 2.0.0-draft
**Status**: Draft
**Created**: 2025-10-20
**Author**: John (Product Manager)

---

## 1. Intro Project Analysis and Context

### 1.1 Analysis Source

- **IDE-based fresh analysis** of the mermaid-to-excalidraw repository
- User-provided enhancement requirements
- Reference documentation from Mermaid.js official docs

### 1.2 Existing Project Overview

#### 1.2.1 Current Project State

**mermaid-to-excalidraw** is an open-source TypeScript library published under `@excalidraw/mermaid-to-excalidraw` (v1.1.0). The project converts Mermaid diagram definitions into Excalidraw-compatible elements.

**Current Capabilities:**
- Converts Mermaid diagram text syntax to Excalidraw visual elements
- Supports 3 diagram types: Flowchart, Sequence, Class diagrams
- Provides configurable parsing with options for curves, fontSize, maxEdges, maxTextSize
- Includes interactive playground for testing conversions
- Recently added ClassDef styling support for node customization
- Playground features resizable split view between docs and canvas

**Architecture Pattern:**
- **Parser layer** (`src/parser/*.ts`): Mermaid syntax → intermediate graph representation
- **Converter layer** (`src/converter/types/*.ts`): Graph → Excalidraw skeleton elements
- **Core API** (`src/index.ts`): `parseMermaidToExcalidraw(definition, config)` returns `{elements, files}`

**Current Tech Stack:**
- TypeScript 5.2.2 with ES modules
- Mermaid 10.9.4 (diagram parsing engine)
- Vite 5.2.8 (build tooling)
- React 18.2.0 + React DOM (playground only)
- Vitest for testing
- Excalidraw 0.17.1 (dev dependency for playground)

### 1.3 Available Documentation Analysis

#### 1.3.1 Available Documentation

**Documentation Status:**
- ✅ README.md with API documentation and usage examples
- ✅ CHANGELOG.md tracking version history
- ✅ Source code with TypeScript type definitions
- ✅ Playground as living documentation
- ✅ Online documentation at docs.excalidraw.com
- ❌ No formal architecture documentation
- ❌ No UI/UX guidelines for playground
- ❌ No technical debt documentation
- ❌ No coding standards document (follows conventions implicitly)

**Recommendation**: Given the scope of this enhancement, we should create formal architecture documentation as part of this PRD process, particularly for the new UI menu system and AI integration patterns.

### 1.4 Enhancement Scope Definition

#### 1.4.1 Enhancement Type

- ✅ **New Feature Addition** (5 new diagram types)
- ✅ **Major Feature Modification** (UI overhaul with Insert menu)
- ✅ **Integration with New Systems** (AI LLM providers)
- ✅ **UI/UX Overhaul** (complete playground redesign)

#### 1.4.2 Enhancement Description

Transform mermaid-to-excalidraw from a simple conversion library into a comprehensive diagram creation platform. This includes expanding Mermaid diagram support from 3 to 8+ types (adding Architecture, GitGraph, ERD, ZenUML, Packet), introducing AI-powered natural language diagram generation, creating a rich Insert menu with diagram catalogs and templates, integrating 250+ icons, and modernizing the visual style with straight lines and Canva Sans typography.

#### 1.4.3 Impact Assessment

- ✅ **Major Impact (architectural changes required)**

**Rationale:** This enhancement requires:
- New AI integration layer (LLM providers)
- New UI framework (Insert menu, catalog system, shape/icon browsers)
- Expansion of parser/converter architecture for 5 new diagram types
- New style/theming system
- Template/catalog management system
- Potential backend service for AI processing

### 1.5 Goals and Background Context

#### 1.5.1 Goals

- Support Architecture, GitGraph, ERD, ZenUML, and Packet diagram types from Mermaid.js
- Enable natural language diagram creation via AI integration (GLM, Deepseek, OpenAI, Claude, etc.)
- Provide 100+ pre-built diagram templates across multiple categories
- Modernize visual style with straight lines (non-hand-drawn) and Canva Sans font
- Integrate 250+ icon library for enhanced diagram customization
- Create intuitive Insert menu with Diagram as Code, AI Diagram, Diagram Catalog, Shape, and Icon submenus

#### 1.5.2 Background Context

The current mermaid-to-excalidraw library serves as a specialized conversion tool, but users need a more comprehensive diagramming experience. Modern diagramming tools like Eraser.io provide AI-powered creation, extensive template libraries, and rich visual customization. By expanding Mermaid syntax support and adding these advanced features, mermaid-to-excalidraw can evolve from a conversion utility into a full-featured diagram authoring platform while maintaining its core strength as an open-source, code-first diagramming solution that integrates with Excalidraw's collaborative canvas.

### 1.6 Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial PRD Draft | 2025-10-20 | 2.0.0-draft | Created brownfield PRD for major enhancement | John (PM) |

---

## 2. Requirements

### 2.1 Functional Requirements

#### Mermaid Diagram Type Support

- **FR1**: System shall parse and convert Mermaid Architecture diagrams to Excalidraw format, supporting services (nodes), edges (connections), and group containers per the Mermaid.js Architecture syntax specification
- **FR2**: System shall parse and convert Mermaid GitGraph diagrams to Excalidraw format, supporting commit nodes, branches, merges, and cherry-picks per the Mermaid.js GitGraph syntax specification
- **FR3**: System shall parse and convert Mermaid Entity Relationship Diagrams (ERD) to Excalidraw format, supporting entities, attributes, and relationships (one-to-one, one-to-many, many-to-many) per the Mermaid.js ERD syntax specification
- **FR4**: System shall parse and convert Mermaid ZenUML diagrams to Excalidraw format, supporting sequence diagram syntax with participants, messages, and control structures per the Mermaid.js ZenUML syntax specification
- **FR5**: System shall parse and convert Mermaid Packet diagrams to Excalidraw format, supporting packet structure visualization with bit ranges and labels per the Mermaid.js Packet syntax specification
- **FR6**: All existing diagram types (Flowchart, Sequence, Class) shall continue to function without regression

#### AI-Powered Diagram Generation

- **FR7**: Playground shall provide "AI Diagram" menu option that accepts natural language input and generates Mermaid syntax using configurable LLM providers
- **FR8**: System shall support multiple LLM providers including GLM, Deepseek, OpenAI, and Anthropic Claude through a pluggable provider interface
- **FR9**: AI-generated Mermaid syntax shall be automatically converted to Excalidraw format and rendered on the canvas
- **FR10**: Users shall be able to configure their preferred LLM provider and API credentials through playground settings

#### Diagram as Code Menu

- **FR11**: Playground shall provide "Diagram as Code" menu with categorized diagram type selection including Flow Chart, Cloud Architecture, BPMN, Entity Relationship, Sequence, and Image-to-diagram options
- **FR12**: Each diagram type option shall provide syntax examples and templates to guide users in creating diagrams
- **FR13**: Image-to-diagram feature shall accept image file upload and generate corresponding diagram code (requires AI/OCR processing)

#### Diagram Catalog

- **FR14**: Playground shall provide "Diagram Catalog" menu with browsable template library containing 100+ pre-built diagrams
- **FR15**: Catalog shall be organized into categories: Data Model Examples (10+), Flow Diagram Examples (10+), Architecture Diagram Examples (30+), Sequence Diagram Examples (10+)
- **FR16**: Users shall be able to select a template from the catalog and insert it into the canvas with one click
- **FR17**: Each catalog template shall include preview thumbnail and descriptive metadata

#### Shape Library

- **FR18**: Playground shall provide "Shape" menu displaying available Mermaid node shapes including Rectangle, Ellipse, Diamond, Triangle, Oval, Parallelogram, Trapezoid, Cylinder, Document, Hexagon, and Star
- **FR19**: Users shall be able to insert individual shapes into their diagram code with appropriate syntax

#### Icon Library

- **FR20**: Playground shall provide "Icon" menu with searchable library of 250+ icons
- **FR21**: Icons shall be categorized and searchable by keyword
- **FR22**: Users shall be able to insert icons into Mermaid diagrams where supported by the syntax
- **FR23**: Icon integration shall reference the icon library at https://docs.eraser.io/docs/icons or an open-source alternative

#### Visual Style Updates

- **FR24**: All converted Excalidraw elements shall render with straight lines (strokeSharpness: "sharp") instead of hand-drawn style by default
- **FR25**: All text elements shall use Canva Sans font (or similar clean sans-serif like Inter or Helvetica) instead of the current default font
- **FR26**: Users shall have the option to toggle between straight and hand-drawn styles via playground settings

#### Insert Menu System

- **FR27**: Playground UI shall feature a new "Insert" menu in the main navigation/toolbar
- **FR28**: Insert menu shall contain five submenus: AI Diagram, Diagram as Code, Diagram Catalog, Shape, and Icon
- **FR29**: All submenu interactions shall be intuitive with clear visual hierarchy and descriptions

### 2.2 Non-Functional Requirements

#### Performance

- **NFR1**: New diagram type parsing shall complete within 2 seconds for diagrams up to 100 nodes on standard hardware
- **NFR2**: AI diagram generation shall provide loading indicators and handle timeouts gracefully (max 30 second wait for LLM response)
- **NFR3**: Diagram catalog shall load and display previews within 1 second using lazy loading for images
- **NFR4**: Icon library search shall return results within 500ms for any search query

#### Scalability

- **NFR5**: Template catalog system shall support expansion beyond 100 diagrams without performance degradation
- **NFR6**: Icon library shall support addition of new icon sets through modular plugin architecture

#### Usability

- **NFR7**: New Insert menu system shall be discoverable within 30 seconds for first-time users
- **NFR8**: AI diagram generation shall provide clear error messages and retry options when LLM calls fail
- **NFR9**: All new features shall include inline help text or tooltips explaining functionality

#### Compatibility

- **NFR10**: Enhancement shall maintain existing `parseMermaidToExcalidraw()` API signature and behavior for backward compatibility
- **NFR11**: New features shall be playground-specific and not break library usage in other contexts
- **NFR12**: System shall work across modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

#### Security

- **NFR13**: LLM API credentials shall be stored securely (browser local storage with encryption or environment variables)
- **NFR14**: AI-generated content shall be sanitized before rendering to prevent injection attacks
- **NFR15**: Image upload feature shall validate file types and sizes to prevent malicious uploads

#### Maintainability

- **NFR16**: Each new diagram type shall follow the existing parser/converter pattern with dedicated files in `src/parser/` and `src/converter/types/`
- **NFR17**: AI provider integrations shall use a common interface to enable easy addition of new providers
- **NFR18**: Template catalog data shall be stored in structured JSON format for easy updates

#### Documentation

- **NFR19**: Each new diagram type shall include usage examples in README.md
- **NFR20**: AI integration setup shall be documented with step-by-step instructions for configuring LLM providers
- **NFR21**: Insert menu features shall be documented in playground user guide

### 2.3 Compatibility Requirements

- **CR1: Existing API Compatibility** - The core `parseMermaidToExcalidraw(definition, config)` function signature and return type `{elements, files}` must remain unchanged. All new diagram types must work through this existing API without breaking changes.

- **CR2: Database Schema Compatibility** - N/A (no database in current architecture). If template catalog requires persistence, use browser localStorage or static JSON files to avoid introducing database dependency.

- **CR3: UI/UX Consistency** - New Insert menu and submenus must follow Excalidraw's existing design patterns including color scheme, typography (until Canva Sans is applied), spacing, and interaction patterns. Style changes (straight lines, new font) must be configurable to preserve existing user preferences.

- **CR4: Integration Compatibility** - All new features must work within the existing Vite + React playground architecture. AI integrations must be client-side compatible (no required backend services for basic library functionality). Icon and template assets must be loadable via CDN or bundled to avoid build process changes.

---

## 3. Technical Constraints and Integration Requirements

### 3.1 Existing Technology Stack

**Languages**:
- TypeScript 5.2.2 (strict mode enabled)
- JavaScript ES2020+ (module format: ESM)

**Frameworks**:
- React 18.2.0 (playground UI only, not part of core library)
- Vite 5.2.8 (dev server and build tool)
- Mermaid 10.9.4 (core diagram parsing engine)

**Database**:
- None (client-side only library)
- Browser localStorage for playground preferences/settings

**Infrastructure**:
- NPM package registry (`@excalidraw/mermaid-to-excalidraw`)
- GitHub repository hosting
- Vercel deployment for playground demo (https://mermaid-to-excalidraw.vercel.app)
- Static file serving (no backend required)

**External Dependencies**:
- `@excalidraw/excalidraw` (0.17.1) - Excalidraw rendering engine (dev dependency)
- `@excalidraw/markdown-to-text` (0.1.2) - Text processing utility
- `nanoid` (4.0.2) - Unique ID generation for Excalidraw elements
- `react-split` (2.0.14) - Resizable split pane component
- `vitest` + `jsdom` - Testing infrastructure

**Build & Tooling**:
- TypeScript compiler for library build (`dist/` output)
- ESLint with Prettier for code quality
- Cross-platform build scripts using `cross-env`
- Rimraf for clean builds

### 3.2 Integration Approach

#### 3.2.1 Database Integration Strategy

- **No database required for core functionality**
- **Template Catalog Storage**: Store 100+ diagram templates as static JSON files in `playground/templates/` directory, categorized by type (architecture, sequence, flowchart, etc.). Load templates on-demand using dynamic imports to optimize bundle size.
- **User Preferences**: Store AI provider settings, style preferences (straight vs. hand-drawn), and font choices in browser `localStorage` with key namespacing (`mermaid-to-excalidraw:settings`)
- **Icon Library Data**: Bundle icon metadata (names, categories, SVG paths) as JSON, lazy-load SVG assets from CDN or static assets

#### 3.2.2 API Integration Strategy

**Core Library API** (`src/index.ts`):
- Maintain existing `parseMermaidToExcalidraw(definition, config)` function signature
- Extend `MermaidConfig` interface to support new diagram-specific options
- Add new parser/converter modules for 5 diagram types without breaking existing API

**AI LLM Integration** (playground only):
- Create `playground/services/ai/` directory with provider abstraction
- Implement `IAIProvider` interface with methods: `generateDiagram(prompt: string): Promise<string>`
- Provider implementations: `OpenAIProvider.ts`, `ClaudeProvider.ts`, `DeepseekProvider.ts`, `GLMProvider.ts`
- API calls made client-side using fetch/axios with user-provided API keys
- Error handling: timeout (30s), rate limiting, quota exceeded, invalid credentials

**Mermaid.js Integration**:
- Continue using Mermaid 10.9.4+ `mermaid.parse()` and `mermaid.render()` for syntax validation
- Access Mermaid's internal graph structures via `mermaid.mermaidAPI.getGraph()` for new diagram types
- Monitor Mermaid.js releases for diagram syntax updates

#### 3.2.3 Frontend Integration Strategy

**Insert Menu Component Architecture**:
- Create `playground/components/InsertMenu/` directory structure:
  - `InsertMenu.tsx` - Main menu component with dropdown
  - `AIDialogForm.tsx` - AI diagram generation modal
  - `DiagramCatalog.tsx` - Template browser with grid/list view
  - `ShapeLibrary.tsx` - Shape picker component
  - `IconBrowser.tsx` - Searchable icon grid with categories
- Use React Context for managing Insert menu state
- Integrate with existing Excalidraw canvas via Excalidraw API hooks

**Styling System**:
- Extend existing SCSS styling in `playground/style.scss`
- Add CSS variables for Canva Sans font fallback chain: `--font-diagram: 'Canva Sans', 'Inter', 'Helvetica Neue', sans-serif`
- Create utility function `applyStylePreferences()` to toggle strokeSharpness between "sharp" and "architect"
- Store style preferences in React state + localStorage for persistence

**State Management**:
- Leverage existing React state management (no Redux/MobX needed for MVP)
- Consider Zustand or Jotai for AI settings and template catalog state if complexity grows
- Use React Query for async LLM API calls with caching/retry logic

#### 3.2.4 Testing Integration Strategy

**Unit Tests** (Vitest):
- Add parser tests for each new diagram type: `src/__tests__/parser/{architecture,gitgraph,erd,zenuml,packet}.test.ts`
- Add converter tests: `src/__tests__/converter/types/{type}.test.ts`
- Mock Mermaid.js responses for consistent test fixtures

**Integration Tests**:
- Test full conversion pipeline for each diagram type
- Test AI provider abstraction with mock LLM responses
- Test template loading and insertion

**Playground E2E Tests** (optional, Playwright/Cypress):
- Test Insert menu interactions
- Test AI diagram generation flow (with mocked API)
- Test catalog browsing and template insertion

**Backward Compatibility Tests**:
- Regression test suite for existing 3 diagram types (flowchart, sequence, class)
- Verify existing API consumers aren't broken by changes

### 3.3 Code Organization and Standards

#### 3.3.1 File Structure Approach

```
mermaid-to-excalidraw/
├── src/                          # Core library (unchanged pattern)
│   ├── parser/
│   │   ├── architecture.ts       # NEW: Architecture diagram parser
│   │   ├── gitgraph.ts          # NEW: GitGraph parser
│   │   ├── erd.ts               # NEW: ERD parser
│   │   ├── zenuml.ts            # NEW: ZenUML parser
│   │   ├── packet.ts            # NEW: Packet parser
│   │   └── [existing parsers]
│   ├── converter/types/
│   │   ├── architecture.ts       # NEW: Architecture converter
│   │   ├── gitgraph.ts          # NEW: GitGraph converter
│   │   ├── erd.ts               # NEW: ERD converter
│   │   ├── zenuml.ts            # NEW: ZenUML converter
│   │   ├── packet.ts            # NEW: Packet converter
│   │   └── [existing converters]
│   └── index.ts                  # Extended MermaidConfig interface
│
├── playground/                   # Playground enhancements
│   ├── components/
│   │   ├── InsertMenu/          # NEW: Insert menu components
│   │   │   ├── InsertMenu.tsx
│   │   │   ├── AIDialogForm.tsx
│   │   │   ├── DiagramCatalog.tsx
│   │   │   ├── ShapeLibrary.tsx
│   │   │   └── IconBrowser.tsx
│   │   └── [existing components]
│   ├── services/                # NEW: Services layer
│   │   ├── ai/
│   │   │   ├── IAIProvider.ts   # Interface
│   │   │   ├── OpenAIProvider.ts
│   │   │   ├── ClaudeProvider.ts
│   │   │   ├── DeepseekProvider.ts
│   │   │   └── GLMProvider.ts
│   │   └── templates/
│   │       └── TemplateLoader.ts
│   ├── data/                    # NEW: Static data
│   │   ├── templates/
│   │   │   ├── architecture/    # 30+ templates
│   │   │   ├── sequence/        # 10+ templates
│   │   │   ├── flowchart/       # 10+ templates
│   │   │   └── datamodel/       # 10+ templates
│   │   └── icons/
│   │       └── icon-registry.json
│   └── [existing playground files]
```

#### 3.3.2 Naming Conventions

- **Files**: PascalCase for React components (`InsertMenu.tsx`), camelCase for utilities (`templateLoader.ts`)
- **Diagram Types**: Lowercase filenames matching Mermaid.js naming (`architecture.ts`, not `Architecture.ts`)
- **Interfaces**: Prefix with `I` for service interfaces (`IAIProvider`), no prefix for data types (`MermaidConfig`)
- **Constants**: UPPER_SNAKE_CASE in `constants.ts` files
- **CSS Classes**: kebab-case following BEM methodology (`insert-menu__item--active`)

#### 3.3.3 Coding Standards

- **TypeScript**: Strict mode enabled, no `any` types (use `unknown` with type guards)
- **ESLint**: Follow existing `@excalidraw/eslint-config` rules
- **Prettier**: 2-space indentation, single quotes, trailing commas
- **Exports**: Named exports preferred over default exports for better tree-shaking
- **Error Handling**: Use try-catch with specific error types, never swallow errors silently
- **Async/Await**: Prefer async/await over raw Promises for readability

#### 3.3.4 Documentation Standards

- **TSDoc Comments**: Required for all public API functions and interfaces
- **README Updates**: Add new diagram type examples with code samples
- **CHANGELOG.md**: Semantic versioning, categorize changes (Features, Fixes, Breaking Changes)
- **Inline Comments**: Explain "why" not "what", especially for Mermaid parsing edge cases

### 3.4 Deployment and Operations

#### 3.4.1 Build Process Integration

- **Library Build**: No changes to `yarn build` (TypeScript compilation to `dist/`)
- **Playground Build**: Extend Vite config to:
  - Bundle template JSON files as static assets
  - Optimize icon SVG assets with SVGO
  - Code-split AI provider modules for lazy loading
  - Environment variable support for optional default API keys (`.env.example`)

#### 3.4.2 Deployment Strategy

**NPM Package** (core library):
- Semantic versioning: Major bump to v2.0.0 due to new diagram types
- Publish `dist/` only (excludes playground)
- No breaking changes to existing API

**Playground Demo** (Vercel):
- Automatic deployment from `master` branch
- Environment variables for optional backend proxy (future)
- CDN for icon assets if bundle size exceeds limits

#### 3.4.3 Monitoring and Logging

- **Error Tracking**: Console errors for development, optional Sentry integration for production playground
- **AI Provider Metrics**: Log success/failure rates for LLM calls (client-side analytics)
- **Performance Monitoring**: Use Vite's built-in performance profiling, track diagram render times
- **User Analytics** (optional): Privacy-respecting analytics (Plausible/Fathom) for playground usage patterns

#### 3.4.4 Configuration Management

**Library Config**: Extend `MermaidConfig` interface, maintain backward compatibility with defaults

**Playground Config**:
- User settings stored in localStorage: `{ aiProvider: 'openai', apiKey: '...', style: 'straight', font: 'canva-sans' }`
- Build-time config via `.env`: `VITE_DEFAULT_AI_PROVIDER=openai`
- Runtime config for template CDN URLs

**Feature Flags** (future): Enable/disable experimental features (Image-to-diagram) without redeployment

### 3.5 Risk Assessment and Mitigation

#### 3.5.1 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|-----------|
| **Mermaid.js syntax changes** for new diagram types between versions | High | Medium | Pin Mermaid version, add CI tests against multiple Mermaid versions, monitor Mermaid changelog |
| **AI LLM rate limiting/quota exhaustion** during high usage | Medium | High | Client-side rate limiting, clear user messaging, implement request queuing |
| **Icon library licensing issues** if using Eraser.io proprietary assets | High | Medium | Audit licensing immediately, prepare migration to Heroicons/Lucide if needed |
| **Bundle size explosion** with 100+ templates + 250 icons | Medium | High | Lazy loading, dynamic imports, CDN hosting for assets, tree-shaking |
| **Browser compatibility** with newer ES features | Low | Low | Transpile to ES2020, test on target browsers, polyfills if needed |

#### 3.5.2 Integration Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|-----------|
| **Excalidraw API changes** breaking playground integration | Medium | Low | Pin Excalidraw version, test before upgrades, maintain adapter layer |
| **AI provider API changes** (OpenAI, Claude schema updates) | Medium | Medium | Abstract provider interface, version-specific adapters, graceful degradation |
| **Template catalog data consistency** across updates | Low | Medium | JSON schema validation, automated testing of template validity |
| **CORS issues** with AI API calls from browser | High | Medium | Provide backend proxy option, document API key security risks |

#### 3.5.3 Deployment Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|-----------|
| **Breaking changes** to existing library consumers | High | Low | Maintain API backward compatibility, semantic versioning, deprecation notices |
| **NPM package size increase** affecting adoption | Medium | Medium | Keep core library lean, new features in playground only |
| **Vercel deployment failures** due to build size/time | Low | Low | Optimize build process, monitor build metrics |

#### 3.5.4 Mitigation Strategies

1. **Phased Rollout**:
   - Phase 1: Core diagram types (Architecture, ERD) + basic Insert menu
   - Phase 2: AI integration with OpenAI provider
   - Phase 3: Full template catalog + additional AI providers
   - Phase 4: Icon library + Image-to-diagram

2. **Feature Flags**: Implement runtime toggles for experimental features (AI, Image-to-diagram) to enable gradual rollout

3. **Comprehensive Testing**: Achieve 80%+ code coverage for new parsers/converters, integration tests for Insert menu flows

4. **Documentation First**: Write README updates and examples before implementation to clarify requirements

5. **Community Feedback Loop**: Beta release with playground-only features to gather feedback before stable library release

---

## 4. Epic and Story Structure

### 4.1 Epic Approach

**Epic Structure Decision**: **Multiple coordinated epics** organized by feature domain

**Rationale**: This brownfield enhancement involves 5 distinct feature areas with different complexity levels and dependencies. Breaking into focused epics enables:

1. **Parallel development**: Teams can work on diagram types while UI team builds Insert menu
2. **Independent release cycles**: Core diagram types can ship before AI features
3. **Risk isolation**: UI overhaul risks don't block diagram type additions
4. **Clear ownership**: Each epic can be assigned to different team members/agents

**Proposed Epic Structure**:

1. **Epic 1**: New Mermaid Diagram Type Support (5-7 stories)
2. **Epic 2**: Insert Menu & UI Framework (4-6 stories)
3. **Epic 3**: AI Diagram Generation (3-5 stories)
4. **Epic 4**: Template Catalog & Icon Library (4-5 stories)
5. **Epic 5**: Visual Style Modernization (2-3 stories)

**Dependencies**:
- Epic 2 (Insert Menu) should start early to provide UI framework for Epics 3 & 4
- Epic 1 (Diagram Types) can proceed independently and is highest priority
- Epic 3 (AI) depends on Epic 2 (needs Insert menu foundation)
- Epic 4 (Templates) depends on Epic 1 (needs diagram types to create templates for)
- Epic 5 (Style) can proceed independently but should complete early for consistent UX

---

## 5. Epic Details

### Epic 1: New Mermaid Diagram Type Support

**Epic Goal**: Expand mermaid-to-excalidraw library to support 5 additional Mermaid diagram types (Architecture, GitGraph, ERD, ZenUML, Packet), following existing parser-converter architecture pattern while maintaining backward compatibility with existing flowchart, sequence, and class diagrams.

**Integration Requirements**:
- Integrate with existing `parseMermaid()` orchestrator to detect and route new diagram types
- Follow established pattern: `src/parser/{type}.ts` extracts Mermaid graph data → `src/converter/types/{type}.ts` transforms to Excalidraw elements
- Maintain `parseMermaidToExcalidraw()` API contract, extending `MermaidConfig` interface as needed
- Ensure new diagram types render correctly in existing playground without UI changes

#### Story 1.1: Architecture Diagram Parser and Converter

As a **developer using mermaid-to-excalidraw**,
I want **to convert Mermaid Architecture diagrams to Excalidraw format**,
so that **I can visualize cloud infrastructure and service relationships in Excalidraw's collaborative canvas**.

**Acceptance Criteria**:
1. Parser (`src/parser/architecture.ts`) extracts services (nodes), edges (connections), and group containers from Mermaid Architecture syntax
2. Converter (`src/converter/types/architecture.ts`) transforms parsed data into Excalidraw rectangles (services), arrows (edges), and frames (groups)
3. Supports basic Architecture diagram features: service nodes, directional edges, service groups, labels
4. Handles edge cases: overlapping groups, circular dependencies, missing labels
5. Unit tests achieve 80%+ coverage for parser and converter
6. Example Architecture diagram renders correctly in playground

**Integration Verification**:
- **IV1**: Existing flowchart, sequence, and class diagram conversions produce identical output before and after changes
- **IV2**: `parseMermaidToExcalidraw()` correctly detects "architecture" diagram type and routes to new parser
- **IV3**: No performance regression - Architecture diagram with 50 services renders within 2 seconds

---

#### Story 1.2: GitGraph Diagram Parser and Converter

As a **developer documenting Git workflows**,
I want **to convert Mermaid GitGraph diagrams to Excalidraw format**,
so that **I can create visual Git branching strategies and commit history diagrams**.

**Acceptance Criteria**:
1. Parser (`src/parser/gitgraph.ts`) extracts commits, branches, merges, cherry-picks from GitGraph syntax
2. Converter (`src/converter/types/gitgraph.ts`) transforms to Excalidraw elements: circles (commits), lines (branches), curved arrows (merges)
3. Supports GitGraph features: multiple branches, merge commits, commit messages, branch labels
4. Handles complex scenarios: merge conflicts visualization, detached HEAD states, multiple parallel branches
5. Unit tests cover common Git workflows (feature branch, hotfix, gitflow patterns)
6. Example GitGraph diagram renders with proper spacing and readability

**Integration Verification**:
- **IV1**: Existing diagram types remain functional
- **IV2**: GitGraph diagrams with 20+ commits render without overlapping elements
- **IV3**: Commit message text renders at readable font size

---

#### Story 1.3: Entity Relationship Diagram (ERD) Parser and Converter

As a **database designer**,
I want **to convert Mermaid ERD syntax to Excalidraw format**,
so that **I can create and share database schema diagrams collaboratively**.

**Acceptance Criteria**:
1. Parser (`src/parser/erd.ts`) extracts entities, attributes, and relationships from ERD syntax
2. Converter (`src/converter/types/erd.ts`) creates Excalidraw rectangles (entities) with text lists (attributes) and labeled arrows (relationships)
3. Supports relationship cardinality: one-to-one (1:1), one-to-many (1:N), many-to-many (M:N)
4. Displays primary keys, foreign keys, and attribute types clearly
5. Handles large schemas: 10+ entities with 5+ attributes each
6. Unit tests cover common database patterns (user-post-comment, e-commerce, etc.)

**Integration Verification**:
- **IV1**: Existing diagram types unaffected
- **IV2**: ERD layouts prevent overlapping entities and crossing relationship lines where possible
- **IV3**: Attribute text remains readable in Excalidraw's zoom levels

---

#### Story 1.4: ZenUML Diagram Parser and Converter

As a **software architect documenting system interactions**,
I want **to convert Mermaid ZenUML sequence diagrams to Excalidraw format**,
so that **I can use ZenUML's concise syntax for complex sequence diagrams**.

**Acceptance Criteria**:
1. Parser (`src/parser/zenuml.ts`) extracts participants, messages, control structures (loops, alt/opt blocks) from ZenUML syntax
2. Converter (`src/converter/types/zenuml.ts`) creates Excalidraw participant boxes, message arrows, and frame boxes for control structures
3. Supports ZenUML features: synchronous/asynchronous messages, return messages, activation bars, nested control structures
4. Differentiates from existing sequence diagram converter (different syntax, potentially different visual style)
5. Handles complex scenarios: deeply nested loops, multiple participants, long message labels
6. Unit tests include authentication flows, microservice communication patterns

**Integration Verification**:
- **IV1**: Existing Mermaid sequence diagram parser continues to work (both sequence types coexist)
- **IV2**: ZenUML diagrams with 5+ participants and 20+ messages render without overlap
- **IV3**: Control structure frames (alt/loop) are visually distinct and properly nested

---

#### Story 1.5: Packet Diagram Parser and Converter

As a **network engineer or protocol designer**,
I want **to convert Mermaid Packet diagrams to Excalidraw format**,
so that **I can visualize network packet structures and protocol formats**.

**Acceptance Criteria**:
1. Parser (`src/parser/packet.ts`) extracts packet bit ranges, labels, and field descriptions from Packet syntax
2. Converter (`src/converter/types/packet.ts`) creates Excalidraw grid layout representing packet bits with labeled sections
3. Supports variable bit widths, multi-byte fields, and descriptive labels
4. Renders packet diagrams with clear bit numbering (0-31 for 32-bit words)
5. Handles complex protocols: TCP header, IPv4 header, custom protocol formats
6. Unit tests cover standard network protocol examples

**Integration Verification**:
- **IV1**: Existing diagram types remain functional
- **IV2**: Packet diagrams render with monospace font for bit alignment
- **IV3**: Grid layout scales properly for different packet sizes (8-bit, 16-bit, 32-bit widths)

---

#### Story 1.6: Diagram Type Detection and Routing Enhancement

As a **mermaid-to-excalidraw library maintainer**,
I want **automatic detection of new diagram types in parseMermaid()**,
so that **the correct parser is invoked without manual type specification**.

**Acceptance Criteria**:
1. Extend `parseMermaid()` in `src/parseMermaid.ts` to detect "architecture", "gitGraph", "erDiagram", "zenuml", "packet" keywords
2. Route each diagram type to its corresponding parser module
3. Provide clear error messages for unsupported diagram types
4. Update TypeScript types to include new diagram type literals
5. Integration test validates all 8 diagram types (3 existing + 5 new) route correctly
6. Documentation updated with diagram type detection logic

**Integration Verification**:
- **IV1**: All existing diagram type detection tests pass
- **IV2**: Mixed-case diagram type keywords are handled gracefully (e.g., "erDiagram" vs "erdiagram")
- **IV3**: Invalid diagram syntax produces helpful error messages referencing Mermaid.js docs

---

#### Story 1.7: Comprehensive Regression Testing and Documentation

As a **library consumer**,
I want **confidence that new diagram types don't break existing functionality**,
so that **I can upgrade to v2.0.0 safely**.

**Acceptance Criteria**:
1. Regression test suite runs all existing flowchart, sequence, and class diagram tests
2. README.md updated with examples for all 5 new diagram types
3. CHANGELOG.md documents new diagram types as major feature addition
4. TypeScript type definitions exported for new diagram-specific config options
5. Playground test cases include at least 2 examples per new diagram type
6. CI pipeline validates all diagram types on every commit

**Integration Verification**:
- **IV1**: All existing tests pass without modification
- **IV2**: Bundle size increase is < 30% compared to v1.1.0
- **IV3**: NPM package publishes successfully with updated types

---

### Epic 2: Insert Menu & UI Framework

**Epic Goal**: Create intuitive Insert menu system in the playground with five submenus (AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon), providing a modern UI framework for diagram creation and discovery while maintaining Excalidraw's design language.

**Integration Requirements**:
- Integrate with existing React 18.2 playground architecture
- Follow Excalidraw's design system (colors, spacing, typography)
- Insert menu state managed via React Context or lightweight state library
- Responsive design for desktop and tablet viewports
- Accessibility compliant (ARIA labels, keyboard navigation)

#### Story 2.1: Insert Menu Core Component and Navigation

As a **playground user**,
I want **a prominent Insert menu in the toolbar**,
so that **I can easily discover and access diagram creation features**.

**Acceptance Criteria**:
1. Create `InsertMenu.tsx` component with dropdown/modal interface
2. Menu displays 5 submenu options: AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon
3. Each submenu option has descriptive text and icon
4. Menu is accessible via toolbar button and keyboard shortcut (Ctrl/Cmd+I)
5. Menu state persists during session (remembers last opened submenu)
6. Responsive design works on desktop (1920px) and tablet (768px) viewports

**Integration Verification**:
- **IV1**: Existing playground controls (zoom, pan, export) remain functional
- **IV2**: Insert menu does not obstruct Excalidraw canvas
- **IV3**: Menu animations perform smoothly (60fps) without layout thrashing

---

#### Story 2.2: Diagram as Code Submenu with Syntax Templates

As a **user new to Mermaid syntax**,
I want **a Diagram as Code submenu with categorized diagram types and syntax examples**,
so that **I can quickly start creating diagrams without memorizing syntax**.

**Acceptance Criteria**:
1. Create `DiagramAsCodeMenu.tsx` component listing diagram types: Flow Chart, Cloud Architecture, BPMN, Entity Relationship, Sequence, Image-to-diagram
2. Each diagram type displays brief description and "Create" button
3. Clicking "Create" inserts syntax template into code editor with placeholder comments
4. Templates include helpful comments explaining syntax (e.g., `%% Add your entities here`)
5. Image-to-diagram option shows "Coming Soon" badge with explanation
6. Submenu includes link to Mermaid.js documentation for each diagram type

**Integration Verification**:
- **IV1**: Inserting template does not overwrite existing diagram code (confirmation prompt if code exists)
- **IV2**: Template syntax is valid and renders immediately
- **IV3**: Code editor cursor positions at first placeholder after insertion

---

#### Story 2.3: Shape Library Submenu

As a **user creating custom diagrams**,
I want **a Shape submenu showing available Mermaid node shapes with visual previews**,
so that **I can see shape options and insert syntax easily**.

**Acceptance Criteria**:
1. Create `ShapeLibrary.tsx` component displaying 11 shapes: Rectangle, Ellipse, Diamond, Triangle, Oval, Parallelogram, Trapezoid, Cylinder, Document, Hexagon, Star
2. Each shape shown as visual preview (SVG) with syntax example below
3. Clicking a shape copies Mermaid syntax to clipboard with confirmation toast
4. Shapes organized by category: Basic (rectangle, ellipse), Flowchart (diamond, parallelogram), Special (cylinder, document)
5. Hover state shows shape name and use case (e.g., "Diamond - Decision point")
6. Responsive grid layout (3-4 columns on desktop, 2 on tablet)

**Integration Verification**:
- **IV1**: Copied syntax is valid Mermaid flowchart node syntax
- **IV2**: SVG previews render correctly in all supported browsers
- **IV3**: Shape library loads instantly (no async data fetching needed)

---

#### Story 2.4: UI State Management and Persistence

As a **playground user**,
I want **my Insert menu preferences and recent selections to persist across sessions**,
so that **my workflow is efficient on repeat visits**.

**Acceptance Criteria**:
1. Implement React Context or Zustand store for Insert menu state
2. Store user preferences in localStorage: last opened submenu, recently used templates, AI provider selection
3. Persist Insert menu open/closed state during single session
4. Clear state on browser cache clear
5. Graceful fallback if localStorage unavailable (Safari private mode)
6. State management documented in code comments

**Integration Verification**:
- **IV1**: Existing playground localStorage data (Excalidraw scene) remains unaffected
- **IV2**: State updates do not cause unnecessary re-renders (React DevTools profiling)
- **IV3**: localStorage quota limits are respected (< 1MB total usage)

---

#### Story 2.5: Accessibility and Keyboard Navigation

As a **user relying on keyboard navigation or assistive technologies**,
I want **full keyboard access to Insert menu and screen reader support**,
so that **I can create diagrams without a mouse**.

**Acceptance Criteria**:
1. All Insert menu options accessible via Tab navigation
2. Arrow keys navigate between submenu items
3. Enter/Space activates menu items
4. Escape key closes Insert menu
5. ARIA labels describe all interactive elements
6. Focus trap within modal when Insert menu is open
7. Screen reader announces submenu changes and actions

**Integration Verification**:
- **IV1**: Keyboard navigation does not conflict with Excalidraw's built-in shortcuts
- **IV2**: Focus management works across all browser/assistive technology combinations (NVDA, JAWS, VoiceOver)
- **IV3**: Tab order follows logical visual hierarchy

---

### Epic 3: AI Diagram Generation

**Epic Goal**: Enable users to generate Mermaid diagrams from natural language prompts using configurable LLM providers (OpenAI, Claude, Deepseek, GLM), providing a seamless AI-powered diagramming experience in the playground.

**Integration Requirements**:
- Client-side AI API integration with user-provided API keys
- Pluggable provider architecture supporting multiple LLMs
- Secure credential storage in browser localStorage
- Error handling for rate limits, timeouts, invalid responses
- Integration with Insert menu (AI Diagram submenu)

#### Story 3.1: AI Provider Abstraction Layer

As a **developer implementing AI features**,
I want **a common interface for multiple LLM providers**,
so that **adding new providers or switching between them is straightforward**.

**Acceptance Criteria**:
1. Create `IAIProvider` interface in `playground/services/ai/IAIProvider.ts` with methods:
   - `generateDiagram(prompt: string, diagramType?: string): Promise<{ mermaidCode: string; explanation: string }>`
   - `validateCredentials(): Promise<boolean>`
   - `getRateLimits(): { requestsPerMinute: number; tokensPerRequest: number }`
2. Implement `BaseAIProvider` abstract class with common logic: error handling, retry logic, timeout management
3. Define error types: `AIProviderError`, `RateLimitError`, `InvalidCredentialsError`, `TimeoutError`
4. Provider factory function creates provider instance based on user selection
5. Unit tests with mocked API responses cover happy path and error scenarios

**Integration Verification**:
- **IV1**: Provider interface does not introduce dependencies to core library (playground-only code)
- **IV2**: Error types integrate with existing playground error handling
- **IV3**: TypeScript types prevent runtime type errors

---

#### Story 3.2: OpenAI Provider Implementation

As a **user with an OpenAI API key**,
I want **to generate diagrams using GPT-4 or GPT-3.5**,
so that **I can leverage OpenAI's language understanding for diagram creation**.

**Acceptance Criteria**:
1. Implement `OpenAIProvider.ts` extending `BaseAIProvider`
2. Support GPT-4 and GPT-3.5-turbo models (user-configurable)
3. Construct effective system prompt: "You are a Mermaid diagram expert. Generate valid Mermaid syntax based on user descriptions. Only output Mermaid code, no explanations."
4. Parse OpenAI response, extract Mermaid code block, handle malformed responses
5. Implement rate limiting client-side (10 requests/minute by default)
6. Handle OpenAI-specific errors: quota exceeded, invalid API key, content policy violations
7. Unit and integration tests with mocked OpenAI API

**Integration Verification**:
- **IV1**: API key stored securely in localStorage with encryption (or clearly warn users about plaintext storage)
- **IV2**: Network errors display user-friendly messages with retry options
- **IV3**: Generated Mermaid code is validated before insertion (catches AI hallucinations)

---

#### Story 3.3: Additional AI Provider Implementations (Claude, Deepseek, GLM)

As a **user preferring alternative AI providers**,
I want **to choose from Claude, Deepseek, or GLM**,
so that **I can use my preferred LLM service or optimize for cost/performance**.

**Acceptance Criteria**:
1. Implement `ClaudeProvider.ts` for Anthropic Claude API (Claude 3.5 Sonnet)
2. Implement `DeepseekProvider.ts` for Deepseek API
3. Implement `GLMProvider.ts` for GLM (Zhipu AI) API
4. Each provider follows `IAIProvider` interface
5. Provider-specific configuration: model selection, temperature, max tokens
6. Error handling tailored to each provider's API error formats
7. Unit tests for each provider with mocked responses

**Integration Verification**:
- **IV1**: Switching providers does not require page reload
- **IV2**: Each provider's credentials stored separately in localStorage
- **IV3**: Provider selection UI clearly indicates which provider is active

---

#### Story 3.4: AI Diagram Dialog and User Experience

As a **playground user**,
I want **an intuitive AI Diagram dialog with prompt input and provider selection**,
so that **I can generate diagrams conversationally without leaving the playground**.

**Acceptance Criteria**:
1. Create `AIDialogForm.tsx` modal component with:
   - Text area for natural language prompt (placeholder: "Describe your diagram...")
   - Diagram type dropdown (optional): Auto-detect, Flowchart, Sequence, Architecture, etc.
   - AI provider dropdown: OpenAI, Claude, Deepseek, GLM
   - API key input field (masked, with "save for session" checkbox)
   - "Generate" button with loading state
2. Display loading indicator during AI request (animated spinner, estimated time)
3. Show generated Mermaid code in preview pane before insertion
4. Allow editing generated code before inserting to canvas
5. Display AI explanation/reasoning if provided
6. Error states with actionable messages (e.g., "Invalid API key - check settings")

**Integration Verification**:
- **IV1**: Dialog does not block playground interactions (can be minimized)
- **IV2**: API key input follows security best practices (autocomplete off, paste allowed)
- **IV3**: Generated diagram previews using same rendering pipeline as manual code entry

---

#### Story 3.5: AI Settings and Credential Management

As a **user managing multiple AI providers**,
I want **a settings panel to configure and test AI providers**,
so that **I can securely manage API keys and validate configurations**.

**Acceptance Criteria**:
1. Create AI Settings panel accessible from Insert menu or playground settings
2. For each provider, display:
   - API key input (masked, with show/hide toggle)
   - Model selection dropdown
   - "Test Connection" button (validates credentials)
   - Usage stats if available (requests made this session)
3. Settings stored in localStorage with clear security warning
4. Option to clear all AI credentials
5. Help links to each provider's API documentation
6. Export/import settings (for users managing multiple workspaces)

**Integration Verification**:
- **IV1**: Settings changes take effect immediately without page reload
- **IV2**: Invalid credentials detected before user attempts diagram generation
- **IV3**: Settings panel accessible via keyboard navigation

---

### Epic 4: Template Catalog & Icon Library

**Epic Goal**: Provide 100+ curated diagram templates across multiple categories and integrate a searchable icon library with 250+ icons, enabling users to jumpstart diagram creation and enhance visual richness.

**Integration Requirements**:
- Static template storage in JSON format with SVG/PNG previews
- Lazy loading of template previews to optimize bundle size
- Icon library with keyword search and category browsing
- Template insertion integrates with existing code editor
- CDN hosting for assets if bundle size exceeds limits

#### Story 4.1: Template Data Structure and Storage

As a **developer managing the template catalog**,
I want **a well-defined JSON schema for storing template metadata**,
so that **adding new templates is consistent and validated**.

**Acceptance Criteria**:
1. Define JSON schema for templates:
   ```json
   {
     "id": "arch-microservices-01",
     "title": "Microservices Architecture",
     "category": "architecture",
     "description": "Basic microservices pattern with API gateway",
     "tags": ["microservices", "api-gateway", "cloud"],
     "mermaidCode": "...",
     "previewImage": "/templates/previews/arch-microservices-01.svg",
     "author": "mermaid-to-excalidraw",
     "difficulty": "intermediate"
   }
   ```
2. Create template JSON files organized by category in `playground/data/templates/`
3. JSON schema validation in CI pipeline (using Ajv or similar)
4. Template loader utility (`TemplateLoader.ts`) with methods: `getCategories()`, `getTemplatesByCategory()`, `getTemplateById()`
5. Generate SVG previews automatically from Mermaid code during build

**Integration Verification**:
- **IV1**: Template JSON files are bundled correctly by Vite
- **IV2**: Invalid template JSON fails CI build
- **IV3**: Template loader handles missing previews gracefully

---

#### Story 4.2: Template Catalog UI Component

As a **playground user**,
I want **a browsable template catalog with previews and search**,
so that **I can quickly find and insert relevant diagram templates**.

**Acceptance Criteria**:
1. Create `DiagramCatalog.tsx` component with:
   - Category tabs: Data Models, Flow Diagrams, Architecture, Sequence, All
   - Grid view of template cards (title, preview thumbnail, description)
   - Search bar filtering by title, description, tags
   - Template detail view on click (larger preview, full description, "Insert" button)
2. Lazy load template previews as user scrolls (intersection observer)
3. Display template difficulty badge (beginner, intermediate, advanced)
4. "Insert Template" button adds Mermaid code to editor with user confirmation if code exists
5. Keyboard navigation: arrow keys to navigate grid, Enter to view details

**Integration Verification**:
- **IV1**: Template insertion clears existing code only after user confirmation
- **IV2**: Catalog loads quickly even with 100+ templates (virtualized scrolling if needed)
- **IV3**: Search is responsive (debounced, results update within 300ms)

---

#### Story 4.3: Curated Template Content (30+ Architecture, 10+ Data Models, 10+ Sequence, 10+ Flowchart)

As a **user seeking diagram inspiration**,
I want **high-quality, production-ready templates across multiple domains**,
so that **I can start with best-practice diagrams and customize them**.

**Acceptance Criteria**:
1. Create 30+ Architecture diagram templates:
   - Microservices patterns (API gateway, service mesh, event-driven)
   - Cloud architecture (AWS, Azure, GCP common patterns)
   - CI/CD pipelines
   - Network topologies
2. Create 10+ Data Model templates:
   - E-commerce (users, products, orders)
   - Social media (users, posts, comments, likes)
   - SaaS applications (tenants, subscriptions, usage)
   - Blog systems (authors, posts, categories, tags)
3. Create 10+ Sequence diagram templates:
   - Authentication flows (OAuth, JWT, SSO)
   - Payment processing
   - Order fulfillment workflows
   - API request/response patterns
4. Create 10+ Flowchart templates:
   - Decision trees
   - Business processes (onboarding, approval workflows)
   - Algorithm visualizations (sorting, searching)
   - Error handling flows
5. All templates include descriptive metadata and tags
6. Templates validated to render correctly in current Mermaid version

**Integration Verification**:
- **IV1**: All templates render without errors in playground
- **IV2**: Templates represent current best practices (reviewed by domain experts if possible)
- **IV3**: Template variety covers common use cases per category

---

#### Story 4.4: Icon Library Integration

As a **user creating detailed diagrams**,
I want **access to 250+ icons that integrate with Mermaid diagrams**,
so that **I can enhance visual communication with recognizable symbols**.

**Acceptance Criteria**:
1. Create `IconBrowser.tsx` component with:
   - Searchable icon grid (keyword search)
   - Category filters (e.g., Cloud, Database, Security, UI, Arrows)
   - Icon preview on hover (larger size)
   - Click to copy icon syntax or insert into diagram
2. Icon data structure:
   ```json
   {
     "id": "aws-s3",
     "name": "AWS S3",
     "category": "cloud",
     "keywords": ["amazon", "storage", "bucket", "aws"],
     "svgPath": "/icons/aws-s3.svg",
     "mermaidSyntax": "icon:aws-s3" // if Mermaid supports, else fallback
   }
   ```
3. Lazy load icon SVGs (only load visible icons)
4. Support icon resizing (small, medium, large) in diagrams
5. License audit for icon source (Heroicons, Lucide, or custom)
6. Fallback if Mermaid does not support icon syntax: insert as comment or external image reference

**Integration Verification**:
- **IV1**: Icon library does not exceed 5MB bundle size (use CDN if needed)
- **IV2**: Icon search returns results within 300ms
- **IV3**: Inserted icons render correctly in Excalidraw (may require custom rendering logic)

---

#### Story 4.5: Template and Icon Asset Optimization

As a **playground user on slow network connections**,
I want **template and icon assets to load quickly**,
so that **the playground remains performant**.

**Acceptance Criteria**:
1. Optimize SVG assets with SVGO (remove unnecessary metadata)
2. Implement CDN hosting for template previews and icons (Cloudflare, Vercel Edge)
3. Lazy loading for all images (intersection observer)
4. Preload critical templates (top 10 most popular) on playground load
5. Implement service worker caching for offline access (optional)
6. Bundle size analysis in CI (fail build if templates exceed 10MB)

**Integration Verification**:
- **IV1**: Initial playground load time increases by < 500ms with templates/icons
- **IV2**: Template catalog usable on 3G network speeds
- **IV3**: CDN assets load with proper CORS headers

---

### Epic 5: Visual Style Modernization

**Epic Goal**: Transform Excalidraw rendering style from hand-drawn to straight lines and update typography to Canva Sans (or similar clean sans-serif), creating a more polished, professional diagram aesthetic while preserving user choice.

**Integration Requirements**:
- Modify Excalidraw element properties: `strokeSharpness: "sharp"`
- Integrate Canva Sans font via Google Fonts or CDN
- Provide style toggle in playground settings (hand-drawn vs. straight)
- Ensure style changes apply to all diagram types (existing + new)
- Maintain backward compatibility: users can opt-in to new style

#### Story 5.1: Straight Line Rendering Mode

As a **user creating professional diagrams**,
I want **diagrams to render with straight, clean lines instead of hand-drawn style**,
so that **my diagrams have a polished, corporate-ready appearance**.

**Acceptance Criteria**:
1. Create utility function `applyStylePreferences()` that sets Excalidraw element properties:
   - `strokeSharpness: "sharp"` (instead of default "architect")
   - `roughness: 0` (disables hand-drawn effect)
2. Apply straight line style to all generated elements by default
3. Add toggle in playground settings: "Line Style" dropdown (Hand-drawn / Straight)
4. Style preference persists in localStorage
5. Update `graphToExcalidraw()` converter to respect style setting
6. All diagram types (flowchart, sequence, class, architecture, etc.) render with consistent style

**Integration Verification**:
- **IV1**: Existing diagrams created in hand-drawn style are not automatically converted (only new diagrams use new style)
- **IV2**: Toggling style triggers re-render without data loss
- **IV3**: Excalidraw export (PNG, SVG) respects selected style

---

#### Story 5.2: Canva Sans Font Integration

As a **user seeking modern typography**,
I want **diagram text to use Canva Sans or similar clean sans-serif font**,
so that **diagrams have contemporary, readable typography**.

**Acceptance Criteria**:
1. Integrate Canva Sans font via Google Fonts or CDN (if available)
2. Fallback font stack: `'Canva Sans', 'Inter', 'Helvetica Neue', 'Arial', sans-serif`
3. Update Excalidraw element `fontFamily` property to use new font
4. Add font selector in playground settings (Canva Sans / Inter / Virgil [Excalidraw default])
5. Font preference persists in localStorage
6. License compliance check for Canva Sans (may require Canva partnership or alternative)
7. Font loads asynchronously without blocking diagram rendering

**Integration Verification**:
- **IV1**: Font changes apply to all text elements (node labels, edge labels, standalone text)
- **IV2**: Font fallback works if CDN is unavailable (offline support)
- **IV3**: Text sizing remains consistent across fonts (no layout shifts)

---

#### Story 5.3: Style Preferences UI and Defaults

As a **playground administrator**,
I want **clear UI for style preferences with sensible defaults**,
so that **users understand style options and can customize easily**.

**Acceptance Criteria**:
1. Create "Appearance" section in playground settings panel
2. Settings include:
   - Line Style: Hand-drawn / Straight (default: Straight)
   - Font: Canva Sans / Inter / Virgil (default: Canva Sans)
   - Font Size: Small / Medium / Large (default: Medium)
3. Live preview of style changes before applying
4. "Reset to Defaults" button
5. Settings changes trigger immediate re-render of current diagram
6. Help tooltips explain each setting

**Integration Verification**:
- **IV1**: Settings panel integrates with existing playground preferences (zoom, grid, etc.)
- **IV2**: Style changes do not affect Excalidraw library state outside playground
- **IV3**: Settings accessible via keyboard (Tab, Enter, Space navigation)

---

## 6. Next Steps

### 6.1 Handoff to Story Manager

**Story Manager Handoff:**

"Please develop detailed user stories for this brownfield epic. Key considerations:

- This is an enhancement to an existing system running TypeScript 5.2.2, React 18.2.0, Vite 5.2.8, and Mermaid 10.9.4
- Integration points:
  - Core library API: `parseMermaidToExcalidraw()` function must remain backward compatible
  - Playground UI: React components integrate with Excalidraw canvas
  - AI providers: Client-side API calls to OpenAI, Claude, Deepseek, GLM
  - Template system: Static JSON files with lazy-loaded previews
- Existing patterns to follow:
  - Parser-converter architecture: `src/parser/{type}.ts` + `src/converter/types/{type}.ts`
  - TypeScript strict mode, ESLint + Prettier
  - Vitest for unit/integration testing
- Critical compatibility requirements:
  - No breaking changes to core library API
  - Playground features isolated from library code
  - Browser localStorage for user preferences
  - Lazy loading for assets to prevent bundle bloat
- Each story must include verification that existing functionality remains intact

The epic should maintain system integrity while delivering a comprehensive diagram authoring platform with AI generation, template catalog, and modern visual styling."

### 6.2 Recommended Workflow

1. **Phase 1** (Weeks 1-4): Epic 1 (Diagram Types) + Epic 5 (Visual Style)
   - Establishes foundation with new diagram parsers/converters
   - Applies consistent visual style early

2. **Phase 2** (Weeks 5-8): Epic 2 (Insert Menu UI)
   - Builds UI framework for subsequent features
   - Can begin while Epic 1 is in testing

3. **Phase 3** (Weeks 9-12): Epic 3 (AI Integration) + Epic 4 Stories 4.1-4.2 (Template Infrastructure)
   - Adds AI capabilities once UI framework exists
   - Begins template system in parallel

4. **Phase 4** (Weeks 13-16): Epic 4 Stories 4.3-4.5 (Template Content & Icon Library)
   - Content creation can be parallelized
   - Final polish and optimization

5. **Beta Release**: After Phase 3 (Week 13)
   - Community feedback on AI features and initial templates

6. **v2.0.0 Stable Release**: After Phase 4 (Week 17)
   - Full feature set with comprehensive testing

---

**End of PRD**
