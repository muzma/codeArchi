# STORY-1.6: Diagram Type Detection and Routing Enhancement

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.6
**Priority**: Critical
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** developer using mermaid-to-excalidraw,
**I want** the library to automatically detect and route all 8 diagram types correctly,
**so that** I can seamlessly convert between different Mermaid diagram types without manual configuration.

---

## Business Value

- **Seamless Integration**: Automatic diagram type detection provides frictionless user experience
- **Reliability**: Robust routing prevents conversion failures and incorrect parsing
- **Maintainability**: Centralized routing logic makes the codebase easier to maintain and extend
- **Error Handling**: Clear error messages help users debug diagram syntax issues

---

## Acceptance Criteria

### AC1: Extended Diagram Type Detection
- [ ] Extend `parseMermaid()` in `src/parseMermaid.ts` to detect all 8 diagram types:
  - Existing: flowchart, sequence, class
  - New: architecture, gitGraph, erDiagram, zenuml, packet
- [ ] Detection patterns:
  - `flowchart` / `graph` keywords for flowcharts
  - `sequenceDiagram` keyword for sequence diagrams
  - `classDiagram` keyword for class diagrams
  - `architecture-beta` keyword for architecture diagrams
  - `gitGraph` keyword for GitGraph diagrams
  - `erDiagram` keyword for Entity Relationship diagrams
  - ZenUML syntax patterns (actor declarations, message syntax)
  - `packet` keyword for packet diagrams
- [ ] Support mixed case variations: `FlowChart`, `flowchart`, `FLOWCHART`
- [ ] Support whitespace variations: `  flowchart`, `flowchart  `, `  flowchart  `
- [ ] Handle diagram type aliases and synonyms

### AC2: Enhanced Routing System
- [ ] Route each diagram type to its corresponding parser module:
  - flowchart → `src/parser/flowchart.ts` (existing)
  - sequence → `src/parser/sequence.ts` (existing)
  - class → `src/parser/class.ts` (existing)
  - architecture → `src/parser/architecture.ts` (new)
  - gitGraph → `src/parser/gitgraph.ts` (new)
  - erDiagram → `src/parser/erd.ts` (new)
  - zenuml → `src/parser/zenuml.ts` (new)
  - packet → `src/parser/packet.ts` (new)
- [ ] Implement fallback routing for ambiguous syntax
- [ ] Cache detection results for performance optimization
- [ ] Support multiple diagram detection strategies (keyword, pattern, content analysis)

### AC3: Comprehensive Error Handling
- [ ] Provide clear error messages for unsupported diagram types:
  - "Unsupported diagram type: 'xyz'. Supported types: flowchart, sequence, class, architecture, gitGraph, erDiagram, zenuml, packet"
  - "Invalid diagram syntax. Please check Mermaid.js documentation for: [detected type]"
  - "Mixed diagram types detected. Please use separate diagrams for each type."
- [ ] Handle partial or incomplete diagram definitions
- [ ] Provide syntax hints and documentation links in error messages
- [ ] Graceful degradation for malformed input
- [ ] Log detection and routing errors for debugging

### AC4: TypeScript Type System Enhancement
- [ ] Update TypeScript type definitions to include all 8 diagram types:
  ```typescript
  export type DiagramType =
    | 'flowchart'
    | 'sequence'
    | 'class'
    | 'architecture'
    | 'gitgraph'
    | 'erd'
    | 'zenuml'
    | 'packet';
  ```
- [ ] Extend `MermaidConfig` interface with new diagram-specific options
- [ ] Add type guards for diagram type detection
- [ ] Ensure type safety in routing logic
- [ ] Update return types to include all diagram types

### AC5: Performance Optimization
- [ ] Implement efficient detection algorithms (regex, string matching)
- [ ] Cache detection results for repeated conversions
- [ ] Minimize performance impact on existing diagram types
- [ ] Optimize routing for large diagram inputs
- [ ] Benchmark detection performance (< 10ms for typical diagrams)
- [ ] Memory optimization for detection logic

### AC6: Testing and Validation
- [ ] Unit tests for each diagram type detection
- [ ] Integration tests for complete routing pipeline
- [ ] Edge case testing (mixed syntax, invalid input)
- [ ] Performance tests for detection speed
- [ ] Cross-browser compatibility testing
- [ ] Error handling validation

---

## Integration Verification

### IV1: Existing Functionality Preservation
**Verification**: Run all existing tests
- [ ] All existing flowchart tests pass (100%)
- [ ] All existing sequence diagram tests pass (100%)
- [ ] All existing class diagram tests pass (100%)
- [ ] No performance regression for existing diagram types
- [ ] Existing API contracts remain unchanged
- [ ] Backward compatibility maintained

### IV2: New Diagram Type Detection
**Verification**: Test detection for all new types
- [ ] Architecture diagrams detected correctly by `architecture-beta` keyword
- [ ] GitGraph diagrams detected by `gitGraph` keyword
- [ ] ERD diagrams detected by `erDiagram` keyword
- [ ] ZenUML diagrams detected by syntax patterns
- [ ] Packet diagrams detected by `packet` keyword
- [ ] Mixed case variations handled gracefully

### IV3: Error Handling Robustness
**Verification**: Test various error scenarios
- [ ] Invalid diagram syntax produces helpful error messages
- [ ] Unsupported diagram types detected and reported
- [ ] Mixed diagram types handled appropriately
- [ ] Malformed input doesn't crash the system
- [ ] Error messages include documentation links

### IV4: Performance Impact Assessment
**Verification**: Benchmark detection performance
- [ ] Detection adds < 5ms to conversion time
- [ ] Memory usage increase < 10%
- [ ] No performance regression for large diagrams
- [ ] Caching effectiveness demonstrated
- [ ] Detection algorithms optimized for speed

---

## Technical Implementation

### File Structure
```
src/
├── parseMermaid.ts                 # MODIFIED: Enhanced detection and routing
├── types/
│   ├── diagram.ts                  # MODIFIED: Extended type definitions
│   └── config.ts                   # MODIFIED: Updated config types
├── detection/
│   ├── diagram-detector.ts         # NEW: Detection logic
│   ├── pattern-matcher.ts          # NEW: Pattern matching utilities
│   └── type-guards.ts              # NEW: Type guard functions
├── routing/
│   ├── diagram-router.ts           # NEW: Routing logic
│   ├── parser-registry.ts          # NEW: Parser registration system
│   └── fallback-handler.ts         # NEW: Fallback routing
└── __tests__/
    ├── detection/
    │   ├── diagram-detector.test.ts # NEW
    │   └── pattern-matcher.test.ts  # NEW
    ├── routing/
    │   ├── diagram-router.test.ts   # NEW
    │   └── parser-registry.test.ts  # NEW
    └── integration/
        └── enhanced-detection.test.ts # NEW
```

### Enhanced Detection System

```typescript
// src/detection/diagram-detector.ts
import type { DiagramType } from '../types/diagram';

export interface DetectionResult {
  type: DiagramType;
  confidence: number;
  keywords: string[];
  patterns: string[];
}

export class DiagramDetector {
  private static instance: DiagramDetector;
  private detectionPatterns: Map<DiagramType, DetectionPattern[]>;

  private constructor() {
    this.detectionPatterns = this.initializeDetectionPatterns();
  }

  static getInstance(): DiagramDetector {
    if (!DiagramDetector.instance) {
      DiagramDetector.instance = new DiagramDetector();
    }
    return DiagramDetector.instance;
  }

  detectDiagramType(input: string): DetectionResult {
    const normalizedInput = input.trim().toLowerCase();

    // Check each diagram type with confidence scoring
    const results: DetectionResult[] = [];

    for (const [type, patterns] of this.detectionPatterns) {
      const result = this.detectType(normalizedInput, type, patterns);
      if (result.confidence > 0) {
        results.push(result);
      }
    }

    // Return highest confidence result
    if (results.length === 0) {
      throw new DiagramDetectionError('Unable to detect diagram type', input);
    }

    return results.sort((a, b) => b.confidence - a.confidence)[0];
  }

  private detectType(
    input: string,
    type: DiagramType,
    patterns: DetectionPattern[]
  ): DetectionResult {
    let confidence = 0;
    const matchedKeywords: string[] = [];
    const matchedPatterns: string[] = [];

    for (const pattern of patterns) {
      const matches = input.match(pattern.regex);
      if (matches) {
        confidence += pattern.weight;
        matchedKeywords.push(...(matches || []));
        matchedPatterns.push(pattern.name);
      }
    }

    // Additional heuristics for specific diagram types
    if (type === 'zenuml') {
      confidence += this.detectZenUML(input);
    }

    return {
      type,
      confidence,
      keywords: matchedKeywords,
      patterns: matchedPatterns,
    };
  }

  private detectZenUML(input: string): number {
    // ZenUML-specific detection logic
    let confidence = 0;

    // Check for actor declarations
    if (/actor\s+\w+/.test(input)) confidence += 3;
    if (/@\w+:/.test(input)) confidence += 2;

    // Check for message syntax patterns
    if (/\w+\s*->\s*\w+/.test(input)) confidence += 2;
    if (/\w+\s*=>\s*\w+/.test(input)) confidence += 1;

    // Check for control structures
    if (/(alt|loop|opt|par|critical)/.test(input)) confidence += 3;

    return confidence;
  }

  private initializeDetectionPatterns(): Map<DiagramType, DetectionPattern[]> {
    const patterns = new Map<DiagramType, DetectionPattern[]>();

    // Flowchart patterns
    patterns.set('flowchart', [
      { name: 'flowchart_keyword', regex: /\b(flowchart|graph)\b/i, weight: 5 },
      { name: 'flowchart_syntax', regex: /\b[A-Z]\s*-->\s*[A-Z]\b/, weight: 3 },
      { name: 'subgraph_syntax', regex: /\bsubgraph\b/i, weight: 2 },
    ]);

    // Sequence diagram patterns
    patterns.set('sequence', [
      { name: 'sequence_keyword', regex: /\bsequenceDiagram\b/i, weight: 5 },
      { name: 'participant_syntax', regex: /\bparticipant\b/i, weight: 3 },
      { name: 'sequence_message', regex: /\w+\s*->>\s*\w+/, weight: 2 },
    ]);

    // Class diagram patterns
    patterns.set('class', [
      { name: 'class_keyword', regex: /\bclassDiagram\b/i, weight: 5 },
      { name: 'class_definition', regex: /\bclass\s+\w+/, weight: 3 },
      { name: 'relationship_syntax', regex: /\w+\s*--\s*\w+/, weight: 2 },
    ]);

    // Architecture diagram patterns
    patterns.set('architecture', [
      { name: 'architecture_keyword', regex: /\barchitecture-beta\b/i, weight: 5 },
      { name: 'service_syntax', regex: /\bservice\s+\w+/, weight: 3 },
      { name: 'group_syntax', regex: /\bgroup\b/i, weight: 2 },
    ]);

    // GitGraph patterns
    patterns.set('gitgraph', [
      { name: 'gitgraph_keyword', regex: /\bgitGraph\b/i, weight: 5 },
      { name: 'branch_syntax', regex: /\bbranch\b/i, weight: 3 },
      { name: 'commit_syntax', regex: /\bcommit\b/i, weight: 2 },
    ]);

    // ERD patterns
    patterns.set('erd', [
      { name: 'erd_keyword', regex: /\berDiagram\b/i, weight: 5 },
      { name: 'entity_syntax', regex: /\w+\s*\{/, weight: 3 },
      { name: 'relationship_syntax', regex: /\w+\s*\|\|.*\{/, weight: 2 },
    ]);

    // Packet patterns
    patterns.set('packet', [
      { name: 'packet_keyword', regex: /\bpacket\b/i, weight: 5 },
      { name: 'bit_range_syntax', regex: /\d+\s*-\s*\d+\s*:/, weight: 3 },
      { name: 'packet_field_syntax', regex: /\d+\s*:/, weight: 2 },
    ]);

    return patterns;
  }
}

interface DetectionPattern {
  name: string;
  regex: RegExp;
  weight: number;
}

export class DiagramDetectionError extends Error {
  constructor(message: string, public input: string) {
    super(message);
    this.name = 'DiagramDetectionError';
  }
}
```

### Enhanced Routing System

```typescript
// src/routing/diagram-router.ts
import type { DiagramType, ExcalidrawElements } from '../types';
import { DiagramDetector } from '../detection/diagram-detector';
import { ParserRegistry } from './parser-registry';
import { FallbackHandler } from './fallback-handler';

export class DiagramRouter {
  private static instance: DiagramRouter;
  private detector: DiagramDetector;
  private parserRegistry: ParserRegistry;
  private fallbackHandler: FallbackHandler;

  private constructor() {
    this.detector = DiagramDetector.getInstance();
    this.parserRegistry = ParserRegistry.getInstance();
    this.fallbackHandler = new FallbackHandler();
  }

  static getInstance(): DiagramRouter {
    if (!DiagramRouter.instance) {
      DiagramRouter.instance = new DiagramRouter();
    }
    return DiagramRouter.instance;
  }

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

  validateDiagramType(input: string, expectedType: DiagramType): boolean {
    try {
      const detection = this.detector.detectDiagramType(input);
      return detection.type === expectedType;
    } catch {
      return false;
    }
  }
}
```

### Parser Registry System

```typescript
// src/routing/parser-registry.ts
import type { DiagramType, Parser } from '../types';
import { FlowchartParser } from '../parser/flowchart';
import { SequenceParser } from '../parser/sequence';
import { ClassParser } from '../parser/class';
import { ArchitectureParser } from '../parser/architecture';
import { GitGraphParser } from '../parser/gitgraph';
import { ERDParser } from '../parser/erd';
import { ZenUMLParser } from '../parser/zenuml';
import { PacketParser } from '../parser/packet';

export class ParserRegistry {
  private static instance: ParserRegistry;
  private parsers: Map<DiagramType, Parser>;

  private constructor() {
    this.parsers = new Map();
    this.initializeParsers();
  }

  static getInstance(): ParserRegistry {
    if (!ParserRegistry.instance) {
      ParserRegistry.instance = new ParserRegistry();
    }
    return ParserRegistry.instance;
  }

  private initializeParsers(): void {
    // Register all parsers
    this.registerParser('flowchart', new FlowchartParser());
    this.registerParser('sequence', new SequenceParser());
    this.registerParser('class', new ClassParser());
    this.registerParser('architecture', new ArchitectureParser());
    this.registerParser('gitgraph', new GitGraphParser());
    this.registerParser('erd', new ERDParser());
    this.registerParser('zenuml', new ZenUMLParser());
    this.registerParser('packet', new PacketParser());
  }

  registerParser(type: DiagramType, parser: Parser): void {
    this.parsers.set(type, parser);
  }

  getParser(type: DiagramType): Parser {
    const parser = this.parsers.get(type);
    if (!parser) {
      throw new Error(`No parser registered for diagram type: ${type}`);
    }
    return parser;
  }

  getRegisteredTypes(): DiagramType[] {
    return Array.from(this.parsers.keys());
  }

  hasParser(type: DiagramType): boolean {
    return this.parsers.has(type);
  }
}
```

### Enhanced parseMermaid Function

```typescript
// src/parseMermaid.ts (MODIFIED)
import { DiagramRouter } from './routing/diagram-router';
import type { ExcalidrawElements, MermaidConfig } from './types';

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

/**
 * Validate diagram type
 */
export function validateDiagramType(
  input: string,
  expectedType: string
): boolean {
  const router = DiagramRouter.getInstance();
  return router.validateDiagramType(input, expectedType as any);
}
```

### Enhanced Type Definitions

```typescript
// src/types/diagram.ts (MODIFIED)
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

export interface MermaidConfig {
  // Existing config options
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

export interface ArchitectureConfig {
  defaultIconSet?: string;
  showGroupLabels?: boolean;
  layoutDirection?: 'horizontal' | 'vertical';
}

export interface GitGraphConfig {
  commitSpacing?: number;
  branchSpacing?: number;
  showCommitMessages?: boolean;
  mergeStyle?: 'bezier' | 'straight';
}

export interface ERDConfig {
  attributeSpacing?: number;
  relationshipStyle?: 'crowfoot' | 'chen';
  showAttributeTypes?: boolean;
}

export interface ZenUMLConfig {
  messageSpacing?: number;
  activationBarWidth?: number;
  showFrameLabels?: boolean;
}

export interface PacketConfig {
  cellSize?: number;
  bitNumbering?: 'msb-first' | 'lsb-first';
  showByteBoundaries?: boolean;
}
```

---

## Test Cases

### Test Case 1: Flowchart Detection
```javascript
const input = `
flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process]
    B -->|No| D[End]
`;
const result = await parseMermaidToExcalidraw(input);
// Expected: Correct flowchart parsing and conversion
```

### Test Case 2: Architecture Detection
```javascript
const input = `
architecture-beta
    service api(server)[API Gateway]
    service db(database)[PostgreSQL]
    api:R --> L:db
`;
const result = await parseMermaidToExcalidraw(input);
// Expected: Architecture diagram detected and converted
```

### Test Case 3: ZenUML Detection
```javascript
const input = `
actor User
User->API: login()
API->Database: validate credentials
Database-->User: result
`;
const result = await parseMermaidToExcalidraw(input);
// Expected: ZenUML diagram detected (not sequence)
```

### Test Case 4: Error Handling
```javascript
const input = `
unknownDiagramType
    A --> B
`;
try {
  await parseMermaidToExcalidraw(input);
} catch (error) {
  // Expected: Clear error message with supported types
}
```

### Test Case 5: Mixed Case Detection
```javascript
const input = `
  FLOWCHART TD
      A[Start] --> B[End]
`;
const result = await parseMermaidToExcalidraw(input);
// Expected: Flowchart detected despite mixed case
```

### Test Case 6: Performance Test
```javascript
const largeInput = generateLargeDiagram('gitgraph', 1000);
const startTime = performance.now();
await parseMermaidToExcalidraw(largeInput);
const endTime = performance.now();
// Expected: Detection + parsing < 100ms
```

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV4)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (90%+ coverage)
- [ ] Integration tests passing
- [ ] Performance benchmarks met (< 10ms detection time)
- [ ] Documentation updated (API docs, migration guide)
- [ ] Backward compatibility maintained
- [ ] Error handling validated

---

## Dependencies

**Blocked By**: All previous STORY-1.x stories (1.1-1.5) - needs all parsers

**Blocks**: STORY-1.7 (Regression Testing) - needs enhanced routing for comprehensive testing

**Enhances**: All diagram parsing and conversion functionality

---

## Reference Documentation

- **PRD**: docs/prd.md (NFR5) - Diagram type detection requirements
- **Architecture Doc**: docs/architecture.md (Section 5.1.1)
- **Epic**: docs/epics/epic-1-new-diagram-types.md
- **Migration Guide**: docs/migration/v2.0.0.md (diagram type changes)

---

## Notes for Developers

### 1. Detection Strategy
- Use multiple detection patterns for each diagram type
- Implement confidence scoring for ambiguous cases
- Cache detection results for performance
- Handle edge cases and malformed input gracefully

### 2. Routing Architecture
- Centralized routing system for maintainability
- Plugin-based parser registration
- Fallback mechanisms for unknown types
- Performance optimization through caching

### 3. Error Handling
- Provide helpful error messages with suggestions
- Include documentation links in errors
- Graceful degradation for partial failures
- Comprehensive error logging for debugging

### 4. Backward Compatibility
- Maintain existing API contracts
- Provide migration path for breaking changes
- Support legacy function names
- Document deprecation timeline

### 5. Performance Considerations
- Optimize detection algorithms
- Implement caching strategies
- Minimize memory usage
- Benchmark with large inputs

### 6. Future Extensibility
- Design for easy addition of new diagram types
- Plugin architecture for custom parsers
- Configuration-driven detection patterns
- Extensible error handling system

---

## Story Points Breakdown

- **Detection Enhancement**: 1 point (patterns, confidence scoring)
- **Routing System**: 1 point (registry, router, fallbacks)
- **Type System Updates**: 0.5 points (TypeScript definitions)
- **Error Handling**: 0.5 points (messages, fallbacks)
- **Testing & Documentation**: 0.5 points
- **Performance Optimization**: 0.5 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 12-15 hours (3-4 days for single developer)