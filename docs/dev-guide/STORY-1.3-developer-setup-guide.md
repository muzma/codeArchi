# Developer Setup Guide - Story 1.3 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.3: Entity Relationship Diagram (ERD) Parser and Converter**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Completed**: Story 1.1 (Architecture Diagram), Story 1.2 (GitGraph) - establishes implementation patterns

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
│   │   ├── architecture.ts       # Architecture parser (from Story 1.1)
│   │   ├── gitgraph.ts           # GitGraph parser (from Story 1.2)
│   │   └── erd.ts                # ← NEW: ERD parser (to be created)
│   ├── converter/types/          # Excalidraw converters
│   │   ├── flowchart.ts          # Flowchart converter (existing)
│   │   ├── sequence.ts           # Sequence converter (existing)
│   │   ├── class.ts              # Class diagram converter (existing)
│   │   ├── architecture.ts       # Architecture converter (from Story 1.1)
│   │   ├── gitgraph.ts           # GitGraph converter (from Story 1.2)
│   │   └── erd.ts                # ← NEW: ERD converter (to be created)
│   ├── utils/                    # Utility functions
│   │   ├── erd-layout.ts         # ← NEW: Layout algorithms for ERDs
│   │   ├── erd-styles.ts         # ← NEW: Visual styling utilities
│   │   └── erd-cardinality.ts    # ← NEW: Cardinality rendering helpers
│   ├── __tests__/                # Test files
│   │   ├── parser/
│   │   │   └── erd.test.ts       # ← NEW: ERD parser tests
│   │   ├── converter/types/
│   │   │   └── erd.test.ts       # ← NEW: ERD converter tests
│   │   └── integration/
│   │       └── erd-integration.test.ts # ← NEW: Integration tests
│   ├── parseMermaid.ts           # Main entry point (to be modified)
│   └── ...                      # Other existing files
├── playground/                   # Development playground
│   ├── testcases/               # Test diagram definitions
│   │   ├── architecture.ts      # From Story 1.1
│   │   ├── gitgraph.ts          # From Story 1.2
│   │   └── erd.ts               # ← NEW: ERD test cases
│   └── ...
├── docs/                        # Documentation
│   └── dev-guide/               # Developer guides
│       ├── STORY-1.1-developer-setup-guide.md
│       ├── STORY-1.2-developer-setup-guide.md
│       └── STORY-1.3-developer-setup-guide.md
└── package.json
```

## Development Workflow

### 1. Understanding ERD Implementation Complexity

ERD diagrams are unique due to:
- **Rich Attribute System**: Each entity has detailed attributes with types and constraints
- **Complex Relationships**: Various cardinality types and relationship notations
- **Visual Notation Standards**: Industry-standard ERD notation (crow's foot, Chen's notation, etc.)
- **Layout Challenges**: Entity positioning to minimize relationship line crossings

**Key Files to Study:**
- `src/parser/gitgraph.ts` - Recent complex parser implementation
- `src/converter/types/gitgraph.ts` - Recent complex converter pattern
- `src/parseMermaid.ts:68-88` - Diagram type routing (add new case)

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
- Database Designer extensions (for ERD context)

## Story 1.3 Implementation Tasks

### Phase 1: ERD Parser Implementation

Create `src/parser/erd.ts`:

```typescript
// Based on pattern from src/parser/gitgraph.ts
export interface ERD {
  type: "erd";
  entities: Map<string, ERDEntity>;
  relationships: ERDRelationship[];
}

export interface ERDEntity {
  id: string;
  name: string;
  attributes: ERDAttribute[];
  position?: { x: number; y: number };
  size?: { width: number; height: number };
}

export interface ERDAttribute {
  id: string;
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isRequired: boolean;
  isUnique: boolean;
  defaultValue?: string;
}

export interface ERDRelationship {
  id: string;
  fromEntity: string;
  toEntity: string;
  fromCardinality: CardinalityType;
  toCardinality: CardinalityType;
  label?: string;
  isWeak?: boolean;
  isIdentifying?: boolean;
}

export type CardinalityType = '1' | 'N' | '0..1' | '0..N' | '1..N' | 'M';
```

### Phase 2: Cardinality Rendering System

Create `src/utils/erd-cardinality.ts`:

```typescript
export function createCardinalityNotation(cardinality: CardinalityType): string | null {
  switch (cardinality) {
    case '1': return 'arrow';
    case 'N': return 'dots';
    case '0..1': return 'circle';
    case '0..N': return 'bar';
    case '1..N': return 'diamond';
    default: return 'arrow';
  }
}

export function renderCrowFootNotation(cardinality: CardinalityType): string {
  // Implement crow's foot notation for ERDs
  // One: straight line
  // Many: three-pronged fork
  // Zero: circle
  // One or Many: line with crow's foot
  // Zero or One: line with circle
}
```

### Phase 3: ERD Layout Algorithm

Create `src/utils/erd-layout.ts`:

```typescript
export function generateERDLayout(
  entities: Map<string, ERDEntity>,
  relationships: ERDRelationship[]
): ERDLayout {
  // Implement intelligent layout algorithm:
  // - Minimize relationship line crossings
  // - Proper entity spacing (100-150px)
  // - Optimize for relationship visibility
  // - Handle recursive relationships
  // - Position associative entities correctly
}
```

### Phase 4: ERD Converter Implementation

Create `src/converter/types/erd.ts`:

```typescript
export function convertERDToExcalidraw(
  parsed: ERD
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert entities to rectangles with attributes
  const entityElements = convertEntitiesToElements(parsed.entities);
  elements.push(...entityElements);

  // Convert relationships to arrows with cardinality notation
  const relationshipElements = convertRelationshipsToElements(
    parsed.relationships,
    parsed.entities
  );
  elements.push(...relationshipElements);

  return { elements };
}
```

### Phase 5: Integration

Modify `src/parseMermaid.ts`:

```typescript
// Add ERD import
import { ERD, parseMermaidERDDiagram } from "./parser/erd.js";

// Add case in switch statement (around line 68)
case "erDiagram": {
  data = parseMermaidERDDiagram(diagram, svgContainer);
  break;
}
```

### Phase 6: Testing

Create test files:
- `src/__tests__/parser/erd.test.ts`
- `src/__tests__/converter/types/erd.test.ts`
- `src/__tests__/integration/erd-integration.test.ts`
- `playground/testcases/erd.ts`

## ERD-Specific Implementation Details

### 1. Mermaid ERD Syntax Support

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER {
        int id PK
        string name
        string email
        datetime created_at
    }
    ORDER {
        int id PK
        int user_id FK
        decimal total
        date order_date
    }
```

**Supported Features to Implement:**
- Entity declarations with attribute lists
- Attribute types and constraints
- Primary key (PK) and foreign key (FK) notation
- Relationship cardinality and labels
- Composite primary keys
- Weak entities and relationships

### 2. Visual Styling Requirements

- **Entity Boxes**: White background, black border
- **Primary Keys**: Bold text, red color, key emoji (🔑)
- **Foreign Keys**: Italic text, blue color, link emoji (🔗)
- **Required Fields**: Asterisk (*) prefix
- **Relationship Lines**: Solid for mandatory, dashed for optional
- **Cardinality Notation**: Crow's foot or arrow notation

### 3. Cardinality Implementation Strategy

```typescript
const CARDINALITY_PATTERNS = {
  // Crow's foot notation
  '||': { start: 'one', end: 'one' },           // one-to-one
  '|o': { start: 'one', end: 'zero' },          // one-to-zero
  'o{': { start: 'zero', end: 'many' },         // zero-to-many
  '||': { start: 'one', end: 'one' },           // one-to-one
  '}o': { start: 'many', end: 'zero' },         // many-to-zero
  '}|': { start: 'many', end: 'one' },          // many-to-one
};
```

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

**Test Coverage Requirements:**
- Parser: 80%+ coverage
- Converter: 80%+ coverage
- Cardinality rendering: 90%+ coverage
- Layout algorithm: 85%+ coverage

### 2. Manual Testing in Playground

Test with various ERD patterns:

1. **Simple User-Order Schema**:
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER {
        int id PK
        string name
        string email
    }
    ORDER {
        int id PK
        int user_id FK
        decimal total
    }
```

2. **Complex E-commerce Schema**:
```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "ordered in"
    // ... more entities
```

### 3. Performance Testing

- **Small schemas** (2-3 entities): <1 second
- **Medium schemas** (5-10 entities): <3 seconds
- **Large schemas** (15+ entities): <5 seconds
- **Memory leak detection**: Repeated conversions

## Key Dependencies and APIs

### 1. Mermaid ERD API

```typescript
// Access mermaid parser data
mermaid.mermaidAPI.getDiagramFromText(definition)
mermaid.mermaidAPI.render(elementId, definition)

// Extract ERD structure from parser
const parser = diagram.parser.yy;
// ERD-specific parser methods
```

### 2. Existing Utilities

Import from existing modules:
- `nanoid` - for generating unique IDs
- `src/utils.ts` - helper functions for positioning and text processing
- `src/interfaces.ts` - common type definitions
- Patterns from `src/parser/gitgraph.ts`

### 3. New Utility Modules

Create specific utilities for ERDs:
- `src/utils/erd-layout.ts` - layout algorithms
- `src/utils/erd-styles.ts` - visual styling helpers
- `src/utils/erd-cardinality.ts` - cardinality rendering

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. ERD-Specific Considerations

- **Attribute Formatting**: Consistent attribute text formatting
- **Cardinality Standards**: Follow industry-standard ERD notation
- **Layout Quality**: Minimize line crossings and overlaps
- **Text Readability**: Ensure attributes and relationships remain readable

### 3. Testing Requirements

- Test various relationship types and cardinalities
- Include recursive and ternary relationships
- Performance testing with large enterprise schemas
- Visual regression testing for layout consistency
- Test attribute types and constraints thoroughly

## Debugging Tips

### 1. Parser Debugging

```typescript
// Add console.log to inspect mermaid parser output
console.log("ERD parser data:", diagram.parser.yy);
console.log("Entities extracted:", entities);
console.log("Relationships parsed:", relationships);
```

### 2. Layout Debugging

```typescript
// Visualize layout calculations
console.log("Entity positions:", entityPositions);
console.log("Relationship crossings:", lineCrossings);
console.log("Diagram dimensions:", { width, height });
```

### 3. Common Issues

- **Attribute Parsing**: Complex attribute syntax with modifiers
- **Cardinality Conflicts**: Ensure notation consistency
- **Entity Overlapping**: Check layout algorithm calculations
- **Text Wrapping**: Handle long attribute names and types
- **Performance**: Optimize for large schemas

## Next Steps

1. **Study ERD notation**: Understand crow's foot and Chen's notation
2. **Research Mermaid ERD**: https://mermaid.js.org/syntax/entityRelationshipDiagram.html
3. **Create development branch**: `git checkout -b feature/erd-parser`
4. **Implement parser**: Start with basic entity and attribute parsing
5. **Develop cardinality system**: Focus on accurate notation rendering
6. **Create layout algorithm**: Minimize line crossings and optimize readability
7. **Add converter**: Transform parsed data to Excalidraw elements
8. **Write comprehensive tests**: Cover various ERD patterns and edge cases
9. **Integration**: Add routing logic in parseMermaid.ts
10. **Performance optimization**: Handle large enterprise schemas efficiently

## Resources

- **Mermaid ERD Documentation**: https://mermaid.js.org/syntax/entityRelationshipDiagram.html
- **ERD Notation Standards**: Crow's foot notation, Chen's notation
- **Database Design Patterns**: Common ERD modeling patterns
- **Excalidraw API Documentation**: https://docs.excalidraw.com/
- **Story 1.1 & 1.2 Implementation**: Reference previous implementations
- **Story 1.3 Documentation**: `docs/stories/STORY-1.3-entity-relationship-diagram.md`

## Support

For questions during development:
- Reference Stories 1.1 and 1.2 implementation patterns
- Check Mermaid documentation for ERD syntax
- Review Story 1.3 acceptance criteria for requirements
- Use playground for manual testing and validation
- Study database design resources for ERD notation standards

---

**Remember**: ERD diagrams require careful attention to industry-standard notation and layout algorithms. Focus on creating clear, accurate representations of database schemas that database designers and data architects can rely on for documentation and communication purposes.