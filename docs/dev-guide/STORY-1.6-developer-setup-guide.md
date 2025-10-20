# Developer Setup Guide - Story 1.6 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.6: Diagram Type Detection and Routing Enhancement**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Completed**: All Stories 1.1-1.5 - all diagram parsers must be implemented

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

Open http://localhost:5173 in your browser to verify the playground is running and all diagram types work correctly.

## Project Structure

```
codeArchi/
├── src/                           # Source code
│   ├── parseMermaid.ts           # MODIFIED: Enhanced detection and routing
│   ├── types/
│   │   ├── diagram.ts             # MODIFIED: Extended type definitions
│   │   └── config.ts              # MODIFIED: Updated config types
│   ├── detection/                 # ← NEW: Detection system
│   │   ├── diagram-detector.ts    # NEW: Detection logic
│   │   ├── pattern-matcher.ts     # NEW: Pattern matching utilities
│   │   └── type-guards.ts         # NEW: Type guard functions
│   ├── routing/                   # ← NEW: Routing system
│   │   ├── diagram-router.ts      # NEW: Routing logic
│   │   ├── parser-registry.ts     # NEW: Parser registration system
│   │   └── fallback-handler.ts    # NEW: Fallback routing
│   ├── parser/                    # All parsers from Stories 1.1-1.5
│   │   ├── flowchart.ts          # Existing
│   │   ├── sequence.ts           # Existing
│   │   ├── class.ts              # Existing
│   │   ├── architecture.ts       # From Story 1.1
│   │   ├── gitgraph.ts           # From Story 1.2
│   │   ├── erd.ts                # From Story 1.3
│   │   ├── zenuml.ts             # From Story 1.4
│   │   └── packet.ts             # From Story 1.5
│   └── converter/types/          # All converters from Stories 1.1-1.5
│       ├── flowchart.ts          # Existing
│       ├── sequence.ts           # Existing
│       ├── class.ts              # Existing
│       ├── architecture.ts       # From Story 1.1
│       ├── gitgraph.ts           # From Story 1.2
│       ├── erd.ts                # From Story 1.3
│       ├── zenuml.ts             # From Story 1.4
│       └── packet.ts             # From Story 1.5
├── __tests__/                    # Test files
│   ├── detection/                 # ← NEW: Detection tests
│   │   ├── diagram-detector.test.ts
│   │   └── pattern-matcher.test.ts
│   ├── routing/                   # ← NEW: Routing tests
│   │   ├── diagram-router.test.ts
│   │   └── parser-registry.test.ts
│   └── integration/
│       └── enhanced-detection.test.ts # NEW: Integration tests
├── docs/                        # Documentation
│   └── dev-guide/               # Developer guides
│       ├── STORY-1.1-developer-setup-guide.md
│       ├── STORY-1.2-developer-setup-guide.md
│       ├── STORY-1.3-developer-setup-guide.md
│       ├── STORY-1.4-developer-setup-guide.md
│       ├── STORY-1.5-developer-setup-guide.md
│       └── STORY-1.6-developer-setup-guide.md
└── package.json
```

## Development Workflow

### 1. Understanding Detection and Routing Architecture

Story 1.6 is different - it enhances the **core parsing system**:
- **Automatic Detection**: No manual diagram type specification required
- **Confidence Scoring**: Handle ambiguous syntax with intelligent ranking
- **Pattern Matching**: Multiple detection strategies for robustness
- **Plugin Architecture**: Extensible parser registration system

**Key Files to Study:**
- `src/parseMermaid.ts` - Current detection logic (to be enhanced)
- All existing parsers (Stories 1.1-1.5) - need to be integrated
- `src/interfaces.ts` - Type definitions to be extended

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
- Regex testing extensions (for pattern matching)

## Story 1.6 Implementation Tasks

### Phase 1: Enhanced Type System

Update `src/types/diagram.ts`:

```typescript
// Extended diagram type definitions
export type DiagramType =
  | 'flowchart'
  | 'sequence'
  | 'class'
  | 'architecture'
  | 'gitgraph'
  | 'erd'
  | 'zenuml'
  | 'packet';

export interface Parser {
  parse(input: string, config?: any): Promise<ExcalidrawElements>;
  validate(input: string): boolean;
  getType(): DiagramType;
}

export interface DetectionResult {
  type: DiagramType;
  confidence: number;
  keywords: string[];
  patterns: string[];
}

// Enhanced configuration types
export interface MermaidConfig {
  // Existing options
  theme?: string;
  fontFamily?: string;
  fontSize?: number;

  // New diagram-specific options
  architecture?: ArchitectureConfig;
  gitgraph?: GitGraphConfig;
  erd?: ERDConfig;
  zenuml?: ZenUMLConfig;
  packet?: PacketConfig;
}
```

### Phase 2: Diagram Detection System

Create `src/detection/diagram-detector.ts`:

```typescript
export class DiagramDetector {
  private static instance: DiagramDetector;
  private detectionPatterns: Map<DiagramType, DetectionPattern[]>;

  detectDiagramType(input: string): DetectionResult {
    const normalizedInput = input.trim().toLowerCase();
    const results: DetectionResult[] = [];

    // Check each diagram type with confidence scoring
    for (const [type, patterns] of this.detectionPatterns) {
      const result = this.detectType(normalizedInput, type, patterns);
      if (result.confidence > 0) {
        results.push(result);
      }
    }

    // Return highest confidence result
    return results.sort((a, b) => b.confidence - a.confidence)[0];
  }

  private initializeDetectionPatterns(): Map<DiagramType, DetectionPattern[]> {
    const patterns = new Map<DiagramType, DetectionPattern[]>();

    // Flowchart patterns
    patterns.set('flowchart', [
      { name: 'flowchart_keyword', regex: /\b(flowchart|graph)\b/i, weight: 5 },
      { name: 'flowchart_syntax', regex: /\b[A-Z]\s*-->\s*[A-Z]\b/, weight: 3 },
      { name: 'subgraph_syntax', regex: /\bsubgraph\b/i, weight: 2 },
    ]);

    // Architecture patterns
    patterns.set('architecture', [
      { name: 'architecture_keyword', regex: /\barchitecture-beta\b/i, weight: 5 },
      { name: 'service_syntax', regex: /\bservice\s+\w+/, weight: 3 },
      { name: 'group_syntax', regex: /\bgroup\b/i, weight: 2 },
    ]);

    // ... other diagram type patterns

    return patterns;
  }
}
```

### Phase 3: Parser Registry System

Create `src/routing/parser-registry.ts`:

```typescript
export class ParserRegistry {
  private static instance: ParserRegistry;
  private parsers: Map<DiagramType, Parser>;

  private constructor() {
    this.parsers = new Map();
    this.initializeParsers();
  }

  private initializeParsers(): void {
    // Import and register all parsers
    this.registerParser('flowchart', new FlowchartParser());
    this.registerParser('sequence', new SequenceParser());
    this.registerParser('class', new ClassParser());
    this.registerParser('architecture', new ArchitectureParser());
    this.registerParser('gitgraph', new GitGraphParser());
    this.registerParser('erd', new ERDParser());
    this.registerParser('zenuml', new ZenUMLParser());
    this.registerParser('packet', new PacketParser());
  }

  getParser(type: DiagramType): Parser {
    const parser = this.parsers.get(type);
    if (!parser) {
      throw new Error(`No parser registered for diagram type: ${type}`);
    }
    return parser;
  }
}
```

### Phase 4: Enhanced Routing System

Create `src/routing/diagram-router.ts`:

```typescript
export class DiagramRouter {
  private static instance: DiagramRouter;
  private detector: DiagramDetector;
  private parserRegistry: ParserRegistry;
  private fallbackHandler: FallbackHandler;

  async routeAndParse(input: string, config?: any): Promise<ExcalidrawElements> {
    try {
      // Detect diagram type
      const detection = this.detector.detectDiagramType(input);

      // Get appropriate parser
      const parser = this.parserRegistry.getParser(detection.type);

      // Parse and convert
      const result = await parser.parse(input, config);

      return result;
    } catch (error) {
      // Handle detection or parsing errors
      return this.fallbackHandler.handleError(error, input);
    }
  }

  getSupportedTypes(): DiagramType[] {
    return this.parserRegistry.getRegisteredTypes();
  }
}
```

### Phase 5: Enhanced parseMermaid Function

Modify `src/parseMermaid.ts`:

```typescript
import { DiagramRouter } from './routing/diagram-router';

/**
 * Enhanced parseMermaid function with automatic diagram type detection
 */
export async function parseMermaidToExcalidraw(
  input: string,
  config?: MermaidConfig
): Promise<ExcalidrawElements> {
  const router = DiagramRouter.getInstance();
  return router.routeAndParse(input, config);
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use parseMermaidToExcalidraw instead
 */
export async function parseMermaid(
  input: string,
  config?: MermaidConfig
): Promise<ExcalidrawElements> {
  return parseMermaidToExcalidraw(input, config);
}

/**
 * Get supported diagram types
 */
export function getSupportedDiagramTypes(): string[] {
  const router = DiagramRouter.getInstance();
  return router.getSupportedTypes();
}
```

### Phase 6: Testing

Create test files:
- `src/__tests__/detection/diagram-detector.test.ts`
- `src/__tests__/routing/diagram-router.test.ts`
- `src/__tests__/routing/parser-registry.test.ts`
- `src/__tests__/integration/enhanced-detection.test.ts`

## Detection Pattern Implementation

### 1. Flowchart Detection Patterns

```typescript
const flowchartPatterns = [
  { name: 'flowchart_keyword', regex: /\b(flowchart|graph)\b/i, weight: 5 },
  { name: 'flowchart_syntax', regex: /\b[A-Z]\s*-->\s*[A-Z]\b/, weight: 3 },
  { name: 'subgraph_syntax', regex: /\bsubgraph\b/i, weight: 2 },
  { name: 'node_definition', regex: /[A-Z]\[.*?\]/, weight: 2 },
];
```

### 2. Architecture Detection Patterns

```typescript
const architecturePatterns = [
  { name: 'architecture_keyword', regex: /\barchitecture-beta\b/i, weight: 5 },
  { name: 'service_syntax', regex: /\bservice\s+\w+/, weight: 3 },
  { name: 'group_syntax', regex: /\bgroup\b/i, weight: 2 },
  { name: 'directional_syntax', regex: /\w+:[RLTB]\s*-->/, weight: 4 },
];
```

### 3. ZenUML Detection Patterns

```typescript
const zenumlPatterns = [
  { name: 'actor_declaration', regex: /\bactor\s+\w+/, weight: 3 },
  { name: 'participant_alias', regex: /@\w+:/, weight: 2 },
  { name: 'zenuml_message', regex: /\w+\s*(->|=>)\s*\w+/, weight: 2 },
  { name: 'control_structure', regex: /(?:alt|loop|opt|par|critical)/, weight: 4 },
];
```

### 4. ERD Detection Patterns

```typescript
const erdPatterns = [
  { name: 'erd_keyword', regex: /\berDiagram\b/i, weight: 5 },
  { name: 'entity_definition', regex: /\w+\s*\{/, weight: 3 },
  { name: 'relationship_syntax', regex: /\w+\s*\|\|.*\{/, weight: 2 },
  { name: 'attribute_syntax', regex: /\w+\s+(PK|FK)/, weight: 2 },
];
```

## Error Handling Strategy

### 1. Detection Errors

```typescript
export class DiagramDetectionError extends Error {
  constructor(message: string, public input: string) {
    super(message);
    this.name = 'DiagramDetectionError';
  }
}

// Clear error messages with suggestions
export const ERROR_MESSAGES = {
  UNSUPPORTED_TYPE: (detected: string) =>
    `Unsupported diagram type: '${detected}'. Supported types: flowchart, sequence, class, architecture, gitGraph, erDiagram, zenuml, packet`,

  INVALID_SYNTAX: (detected: string) =>
    `Invalid ${detected} diagram syntax. Please check Mermaid.js documentation for proper ${detected} diagram format.`,

  MIXED_TYPES: 'Multiple diagram types detected. Please use separate diagrams for each type.',

  AMBIGUOUS_TYPE: 'Unable to determine diagram type. Please specify the diagram type explicitly using the appropriate keywords.',
};
```

### 2. Fallback Handler

```typescript
export class FallbackHandler {
  handleError(error: Error, input: string): Promise<ExcalidrawElements> {
    if (error instanceof DiagramDetectionError) {
      // Try existing Mermaid.js as fallback
      return this.tryOriginalMermaid(input);
    }

    // Provide helpful error message
    throw new EnhancedError(error.message, {
      suggestions: this.getSuggestions(input),
      documentation: this.getDocumentationLinks(),
    });
  }
}
```

## Performance Optimization

### 1. Detection Caching

```typescript
export class DetectionCache {
  private cache = new Map<string, DetectionResult>();
  private maxSize = 100;

  get(input: string): DetectionResult | null {
    const hash = this.hashInput(input);
    return this.cache.get(hash) || null;
  }

  set(input: string, result: DetectionResult): void {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const hash = this.hashInput(input);
    this.cache.set(hash, result);
  }
}
```

### 2. Regex Optimization

```typescript
// Pre-compile regex patterns for better performance
const COMPILED_PATTERNS = new Map<DiagramType, RegExp[]>();

function optimizePatterns(patterns: DetectionPattern[]): RegExp[] {
  return patterns.map(p => new RegExp(p.regex.source, p.regex.flags));
}
```

## Testing Strategy

### 1. Unit Tests

```bash
# Run all tests
yarn test

# Run tests in watch mode
yarn test:watch

# Run specific test suites
yarn test detection
yarn test routing
```

**Test Coverage Requirements:**
- Detection system: 95%+ coverage
- Routing system: 90%+ coverage
- Error handling: 90%+ coverage
- Integration tests: All 8 diagram types

### 2. Detection Testing

```typescript
describe('DiagramDetector', () => {
  test('should detect flowchart correctly', () => {
    const input = 'flowchart TD\n    A --> B';
    const result = detector.detectDiagramType(input);
    expect(result.type).toBe('flowchart');
    expect(result.confidence).toBeGreaterThan(5);
  });

  test('should detect architecture diagram', () => {
    const input = 'architecture-beta\n    service api(server)';
    const result = detector.detectDiagramType(input);
    expect(result.type).toBe('architecture');
  });

  test('should handle mixed case keywords', () => {
    const input = 'FLOWCHART TD\n    A --> B';
    const result = detector.detectDiagramType(input);
    expect(result.type).toBe('flowchart');
  });
});
```

### 3. Integration Testing

```typescript
describe('Enhanced Detection Integration', () => {
  test.each([
    ['flowchart', 'flowchart TD\n    A --> B'],
    ['architecture', 'architecture-beta\n    service api'],
    ['gitgraph', 'gitGraph\n    commit'],
    ['erd', 'erDiagram\n    USER { int id }'],
    ['zenuml', 'actor User\nUser->API: login()'],
    ['packet', 'packet UDPHeader 64 bits\n0-15: Source Port'],
  ])('should detect and parse %s correctly', async (type, input) => {
    const result = await parseMermaidToExcalidraw(input);
    expect(result.elements).toBeDefined();
    expect(result.elements.length).toBeGreaterThan(0);
  });
});
```

## Key Dependencies and APIs

### 1. Existing Parsers

All existing parsers must implement the new `Parser` interface:

```typescript
export interface Parser {
  parse(input: string, config?: any): Promise<ExcalidrawElements>;
  validate(input: string): boolean;
  getType(): DiagramType;
}
```

### 2. Mermaid.js API

```typescript
// Enhanced Mermaid integration
import mermaid from 'mermaid';

// Use existing Mermaid detection as fallback
const mermaidDiagram = await mermaid.mermaidAPI.getDiagramFromText(input);
```

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. Detection System Design

- **Multiple Patterns**: Use several detection patterns per diagram type
- **Confidence Scoring**: Weight patterns based on reliability
- **Fallback Logic**: Always have a fallback mechanism
- **Performance**: Cache detection results, optimize regex patterns

### 3. Error Handling

- **Clear Messages**: Provide helpful error messages with suggestions
- **Documentation Links**: Include links to Mermaid.js documentation
- **Graceful Degradation**: Fallback to original parser when possible
- **Comprehensive Logging**: Log errors for debugging

## Debugging Tips

### 1. Detection Debugging

```typescript
// Add debug logging to detection process
console.log("Detection patterns matched:", matchedPatterns);
console.log("Confidence scores:", confidenceScores);
console.log("Selected type:", selectedType);
```

### 2. Routing Debugging

```typescript
// Visualize routing decisions
console.log("Input detected as:", detection.type);
console.log("Parser selected:", parser.constructor.name);
console.log("Parse result:", result.elements.length, "elements");
```

### 3. Common Issues

- **Ambiguous Detection**: Ensure confidence scores properly prioritize types
- **Pattern Conflicts**: Avoid overlapping patterns between diagram types
- **Performance**: Monitor detection time for large inputs
- **Memory Leaks**: Ensure caching doesn't grow unbounded

## Next Steps

1. **Study existing parseMermaid**: Understand current detection logic
2. **Create detection system**: Implement pattern matching and confidence scoring
3. **Build parser registry**: Create extensible parser registration system
4. **Implement routing**: Build centralized routing with fallbacks
5. **Enhance error handling**: Provide clear error messages and suggestions
6. **Add performance optimization**: Implement caching and optimize patterns
7. **Write comprehensive tests**: Cover all 8 diagram types and edge cases
8. **Integration testing**: Test end-to-end detection and conversion
9. **Documentation**: Update API docs with new functionality
10. **Migration guide**: Help users transition to enhanced detection

## Resources

- **Mermaid.js Documentation**: https://mermaid.js.org/
- **Regex Testing**: https://regex101.com/
- **Previous Stories**: Reference implementations from Stories 1.1-1.5
- **Story 1.6 Documentation**: `docs/stories/STORY-1.6-diagram-type-detection-routing.md`
- **TypeScript Pattern Matching**: https://github.com/sindresorhus/type-fest

## Support

For questions during development:
- Reference existing parser implementations
- Test detection patterns thoroughly
- Use playground for manual testing
- Monitor performance impact on existing functionality
- Ensure backward compatibility maintained

---

**Remember**: Story 1.6 is the glue that brings together all the previous diagram parsers. Focus on creating a robust, performant detection and routing system that provides a seamless user experience while maintaining backward compatibility. The detection patterns and confidence scoring are critical for handling ambiguous syntax correctly.