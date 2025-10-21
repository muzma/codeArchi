# Architecture Documentation

## System Architecture

This document provides detailed architectural insights into the @excalidraw/mermaid-to-excalidraw library.

## Table of Contents
1. [Architecture Principles](#architecture-principles)
2. [System Components](#system-components)
3. [Data Flow Architecture](#data-flow-architecture)
4. [Module Dependencies](#module-dependencies)
5. [Design Patterns](#design-patterns)
6. [Extension Points](#extension-points)

---

## Architecture Principles

### 1. Separation of Concerns
- **Parsing** is separate from **Conversion**
- Each diagram type has its own parser and converter
- Utilities are isolated from business logic

### 2. Single Responsibility
- Each module has one clear purpose
- Parsers only parse, converters only convert
- Entry point only orchestrates

### 3. Open/Closed Principle
- Open for extension (new diagram types)
- Closed for modification (core pipeline)

### 4. Dependency Inversion
- High-level modules don't depend on low-level details
- Both depend on abstractions (interfaces)

---

## System Components

### Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      PUBLIC API LAYER                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  parseMermaidToExcalidraw(definition, config)         │  │
│  │  - Main entry point (src/index.ts)                    │  │
│  └───────────────────────┬───────────────────────────────┘  │
└──────────────────────────┼──────────────────────────────────┘
                           │
┌──────────────────────────┼──────────────────────────────────┐
│                    ORCHESTRATION LAYER                      │
│  ┌────────────────────┐  │  ┌────────────────────────────┐  │
│  │  Font Size Config  │  │  │  Pipeline Coordination     │  │
│  │  - Multiplies by   │  ↓  │  - parseMermaid()         │  │
│  │    1.25            │     │  - graphToExcalidraw()    │  │
│  └────────────────────┘     └────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┼──────────────────────────────────┐
│                     PARSING LAYER                           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  parseMermaid (src/parseMermaid.ts)                    │ │
│  │  - Initialize Mermaid                                  │ │
│  │  - Render to SVG DOM                                   │ │
│  │  - Route by diagram type                               │ │
│  └─────────────┬──────────────────────────────────────────┘ │
│                │                                             │
│    ┌───────────┴───────────┬──────────────┬──────────────┐  │
│    │                       │              │              │  │
│  ┌─▼──────────────┐  ┌────▼─────┐  ┌────▼──────┐  ┌────▼┐ │
│  │ Flowchart      │  │ Sequence │  │ Class     │  │Image│ │
│  │ Parser         │  │ Parser   │  │ Parser    │  │Conv │ │
│  │ (flowchart.ts) │  │(sequence)│  │ (class.ts)│  │     │ │
│  └─┬──────────────┘  └────┬─────┘  └────┬──────┘  └────┬┘ │
└────┼─────────────────────┼──────────────┼──────────────┼───┘
     │                     │              │              │
     │ Flowchart          │ Sequence     │ Class        │ GraphImage
     │ Object             │ Object       │ Object       │ Object
     │                     │              │              │
┌────┼─────────────────────┼──────────────┼──────────────┼───┐
│    │              CONVERSION LAYER                      │   │
│  ┌─▼──────────────────────────────────────────────────┐ │   │
│  │  graphToExcalidraw (src/graphToExcalidraw.ts)      │ │   │
│  │  - Type detection                                   │ │   │
│  │  - Converter routing                                │ │   │
│  └─────────────┬────────────────────────────────────────┘   │
│                │                                             │
│    ┌───────────┴───────────┬──────────────┬──────────────┐  │
│    │                       │              │              │  │
│  ┌─▼────────────────┐ ┌───▼────────┐ ┌──▼─────────┐ ┌──▼┐ │
│  │ Flowchart        │ │ Sequence   │ │ Class      │ │Img │ │
│  │ Converter        │ │ Converter  │ │ Converter  │ │Conv│ │
│  │ (flowchart.ts)   │ │(sequence.ts│ │(class.ts)  │ │    │ │
│  └─┬────────────────┘ └───┬────────┘ └──┬─────────┘ └──┬─┘ │
└────┼─────────────────────┼───────────────┼──────────────┼───┘
     │                     │               │              │
     └─────────────────────┴───────────────┴──────────────┘
                           │
┌──────────────────────────┼──────────────────────────────────┐
│                  EXCALIDRAW OUTPUT LAYER                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  MermaidToExcalidrawResult                             │ │
│  │  {                                                     │ │
│  │    elements: ExcalidrawElementSkeleton[]              │ │
│  │    files?: BinaryFiles                                │ │
│  │  }                                                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Architecture

### High-Level Data Flow

```
User Input (String)
    │
    ├─ Mermaid Definition
    │   │
    │   └─ Configuration (optional)
    │       │
    │       ├─ Font size
    │       ├─ Curve style
    │       ├─ Max edges/text
    │       └─ Theme variables
    │
    ▼
┌──────────────────────┐
│ parseMermaidTo       │  Entry Point
│ Excalidraw()         │  (src/index.ts)
└──────┬───────────────┘
       │
       ├─ Adjust font size (×1.25)
       │
       ▼
┌──────────────────────┐
│ parseMermaid()       │  Parser Entry
└──────┬───────────────┘  (src/parseMermaid.ts)
       │
       ├─ Initialize Mermaid with config
       ├─ Call mermaid.getDiagramFromText()
       ├─ Render SVG to hidden DOM
       │
       ├─ Detect diagram.type
       │
       ├──► flowchart-v2 ──► parseMermaidFlowChartDiagram()
       │                      │
       │                      └─► Flowchart object
       │
       ├──► sequence ──────► parseMermaidSequenceDiagram()
       │                      │
       │                      └─► Sequence object
       │
       ├──► classDiagram ──► parseMermaidClassDiagram()
       │                      │
       │                      └─► Class object
       │
       └──► other ─────────► convertSvgToGraphImage()
                              │
                              └─► GraphImage object
       │
       ├─ Remove SVG from DOM
       │
       ▼
Parsed Graph Data
    │
    ├─ Flowchart | Sequence | Class | GraphImage
    │
    ▼
┌──────────────────────┐
│ graphToExcalidraw()  │  Converter Router
└──────┬───────────────┘  (src/graphToExcalidraw.ts)
       │
       ├─ Detect graph.type
       │
       ├──► flowchart ──► FlowchartToExcalidrawSkeletonConverter
       │                  │
       │                  ├─ Convert vertices to shapes
       │                  ├─ Convert edges to arrows
       │                  ├─ Apply styles
       │                  └─ Position elements
       │
       ├──► sequence ───► SequenceToExcalidrawSkeletonConvertor
       │                  │
       │                  ├─ Convert actors to rectangles
       │                  ├─ Convert messages to arrows
       │                  └─ Position lifelines
       │
       ├──► class ──────► classToExcalidrawSkeletonConvertor
       │                  │
       │                  ├─ Convert classes to rectangles
       │                  ├─ Convert relationships to arrows
       │                  └─ Group related classes
       │
       └──► graphImage ─► GraphImageConverter
                          │
                          └─ Create image element with dataURL
       │
       ▼
Excalidraw Elements
    │
    ├─ elements: ExcalidrawElementSkeleton[]
    ├─ files: BinaryFiles (if images)
    │
    ▼
Return to User
```

---

## Module Dependencies

### Dependency Graph

```
index.ts
  ├─► parseMermaid.ts
  │     ├─► mermaid (external)
  │     ├─► utils.ts
  │     ├─► constants.ts
  │     ├─► interfaces.ts
  │     ├─► parser/flowchart.ts
  │     ├─► parser/sequence.ts
  │     └─► parser/class.ts
  │
  └─► graphToExcalidraw.ts
        ├─► interfaces.ts
        ├─► parser/flowchart.ts
        ├─► parser/sequence.ts
        ├─► parser/class.ts
        ├─► converter/types/flowchart.ts
        │     ├─► converter/GraphConverter.ts
        │     ├─► converter/helpers.ts
        │     └─► converter/transformToExcalidrawSkeleton.ts
        │
        ├─► converter/types/sequence.ts
        │     └─► (same converter dependencies)
        │
        ├─► converter/types/class.ts
        │     └─► (same converter dependencies)
        │
        └─► converter/types/graphImage.ts
              └─► (same converter dependencies)
```

### Module Coupling Analysis

**Low Coupling** ✅
- Parsers are independent of converters
- Each diagram type is isolated
- Utilities are shared but don't depend on business logic

**High Cohesion** ✅
- Related functionality grouped together
- Each module has clear purpose
- Minimal cross-module dependencies

---

## Design Patterns

### 1. Strategy Pattern

**Location**: Converter selection in `graphToExcalidraw()`

**Intent**: Select algorithm at runtime based on input type

**Implementation**:
```typescript
// Strategy interface (implicit)
interface DiagramConverter {
  convert(graph: any, config: ExcalidrawConfig): MermaidToExcalidrawResult;
}

// Concrete strategies
- FlowchartToExcalidrawSkeletonConverter
- SequenceToExcalidrawSkeletonConvertor
- classToExcalidrawSkeletonConvertor
- GraphImageConverter

// Context (strategy selector)
export const graphToExcalidraw = (graph, options) => {
  switch (graph.type) {
    case "flowchart": return FlowchartConverter.convert(graph, options);
    case "sequence": return SequenceConverter.convert(graph, options);
    // ...
  }
};
```

**Benefits**:
- Easy to add new diagram types
- Algorithm selection decoupled from client code
- Each converter can be tested independently

---

### 2. Factory Pattern

**Location**: Parser selection in `parseMermaid()`

**Intent**: Create objects without specifying exact class

**Implementation**:
```typescript
// Factory method
export const parseMermaid = async (definition, config) => {
  const diagram = await mermaid.getDiagramFromText(definition);

  // Factory creates appropriate product based on type
  switch (diagram.type) {
    case "flowchart-v2":
      return parseMermaidFlowChartDiagram(diagram, svgContainer);
    case "sequence":
      return parseMermaidSequenceDiagram(diagram, svgContainer);
    // ...
  }
};
```

**Benefits**:
- Centralized object creation
- Type-safe returns
- Easy to extend with new parsers

---

### 3. Adapter Pattern

**Location**: SVG to GraphImage conversion

**Intent**: Convert incompatible interfaces

**Implementation**:
```typescript
// Target interface: MermaidToExcalidrawResult
// Adaptee: SVG element
// Adapter: convertSvgToGraphImage()

const convertSvgToGraphImage = (svgContainer: HTMLDivElement) => {
  const svgEl = svgContainer.querySelector("svg");
  const dataURL = `data:image/svg+xml;base64,${base64}`;

  // Adapt SVG to GraphImage format
  return {
    type: "graphImage",
    mimeType: "image/svg+xml",
    dataURL,
    width,
    height
  };
};
```

**Benefits**:
- Unsupported diagrams work via image fallback
- Consistent interface for all diagram types

---

### 4. Pipeline Pattern

**Location**: Overall architecture

**Intent**: Process data through series of stages

**Implementation**:
```typescript
Input (string)
  ↓
[Parse Stage]     → parseMermaid()
  ↓
Graph Data
  ↓
[Convert Stage]   → graphToExcalidraw()
  ↓
Excalidraw Elements
  ↓
Output
```

**Benefits**:
- Clear data flow
- Easy to debug (inspect at each stage)
- Composable operations

---

### 5. Template Method Pattern

**Location**: `GraphConverter` base class

**Intent**: Define skeleton of algorithm, let subclasses override steps

**Implementation**:
```typescript
export class GraphConverter<T> {
  private converter;

  constructor({ converter }) {
    this.converter = converter;
  }

  // Template method
  convert = (graph: T, config: ExcalidrawConfig) => {
    // Common preprocessing
    const fullConfig = {
      ...config,
      fontSize: config.fontSize || DEFAULT_FONT_SIZE
    };

    // Delegate to specific converter
    return this.converter(graph, fullConfig);
  };
}
```

**Benefits**:
- Shared configuration logic
- Consistent converter interface
- Extensible per diagram type

---

## Extension Points

### Adding New Diagram Type

**Extension Point 1: Parser**
```typescript
// File: src/parser/newtype.ts
export interface NewType {
  type: "newtype";
  // Custom structure
}

export function parseMermaidNewTypeDiagram(
  diagram: any,
  svgContainer: HTMLDivElement
): NewType {
  // Implementation
}
```

**Extension Point 2: Parser Router**
```typescript
// File: src/parseMermaid.ts
switch (diagram.type) {
  case "newtype": {
    data = parseMermaidNewTypeDiagram(diagram, svgContainer);
    break;
  }
}
```

**Extension Point 3: Converter**
```typescript
// File: src/converter/types/newtype.ts
const convertNewTypeToExcalidraw = (graph, config) => {
  // Convert to Excalidraw elements
};

export const NewTypeConverter = new GraphConverter({
  converter: convertNewTypeToExcalidraw
});
```

**Extension Point 4: Converter Router**
```typescript
// File: src/graphToExcalidraw.ts
switch (graph.type) {
  case "newtype": {
    return NewTypeConverter.convert(graph, options);
  }
}
```

---

### Adding New Configuration Options

**Extension Point: MermaidConfig**
```typescript
// File: src/index.ts
export interface MermaidConfig {
  // Existing options
  flowchart?: { curve?: "linear" | "basis" };

  // Add new option
  newFeature?: {
    option1?: string;
    option2?: number;
  };
}
```

Pass through to Mermaid:
```typescript
const parsedMermaidData = await parseMermaid(definition, {
  ...mermaidConfig,
  newFeature: mermaidConfig.newFeature
});
```

---

### Adding New Element Types

**Extension Point: Element Creation**
```typescript
// File: src/elementSkeleton.ts or converter helpers
export const createNewElement = (config) => {
  return {
    type: "newType",
    // Excalidraw element properties
  };
};
```

Use in converter:
```typescript
const element = createNewElement({
  x, y, width, height, ...
});
```

---

## Component Interactions

### Sequence Diagram: Processing a Flowchart

```
┌──────┐                ┌─────────────┐              ┌────────────┐
│Client│                │   index.ts  │              │parseMermaid│
└──┬───┘                └──────┬──────┘              └─────┬──────┘
   │                           │                           │
   │ parseMermaidToExcalidraw()│                           │
   │──────────────────────────>│                           │
   │                           │                           │
   │                           │ parseMermaid(def, config) │
   │                           │──────────────────────────>│
   │                           │                           │
   │                           │                           │──┐
   │                           │                           │  │ Initialize Mermaid
   │                           │                           │<─┘
   │                           │                           │
   │                           │                           │──┐
   │                           │                           │  │ Render SVG to DOM
   │                           │                           │<─┘
   │                           │                           │
   │                           │                           │ parseMermaidFlowChartDiagram()
   │                           │                           │──────────┐
   │                           │                           │          │
   │                           │                           │<─────────┘
   │                           │                           │
   │                           │  Flowchart object         │
   │                           │<──────────────────────────│
   │                           │                           │
   │   graphToExcalidraw()     │                           │
   │──────────────────────────>│                           │
   │                           │                           │
   │                           │ FlowchartConverter.convert()
   │                           │──────────────────┐        │
   │                           │                  │        │
   │                           │<─────────────────┘        │
   │                           │                           │
   │  { elements, files }      │                           │
   │<──────────────────────────│                           │
   │                           │                           │
```

---

## Performance Considerations

### DOM Manipulation
- SVG rendered to hidden DOM (`opacity: 0, z-index: -1`)
- Removed immediately after parsing
- Minimal DOM footprint

### Memory Management
- No persistent global state
- SVG container cleaned up
- Mermaid reinitialized per call (isolated)

### Optimization Opportunities
1. **Caching**: Cache parsed results for identical inputs
2. **Lazy Loading**: Load parsers/converters on demand
3. **Web Workers**: Offload parsing to background thread
4. **Streaming**: Process large diagrams incrementally

---

## Error Handling Architecture

### Error Propagation

```
User Input
    │
    ├─ Invalid Mermaid syntax
    │   └─► mermaid.getDiagramFromText() throws
    │       └─► parseMermaid() propagates
    │           └─► parseMermaidToExcalidraw() propagates
    │               └─► Client catches
    │
    ├─ SVG element not found
    │   └─► parseMermaid() throws Error
    │       └─► Propagates to client
    │
    └─ Unknown graph type
        └─► graphToExcalidraw() throws Error
            └─► Propagates to client
```

### Error Types
1. **Parse Errors**: Invalid Mermaid syntax
2. **Render Errors**: SVG generation failures
3. **Type Errors**: Unknown diagram types
4. **Configuration Errors**: Invalid config values

### Handling Strategy
- **Let it crash**: Errors propagate to client
- **Client responsibility**: Wrap in try/catch
- **Informative messages**: Clear error descriptions

---

## Testing Architecture

### Test Structure

```
tests/
  ├─ flowchart.test.ts     # Flowchart-specific tests
  ├─ sequence.test.ts      # Sequence diagram tests
  ├─ class.test.ts         # Class diagram tests
  └─ integration.test.ts   # End-to-end tests
```

### Testing Pyramid

```
        ┌────────────┐
        │ E2E Tests  │  Integration tests (few)
        │            │  - Full pipeline
        └────────────┘  - Real diagrams
      ┌──────────────────┐
      │  Integration     │  Component tests (some)
      │  Tests           │  - Parser + Converter
      └──────────────────┘  - Type combinations
    ┌──────────────────────────┐
    │   Unit Tests             │  Unit tests (many)
    │                          │  - Individual parsers
    │                          │  - Individual converters
    │                          │  - Utilities
    └──────────────────────────┘
```

### Test Coverage Goals
- **Unit**: 80%+ coverage
- **Integration**: Key scenarios
- **E2E**: Supported diagram types

---

## Security Considerations

### Input Validation
- Mermaid handles syntax validation
- Max text size prevents DoS
- Max edges prevents performance issues

### DOM Handling
- SVG rendered in isolated container
- Removed from DOM after parsing
- No XSS risk (server-side rendering safe)

### Dependencies
- Minimal external dependencies
- Regular security updates
- Locked versions (yarn.lock)

---

## Future Architecture Enhancements

### Potential Improvements

1. **Plugin System**
   - Allow third-party diagram types
   - Custom converters via plugins
   - Hook-based extensions

2. **Configuration Presets**
   - Named presets (e.g., "compact", "spacious")
   - Theme support
   - Style templates

3. **Streaming API**
   - Process large diagrams incrementally
   - Reduce memory footprint
   - Improve responsiveness

4. **Web Worker Support**
   - Offload parsing to background
   - Non-blocking UI
   - Better performance

5. **TypeScript Strict Mode**
   - Enable all strict checks
   - Improve type safety
   - Better IDE support

---

*Last Updated: 2025-10-21*
