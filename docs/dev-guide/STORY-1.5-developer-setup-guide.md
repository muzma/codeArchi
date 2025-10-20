# Developer Setup Guide - Story 1.5 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.5: Packet Diagram Parser and Converter**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Completed**: Stories 1.1, 1.2, 1.3, 1.4 - establishes implementation patterns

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
│   │   ├── zenuml.ts             # ZenUML parser (from Story 1.4)
│   │   └── packet.ts             # ← NEW: Packet parser (to be created)
│   ├── converter/types/          # Excalidraw converters
│   │   ├── flowchart.ts          # Flowchart converter (existing)
│   │   ├── sequence.ts           # Sequence converter (existing)
│   │   ├── class.ts              # Class diagram converter (existing)
│   │   ├── architecture.ts       # Architecture converter (from Story 1.1)
│   │   ├── gitgraph.ts           # GitGraph converter (from Story 1.2)
│   │   ├── erd.ts                # ERD converter (from Story 1.3)
│   │   ├── zenuml.ts             # ZenUML converter (from Story 1.4)
│   │   └── packet.ts             # ← NEW: Packet converter (to be created)
│   ├── utils/                    # Utility functions
│   │   ├── packet-layout.ts      # ← NEW: Grid layout algorithms
│   │   ├── packet-styles.ts      # ← NEW: Visual styling utilities
│   │   └── packet-rendering.ts   # ← NEW: Bit-level rendering
│   ├── __tests__/                # Test files
│   │   ├── parser/
│   │   │   └── packet.test.ts    # ← NEW: Packet parser tests
│   │   ├── converter/types/
│   │   │   └── packet.test.ts    # ← NEW: Packet converter tests
│   │   └── integration/
│   │       └── packet-integration.test.ts # ← NEW: Integration tests
│   ├── parseMermaid.ts           # Main entry point (to be modified)
│   └── ...                      # Other existing files
├── playground/                   # Development playground
│   ├── testcases/               # Test diagram definitions
│   │   ├── architecture.ts      # From Story 1.1
│   │   ├── gitgraph.ts          # From Story 1.2
│   │   ├── erd.ts               # From Story 1.3
│   │   ├── zenuml.ts            # From Story 1.4
│   │   └── packet.ts            # ← NEW: Packet test cases
│   └── ...
├── docs/                        # Documentation
│   └── dev-guide/               # Developer guides
│       ├── STORY-1.1-developer-setup-guide.md
│       ├── STORY-1.2-developer-setup-guide.md
│       ├── STORY-1.3-developer-setup-guide.md
│       ├── STORY-1.4-developer-setup-guide.md
│       └── STORY-1.5-developer-setup-guide.md
└── package.json
```

## Development Workflow

### 1. Understanding Packet Diagram Complexity

Packet diagrams are unique due to:
- **Bit-Level Precision**: Exact bit alignment and positioning required
- **Grid-Based Layout**: Structured representation of packet fields
- **Network Protocol Standards**: Industry-standard color coding and conventions
- **Variable Packet Sizes**: From small headers (16 bits) to large frames (1500+ bits)

**Key Files to Study:**
- `src/parser/erd.ts` - Recent complex parser with field extraction
- `src/converter/types/erd.ts` - Complex layout and styling patterns
- `src/parseMermaid.ts:68-88` - Diagram type routing (add packet detection)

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
- Network Protocol Analyzer extensions (for packet structure context)

## Story 1.5 Implementation Tasks

### Phase 1: Packet Parser Implementation

Create `src/parser/packet.ts`:

```typescript
// Based on pattern from src/parser/erd.ts
export interface Packet {
  type: "packet";
  packets: PacketDefinition[];
  layout: PacketLayout;
}

export interface PacketDefinition {
  id: string;
  name: string;
  totalBits: number;
  fields: PacketField[];
  orientation: 'horizontal' | 'vertical';
  bitOrdering: 'msb-first' | 'lsb-first';
  position?: { x: number; y: number };
}

export interface PacketField {
  id: string;
  name: string;
  startBit: number;
  endBit: number; // inclusive
  bitWidth: number;
  type: FieldType;
  description?: string;
  color?: string;
}

export type FieldType =
  | 'address' | 'port' | 'length' | 'flags'
  | 'checksum' | 'reserved' | 'data' | 'custom';
```

### Phase 2: Grid Layout System

Create `src/utils/packet-layout.ts`:

```typescript
export function generatePacketLayout(packet: PacketDefinition): PacketLayout {
  const cellSize = 20; // pixels per bit
  const cellsPerRow = Math.min(32, packet.totalBits); // 32 bits per row
  const totalRows = Math.ceil(packet.totalBits / cellsPerRow);

  // Calculate precise bit positions
  const bitPositions = new Map<number, CellPosition>();
  for (let bit = 0; bit < packet.totalBits; bit++) {
    const row = Math.floor(bit / cellsPerRow);
    const col = bit % cellsPerRow;

    bitPositions.set(bit, {
      x: col * cellSize,
      y: row * cellSize,
      row,
      col,
    });
  }

  return {
    grid: {
      cellSize,
      cellsPerRow,
      totalRows,
      bitPositions,
    },
    dimensions: {
      width: cellsPerRow * cellSize + 100,
      height: totalRows * cellSize + 100,
    },
  };
}
```

### Phase 3: Bit-Level Rendering System

Create `src/utils/packet-rendering.ts`:

```typescript
export function createBitGrid(packet: PacketDefinition, yOffset: number): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const { grid } = packet.layout;

  // Create grid background
  const gridBackground = {
    id: nanoid(),
    type: 'rectangle',
    x: packet.position!.x,
    y: packet.position!.y + 30,
    width: packet.layout.dimensions.width - 100,
    height: packet.layout.dimensions.height - 50,
    strokeColor: '#1e1e1e',
    backgroundColor: '#ffffff',
    strokeWidth: 2,
  };

  // Create bit numbering labels (0, 1, 2, ... etc)
  // Create byte boundary indicators
  // Create field rectangles with precise alignment

  return elements;
}
```

### Phase 4: Field Type Color System

Create `src/utils/packet-styles.ts`:

```typescript
export const FIELD_COLORS = {
  address: '#3498db',     // Blue for IP/MAC addresses
  port: '#2ecc71',        // Green for port numbers
  length: '#f39c12',      // Orange for length fields
  flags: '#e74c3c',       // Red for flags and control bits
  checksum: '#9b59b6',    // Purple for checksum/CRC
  reserved: '#95a5a6',    // Gray for reserved fields
  data: '#34495e',        // Dark gray for data/payload
  custom: '#1e1e1e',      // Black for custom fields
};

export const FIELD_BACKGROUNDS = {
  address: '#ebf3fd',     // Light blue
  port: '#eafaf1',        // Light green
  length: '#fef9e7',      // Light orange
  flags: '#fdebeb',       // Light red
  checksum: '#f4ecf7',    // Light purple
  reserved: '#f0f0f0',    // Light gray
  data: '#f5f5f5',        // Very light gray
  custom: '#ffffff',      // White
};
```

### Phase 5: Packet Converter Implementation

Create `src/converter/types/packet.ts`:

```typescript
export function convertPacketToExcalidraw(
  parsed: Packet
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert each packet definition
  parsed.packets.forEach((packet, index) => {
    const packetElements = convertPacketDefinition(packet, index);
    elements.push(...packetElements);
  });

  return { elements };
}

function convertPacketDefinition(packet: PacketDefinition, index: number): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];

  // Position packet vertically
  const yOffset = index * (packet.layout.dimensions.height + 50);
  packet.position = { x: 50, y: yOffset };

  // Create grid background
  const gridBackground = createGridBackground(packet, yOffset);
  elements.push(gridBackground);

  // Create bit numbering labels
  const bitLabels = createBitNumberingLabels(packet, yOffset);
  elements.push(...bitLabels);

  // Create field rectangles and labels
  const fieldElements = createFieldElements(packet, yOffset);
  elements.push(...fieldElements);

  return elements;
}
```

### Phase 6: Integration

Modify `src/parseMermaid.ts`:

```typescript
// Add packet import
import { Packet, parseMermaidPacketDiagram } from "./parser/packet.js";

// Add case in switch statement (around line 68)
case "packet": {
  data = parseMermaidPacketDiagram(diagram, svgContainer);
  break;
}
```

### Phase 7: Testing

Create test files:
- `src/__tests__/parser/packet.test.ts`
- `src/__tests__/converter/types/packet.test.ts`
- `src/__tests__/integration/packet-integration.test.ts`
- `playground/testcases/packet.ts`

## Packet-Specific Implementation Details

### 1. Mermaid Packet Syntax Support

```mermaid
packet UDPHeader 64 bits
0-15: Source Port
16-31: Destination Port
32-47: Length
48-63: Checksum
```

**Supported Features to Implement:**
- Packet declarations with total bit count
- Field definitions with bit ranges
- Single-bit fields (e.g., "32: Version")
- Multi-packet layouts in same diagram
- Variable field widths (1-bit to 64-bit)

### 2. Bit Alignment Requirements

- **Grid System**: Each bit represented as equal-width cell (20px)
- **Byte Boundaries**: Clear markers every 8 bits
- **Word Boundaries**: Emphasized every 16/32 bits
- **Precise Positioning**: No floating-point errors in bit calculations
- **Monospace Font**: Essential for maintaining alignment

### 3. Network Protocol Color Coding

```typescript
// Industry-standard color scheme for network engineers
const PROTOCOL_COLORS = {
  'Source Port': '#2ecc71',      // Green
  'Destination Port': '#2ecc71', // Green
  'Source Address': '#3498db',   // Blue
  'Destination Address': '#3498db', // Blue
  'Length': '#f39c12',           // Orange
  'Checksum': '#9b59b6',         // Purple
  'CRC': '#9b59b6',              // Purple
  'Flags': '#e74c3c',            // Red
  'Reserved': '#95a5a6',         // Gray
};
```

### 4. Grid Layout Algorithm

```typescript
// Layout considerations for various packet sizes
const LAYOUT_CONFIG = {
  cellSize: 20,           // pixels per bit
  cellsPerRow: 32,        // bits per row (standard word size)
  maxPacketSize: 1500,    // Ethernet MTU
  fieldSpacing: 2,        // pixels between fields
  labelOffset: 15,        // pixels below field for label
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
- Grid layout algorithm: 90%+ coverage
- Bit alignment precision: 95%+ coverage

### 2. Manual Testing in Playground

Test with various packet types:

1. **Simple UDP Header**:
```mermaid
packet UDPHeader 64 bits
0-15: Source Port
16-31: Destination Port
32-47: Length
48-63: Checksum
```

2. **Complex IPv4 Header**:
```mermaid
packet IPv4Header 160 bits
0-3: Version
4-7: IHL
8-15: Type of Service
16-31: Total Length
// ... more fields
```

3. **Large Ethernet Frame**:
```mermaid
packet EthernetFrame 1216 bits
0-47: Destination MAC
48-95: Source MAC
96-111: EtherType
112-1215: Payload
```

### 3. Performance Testing

- **Small packets** (≤64 bits): <1 second
- **Medium packets** (64-512 bits): <2 seconds
- **Large packets** (512-1500 bits): <3 seconds
- **Memory leak detection**: Repeated conversions of large packets

## Key Dependencies and APIs

### 1. Mermaid Packet API

```typescript
// Packet diagrams may have limited Mermaid.js support
// Custom parsing implementation likely required

const lines = definition.split('\n');
// Parse packet declarations and field definitions manually
```

### 2. Existing Utilities

Import from existing modules:
- `nanoid` - for generating unique IDs
- `src/utils.ts` - helper functions for positioning and text processing
- `src/interfaces.ts` - common type definitions
- Patterns from `src/parser/erd.ts` (field extraction and layout)

### 3. New Utility Modules

Create specific utilities for Packet:
- `src/utils/packet-layout.ts` - grid layout algorithms
- `src/utils/packet-styles.ts` - network protocol styling
- `src/utils/packet-rendering.ts` - bit-level rendering

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. Packet-Specific Considerations

- **Bit Precision**: Use integer calculations only, no floating-point
- **Monospace Font**: Essential for bit-level alignment
- **Grid Consistency**: Maintain consistent cell sizing throughout
- **Color Standards**: Follow network protocol industry conventions

### 3. Testing Requirements

- Test bit alignment accuracy extensively
- Include various packet sizes and field configurations
- Test common network protocols (IPv4, TCP, UDP, Ethernet)
- Performance testing with large packets (Ethernet MTU)
- Visual regression testing for layout consistency

## Debugging Tips

### 1. Parser Debugging

```typescript
// Add console.log to inspect packet syntax parsing
console.log("Packet fields parsed:", fields);
console.log("Bit positions calculated:", bitPositions);
console.log("Field boundaries:", fieldBoundaries);
```

### 2. Layout Debugging

```typescript
// Visualize grid calculations
console.log("Cell positions:", cellPositions);
console.log("Byte boundaries:", byteBoundaries);
console.log("Field dimensions:", fieldDimensions);
```

### 3. Common Issues

- **Bit Alignment Errors**: Ensure integer arithmetic only
- **Font Rendering**: Use monospace font for alignment
- **Large Packet Performance**: Optimize grid rendering for 1500+ bits
- **Color Consistency**: Follow industry-standard protocol color coding

## Next Steps

1. **Study Network Protocols**: Understand common packet structures (IPv4, TCP, UDP, Ethernet)
2. **Research Mermaid Packet**: https://mermaid.js.org/syntax/packet.html
3. **Create development branch**: `git checkout -b feature/packet-parser`
4. **Implement parser**: Start with basic field range parsing
5. **Develop grid system**: Focus on precise bit alignment and positioning
6. **Create rendering system**: Implement bit-level grid and field visualization
7. **Add converter**: Transform parsed data to Excalidraw elements with proper styling
8. **Write comprehensive tests**: Cover various packet types and sizes
9. **Integration**: Add routing logic in parseMermaid.ts
10. **Performance optimization**: Handle large packets efficiently

## Resources

- **Mermaid Packet Documentation**: https://mermaid.js.org/syntax/packet.html
- **Network Protocol Standards**: RFC specifications for IPv4, TCP, UDP, Ethernet
- **Network Engineering Resources**: Common packet structure documentation
- **Excalidraw API Documentation**: https://docs.excalidraw.com/
- **Previous Stories**: Reference implementations from Stories 1.1-1.4
- **Story 1.5 Documentation**: `docs/stories/STORY-1.5-packet-diagram.md`

## Support

For questions during development:
- Reference previous story implementations for patterns
- Study network protocol RFCs for accurate field definitions
- Review Story 1.5 acceptance criteria for requirements
- Use playground for manual testing and validation
- Consult network engineering resources for protocol standards

---

**Remember**: Packet diagrams require exact bit-level precision and adherence to network protocol standards. Focus on creating technically accurate visualizations that network engineers can rely on for protocol documentation, analysis, and educational purposes. Grid alignment and color coding consistency are critical for professional network diagram tools.