# @excalidraw/mermaid-to-excalidraw - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Core Components](#core-components)
4. [Data Flow](#data-flow)
5. [Supported Diagram Types](#supported-diagram-types)
6. [Installation & Usage](#installation--usage)
7. [Development Guide](#development-guide)
8. [Testing](#testing)
9. [API Reference](#api-reference)
10. [Directory Structure](#directory-structure)
11. [Contributing](#contributing)

---

## Project Overview

**Project Name**: @excalidraw/mermaid-to-excalidraw
**Version**: 1.1.0
**License**: MIT
**Description**: A TypeScript library that converts Mermaid diagram definitions into Excalidraw-compatible elements.

### Key Features
- Converts Mermaid diagrams to Excalidraw elements
- Supports multiple diagram types: Flowcharts, Sequence Diagrams, Class Diagrams
- Configurable rendering options (font size, curve styles, etc.)
- Fallback to SVG image for unsupported diagram types
- TypeScript-first with full type definitions
- Browser-compatible

### Use Cases
- Integrate Mermaid diagram support into Excalidraw applications
- Convert text-based diagrams to editable visual elements
- Enable collaborative diagram editing using Mermaid syntax

---

## Architecture Overview

The library follows a pipeline architecture with three main stages:

```
Mermaid Definition (text)
         ↓
    [Parser Stage]
         ↓
  Parsed Graph Data
         ↓
  [Converter Stage]
         ↓
 Excalidraw Elements
```

### High-Level Architecture

```mermaid
graph TD
    A[Mermaid Definition] --> B[parseMermaid]
    B --> C{Diagram Type}
    C -->|flowchart-v2| D[parseMermaidFlowChartDiagram]
    C -->|sequence| E[parseMermaidSequenceDiagram]
    C -->|classDiagram| F[parseMermaidClassDiagram]
    C -->|unsupported| G[convertSvgToGraphImage]
    D --> H[graphToExcalidraw]
    E --> H
    F --> H
    G --> H
    H --> I{Graph Type}
    I -->|flowchart| J[FlowchartToExcalidrawSkeletonConverter]
    I -->|sequence| K[SequenceToExcalidrawSkeletonConvertor]
    I -->|class| L[classToExcalidrawSkeletonConvertor]
    I -->|graphImage| M[GraphImageConverter]
    J --> N[Excalidraw Elements]
    K --> N
    L --> N
    M --> N
```

### Design Patterns

1. **Strategy Pattern**: Different converters for different diagram types
2. **Factory Pattern**: `graphToExcalidraw` acts as a factory selecting appropriate converter
3. **Pipeline Pattern**: Sequential processing from text → parsed data → Excalidraw elements
4. **Fallback Pattern**: Unsupported diagrams fallback to SVG images

---

## Core Components

### 1. Entry Point (`src/index.ts`)

**Purpose**: Main API entry point exposing the `parseMermaidToExcalidraw` function.

**Key Function**:
```typescript
parseMermaidToExcalidraw(definition: string, config?: MermaidConfig)
```

**Responsibilities**:
- Accept Mermaid definition and configuration
- Process font size configuration (multiplies by 1.25 for Excalidraw compatibility)
- Orchestrate parsing and conversion pipeline
- Return Excalidraw-compatible elements and files

**Location**: `src/index.ts:41-61`

---

### 2. Parser Module (`src/parseMermaid.ts`)

**Purpose**: Parse Mermaid text definitions into structured graph data.

**Key Function**:
```typescript
parseMermaid(definition: string, config?: MermaidConfig): Promise<Flowchart | GraphImage | Sequence | Class>
```

**Process**:
1. Initialize Mermaid with configuration
2. Parse diagram text using Mermaid API
3. Render SVG to DOM (hidden)
4. Route to appropriate parser based on diagram type
5. Clean up DOM
6. Return structured graph data

**Supported Diagram Types**:
- `flowchart-v2` → `parseMermaidFlowChartDiagram` (src/parser/flowchart.ts)
- `sequence` → `parseMermaidSequenceDiagram` (src/parser/sequence.ts)
- `classDiagram` → `parseMermaidClassDiagram` (src/parser/class.ts)
- Others → `convertSvgToGraphImage` (fallback to image)

**Location**: `src/parseMermaid.ts:45-92`

---

### 3. Graph Converter Module (`src/graphToExcalidraw.ts`)

**Purpose**: Convert parsed graph data into Excalidraw element skeletons.

**Key Function**:
```typescript
graphToExcalidraw(graph: Flowchart | GraphImage | Sequence | Class, options?: ExcalidrawConfig): MermaidToExcalidrawResult
```

**Converter Selection**:
- `graphImage` → `GraphImageConverter`
- `flowchart` → `FlowchartToExcalidrawSkeletonConverter`
- `sequence` → `SequenceToExcalidrawSkeletonConvertor`
- `class` → `classToExcalidrawSkeletonConvertor`

**Location**: `src/graphToExcalidraw.ts:11-40`

---

### 4. Type-Specific Converters (`src/converter/types/`)

Each converter transforms a specific graph type into Excalidraw elements:

#### Flowchart Converter (`src/converter/types/flowchart.ts`)
- Converts flowchart nodes, edges, and subgraphs
- Maps Mermaid shapes to Excalidraw shapes (rectangle, diamond, ellipse)
- Handles node styling and positioning

#### Sequence Converter (`src/converter/types/sequence.ts`)
- Converts sequence diagram actors and messages
- Creates lifelines and message arrows
- Handles activation boxes and notes

#### Class Converter (`src/converter/types/class.ts`)
- Converts class boxes with attributes and methods
- Creates relationship arrows (inheritance, composition, etc.)
- Groups related classes

#### Graph Image Converter (`src/converter/types/graphImage.ts`)
- Wraps unsupported diagrams as SVG images
- Embeds SVG as base64 data URL
- Preserves diagram dimensions

---

### 5. Parser Modules (`src/parser/`)

Transform Mermaid's internal representation to intermediate graph structures:

#### Flowchart Parser (`src/parser/flowchart.ts`)
**Exports**: `Flowchart`, `parseMermaidFlowChartDiagram`
- Extracts vertices (nodes) from SVG DOM
- Extracts edges (connections) from SVG
- Parses subgraphs and node styles
- Returns structured `Flowchart` object

#### Sequence Parser (`src/parser/sequence.ts`)
**Exports**: `Sequence`, `parseMermaidSequenceDiagram`
- Extracts actors and messages
- Handles activations, notes, and loops
- Returns structured `Sequence` object

#### Class Parser (`src/parser/class.ts`)
**Exports**: `Class`, `parseMermaidClassDiagram`
- Extracts class definitions
- Parses relationships and cardinality
- Returns structured `Class` object

---

### 6. Core Utilities

#### `src/interfaces.ts`
Defines core data structures:
- `Vertex`: Node representation with position, dimensions, styling
- `SubGraph`: Grouped nodes with boundaries
- `GraphImage`: SVG fallback representation
- `MermaidToExcalidrawResult`: Final output structure
- Enums: `VERTEX_TYPE`, `LABEL_STYLE_PROPERTY`, `CONTAINER_STYLE_PROPERTY`

#### `src/types.ts`
TypeScript type utilities:
- `ExcalidrawElement`: Mutable Excalidraw element type
- `ExcalidrawVertexElement`: Union of shape element types
- `ArrayElement`: Extract array element type

#### `src/utils.ts`
Helper functions:
- Text processing utilities
- Entity encoding/decoding
- Dimension calculations

#### `src/constants.ts`
Configuration constants:
- `DEFAULT_FONT_SIZE`: Default font size (20px)
- `MERMAID_CONFIG`: Default Mermaid configuration

#### `src/elementSkeleton.ts`
Functions to create Excalidraw element skeletons with proper structure.

---

## Data Flow

### Complete Pipeline Example

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. INPUT: Mermaid Definition (User)                            │
│    "graph TD; A-->B; B-->C;"                                    │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. parseMermaidToExcalidraw (src/index.ts)                     │
│    - Adjust font size config                                    │
│    - Call parseMermaid()                                        │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. parseMermaid (src/parseMermaid.ts)                          │
│    - Initialize Mermaid                                         │
│    - Render to SVG DOM                                          │
│    - Detect diagram type                                        │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. Type-Specific Parser (src/parser/*)                         │
│    - parseMermaidFlowChartDiagram()                            │
│    - Extract nodes, edges from SVG                              │
│    - Build Flowchart object                                     │
│      { type: "flowchart", vertices: [...], edges: [...] }      │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. graphToExcalidraw (src/graphToExcalidraw.ts)               │
│    - Detect graph type                                          │
│    - Route to appropriate converter                             │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. Type-Specific Converter (src/converter/types/*)            │
│    - FlowchartToExcalidrawSkeletonConverter.convert()         │
│    - Transform vertices to Excalidraw shapes                    │
│    - Transform edges to Excalidraw arrows                       │
│    - Create element skeletons                                   │
└────────────────────┬────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. OUTPUT: MermaidToExcalidrawResult                           │
│    {                                                            │
│      elements: [                                                │
│        { type: "rectangle", x: 0, y: 0, ... },                 │
│        { type: "arrow", ... }                                   │
│      ],                                                         │
│      files: { ... }                                             │
│    }                                                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Supported Diagram Types

### 1. Flowcharts ✅
**Status**: Fully Supported
**Mermaid Type**: `flowchart-v2`
**Parser**: `src/parser/flowchart.ts`
**Converter**: `src/converter/types/flowchart.ts`

**Supported Features**:
- Node shapes: rectangle, diamond, ellipse, stadium, circle, double circle
- Edges with labels
- Subgraphs
- Node styling (fill, stroke, stroke-width, stroke-dasharray)
- ClassDef styling
- Links on nodes

**Example**:
```mermaid
flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
```

---

### 2. Sequence Diagrams ✅
**Status**: Fully Supported
**Mermaid Type**: `sequence`
**Parser**: `src/parser/sequence.ts`
**Converter**: `src/converter/types/sequence.ts`

**Supported Features**:
- Actors/Participants
- Messages (sync, async)
- Activations
- Notes
- Loops and alt blocks
- Creation and destruction

**Example**:
```mermaid
sequenceDiagram
    Alice->>Bob: Hello Bob!
    Bob->>Alice: Hello Alice!
```

---

### 3. Class Diagrams ✅
**Status**: Fully Supported
**Mermaid Type**: `classDiagram`
**Parser**: `src/parser/class.ts`
**Converter**: `src/converter/types/class.ts`

**Supported Features**:
- Class boxes with attributes and methods
- Relationships (inheritance, composition, aggregation, association)
- Cardinality labels
- Namespaces
- Styling

**Example**:
```mermaid
classDiagram
    Animal <|-- Duck
    Animal <|-- Fish
    Animal: +name
    Animal: +eat()
```

---

### 4. Other Diagram Types (SVG Fallback)
**Status**: Rendered as Image
**Converter**: `src/converter/types/graphImage.ts`

For unsupported diagram types, the library:
1. Renders the diagram using Mermaid
2. Converts SVG to base64 data URL
3. Creates an Excalidraw image element

**Supported via Fallback**:
- Gantt charts
- Pie charts
- Git graphs
- ER diagrams
- User journey
- And any other Mermaid diagram type

---

## Installation & Usage

### Installation

```bash
npm install @excalidraw/mermaid-to-excalidraw
# or
yarn add @excalidraw/mermaid-to-excalidraw
```

### Basic Usage

```typescript
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

const diagramDefinition = `
  flowchart TD
    A[Start] --> B[Process]
    B --> C[End]
`;

try {
  const { elements, files } = await parseMermaidToExcalidraw(
    diagramDefinition
  );

  // Use elements and files with Excalidraw
  // elements: Array of Excalidraw element skeletons
  // files: Binary files (images) if any
} catch (error) {
  console.error("Failed to parse Mermaid diagram:", error);
}
```

### Advanced Usage with Configuration

```typescript
import { parseMermaidToExcalidraw, MermaidConfig } from "@excalidraw/mermaid-to-excalidraw";

const config: MermaidConfig = {
  themeVariables: {
    fontSize: "25px"  // Increase font size
  },
  flowchart: {
    curve: "basis"  // Use curved lines instead of straight
  },
  maxEdges: 1000,     // Maximum edges to render
  maxTextSize: 100000 // Maximum text size
};

const { elements, files } = await parseMermaidToExcalidraw(
  diagramDefinition,
  config
);
```

### Configuration Options

```typescript
interface MermaidConfig {
  /**
   * Whether to start the diagram automatically when the page loads.
   * @default false
   */
  startOnLoad?: boolean;

  /**
   * The flowchart curve style.
   * @default "linear"
   */
  flowchart?: {
    curve?: "linear" | "basis";
  };

  /**
   * Theme variables
   * @default { fontSize: "20px" }
   */
  themeVariables?: {
    fontSize?: string;
  };

  /**
   * Maximum number of edges to be rendered.
   * @default 1000
   */
  maxEdges?: number;

  /**
   * Maximum number of characters to be rendered.
   * @default 1000
   */
  maxTextSize?: number;
}
```

---

## Development Guide

### Prerequisites
- Node.js (v16+)
- Yarn package manager

### Setup

```bash
# Clone repository
git clone https://github.com/excalidraw/mermaid-to-excalidraw.git
cd mermaid-to-excalidraw

# Install dependencies
yarn install
```

### Development Workflow

#### 1. Start Development Server
```bash
yarn start
```
Opens playground at `http://localhost:3000` with hot reload.

#### 2. Build Library
```bash
yarn build
```
Compiles TypeScript to JavaScript in `dist/` folder.

#### 3. Run Tests
```bash
# Run all tests
yarn test

# Run tests in watch mode
yarn test:watch

# Run tests with coverage
yarn test:coverage
```

#### 4. Lint Code
```bash
yarn test:code
```
Runs ESLint with zero warnings policy.

#### 5. Build Playground
```bash
yarn build:playground
```

#### 6. Preview Playground Build
```bash
yarn preview
```

### Project Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `build` | `rimraf -rf ./dist && cross-env tsc -b src` | Build library |
| `test:code` | `eslint --max-warnings=0 --ext .js,.ts,.tsx .` | Lint code |
| `start` | `vite playground` | Start dev server |
| `build:playground` | `tsc --noEmit && vite build playground` | Build playground |
| `preview` | `yarn build:playground && vite preview` | Preview build |
| `test` | `vitest` | Run tests |
| `test:coverage` | `vitest --coverage` | Coverage report |
| `test:watch` | `vitest --watch` | Watch mode |

---

### Adding a New Diagram Type

To add support for a new Mermaid diagram type:

#### Step 1: Create Parser (`src/parser/newtype.ts`)
```typescript
export interface NewType {
  type: "newtype";
  // Define structure
}

export function parseMermaidNewTypeDiagram(
  diagram: any,
  svgContainer: HTMLDivElement
): NewType {
  // Parse SVG DOM
  // Extract elements
  return {
    type: "newtype",
    // ...parsed data
  };
}
```

#### Step 2: Update `src/parseMermaid.ts`
```typescript
import { NewType, parseMermaidNewTypeDiagram } from "./parser/newtype.js";

// Update return type
Promise<Flowchart | GraphImage | Sequence | Class | NewType>

// Add case in switch
case "newtype": {
  data = parseMermaidNewTypeDiagram(diagram, svgContainer);
  break;
}
```

#### Step 3: Create Converter (`src/converter/types/newtype.ts`)
```typescript
import { GraphConverter } from "../GraphConverter.js";
import { NewType } from "../../parser/newtype.js";

const convertNewTypeToExcalidraw = (
  graph: NewType,
  config: Required<ExcalidrawConfig>
): MermaidToExcalidrawResult => {
  // Convert to Excalidraw elements
  return {
    elements: [...],
    files: {}
  };
};

export const NewTypeConverter = new GraphConverter({
  converter: convertNewTypeToExcalidraw
});
```

#### Step 4: Update `src/graphToExcalidraw.ts`
```typescript
import { NewType } from "./parser/newtype.js";
import { NewTypeConverter } from "./converter/types/newtype.js";

// Update parameter type
graph: Flowchart | GraphImage | Sequence | Class | NewType

// Add case in switch
case "newtype": {
  return NewTypeConverter.convert(graph, options);
}
```

#### Step 5: Add Tests (`tests/newtype.test.ts`)
```typescript
import { describe, it, expect } from "vitest";
import { parseMermaidToExcalidraw } from "../src/index.js";

describe("NewType Diagram", () => {
  it("should convert basic newtype diagram", async () => {
    const definition = `newtype ...`;
    const { elements } = await parseMermaidToExcalidraw(definition);
    expect(elements).toBeDefined();
    // Add assertions
  });
});
```

---

## Testing

### Test Framework
- **Framework**: Vitest
- **DOM**: jsdom
- **Coverage**: @vitest/coverage-v8

### Test Structure

```
tests/
├── flowchart.test.ts     # Flowchart conversion tests
├── sequence.test.ts      # Sequence diagram tests
├── class.test.ts         # Class diagram tests
└── ...                   # Additional test files
```

### Writing Tests

```typescript
import { describe, it, expect } from "vitest";
import { parseMermaidToExcalidraw } from "../src/index.js";

describe("Flowchart Conversion", () => {
  it("should convert basic flowchart", async () => {
    const definition = `
      flowchart TD
        A --> B
    `;

    const { elements, files } = await parseMermaidToExcalidraw(definition);

    expect(elements).toBeDefined();
    expect(elements.length).toBeGreaterThan(0);
    expect(elements[0].type).toBe("rectangle");
  });

  it("should handle custom font size", async () => {
    const definition = `flowchart TD; A-->B`;
    const config = { themeVariables: { fontSize: "30px" } };

    const { elements } = await parseMermaidToExcalidraw(definition, config);

    // Font size is multiplied by 1.25 internally
    // Verify element properties
  });
});
```

### Running Tests

```bash
# Run all tests
yarn test

# Run specific test file
yarn test flowchart.test.ts

# Watch mode (re-runs on file changes)
yarn test:watch

# Coverage report
yarn test:coverage
```

---

## API Reference

### Main Export

#### `parseMermaidToExcalidraw`

```typescript
function parseMermaidToExcalidraw(
  definition: string,
  config?: MermaidConfig
): Promise<MermaidToExcalidrawResult>
```

**Parameters**:
- `definition` (string): Mermaid diagram definition text
- `config` (MermaidConfig, optional): Configuration options

**Returns**: Promise resolving to:
```typescript
interface MermaidToExcalidrawResult {
  elements: ExcalidrawElementSkeleton[];
  files?: BinaryFiles;
}
```

**Throws**:
- Error if diagram parsing fails
- Error if SVG element not found
- Error for invalid diagram syntax

---

### Types

#### `MermaidConfig`
```typescript
interface MermaidConfig {
  startOnLoad?: boolean;
  flowchart?: {
    curve?: "linear" | "basis";
  };
  themeVariables?: {
    fontSize?: string;
  };
  maxEdges?: number;
  maxTextSize?: number;
}
```

#### `ExcalidrawConfig`
```typescript
interface ExcalidrawConfig {
  fontSize?: number;
}
```

#### `Vertex`
```typescript
interface Vertex {
  id: string;
  type: VERTEX_TYPE;
  labelType: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  link?: string;
  containerStyle: { [key in CONTAINER_STYLE_PROPERTY]?: string };
  labelStyle: { [key in LABEL_STYLE_PROPERTY]?: string };
}
```

#### `GraphImage`
```typescript
interface GraphImage {
  type: "graphImage";
  mimeType: string;
  dataURL: string;
  width: number;
  height: number;
}
```

---

### Enums

#### `VERTEX_TYPE`
```typescript
enum VERTEX_TYPE {
  ROUND = "round",
  STADIUM = "stadium",
  DOUBLECIRCLE = "doublecircle",
  CIRCLE = "circle",
  DIAMOND = "diamond",
}
```

#### `CONTAINER_STYLE_PROPERTY`
```typescript
enum CONTAINER_STYLE_PROPERTY {
  FILL = "fill",
  STROKE = "stroke",
  STROKE_WIDTH = "stroke-width",
  STROKE_DASHARRAY = "stroke-dasharray",
}
```

#### `LABEL_STYLE_PROPERTY`
```typescript
enum LABEL_STYLE_PROPERTY {
  COLOR = "color",
}
```

---

## Directory Structure

```
mermaid-to-excalidraw/
├── .claude/                    # Claude Code configuration
│   └── commands/
│       └── BMad/              # BMAD-METHOD commands
├── .github/
│   ├── chatmodes/             # AI agent chat modes
│   └── workflows/             # GitHub Actions
├── .qwen/                     # Qwen AI configuration
├── docs/                      # Documentation
│   ├── dev-guide/            # Developer guides
│   ├── epics/                # Epic documentation
│   └── stories/              # User stories
├── images/                    # Project images
├── playground/                # Interactive playground app
│   ├── images/
│   ├── testcases/            # Test Mermaid diagrams
│   ├── vite.config.ts
│   └── tsconfig.json
├── script/                    # Build and utility scripts
├── src/                       # Source code
│   ├── converter/            # Graph to Excalidraw converters
│   │   ├── types/            # Type-specific converters
│   │   │   ├── class.ts      # Class diagram converter
│   │   │   ├── flowchart.ts  # Flowchart converter
│   │   │   ├── graphImage.ts # Image fallback converter
│   │   │   └── sequence.ts   # Sequence diagram converter
│   │   ├── helpers.ts        # Converter helpers
│   │   ├── transformToExcalidrawSkeleton.ts
│   │   └── GraphConverter.ts # Base converter class
│   ├── parser/               # Mermaid parsers
│   │   ├── class.ts          # Class diagram parser
│   │   ├── flowchart.ts      # Flowchart parser
│   │   └── sequence.ts       # Sequence parser
│   ├── constants.ts          # Constants and configs
│   ├── elementSkeleton.ts    # Element creation utilities
│   ├── graphToExcalidraw.ts  # Main converter router
│   ├── index.ts              # Main entry point
│   ├── interfaces.ts         # Data interfaces
│   ├── parseMermaid.ts       # Main parser
│   ├── types.ts              # TypeScript type utilities
│   └── utils.ts              # Utility functions
├── tests/                     # Test files
├── AGENTS.md                  # BMAD-METHOD agents config
├── CHANGELOG.md              # Version history
├── LICENSE                   # MIT License
├── README.md                 # Quick start guide
├── package.json              # NPM package config
├── tsconfig.json             # TypeScript config (root)
├── tsconfig.common.json      # Shared TypeScript config
├── vitest.config.ts          # Vitest test config
└── yarn.lock                 # Dependency lock file
```

### Key Directories Explained

**`src/`** - Core library source code (~1,500 lines)
- Entry point and main API
- Parser and converter modules
- Type definitions and utilities

**`src/parser/`** - Mermaid diagram parsers
- Extract structured data from Mermaid SVG output
- One parser per supported diagram type

**`src/converter/`** - Excalidraw converters
- Transform parsed data to Excalidraw elements
- Handle styling, positioning, relationships

**`playground/`** - Development playground
- Interactive testing environment
- Built with Vite + React
- Live diagram preview

**`tests/`** - Test suite
- Unit tests for converters and parsers
- Uses Vitest + jsdom

**`docs/`** - Project documentation
- User stories, epics, development guides

---

## Contributing

### Development Workflow

1. **Fork and Clone**
   ```bash
   git fork https://github.com/excalidraw/mermaid-to-excalidraw.git
   cd mermaid-to-excalidraw
   yarn install
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Write code
   - Add tests
   - Update documentation

4. **Test**
   ```bash
   yarn test
   yarn test:code
   ```

5. **Commit**
   ```bash
   git add .
   git commit -m "feat: add support for X"
   ```

6. **Push and PR**
   ```bash
   git push origin feature/your-feature-name
   # Create Pull Request on GitHub
   ```

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation only
- `style:` - Code style (formatting, no logic change)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance

### Code Style

- Follow ESLint configuration
- Use TypeScript strict mode
- Write meaningful comments
- Add JSDoc for public APIs

### Testing Requirements

- Add tests for new features
- Maintain or improve coverage
- Test edge cases
- Test error handling

---

## Dependencies

### Runtime Dependencies
- **mermaid** (10.9.4) - Mermaid diagram parser and renderer
- **@excalidraw/markdown-to-text** (0.1.2) - Markdown text utilities
- **nanoid** (4.0.2) - ID generation
- **react-split** (2.0.14) - Resizable split panes (playground)

### Development Dependencies
- **TypeScript** (5.2.2) - Type system
- **Vite** (5.2.8) - Build tool
- **Vitest** (1.6.0) - Test framework
- **ESLint** (8.42.0) - Linting
- **@excalidraw/excalidraw** (0.17.1) - Excalidraw types (dev only)

---

## Browser Compatibility

Requires modern browser with:
- ES Modules support
- SVG rendering
- DOM manipulation

**Tested Browsers**:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## Performance Considerations

### Font Size Multiplier
The library multiplies font size by 1.25 when passing to Mermaid to ensure correct rendering in Excalidraw.

**Example**:
```typescript
// User specifies 20px
config: { themeVariables: { fontSize: "20px" } }

// Internally becomes 25px for Mermaid
mermaidConfig: { themeVariables: { fontSize: "25px" } }

// Excalidraw elements get fontSize: 20
excalidrawElements: { fontSize: 20 }
```

### Limits
Default limits prevent performance issues:
- `maxEdges: 1000` - Maximum edges to render
- `maxTextSize: 1000` - Maximum characters

Increase cautiously for complex diagrams.

---

## Troubleshooting

### Common Issues

#### 1. "SVG element not found"
**Cause**: Mermaid failed to render diagram
**Solution**: Check diagram syntax, ensure valid Mermaid

#### 2. Elements positioned incorrectly
**Cause**: SVG parsing issues, browser differences
**Solution**: Test in playground, report with diagram definition

#### 3. Diagram appears as image
**Cause**: Diagram type not supported (fallback to SVG)
**Solution**: Use supported types (flowchart, sequence, class) or accept image output

#### 4. Font size too large/small
**Cause**: Font size multiplier mismatch
**Solution**: Adjust `themeVariables.fontSize`, remember 1.25x multiplier

---

## Related Projects

- **Excalidraw**: https://github.com/excalidraw/excalidraw
- **Mermaid**: https://github.com/mermaid-js/mermaid
- **BMAD-METHOD**: https://www.bmad.ai/

---

## License

MIT License - See [LICENSE](LICENSE) file

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

---

## Maintainers

- [@ad1992](https://github.com/ad1992) - Primary maintainer
- Excalidraw team

---

## Support

- **Issues**: https://github.com/excalidraw/mermaid-to-excalidraw/issues
- **Discussions**: https://github.com/excalidraw/mermaid-to-excalidraw/discussions
- **Playground**: https://mermaid-to-excalidraw.vercel.app

---

*Last Updated: 2025-10-21*
*Documentation Version: 1.0*
