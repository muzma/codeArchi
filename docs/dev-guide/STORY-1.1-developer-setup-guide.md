# Developer Setup Guide - Story 1.1 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.1: Architecture Diagram Parser and Converter**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd codeArchi

# Install dependencies
yarn install

# Start development playground
yarn start
```

### 2. Verify Setup

Open http://localhost:5173 in your browser to verify the playground is running.

## Project Structure

```
codeArchi/
├── src/                           # Source code
│   ├── parser/                    # Mermaid diagram parsers
│   │   ├── flowchart.ts          # Flowchart parser (existing)
│   │   ├── sequence.ts           # Sequence parser (existing)
│   │   ├── class.ts              # Class diagram parser (existing)
│   │   └── architecture.ts       # ← NEW: Architecture parser (to be created)
│   ├── converter/types/          # Excalidraw converters
│   │   ├── flowchart.ts          # Flowchart converter (existing)
│   │   ├── sequence.ts           # Sequence converter (existing)
│   │   ├── class.ts              # Class diagram converter (existing)
│   │   └── architecture.ts       # ← NEW: Architecture converter (to be created)
│   ├── __tests__/                # Test files
│   │   ├── parser/
│   │   └── converter/types/
│   ├── parseMermaid.ts           # Main entry point (to be modified)
│   └── ...                      # Other existing files
├── playground/                   # Development playground
│   ├── testcases/               # Test diagram definitions
│   │   └── architecture.ts      # ← NEW: Architecture test cases
│   └── ...
├── docs/                        # Documentation
└── package.json
```

## Development Workflow

### 1. Understanding the Existing Architecture

The project follows this pattern:
- **Parser**: Mermaid syntax → intermediate graph representation
- **Converter**: Graph representation → Excalidraw elements
- **Integration**: `parseMermaid()` routes to appropriate parser

**Key Files to Understand:**
- `src/parseMermaid.ts:68-84` - Diagram type routing logic
- `src/parser/flowchart.ts` - Example parser implementation
- `src/converter/types/flowchart.ts` - Example converter implementation

### 2. Setting up Development Environment

```bash
# Install dependencies (run from project root)
yarn install

# Start development server with hot reload
yarn start

# Run tests in watch mode
yarn test:watch

# Run linting
yarn test:code

# Build the project
yarn build
```

### 3. Development Tools Configuration

**Recommended VS Code Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- Vitest (for running tests)

## Story 1.1 Implementation Tasks

### Phase 1: Parser Implementation

Create `src/parser/architecture.ts`:

```typescript
// Based on pattern from src/parser/flowchart.ts
export interface Architecture {
  type: "architecture";
  services: Service[];
  edges: ArchitectureEdge[];
  groups: Group[];
}

export interface Service {
  id: string;
  type: "server" | "database" | "queue" | "etc";
  text: string;
  group?: string;
  position: Position;
  dimension: Dimension;
}

export interface ArchitectureEdge {
  id: string;
  start: string;
  end: string;
  direction: "R" | "L" | "T" | "B";
  text?: string;
  // ... other properties
}

export interface Group {
  id: string;
  text: string;
  services: string[];
  position: Position;
  dimension: Dimension;
}
```

### Phase 2: Converter Implementation

Create `src/converter/types/architecture.ts`:

```typescript
// Based on pattern from src/converter/types/flowchart.ts
// Convert Architecture interface to Excalidraw elements
```

### Phase 3: Integration

Modify `src/parseMermaid.ts`:

```typescript
// Add architecture import
import { Architecture, parseMermaidArchitectureDiagram } from "./parser/architecture.js";

// Add case in switch statement (around line 68)
case "architecture-beta": {
  data = parseMermaidArchitectureDiagram(diagram, svgContainer);
  break;
}
```

### Phase 4: Testing

Create test files:
- `src/__tests__/parser/architecture.test.ts`
- `src/__tests__/converter/types/architecture.test.ts`
- `playground/testcases/architecture.ts`

## Testing Strategy

### 1. Unit Tests

```bash
# Run all tests
yarn test

# Run tests in watch mode during development
yarn test:watch

# Run tests with coverage
yarn test:coverage
```

### 2. Manual Testing in Playground

1. Start playground: `yarn start`
2. Open browser to http://localhost:5173
3. Test with architecture diagram syntax:

```mermaid
architecture-beta
    service api(server)[API Gateway]
    service db(database)[PostgreSQL]
    api:R --> L:db
```

### 3. Test Cases to Implement

From Story 1.1, create these test cases in `playground/testcases/architecture.ts`:

- Simple Architecture (2 services, 1 edge)
- Grouped Services (services within groups)
- Complex Architecture (multiple groups, nested groups)

## Key Dependencies and APIs

### 1. Mermaid API Usage

```typescript
// Access mermaid parser data
mermaid.mermaidAPI.getDiagramFromText(definition)
mermaid.mermaidAPI.render(elementId, definition)

// Extract graph structure from parser
const parser = diagram.parser.yy;
// Access parser methods based on mermaid architecture implementation
```

### 2. Existing Utilities

Import from existing modules:
- `nanoid` - for generating unique IDs
- `src/utils.ts` - helper functions for positioning and text processing
- `src/interfaces.ts` - common type definitions

### 3. Excalidraw Element Types

Refer to existing converters for:
- Rectangle creation for services
- Arrow creation for edges
- Frame creation for groups

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. Testing Requirements

- Aim for 80%+ test coverage
- Test both happy path and edge cases
- Include integration tests for full conversion pipeline

### 3. Performance Considerations

- Handle large diagrams (50+ services) efficiently
- Avoid memory leaks during repeated conversions
- Target <2 second render time for complex diagrams

## Debugging Tips

### 1. Parser Debugging

```typescript
// Add console.log to inspect mermaid parser output
console.log("Diagram type:", diagram.type);
console.log("Parser data:", diagram.parser.yy);
```

### 2. Visual Debugging

- Use browser dev tools to inspect generated SVG elements
- Check DOM structure in playground for parsing results
- Verify Excalidraw JSON output in console

### 3. Common Issues

- **Missing elements**: Check SVG element selectors in parser
- **Positioning errors**: Verify coordinate calculations
- **Type mismatches**: Ensure interfaces match mermaid parser output

## Next Steps

1. **Study existing parsers**: Understand flowchart.ts parser implementation
2. **Research Mermaid architecture syntax**: https://mermaid.js.org/syntax/architecture.html
3. **Create development branch**: `git checkout -b feature/architecture-parser`
4. **Implement parser**: Start with basic service and edge parsing
5. **Add converter**: Transform parsed data to Excalidraw elements
6. **Write tests**: Create comprehensive test suite
7. **Integration**: Add routing logic in parseMermaid.ts

## Resources

- **Mermaid Architecture Documentation**: https://mermaid.js.org/syntax/architecture.html
- **Excalidraw API Documentation**: https://docs.excalidraw.com/
- **Existing Code Patterns**: Study flowchart parser/converter implementation
- **Story 1.1 Documentation**: `docs/stories/STORY-1.1-architecture-diagram.md`

## Support

For questions during development:
- Reference existing parser implementations
- Check Mermaid documentation for architecture syntax
- Review Story 1.1 acceptance criteria for requirements
- Use playground for manual testing and validation

---

**Remember**: This is the foundational story for architecture diagram support. Your implementation will set the pattern for future diagram types. Focus on clean, maintainable code that follows existing project patterns.