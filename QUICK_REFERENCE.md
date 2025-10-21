# Quick Reference Guide

**@excalidraw/mermaid-to-excalidraw** - Developer Cheat Sheet

---

## Installation

```bash
npm install @excalidraw/mermaid-to-excalidraw
# or
yarn add @excalidraw/mermaid-to-excalidraw
```

---

## Basic Usage

```typescript
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

const { elements, files } = await parseMermaidToExcalidraw(
  "flowchart TD\n  A-->B"
);
```

---

## Configuration

```typescript
const config = {
  themeVariables: { fontSize: "25px" },
  flowchart: { curve: "basis" },
  maxEdges: 1000,
  maxTextSize: 100000
};

const result = await parseMermaidToExcalidraw(definition, config);
```

---

## Supported Diagrams

| Type | Status | Example |
|------|--------|---------|
| Flowchart | ✅ Full | `flowchart TD; A-->B` |
| Sequence | ✅ Full | `sequenceDiagram; A->>B: Hi` |
| Class | ✅ Full | `classDiagram; A <\|-- B` |
| Others | 📷 Image | Any other Mermaid type |

---

## Key Files

| File | Purpose | Location |
|------|---------|----------|
| Main API | Entry point | `src/index.ts` |
| Parser | Mermaid → Graph | `src/parseMermaid.ts` |
| Converter | Graph → Excalidraw | `src/graphToExcalidraw.ts` |
| Flowchart Parser | Parse flowcharts | `src/parser/flowchart.ts` |
| Flowchart Converter | Convert flowcharts | `src/converter/types/flowchart.ts` |

---

## Common Commands

```bash
# Development
yarn start              # Start playground
yarn build              # Build library
yarn test               # Run tests
yarn test:watch         # Watch mode
yarn test:coverage      # Coverage report
yarn test:code          # Lint

# Playground
yarn build:playground   # Build playground
yarn preview            # Preview build
```

---

## Code Structure

```
src/
├── index.ts                    # 📍 Main API
├── parseMermaid.ts             # 🔍 Parser entry
├── graphToExcalidraw.ts        # 🔄 Converter entry
├── parser/                     # 🔍 Diagram parsers
│   ├── flowchart.ts
│   ├── sequence.ts
│   └── class.ts
└── converter/types/            # 🔄 Element converters
    ├── flowchart.ts
    ├── sequence.ts
    ├── class.ts
    └── graphImage.ts
```

---

## Data Flow

```
Text → Parse → Graph Object → Convert → Excalidraw Elements
```

---

## Adding New Diagram Type

### 1. Create Parser (`src/parser/newtype.ts`)
```typescript
export interface NewType {
  type: "newtype";
  // ...fields
}

export function parseMermaidNewTypeDiagram(
  diagram: any,
  svgContainer: HTMLDivElement
): NewType {
  // Parse SVG
  return { type: "newtype", /* ... */ };
}
```

### 2. Update Parser Router (`src/parseMermaid.ts`)
```typescript
case "newtype": {
  data = parseMermaidNewTypeDiagram(diagram, svgContainer);
  break;
}
```

### 3. Create Converter (`src/converter/types/newtype.ts`)
```typescript
const convertNewType = (graph, config) => {
  return { elements: [...], files: {} };
};

export const NewTypeConverter = new GraphConverter({
  converter: convertNewType
});
```

### 4. Update Converter Router (`src/graphToExcalidraw.ts`)
```typescript
case "newtype": {
  return NewTypeConverter.convert(graph, options);
}
```

### 5. Add Tests (`tests/newtype.test.ts`)
```typescript
describe("NewType", () => {
  it("should convert", async () => {
    const { elements } = await parseMermaidToExcalidraw(definition);
    expect(elements).toBeDefined();
  });
});
```

---

## Key Interfaces

### MermaidConfig
```typescript
interface MermaidConfig {
  startOnLoad?: boolean;
  flowchart?: { curve?: "linear" | "basis" };
  themeVariables?: { fontSize?: string };
  maxEdges?: number;      // default: 1000
  maxTextSize?: number;   // default: 1000
}
```

### MermaidToExcalidrawResult
```typescript
interface MermaidToExcalidrawResult {
  elements: ExcalidrawElementSkeleton[];
  files?: BinaryFiles;
}
```

### Vertex
```typescript
interface Vertex {
  id: string;
  type: VERTEX_TYPE;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  link?: string;
  containerStyle: { ... };
  labelStyle: { ... };
}
```

---

## Important Constants

```typescript
// src/constants.ts
export const DEFAULT_FONT_SIZE = 20;

export const MERMAID_CONFIG = {
  startOnLoad: false,
  maxTextSize: 1000,
  maxEdges: 1000,
  // ...
};
```

---

## Font Size Handling

**User specifies**: `fontSize: "20px"`
**Internally to Mermaid**: `fontSize: "25px"` (×1.25)
**Excalidraw elements**: `fontSize: 20`

Reason: Ensures correct rendering in Excalidraw

---

## Error Handling

```typescript
try {
  const result = await parseMermaidToExcalidraw(definition);
} catch (error) {
  // Handle errors:
  // - Invalid Mermaid syntax
  // - SVG element not found
  // - Unknown graph type
}
```

---

## Testing Patterns

### Basic Test
```typescript
it("converts flowchart", async () => {
  const { elements } = await parseMermaidToExcalidraw("flowchart TD; A-->B");
  expect(elements.length).toBeGreaterThan(0);
});
```

### Test with Config
```typescript
it("handles custom config", async () => {
  const config = { themeVariables: { fontSize: "30px" } };
  const { elements } = await parseMermaidToExcalidraw(definition, config);
  // Verify font size applied
});
```

### Test Edge Cases
```typescript
it("handles empty flowchart", async () => {
  const { elements } = await parseMermaidToExcalidraw("flowchart TD");
  expect(elements).toBeDefined();
});
```

---

## Debugging Tips

### 1. Inspect Parsed Graph
```typescript
const graph = await parseMermaid(definition, config);
console.log("Parsed graph:", graph);
```

### 2. Check SVG Output
```typescript
// In parseMermaid.ts, before svgContainer.remove()
console.log(svgContainer.innerHTML);
```

### 3. Verify Excalidraw Elements
```typescript
const result = await parseMermaidToExcalidraw(definition);
console.log("Elements:", result.elements);
console.log("Files:", result.files);
```

### 4. Use Playground
- Start with `yarn start`
- Test diagrams interactively
- Inspect browser console

---

## Common Issues & Solutions

### Issue: "SVG element not found"
**Cause**: Mermaid failed to render
**Solution**: Validate Mermaid syntax

### Issue: Elements positioned incorrectly
**Cause**: SVG parsing issue
**Solution**: Check SVG structure, verify parser logic

### Issue: Font size too large/small
**Cause**: Font size multiplier
**Solution**: Adjust `themeVariables.fontSize`, remember ×1.25

### Issue: Diagram appears as image
**Cause**: Diagram type not supported
**Solution**: Add parser/converter or accept image output

---

## Performance Limits

```typescript
// Default limits
maxEdges: 1000        // Max edges to render
maxTextSize: 1000     // Max characters

// Increase for complex diagrams (with caution)
const config = {
  maxEdges: 5000,
  maxTextSize: 50000
};
```

---

## TypeScript Types

### Import Types
```typescript
import type {
  MermaidConfig,
  ExcalidrawConfig,
  MermaidToExcalidrawResult
} from "@excalidraw/mermaid-to-excalidraw";
```

### Excalidraw Element Types
```typescript
import type { ExcalidrawElement } from "./types.js";
import type { ExcalidrawVertexElement } from "./types.js";
```

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires: ES Modules, SVG rendering, DOM manipulation

---

## Dependencies

### Runtime
- `mermaid@10.9.4` - Diagram rendering
- `@excalidraw/markdown-to-text@0.1.2` - Text utils
- `nanoid@4.0.2` - ID generation

### Dev
- `typescript@5.2.2` - Type system
- `vite@5.2.8` - Build tool
- `vitest@1.6.0` - Testing

---

## Resources

- **Playground**: https://mermaid-to-excalidraw.vercel.app
- **GitHub**: https://github.com/excalidraw/mermaid-to-excalidraw
- **Docs**: https://docs.excalidraw.com/docs/@excalidraw/mermaid-to-excalidraw
- **Mermaid Docs**: https://mermaid.js.org/
- **Excalidraw**: https://excalidraw.com/

---

## Version History

- **v1.1.0** (2024-07-10): Added config params, ClassDef styling
- **v1.0.0** (2024-05-20): Class diagrams, links, tests, Vite playground
- **v0.3.0** (2023-12-10): Sequence creation/destruction
- **v0.2.0** (2023-12-06): Class & Sequence diagrams
- **v0.1.0** (2023-09-13): First release, flowchart support

---

## Commit Convention

```
feat: Add new feature
fix: Bug fix
docs: Documentation only
style: Code formatting
refactor: Code refactoring
test: Add tests
chore: Maintenance
```

---

## License

MIT License - See LICENSE file

---

## Quick Links

| Link | URL |
|------|-----|
| Issues | https://github.com/excalidraw/mermaid-to-excalidraw/issues |
| Discussions | https://github.com/excalidraw/mermaid-to-excalidraw/discussions |
| NPM | https://www.npmjs.com/package/@excalidraw/mermaid-to-excalidraw |
| Playground | https://mermaid-to-excalidraw.vercel.app |

---

*Last Updated: 2025-10-21*
