# Developer Setup Guide - Story 1.4 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.4: ZenUML Diagram Parser and Converter**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Completed**: Stories 1.1, 1.2, 1.3 - establishes implementation patterns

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
│   │   ├── erd.ts                # ERD parser (from Story 1.3)
│   │   └── zenuml.ts             # ← NEW: ZenUML parser (to be created)
│   ├── converter/types/          # Excalidraw converters
│   │   ├── flowchart.ts          # Flowchart converter (existing)
│   │   ├── sequence.ts           # Sequence converter (existing)
│   │   ├── class.ts              # Class diagram converter (existing)
│   │   ├── architecture.ts       # Architecture converter (from Story 1.1)
│   │   ├── gitgraph.ts           # GitGraph converter (from Story 1.2)
│   │   ├── erd.ts                # ERD converter (from Story 1.3)
│   │   └── zenuml.ts             # ← NEW: ZenUML converter (to be created)
│   ├── utils/                    # Utility functions
│   │   ├── zenuml-layout.ts      # ← NEW: Layout algorithms for ZenUML
│   │   ├── zenuml-styles.ts      # ← NEW: Visual styling utilities
│   │   └── zenuml-control-structures.ts # ← NEW: Frame rendering
│   ├── __tests__/                # Test files
│   │   ├── parser/
│   │   │   └── zenuml.test.ts    # ← NEW: ZenUML parser tests
│   │   ├── converter/types/
│   │   │   └── zenuml.test.ts    # ← NEW: ZenUML converter tests
│   │   └── integration/
│   │       └── zenuml-integration.test.ts # ← NEW: Integration tests
│   ├── parseMermaid.ts           # Main entry point (to be modified)
│   └── ...                      # Other existing files
├── playground/                   # Development playground
│   ├── testcases/               # Test diagram definitions
│   │   ├── architecture.ts      # From Story 1.1
│   │   ├── gitgraph.ts          # From Story 1.2
│   │   ├── erd.ts               # From Story 1.3
│   │   └── zenuml.ts            # ← NEW: ZenUML test cases
│   └── ...
├── docs/                        # Documentation
│   └── dev-guide/               # Developer guides
│       ├── STORY-1.1-developer-setup-guide.md
│       ├── STORY-1.2-developer-setup-guide.md
│       ├── STORY-1.3-developer-setup-guide.md
│       └── STORY-1.4-developer-setup-guide.md
└── package.json
```

## Development Workflow

### 1. Understanding ZenUML vs Standard Sequence

ZenUML differs from standard Mermaid sequence diagrams:
- **Concise Syntax**: More modern, programming-like syntax
- **Advanced Control Structures**: alt, loop, opt, par, critical blocks
- **Enhanced Message Types**: Better support for async and return messages
- **Frame-based Layout**: Control structures rendered as frames

**Key Files to Study:**
- `src/parser/sequence.ts` - Existing sequence diagram parser
- `src/parser/erd.ts` - Recent complex parser implementation
- `src/parseMermaid.ts:68-88` - Diagram type routing (add ZenUML detection)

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
- UML Diagram extensions (for sequence diagram context)

## Story 1.4 Implementation Tasks

### Phase 1: ZenUML Parser Implementation

Create `src/parser/zenuml.ts`:

```typescript
// Based on pattern from src/parser/erd.ts
export interface ZenUML {
  type: "zenuml";
  participants: Map<string, ZenUMLParticipant>;
  messages: ZenUMLMessage[];
  controlStructures: ZenUMLControlStructure[];
  activations: ZenUMLActivation[];
}

export interface ZenUMLParticipant {
  id: string;
  name: string;
  type: 'actor' | 'participant' | 'system' | 'database';
  alias?: string;
  position?: { x: number; y: number };
}

export interface ZenUMLMessage {
  id: string;
  from: string;
  to: string;
  type: 'sync' | 'async' | 'return' | 'create' | 'destroy';
  label: string;
  timestamp: number;
  isSelfMessage: boolean;
}

export interface ZenUMLControlStructure {
  id: string;
  type: 'alt' | 'loop' | 'opt' | 'par' | 'critical';
  label?: string;
  condition?: string;
  startMessage: number;
  endMessage: number;
  nestedStructures: ZenUMLControlStructure[];
}
```

### Phase 2: Control Structure Frame System

Create `src/utils/zenuml-control-structures.ts`:

```typescript
export function createControlStructureFrame(
  structure: ZenUMLControlStructure,
  participants: Map<string, ZenUMLParticipant>
): ExcalidrawElement {
  // Create frame boxes for different control structure types:
  // alt boxes: Alternative flow with labeled sections
  // loop boxes: Loop constructs with iteration indicators
  // opt boxes: Optional execution blocks
  // par boxes: Parallel execution regions
  // critical boxes: Critical section indicators
}

export function getFrameColor(structureType: ZenUMLControlStructure['type']): string {
  switch (structureType) {
    case 'alt': return '#3498db';   // Blue
    case 'loop': return '#e74c3c';   // Red
    case 'opt': return '#f39c12';    // Orange
    case 'par': return '#2ecc71';    // Green
    case 'critical': return '#9b59b6'; // Purple
    default: return '#1e1e1e';
  }
}
```

### Phase 3: ZenUML Layout Algorithm

Create `src/utils/zenuml-layout.ts`:

```typescript
export function generateZenUMLLayout(
  participants: Map<string, ZenUMLParticipant>,
  messages: ZenUMLMessage[],
  controlStructures: ZenUMLControlStructure[]
): ZenUMLLayout {
  // Implement sequence layout algorithm:
  // - Participants positioned horizontally with equal spacing
  // - Vertical lifelines spanning full diagram height
  // - Messages positioned chronologically from top to bottom
  // - Control structure frames properly nested and positioned
  // - Self-referencing messages with curved paths
}
```

### Phase 4: ZenUML Converter Implementation

Create `src/converter/types/zenuml.ts`:

```typescript
export function convertZenUMLToExcalidraw(
  parsed: ZenUML
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert participants to lifelines and boxes
  const participantElements = convertParticipantsToElements(parsed.participants);
  elements.push(...participantElements);

  // Convert messages to arrows with proper styling
  const messageElements = convertMessagesToElements(parsed.messages, parsed.participants);
  elements.push(...messageElements);

  // Convert control structures to frames
  const frameElements = convertControlStructuresToElements(parsed.controlStructures, parsed.participants);
  elements.push(...frameElements);

  return { elements };
}
```

### Phase 5: Integration

Modify `src/parseMermaid.ts`:

```typescript
// Need to add ZenUML detection logic before existing sequence parser
// ZenUML has different syntax patterns than standard sequence

// Add detection for ZenUML syntax patterns
function detectZenUMLSyntax(definition: string): boolean {
  const lines = definition.split('\n');
  return lines.some(line =>
    line.trim().startsWith('@') ||
    line.trim().startsWith('actor ') ||
    line.match(/^\w+\s*(->|-->|=>)\s*\w+\s*:/)
  );
}

// Modify the switch in parseMermaid function
if (detectZenUMLSyntax(definition)) {
  data = parseMermaidZenUMLDiagram(diagram, svgContainer);
} else if (diagram.type === "sequence") {
  data = parseMermaidSequenceDiagram(diagram, svgContainer);
}
```

### Phase 6: Testing

Create test files:
- `src/__tests__/parser/zenuml.test.ts`
- `src/__tests__/converter/types/zenuml.test.ts`
- `src/__tests__/integration/zenuml-integration.test.ts`
- `playground/testcases/zenuml.ts`

## ZenUML-Specific Implementation Details

### 1. ZenUML Syntax Support

```zenuml
actor User
participant API as ApiService
User->API: login()
API=>Database: validate credentials
Database-->User: authentication result

alt authentication successful
    API-->User: session token
else authentication failed
    API-->User: error message
end

loop for each retry attempt
    API->Database: retry query
    Database-->API: query result
end
```

**Supported Features to Implement:**
- Participant declarations (@prefix, actor, participant, as aliases)
- Message types (sync ->, async -->, return =>)
- Control structures (alt, loop, opt, par, critical)
- Self-referencing messages with curved paths
- Activation bars and lifelines

### 2. Visual Styling Requirements

- **Participants**: Actors as ellipses, systems as rectangles
- **Messages**: Different arrow styles for sync/async/return
- **Lifelines**: Vertical dashed lines for each participant
- **Control Structures**: Colored frame boxes with labels
- **Self Messages**: Curved arrow paths for recursive calls

### 3. Message Type Implementation

```typescript
const MESSAGE_STYLES = {
  sync: {
    arrow: 'solid arrow',
    strokeStyle: 'solid',
    strokeWidth: 2
  },
  async: {
    arrow: 'open arrow',
    strokeStyle: 'solid',
    strokeWidth: 2
  },
  return: {
    arrow: 'solid arrow',
    strokeStyle: 'dashed',
    strokeWidth: 1
  }
};
```

### 4. Control Structure Frame Styling

```typescript
const FRAME_COLORS = {
  alt: { border: '#3498db', background: '#ebf3fd' },     // Blue
  loop: { border: '#e74c3c', background: '#fdebeb' },     // Red
  opt: { border: '#f39c12', background: '#fef9e7' },      // Orange
  par: { border: '#2ecc71', background: '#eafaf1' },      // Green
  critical: { border: '#9b59b6', background: '#f4ecf7' }   // Purple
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
- Control structure rendering: 90%+ coverage
- Layout algorithm: 85%+ coverage

### 2. Manual Testing in Playground

Test with various ZenUML patterns:

1. **Simple Sequence**:
```zenuml
actor User
User->API: login()
API=>Database: validate
Database-->User: result
```

2. **Control Structures**:
```zenuml
alt condition
    Message1
else
    Message2
end
```

3. **Parallel Execution**:
```zenuml
par
    Path A messages
and
    Path B messages
end
```

### 3. Performance Testing

- **Simple diagrams** (2-3 participants): <1 second
- **Medium diagrams** (5-8 participants): <2 seconds
- **Complex diagrams** (10+ participants, nested controls): <3 seconds
- **Memory leak detection**: Repeated conversions

## Key Dependencies and APIs

### 1. Mermaid ZenUML API

```typescript
// ZenUML may not have full Mermaid.js support
// May need to parse directly from text syntax
// Use line-by-line parsing rather than AST

const lines = definition.split('\n');
// Custom parsing logic for ZenUML syntax
```

### 2. Existing Utilities

Import from existing modules:
- `nanoid` - for generating unique IDs
- `src/utils.ts` - helper functions for positioning and text processing
- `src/interfaces.ts` - common type definitions
- Patterns from `src/parser/sequence.ts` (existing sequence parser)

### 3. New Utility Modules

Create specific utilities for ZenUML:
- `src/utils/zenuml-layout.ts` - sequence layout algorithms
- `src/utils/zenuml-styles.ts` - visual styling helpers
- `src/utils/zenuml-control-structures.ts` - frame rendering

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. ZenUML-Specific Considerations

- **Syntax Detection**: Implement robust detection to distinguish from standard sequence
- **Control Structure Nesting**: Handle arbitrary nesting levels
- **Message Chronology**: Maintain proper temporal ordering
- **Frame Positioning**: Ensure frames don't overlap with lifelines

### 3. Testing Requirements

- Test various control structure combinations
- Include nested control structures (5+ levels)
- Test self-referencing message curved paths
- Performance testing with complex scenarios
- Visual regression testing for layout consistency

## Debugging Tips

### 1. Parser Debugging

```typescript
// Add console.log to inspect ZenUML syntax parsing
console.log("ZenUML lines detected:", lines);
console.log("Participants found:", participants);
console.log("Control structures parsed:", controlStructures);
```

### 2. Layout Debugging

```typescript
// Visualize layout calculations
console.log("Participant positions:", participantPositions);
console.log("Message timestamps:", messageTimestamps);
console.log("Frame boundaries:", frameBoundaries);
```

### 3. Common Issues

- **Syntax Confusion**: Distinguish ZenUML from standard sequence diagrams
- **Frame Overlapping**: Ensure proper frame positioning and nesting
- **Self Message Paths**: Implement proper curved arrow routing
- **Control Structure Detection**: Handle various syntax patterns correctly

## Next Steps

1. **Study ZenUML syntax**: Understand differences from standard sequence diagrams
2. **Research Mermaid ZenUML**: https://mermaid.js.org/syntax/zenuml.html
3. **Create development branch**: `git checkout -b feature/zenuml-parser`
4. **Implement syntax detection**: Create robust ZenUML vs sequence detection
5. **Implement parser**: Start with basic participants and messages
6. **Develop control structure system**: Focus on frame rendering and nesting
7. **Create layout algorithm**: Handle chronological ordering and frame positioning
8. **Add converter**: Transform parsed data to Excalidraw elements with proper styling
9. **Write comprehensive tests**: Cover various ZenUML patterns and edge cases
10. **Integration**: Add routing logic in parseMermaid.ts with proper detection

## Resources

- **Mermaid ZenUML Documentation**: https://mermaid.js.org/syntax/zenuml.html
- **UML Sequence Diagram Standards**: UML 2.x sequence diagram notation
- **Control Structure Patterns**: Common alt/loop/opt patterns in sequence diagrams
- **Excalidraw API Documentation**: https://docs.excalidraw.com/
- **Previous Stories**: Reference implementations from Stories 1.1, 1.2, 1.3
- **Story 1.4 Documentation**: `docs/stories/STORY-1.4-zenuml-diagram.md`

## Support

For questions during development:
- Reference previous story implementations for patterns
- Check Mermaid documentation for ZenUML syntax details
- Review Story 1.4 acceptance criteria for requirements
- Use playground for manual testing and validation
- Study UML sequence diagram standards for best practices

---

**Remember**: ZenUML provides enhanced sequence diagram capabilities with advanced control structures. Focus on creating clear, readable visualizations that maintain chronological order while properly representing complex control flow patterns like alternatives, loops, and parallel execution paths.