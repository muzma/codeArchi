# mermaid-to-excalidraw v2.0 Brownfield Enhancement Architecture

<!-- Powered by BMAD™ Core -->

**Version**: 2.0.0-draft
**Status**: Draft
**Created**: 2025-10-20
**Author**: Winston (Architect)

---

## 1. Introduction

This document outlines the architectural approach for enhancing **mermaid-to-excalidraw** with comprehensive diagram authoring capabilities including 5 new diagram types, AI-powered generation, template catalog, icon library, and visual style modernization. Its primary goal is to serve as the guiding architectural blueprint for AI-driven development of new features while ensuring seamless integration with the existing system.

**Relationship to Existing Architecture:**
This document supplements existing project architecture by defining how new components will integrate with current systems. Where conflicts arise between new and existing patterns, this document provides guidance on maintaining consistency while implementing enhancements.

### 1.1 Existing Project Analysis

#### 1.1.1 Current Project State

- **Primary Purpose**: Open-source TypeScript library that converts Mermaid diagram syntax to Excalidraw visual elements
- **Current Tech Stack**:
  - TypeScript 5.2.2 (strict mode, ES modules)
  - React 18.2.0 (playground only)
  - Vite 5.2.8 (build tooling)
  - Mermaid 10.9.4 (diagram parsing)
  - Vitest (testing)
- **Architecture Style**: Layered architecture with clear separation:
  - Core library (`src/`): Parser → Converter → API
  - Playground (`playground/`): React UI for testing/demos
- **Deployment Method**:
  - NPM package registry for library (`dist/`)
  - Vercel for playground demo (static site)

#### 1.1.2 Available Documentation

- README.md with API documentation and usage examples
- CHANGELOG.md tracking version history
- TypeScript type definitions (`.d.ts` files)
- Playground as living documentation
- Online docs at docs.excalidraw.com

**Missing Documentation** (to be created as part of this enhancement):
- Formal architecture documentation (this document)
- Coding standards documentation
- UI/UX guidelines for playground

#### 1.1.3 Identified Constraints

- **No Breaking Changes**: Core library API `parseMermaidToExcalidraw(definition, config)` must remain backward compatible
- **Playground-Only Features**: Advanced features (AI, templates, UI) isolated to playground to keep library lightweight
- **Client-Side Only**: No backend services for MVP (all processing client-side)
- **Bundle Size**: Core library must remain < 500KB (playground can be larger with lazy loading)
- **Browser Compatibility**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mermaid Dependency**: Tightly coupled to Mermaid.js syntax and version compatibility

### 1.2 Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial Architecture | 2025-10-20 | 2.0.0-draft | Created brownfield architecture for v2.0 enhancement | Winston (Architect) |

---

## 2. Enhancement Scope and Integration Strategy

### 2.1 Enhancement Overview

**Enhancement Type**: Major Feature Addition + UI Overhaul + AI Integration

**Scope**:
- 5 new Mermaid diagram types (Architecture, GitGraph, ERD, ZenUML, Packet)
- AI diagram generation with 4 LLM providers (OpenAI, Claude, Deepseek, GLM)
- Insert menu system with 5 submenus
- Template catalog with 100+ curated diagrams
- Icon library with 250+ searchable icons
- Visual style modernization (straight lines, Canva Sans font)

**Integration Impact**: Major (architectural changes required, but isolated to preserve backward compatibility)

### 2.2 Integration Approach

**Code Integration Strategy**:
- **Core Library (`src/`)**: Extend existing parser-converter pattern for new diagram types
- **Playground (`playground/`)**: Add new React components for UI features (Insert menu, AI dialog, template catalog)
- **Shared Utilities**: Extract common styling logic into shared utilities used by both library and playground
- **Isolation**: AI, templates, and UI enhancements are playground-specific, not exposed in core library API

**Database Integration**:
- **No Database**: Continue client-side-only architecture
- **localStorage**: Use for user preferences, AI credentials, template favorites
- **Static JSON**: Template and icon metadata stored as static assets

**API Integration**:
- **Core Library API**: Extend `MermaidConfig` interface to support new diagram type options
- **AI Provider APIs**: Client-side fetch calls to OpenAI, Claude, Deepseek, GLM
- **Mermaid.js API**: Continue using `mermaid.parse()` and `mermaid.mermaidAPI.getGraph()`

**UI Integration**:
- **Excalidraw Canvas**: Insert menu integrates with Excalidraw API hooks
- **React Components**: New components follow existing playground patterns
- **State Management**: React Context for Insert menu, localStorage for persistence

### 2.3 Compatibility Requirements

- **Existing API Compatibility**: `parseMermaidToExcalidraw(definition, config)` signature and return type `{elements, files}` unchanged
- **Database Schema Compatibility**: N/A (no database)
- **UI/UX Consistency**: New UI follows Excalidraw's design patterns (colors, spacing, typography)
- **Performance Impact**: No performance regression for existing diagram types; new features lazy-loaded

---

## 3. Tech Stack

### 3.1 Existing Technology Stack

| Category | Current Technology | Version | Usage in Enhancement | Notes |
|----------|-------------------|---------|---------------------|-------|
| **Language** | TypeScript | 5.2.2 | All new code (parsers, converters, UI) | Strict mode enabled |
| **Runtime** | JavaScript ESM | ES2020+ | Module format for library | Maintain ES module format |
| **Framework** | React | 18.2.0 | Playground UI components | Not in core library |
| **Build Tool** | Vite | 5.2.8 | Playground dev/build | Configure for lazy loading |
| **Diagram Engine** | Mermaid | 10.9.4 | New diagram type parsing | Pin version, monitor updates |
| **Canvas** | Excalidraw | 0.17.1 | Playground rendering | Dev dependency only |
| **ID Generation** | nanoid | 4.0.2 | Element IDs | Continue existing usage |
| **Testing** | Vitest | latest | Unit/integration tests | jsdom for DOM testing |
| **Linting** | ESLint + Prettier | existing | Code quality | Follow existing config |
| **UI Components** | react-split | 2.0.14 | Resizable panes | Existing playground component |

### 3.2 New Technology Additions

| Technology | Version | Purpose | Rationale | Integration Method |
|------------|---------|---------|-----------|-------------------|
| **Zustand** | 4.x | State management for Insert menu | Lightweight (1KB), simpler than Redux/MobX | Playground-only, dynamic import |
| **Fuse.js** | 6.x | Fuzzy search for templates/icons | Fast, client-side search with 2KB footprint | Lazy-loaded when catalog opened |
| **Ajv** | 8.x | JSON schema validation (build time) | Validate template JSON in CI | Dev dependency only |
| **SVGO** | 3.x | SVG optimization (build time) | Reduce template preview sizes by 50% | Build tooling only |

**Rationale for Additions**:
- **Zustand**: Avoids prop drilling for Insert menu state, lightweight alternative to Redux
- **Fuse.js**: Better UX than exact match search, minimal bundle impact
- **Ajv**: Ensures template quality during build, catches errors early
- **SVGO**: Performance optimization for assets, no runtime impact

---

## 4. Data Models and Schema Changes

### 4.1 New Data Models

#### 4.1.1 Template Model

**Purpose**: Represent diagram templates in the catalog

**Integration**: Static JSON files in `playground/data/templates/`, loaded on-demand

**Key Attributes**:
- `id: string` - Unique identifier (e.g., "arch-microservices-01")
- `title: string` - Human-readable title
- `category: 'architecture' | 'sequence' | 'flowchart' | 'datamodel' | 'gitgraph' | 'erd'`
- `description: string` - Template purpose and use case
- `tags: string[]` - Searchable keywords
- `mermaidCode: string` - Complete Mermaid diagram syntax
- `previewImage: string` - Path to SVG preview
- `difficulty: 'beginner' | 'intermediate' | 'advanced'`
- `author: string` - Template creator
- `createdAt: string` - ISO date
- `updatedAt: string` - ISO date

**Relationships**:
- **With Existing**: None (standalone JSON files)
- **With New**: Templates reference categories, which map to diagram types

**JSON Schema**:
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
    "tags": { "type": "array", "items": { "type": "string" } },
    "mermaidCode": { "type": "string", "minLength": 10 },
    "previewImage": { "type": "string", "format": "uri-reference" },
    "difficulty": { "type": "string", "enum": ["beginner", "intermediate", "advanced"] },
    "author": { "type": "string" },
    "createdAt": { "type": "string", "format": "date-time" },
    "updatedAt": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "title", "category", "description", "tags", "mermaidCode"]
}
```

---

#### 4.1.2 Icon Model

**Purpose**: Represent icons in the searchable library

**Integration**: Icon metadata in `playground/data/icons/icon-registry.json`, SVG files lazy-loaded

**Key Attributes**:
- `id: string` - Unique identifier (e.g., "aws-s3")
- `name: string` - Display name
- `category: string` - Icon category (cloud, database, security, etc.)
- `subcategory?: string` - Optional subcategory (e.g., "aws" within "cloud")
- `keywords: string[]` - Searchable terms
- `svgPath: string` - Path to SVG file
- `license: string` - License type (MIT, ISC, etc.)
- `attribution?: string` - Optional attribution text

**Relationships**:
- **With Existing**: None (standalone registry)
- **With New**: Icons categorized for browsing/filtering

---

#### 4.1.3 AI Provider Configuration Model

**Purpose**: Store user's AI provider settings

**Integration**: localStorage (`mermaid-to-excalidraw:ai`)

**Key Attributes**:
- `provider: 'openai' | 'claude' | 'deepseek' | 'glm'` - Active provider
- `apiKey: string` - Encrypted or plaintext API key (with warning)
- `model: string` - Selected model (e.g., "gpt-4", "claude-3.5-sonnet")
- `temperature: number` - 0.0-1.0
- `maxTokens: number` - Token limit per request

**Relationships**:
- **With Existing**: None (new feature)
- **With New**: Integrates with AI provider abstraction layer

---

#### 4.1.4 Style Preferences Model

**Purpose**: Store user's visual style preferences

**Integration**: localStorage (`mermaid-to-excalidraw:style`)

**Key Attributes**:
- `lineStyle: 'straight' | 'hand-drawn'` - Rendering mode
- `font: 'canva-sans' | 'inter' | 'virgil'` - Text font
- `fontSize: 'small' | 'medium' | 'large'` - Text size

**Relationships**:
- **With Existing**: Applied via `graphToExcalidraw()` converter
- **With New**: Used by style utility functions

---

### 4.2 Schema Integration Strategy

**Database Changes Required**: None (client-side only)

**Data Storage**:
- **Static JSON Files**: Templates, icons (bundled with playground)
- **localStorage**: User preferences, AI credentials (< 1MB total)
- **SessionStorage**: Temporary state (Insert menu open/closed during session)

**Backward Compatibility**:
- Existing localStorage keys remain unchanged
- New keys use namespaced prefix: `mermaid-to-excalidraw:*`
- Graceful degradation if localStorage unavailable (Safari private mode)

---

## 5. Component Architecture

### 5.1 New Components

#### 5.1.1 Insert Menu System

**Responsibility**: Primary entry point for all diagram creation features (AI, templates, shapes, icons)

**Integration Points**:
- Toolbar button in playground UI
- Keyboard shortcut (Ctrl/Cmd+I)
- Integrates with Excalidraw canvas via API hooks

**Key Interfaces**:
```typescript
interface InsertMenuProps {
  onInsert: (mermaidCode: string) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

interface InsertMenuState {
  activeSubmenu: 'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null;
  recentTemplates: string[];
  preferences: UserPreferences;
}
```

**Dependencies**:
- **Existing Components**: None (new top-level component)
- **New Components**: AIDialogForm, DiagramCatalog, ShapeLibrary, IconBrowser

**Technology Stack**: React 18.2, Zustand for state, SCSS for styling

**Component Structure**:
```
InsertMenu/
├── InsertMenu.tsx           # Main menu container
├── InsertMenuContext.tsx    # Zustand store
├── submenus/
│   ├── AIDialogForm.tsx
│   ├── DiagramAsCodeMenu.tsx
│   ├── DiagramCatalog.tsx
│   ├── ShapeLibrary.tsx
│   └── IconBrowser.tsx
└── styles/
    └── InsertMenu.scss
```

---

#### 5.1.2 AI Provider Abstraction Layer

**Responsibility**: Unified interface for multiple LLM providers, handling diagram generation requests

**Integration Points**:
- Called by AIDialogForm component
- Stores credentials in localStorage
- Makes client-side API calls to LLM providers

**Key Interfaces**:
```typescript
interface IAIProvider {
  generateDiagram(
    prompt: string,
    options?: {
      diagramType?: 'flowchart' | 'sequence' | 'architecture' | 'erd' | 'auto';
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<{
    mermaidCode: string;
    explanation?: string;
    tokensUsed?: number;
  }>;

  validateCredentials(): Promise<boolean>;
  getRateLimits(): { requestsPerMinute: number; tokensPerRequest: number };
  getProviderInfo(): { name: string; models: string[]; pricingUrl: string };
}

abstract class BaseAIProvider implements IAIProvider {
  protected apiKey: string;
  protected timeout: number = 30000;

  protected abstract makeRequest(prompt: string, options?: AIOptions): Promise<any>;
  protected abstract parseResponse(response: any): AIResponse;
  protected handleError(error: any): AIProviderError;
}
```

**Dependencies**:
- **Existing Components**: None (new service layer)
- **New Components**: OpenAIProvider, ClaudeProvider, DeepseekProvider, GLMProvider

**Technology Stack**: TypeScript, fetch API, error handling utilities

**Service Structure**:
```
playground/services/ai/
├── IAIProvider.ts           # Interface
├── BaseAIProvider.ts        # Abstract base
├── ProviderFactory.ts       # Provider instantiation
├── providers/
│   ├── OpenAIProvider.ts
│   ├── ClaudeProvider.ts
│   ├── DeepseekProvider.ts
│   └── GLMProvider.ts
└── errors/
    ├── AIProviderError.ts
    ├── RateLimitError.ts
    ├── InvalidCredentialsError.ts
    └── TimeoutError.ts
```

---

#### 5.1.3 Template Loader Service

**Responsibility**: Load and manage diagram templates (JSON parsing, caching, search)

**Integration Points**:
- Called by DiagramCatalog component
- Loads templates from static JSON files
- Caches loaded templates in memory

**Key Interfaces**:
```typescript
interface TemplateLoader {
  getCategories(): string[];
  getTemplatesByCategory(category: string): Promise<Template[]>;
  getTemplateById(id: string): Promise<Template | null>;
  searchTemplates(query: string): Promise<Template[]>;
}

interface Template {
  id: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  mermaidCode: string;
  previewImage: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}
```

**Dependencies**:
- **Existing Components**: None (new service)
- **New Components**: Fuse.js for search

**Technology Stack**: TypeScript, dynamic imports, Fuse.js

---

#### 5.1.4 Diagram Type Parsers (5 new)

**Responsibility**: Parse Mermaid syntax for new diagram types and extract graph structure

**Integration Points**:
- Called by `parseMermaid()` orchestrator
- Use Mermaid.js API for syntax validation
- Output intermediate representation for converters

**Key Interfaces**:
```typescript
interface DiagramParser {
  parse(definition: string, config: MermaidConfig): ParsedGraphData;
}

// Example: Architecture parser
interface ArchitectureParser extends DiagramParser {
  extractServices(graph: MermaidGraph): Service[];
  extractEdges(graph: MermaidGraph): Edge[];
  extractGroups(graph: MermaidGraph): Group[];
}
```

**Dependencies**:
- **Existing Components**: `parseMermaid()` orchestrator, Mermaid.js
- **New Components**: Corresponding converters (ArchitectureConverter, etc.)

**Technology Stack**: TypeScript, Mermaid 10.9.4 API

**File Structure**:
```
src/parser/
├── architecture.ts    # NEW
├── gitgraph.ts       # NEW
├── erd.ts            # NEW
├── zenuml.ts         # NEW
├── packet.ts         # NEW
├── flowchart.ts      # Existing
├── sequence.ts       # Existing
└── class.ts          # Existing
```

---

#### 5.1.5 Diagram Type Converters (5 new)

**Responsibility**: Convert parsed graph data to Excalidraw elements (rectangles, arrows, text)

**Integration Points**:
- Called after parsing step
- Generate Excalidraw elements with unique IDs (nanoid)
- Apply style preferences (straight/hand-drawn, font)

**Key Interfaces**:
```typescript
interface DiagramConverter {
  convert(
    parsedData: ParsedGraphData,
    config: ExcalidrawConfig
  ): { elements: ExcalidrawElement[]; files: BinaryFiles };
}

// Example: Architecture converter
interface ArchitectureConverter extends DiagramConverter {
  createServiceElement(service: Service): ExcalidrawRectangle;
  createEdgeElement(edge: Edge): ExcalidrawArrow;
  createGroupElement(group: Group): ExcalidrawFrame;
}
```

**Dependencies**:
- **Existing Components**: `graphToExcalidraw()`, element skeleton utilities
- **New Components**: Corresponding parsers

**Technology Stack**: TypeScript, nanoid, Excalidraw types

**File Structure**:
```
src/converter/types/
├── architecture.ts    # NEW
├── gitgraph.ts       # NEW
├── erd.ts            # NEW
├── zenuml.ts         # NEW
├── packet.ts         # NEW
├── flowchart.ts      # Existing
├── sequence.ts       # Existing
└── class.ts          # Existing
```

---

### 5.2 Component Interaction Diagram

```mermaid
graph TB
    User[User] -->|clicks Insert Menu| InsertMenu[InsertMenu Component]
    InsertMenu -->|selects AI Diagram| AIDialog[AIDialogForm]
    InsertMenu -->|selects Template| Catalog[DiagramCatalog]
    InsertMenu -->|selects Shape| ShapeLib[ShapeLibrary]
    InsertMenu -->|selects Icon| IconBrowser[IconBrowser]

    AIDialog -->|generates prompt| AIProvider[AI Provider Abstraction]
    AIProvider -->|API call| OpenAI[OpenAI/Claude/etc]
    OpenAI -->|returns Mermaid| AIProvider
    AIProvider -->|Mermaid code| CoreLib[Core Library API]

    Catalog -->|loads templates| TemplateLoader[TemplateLoader Service]
    TemplateLoader -->|reads JSON| Templates[Static Template Files]
    Catalog -->|selects template| CoreLib

    CoreLib[parseMermaidToExcalidraw] -->|routes diagram type| Parsers[Parser Layer]
    Parsers -->|architecture| ArchParser[ArchitectureParser]
    Parsers -->|gitgraph| GitParser[GitGraphParser]
    Parsers -->|erd| ERDParser[ERDParser]
    Parsers -->|zenuml| ZenParser[ZenUMLParser]
    Parsers -->|packet| PacketParser[PacketParser]
    Parsers -->|existing types| ExistingParsers[Flowchart/Sequence/Class]

    ArchParser -->|parsed data| ArchConverter[ArchitectureConverter]
    GitParser -->|parsed data| GitConverter[GitGraphConverter]
    ERDParser -->|parsed data| ERDConverter[ERDConverter]
    ZenParser -->|parsed data| ZenConverter[ZenUMLConverter]
    PacketParser -->|parsed data| PacketConverter[PacketConverter]

    ArchConverter -->|Excalidraw elements| StyleUtil[Style Utilities]
    GitConverter -->|Excalidraw elements| StyleUtil
    ERDConverter -->|Excalidraw elements| StyleUtil
    ZenConverter -->|Excalidraw elements| StyleUtil
    PacketConverter -->|Excalidraw elements| StyleUtil
    ExistingParsers -->|parsed data| ExistingConverters[Existing Converters]
    ExistingConverters -->|Excalidraw elements| StyleUtil

    StyleUtil -->|applies style prefs| Canvas[Excalidraw Canvas]
    Canvas -->|renders diagram| User
```

---

## 6. API Design and Integration

### 6.1 API Integration Strategy

**API Integration Strategy**: Extend existing core library API without breaking changes

**Authentication**: Client-side API keys stored in localStorage for AI providers

**Versioning**: Semantic versioning (v2.0.0 for this major enhancement)

### 6.2 Core Library API (Extended)

#### `parseMermaidToExcalidraw()` - EXISTING (Extended)

**Purpose**: Convert Mermaid diagram to Excalidraw elements

**Integration**: Existing function signature maintained, `MermaidConfig` extended

**Method**: N/A (function)

**Endpoint**: N/A (library function)

**Request (Extended)**:
```typescript
interface MermaidConfig {
  // Existing properties
  startOnLoad?: boolean;
  flowchart?: { curve?: 'linear' | 'basis' };
  themeVariables?: { fontSize?: string };
  maxEdges?: number;
  maxTextSize?: number;

  // NEW: Style preferences (playground only)
  stylePreferences?: {
    lineStyle?: 'straight' | 'hand-drawn';
    font?: 'canva-sans' | 'inter' | 'virgil';
    fontSize?: 'small' | 'medium' | 'large';
  };
}

function parseMermaidToExcalidraw(
  definition: string,
  config?: MermaidConfig
): Promise<{ elements: ExcalidrawElement[]; files: BinaryFiles }>;
```

**Response**: Unchanged

```typescript
{
  elements: ExcalidrawElement[];  // Excalidraw visual elements
  files: BinaryFiles;             // Binary files (images, etc.)
}
```

---

## 7. External API Integration

### 7.1 OpenAI API

- **Purpose**: AI diagram generation using GPT-4 or GPT-3.5-turbo
- **Documentation**: https://platform.openai.com/docs/api-reference
- **Base URL**: `https://api.openai.com/v1`
- **Authentication**: Bearer token (API key in header)
- **Integration Method**: Client-side fetch with user-provided API key

**Key Endpoints Used**:
- `POST /chat/completions` - Generate Mermaid diagram from natural language prompt

**Error Handling**:
- 401 Unauthorized: Invalid API key → Display error with link to OpenAI dashboard
- 429 Too Many Requests: Rate limit exceeded → Client-side rate limiting, display cooldown timer
- 402 Payment Required: Quota exceeded → Display error with link to billing
- Timeout (30s): Network issues → Retry with exponential backoff (3 attempts)

---

### 7.2 Anthropic Claude API

- **Purpose**: AI diagram generation using Claude 3.5 Sonnet
- **Documentation**: https://docs.anthropic.com/claude/reference/getting-started
- **Base URL**: `https://api.anthropic.com/v1`
- **Authentication**: `x-api-key` header
- **Integration Method**: Client-side fetch with user-provided API key

**Key Endpoints Used**:
- `POST /messages` - Generate Mermaid diagram from natural language prompt

**Error Handling**:
- 401 Unauthorized: Invalid API key
- 429 Rate limit: Client-side throttling
- Streaming responses: Handle chunked responses if enabled

---

### 7.3 Deepseek API

- **Purpose**: AI diagram generation using Deepseek models
- **Documentation**: (Provider-specific docs)
- **Base URL**: (Provider-specific)
- **Authentication**: API key
- **Integration Method**: Client-side fetch following OpenAI-compatible format

**Key Endpoints Used**:
- Compatible with OpenAI chat completions format

**Error Handling**: Similar to OpenAI

---

### 7.4 GLM API (Zhipu AI)

- **Purpose**: AI diagram generation using GLM-4 model
- **Documentation**: https://open.bigmodel.cn/dev/api
- **Base URL**: `https://open.bigmodel.cn/api/paas/v4`
- **Authentication**: API key
- **Integration Method**: Client-side fetch

**Key Endpoints Used**:
- GLM-specific chat endpoint

**Error Handling**: Provider-specific error codes

---

## 8. Source Tree

### 8.1 Existing Project Structure

```
mermaid-to-excalidraw/
├── src/                      # Core library (TypeScript)
│   ├── parser/               # Diagram parsers (Mermaid → graph)
│   │   ├── flowchart.ts
│   │   ├── sequence.ts
│   │   └── class.ts
│   ├── converter/            # Graph → Excalidraw converters
│   │   ├── types/
│   │   │   ├── flowchart.ts
│   │   │   ├── sequence.ts
│   │   │   └── class.ts
│   │   ├── GraphConverter.ts
│   │   ├── transformToExcalidrawSkeleton.ts
│   │   └── helpers.ts
│   ├── index.ts              # Main API export
│   ├── graphToExcalidraw.ts  # Converter orchestrator
│   ├── parseMermaid.ts       # Parser orchestrator
│   ├── elementSkeleton.ts    # Excalidraw element utilities
│   ├── constants.ts
│   ├── types.ts
│   ├── interfaces.ts
│   └── utils.ts
├── playground/               # React playground app
│   ├── components/
│   │   ├── ExcalidrawWrapper.tsx
│   │   ├── MermaidDiagram.tsx
│   │   └── ...
│   ├── testcases/
│   │   ├── flowchart.ts
│   │   ├── sequence.ts
│   │   └── class.ts
│   ├── index.tsx
│   ├── main.tsx
│   ├── style.scss
│   └── vite.config.ts
├── dist/                     # Build output (library)
├── public/                   # Playground static assets
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### 8.2 New File Organization

```
mermaid-to-excalidraw/
├── src/                                  # Core library
│   ├── parser/
│   │   ├── architecture.ts               # NEW: Architecture diagram parser
│   │   ├── gitgraph.ts                   # NEW: GitGraph parser
│   │   ├── erd.ts                        # NEW: ERD parser
│   │   ├── zenuml.ts                     # NEW: ZenUML parser
│   │   ├── packet.ts                     # NEW: Packet parser
│   │   └── [existing parsers]
│   ├── converter/types/
│   │   ├── architecture.ts               # NEW: Architecture converter
│   │   ├── gitgraph.ts                   # NEW: GitGraph converter
│   │   ├── erd.ts                        # NEW: ERD converter
│   │   ├── zenuml.ts                     # NEW: ZenUML converter
│   │   ├── packet.ts                     # NEW: Packet converter
│   │   └── [existing converters]
│   ├── utils/                            # NEW: Shared utilities
│   │   ├── stylePreferences.ts           # NEW: Style application logic
│   │   └── validation.ts                 # NEW: Diagram validation
│   └── [existing files - modified: parseMermaid.ts, index.ts]
│
├── playground/
│   ├── components/
│   │   ├── InsertMenu/                   # NEW: Insert menu system
│   │   │   ├── InsertMenu.tsx
│   │   │   ├── InsertMenuContext.tsx     # Zustand store
│   │   │   ├── submenus/
│   │   │   │   ├── AIDialogForm.tsx
│   │   │   │   ├── DiagramAsCodeMenu.tsx
│   │   │   │   ├── DiagramCatalog.tsx
│   │   │   │   ├── ShapeLibrary.tsx
│   │   │   │   └── IconBrowser.tsx
│   │   │   └── styles/
│   │   │       └── InsertMenu.scss
│   │   └── [existing components]
│   ├── services/                         # NEW: Services layer
│   │   ├── ai/                           # AI provider abstraction
│   │   │   ├── IAIProvider.ts
│   │   │   ├── BaseAIProvider.ts
│   │   │   ├── ProviderFactory.ts
│   │   │   ├── providers/
│   │   │   │   ├── OpenAIProvider.ts
│   │   │   │   ├── ClaudeProvider.ts
│   │   │   │   ├── DeepseekProvider.ts
│   │   │   │   └── GLMProvider.ts
│   │   │   └── errors/
│   │   │       ├── AIProviderError.ts
│   │   │       ├── RateLimitError.ts
│   │   │       ├── InvalidCredentialsError.ts
│   │   │       └── TimeoutError.ts
│   │   └── templates/
│   │       └── TemplateLoader.ts
│   ├── data/                             # NEW: Static data
│   │   ├── templates/
│   │   │   ├── architecture/
│   │   │   │   ├── templates.json        # 30+ templates
│   │   │   │   └── previews/             # SVG previews
│   │   │   ├── sequence/
│   │   │   │   ├── templates.json        # 10+ templates
│   │   │   │   └── previews/
│   │   │   ├── flowchart/
│   │   │   │   ├── templates.json        # 10+ templates
│   │   │   │   └── previews/
│   │   │   ├── datamodel/
│   │   │   │   ├── templates.json        # 10+ templates
│   │   │   │   └── previews/
│   │   │   └── gitgraph/
│   │   │       ├── templates.json        # 10+ templates
│   │   │       └── previews/
│   │   └── icons/
│   │       ├── icon-registry.json        # 250+ icon metadata
│   │       └── svg/                      # Icon SVG files
│   │           ├── cloud/
│   │           ├── database/
│   │           ├── security/
│   │           └── ...
│   ├── utils/                            # NEW: Playground utilities
│   │   ├── fontLoader.ts
│   │   ├── localStorage.ts
│   │   └── validation.ts
│   └── [existing files - modified: main.tsx]
│
├── docs/                                 # NEW: Documentation
│   ├── prd.md                            # Product Requirements Document
│   ├── architecture.md                   # This document
│   └── epics/
│       ├── epic-1-new-diagram-types.md
│       ├── epic-2-insert-menu-ui.md
│       ├── epic-3-ai-diagram-generation.md
│       ├── epic-4-template-catalog-icons.md
│       └── epic-5-visual-style-modernization.md
│
└── [existing root files]
```

### 8.3 Integration Guidelines

**File Naming**:
- **React Components**: PascalCase (e.g., `InsertMenu.tsx`, `DiagramCatalog.tsx`)
- **Services/Utilities**: camelCase (e.g., `templateLoader.ts`, `fontLoader.ts`)
- **Diagram Types**: lowercase matching Mermaid (e.g., `architecture.ts`, `gitgraph.ts`)
- **Interfaces**: Prefix with `I` for service interfaces (e.g., `IAIProvider.ts`)

**Folder Organization**:
- **Core Library (`src/`)**: Lightweight, no UI, no external APIs
- **Playground (`playground/`)**: All UI, AI, templates, icons
- **Shared Utilities**: Extract to `src/utils/` if needed by both library and playground

**Import/Export Patterns**:
- Named exports preferred over default exports (better tree-shaking)
- Use index files (`index.ts`) for barrel exports in component directories
- Dynamic imports for lazy-loaded features (AI providers, templates)

---

## 9. Infrastructure and Deployment Integration

### 9.1 Existing Infrastructure

**Current Deployment**:
- **NPM Package**: Published to `@excalidraw/mermaid-to-excalidraw`
- **Playground**: Static site deployed to Vercel from `master` branch

**Infrastructure Tools**:
- GitHub Actions for CI/CD
- NPM registry for package distribution
- Vercel for playground hosting

**Environments**:
- **Development**: Local (`yarn start`)
- **Staging**: Vercel preview deployments (PRs)
- **Production**: Vercel production (merged to `master`), NPM stable releases

### 9.2 Enhancement Deployment Strategy

**Deployment Approach**: Phased rollout with feature flags

**Phase 1** (Weeks 1-4): Core diagram types + Visual style
- Deploy new parsers/converters to NPM as v2.0.0-beta.1
- Deploy playground with new diagram types to Vercel staging
- Enable visual style toggle in playground settings

**Phase 2** (Weeks 5-8): Insert menu UI
- Deploy playground with Insert menu to Vercel staging
- User testing and feedback
- Promote to production after approval

**Phase 3** (Weeks 9-12): AI integration + Template infrastructure
- Deploy AI providers with feature flag (disabled by default)
- Deploy template catalog with initial 30 templates
- Enable for beta testers

**Phase 4** (Weeks 13-16): Full template catalog + Icon library
- Deploy complete 100+ template catalog
- Deploy 250+ icon library
- Enable AI features for all users
- Release v2.0.0 stable to NPM

**Infrastructure Changes**:
- **CDN for Assets**: Configure Vercel Edge CDN for template previews and icons
- **Bundle Size Monitoring**: Add bundle analyzer to CI pipeline
- **Performance Monitoring**: Add Vercel Analytics for playground

**Pipeline Integration**:
- **CI Tests**: Run all tests on every PR (unit, integration, E2E)
- **Template Validation**: Validate all template JSON in CI (Ajv schema)
- **SVG Optimization**: Run SVGO on template previews in build
- **Type Checking**: Ensure no TypeScript errors before deploy

### 9.3 Rollback Strategy

**Rollback Method**:
- **NPM**: Publish patch version reverting changes (semver)
- **Vercel**: Instant rollback to previous deployment via dashboard

**Risk Mitigation**:
- Feature flags for experimental features (AI, Image-to-diagram)
- Canary releases (5% users) before full rollout
- Comprehensive monitoring (errors, performance, user feedback)

**Monitoring**:
- Vercel Analytics for playground usage
- Error tracking (console errors logged, optional Sentry)
- AI provider success/failure rates (client-side logging)
- Template insertion metrics (most popular templates)

---

## 10. Coding Standards

### 10.1 Existing Standards Compliance

**Code Style**:
- ESLint with `@excalidraw/eslint-config`
- Prettier with 2-space indentation, single quotes, trailing commas

**Linting Rules**:
- TypeScript strict mode enabled (`noImplicitAny`, `strictNullChecks`)
- No unused variables/imports
- Consistent naming conventions

**Testing Patterns**:
- Vitest for unit/integration tests
- jsdom for DOM testing
- Mock external dependencies (Mermaid.js, API calls)
- 80%+ code coverage target for new code

**Documentation Style**:
- TSDoc comments for public API functions
- Inline comments explain "why" not "what"
- README examples for new diagram types

### 10.2 Enhancement-Specific Standards

- **AI Provider Implementations**: All providers must implement `IAIProvider` interface consistently
- **Template JSON**: Must validate against JSON schema, automated in CI
- **Component Props**: Use TypeScript interfaces for all React component props
- **Error Handling**: Use custom error types (e.g., `AIProviderError`), never swallow errors
- **Async/Await**: Prefer async/await over `.then()` chains for readability

### 10.3 Critical Integration Rules

- **Existing API Compatibility**: Never modify `parseMermaidToExcalidraw()` signature or return type
- **Database Integration**: N/A (no database)
- **Error Handling**: Errors must bubble up with context (diagram type, parser stage, error message)
- **Logging Consistency**: Use `console.error` for errors, `console.warn` for deprecations, no `console.log` in production

---

## 11. Testing Strategy

### 11.1 Integration with Existing Tests

**Existing Test Framework**: Vitest with jsdom

**Test Organization**:
- Unit tests: `src/__tests__/` (mirrors `src/` structure)
- Integration tests: `playground/__tests__/`
- E2E tests (optional): `e2e/` (Playwright or Cypress)

**Coverage Requirements**: 80%+ for new code

### 11.2 New Testing Requirements

#### 11.2.1 Unit Tests for New Components

- **Framework**: Vitest
- **Location**:
  - `src/__tests__/parser/` for new parsers
  - `src/__tests__/converter/types/` for new converters
  - `playground/__tests__/components/` for UI components
  - `playground/__tests__/services/` for AI providers, template loader
- **Coverage Target**: 80%+ per component
- **Integration with Existing**: Run alongside existing tests in same pipeline

**Example Test Structure**:
```typescript
// src/__tests__/parser/architecture.test.ts
import { parseArchitecture } from '../parser/architecture';

describe('ArchitectureParser', () => {
  it('should parse services from architecture diagram', () => {
    const definition = `architecture-beta
      service api(server)[API Gateway]
      service db(database)[PostgreSQL]
      api:R --> L:db`;

    const result = parseArchitecture(definition);

    expect(result.services).toHaveLength(2);
    expect(result.edges).toHaveLength(1);
  });

  it('should handle invalid syntax gracefully', () => {
    const definition = 'invalid syntax';

    expect(() => parseArchitecture(definition)).toThrow();
  });
});
```

#### 11.2.2 Integration Tests

- **Scope**: Full conversion pipeline (Mermaid → Excalidraw) for all diagram types
- **Existing System Verification**: Run existing tests to ensure no regression
- **New Feature Testing**: Test AI generation end-to-end (with mocked API responses)

**Example Integration Test**:
```typescript
// src/__tests__/integration/architecture.test.ts
import { parseMermaidToExcalidraw } from '../index';

describe('Architecture Diagram Integration', () => {
  it('should convert architecture diagram to Excalidraw elements', async () => {
    const definition = `architecture-beta
      group api(cloud)[API Layer]
      service gateway(server)[API Gateway] in api`;

    const { elements } = await parseMermaidToExcalidraw(definition);

    expect(elements.length).toBeGreaterThan(0);
    expect(elements.some(el => el.type === 'rectangle')).toBe(true);
    expect(elements.some(el => el.type === 'frame')).toBe(true);
  });
});
```

#### 11.2.3 Regression Testing

- **Existing Feature Verification**: All existing tests must pass (100% pass rate required)
- **Automated Regression Suite**: Run on every PR, fail build if any test fails
- **Manual Testing Requirements**:
  - Visual regression testing for playground UI (screenshots)
  - Cross-browser testing (Chrome, Firefox, Safari, Edge)
  - Accessibility testing (WAVE, axe DevTools)

---

## 12. Security Integration

### 12.1 Existing Security Measures

**Authentication**: N/A (client-side library, no authentication)

**Authorization**: N/A (no user accounts)

**Data Protection**:
- No sensitive data stored (playground is stateless)
- User diagrams stored in browser localStorage only

**Security Tools**:
- Dependabot for dependency vulnerability scanning
- NPM audit in CI pipeline

### 12.2 Enhancement Security Requirements

**New Security Measures**:
- **API Key Storage**: localStorage with clear security warning (plaintext)
- **Input Sanitization**: Validate AI-generated Mermaid code before insertion (prevent code injection)
- **CORS**: Configure proper CORS headers for CDN assets
- **Content Security Policy**: Update CSP for AI API calls and CDN assets

**Integration Points**:
- AI provider API calls must validate SSL certificates
- Template JSON must be validated against schema (prevent malicious templates)
- Icon SVGs must be sanitized (prevent XSS via SVG scripts)

**Compliance Requirements**:
- GDPR: No user data collected or transmitted (except to AI providers with user-provided keys)
- CCPA: N/A (no data collection)

### 12.3 Security Testing

**Existing Security Tests**: Dependency vulnerability scanning (Dependabot, npm audit)

**New Security Test Requirements**:
- **API Key Validation**: Test that invalid keys are rejected before API calls
- **Input Sanitization**: Test that malicious Mermaid code is sanitized
- **XSS Prevention**: Test that SVG icons don't execute scripts

**Penetration Testing**: Optional (recommended for v2.1 after AI features mature)

---

## 13. Next Steps

### 13.1 Story Manager Handoff

**Prompt for Story Manager**:

"Begin implementing the mermaid-to-excalidraw v2.0 enhancement by breaking down the 5 epics into detailed user stories. Reference the following validated documents:

- **PRD**: `docs/prd.md` - Contains requirements and epic overviews
- **Architecture**: `docs/architecture.md` - Defines technical implementation approach
- **Epic Files**: `docs/epics/epic-*.md` - Contains story templates and acceptance criteria

**Key Integration Requirements Validated**:
1. Core library API (`parseMermaidToExcalidraw`) must remain backward compatible
2. New diagram types follow existing parser → converter pattern
3. Playground features (AI, templates, Insert menu) isolated from core library
4. All new code must pass 80%+ test coverage
5. Bundle size increase must remain < 30% for core library

**Existing System Constraints**:
- TypeScript 5.2.2 strict mode
- React 18.2.0 for playground UI only
- Mermaid 10.9.4 for diagram parsing
- Client-side only (no backend services for MVP)
- Vercel deployment for playground

**First Story to Implement**:
Start with **Epic 1, Story 1.1**: Architecture Diagram Parser and Converter

**Integration Checkpoints**:
- Validate parser extracts services, edges, groups correctly
- Verify converter generates valid Excalidraw elements
- Ensure existing diagram types remain functional (regression tests)
- Confirm performance meets target (< 2 seconds for 50 nodes)

Each story must include verification that existing functionality remains intact throughout implementation."

---

### 13.2 Developer Handoff

**Prompt for Developers Starting Implementation**:

"You are implementing the mermaid-to-excalidraw v2.0 enhancement. Follow this architecture document and existing coding standards:

**Reference Documents**:
- **Architecture**: `docs/architecture.md` (this document)
- **PRD**: `docs/prd.md`
- **Epic Files**: `docs/epics/`
- **Coding Standards**: Section 10 of this architecture doc

**Integration Requirements**:
1. **Core Library** (`src/`):
   - Add new parsers to `src/parser/{type}.ts`
   - Add new converters to `src/converter/types/{type}.ts`
   - Extend `parseMermaid()` to route new diagram types
   - Maintain `parseMermaidToExcalidraw()` API signature

2. **Playground** (`playground/`):
   - Create Insert menu in `playground/components/InsertMenu/`
   - Implement AI providers in `playground/services/ai/`
   - Add templates to `playground/data/templates/`

**Key Technical Decisions (Based on Project Analysis)**:
- Use existing parser-converter pattern (no new patterns)
- Zustand for Insert menu state (lightweight, < 1KB)
- Fuse.js for template/icon search (fuzzy search, < 2KB)
- Dynamic imports for lazy loading (AI providers, templates)
- React Context for playground state management

**Compatibility Requirements with Verification Steps**:
1. **API Compatibility**: Run existing unit tests → must pass 100%
2. **Performance**: Benchmark new diagram types → must render < 2s for 100 nodes
3. **Bundle Size**: Run `yarn build` → core library must remain < 500KB
4. **Browser Compatibility**: Test on Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

**Implementation Sequencing (Minimize Risk)**:
1. **Week 1-4**: Epic 1 (Core diagram types) + Epic 5 (Visual style)
   - Implement parsers/converters following existing patterns
   - Add style utilities for straight lines and font changes
   - Run regression tests after each diagram type

2. **Week 5-8**: Epic 2 (Insert Menu UI)
   - Build UI framework first (InsertMenu component)
   - Add submenus incrementally (Code, Shape, then others)
   - Test accessibility (keyboard navigation, screen readers)

3. **Week 9-12**: Epic 3 (AI Integration)
   - Implement provider abstraction layer first
   - Add OpenAI provider, test thoroughly
   - Add remaining providers (Claude, Deepseek, GLM)
   - Implement AI dialog UI

4. **Week 13-16**: Epic 4 (Templates & Icons)
   - Create template data structure and loader
   - Curate initial 30 templates (Architecture focus)
   - Build template catalog UI
   - Add icon library last

**Critical Integration Checkpoints**:
- After each parser: Verify existing diagram types still work
- After Insert menu: Verify playground performance (60fps animations)
- After AI integration: Validate all 4 providers with test API keys
- After templates: Ensure bundle size < 10MB (with lazy loading)
- Before release: Run full regression suite + cross-browser testing

Begin with Epic 1, Story 1.1 (Architecture Diagram Parser) and proceed sequentially. Maintain existing system integrity throughout implementation."

---

**End of Architecture Document**
