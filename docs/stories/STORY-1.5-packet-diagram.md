# STORY-1.5: Packet Diagram Parser and Converter

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.5
**Priority**: Medium
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** network engineer or protocol designer using mermaid-to-excalidraw,
**I want** to convert Mermaid Packet diagrams to Excalidraw format,
**so that** I can visualize network protocol headers, data packet structures, and bit-level layouts in Excalidraw's collaborative canvas.

---

## Business Value

- **Network Protocol Documentation**: Enables clear visualization of network packet structures for documentation and training
- **Protocol Development**: Helps protocol designers and network engineers understand and communicate packet formats
- **Educational Resource**: Supports network engineering education and certification preparation
- **Technical Communication**: Provides standardized way to document custom protocols and data formats

---

## Acceptance Criteria

### AC1: Packet Diagram Parser Implementation
- [ ] Create `src/parser/packet.ts` file
- [ ] Parser extracts packet bit ranges and field definitions from Mermaid Packet syntax
- [ ] Parser extracts field labels and descriptions
- [ ] Parser supports variable bit widths (1-bit to 64-bit fields)
- [ ] Parser handles multi-byte field alignment
- [ ] Parser extracts field metadata:
  - Field names and labels
  - Bit positions and ranges
  - Field types (numeric, enum, flags, etc.)
  - Descriptive text or comments
- [ ] Parser supports packet hierarchy:
  - Multiple packet definitions in same diagram
  - Packet composition and nesting
  - Optional and conditional fields
  - Variable-length fields

### AC2: Packet Diagram Converter Implementation
- [ ] Create `src/converter/types/packet.ts` file
- [ ] Converter creates grid layout representing packet bits
- [ ] Converter renders labeled sections for each field
- [ ] Converter implements bit numbering system:
  - Clear bit numbering (0-31 for 32-bit words)
  - Most significant bit (MSB) and least significant bit (LSB) labeling
  - Byte boundary indicators
  - Word alignment markers
- [ ] Converter applies proper scaling for different packet sizes:
  - 8-bit, 16-bit, 32-bit, 64-bit widths
  - Automatic layout adjustment based on total packet size
  - Responsive grid that scales to packet complexity
- [ ] Converter generates unique IDs for all elements using `nanoid`

### AC3: Advanced Packet Features
- [ ] Supports complex packet structures:
  - Nested headers and encapsulation
  - Variable-length fields with size indicators
  - Optional fields with conditional rendering
  - Checksum and CRC fields with special highlighting
- [ ] Handles protocol-specific features:
  - IPv4/IPv6 header structures
  - TCP/UDP segment formats
  - Ethernet frame layouts
  - Custom protocol definitions
- [ ] Field type visualization:
  - Different colors for different field types (addresses, ports, lengths, flags)
  - Special styling for reserved fields
  - Highlighting for mandatory vs optional fields
  - Visual distinction for checksum/CRC fields
- [ ] Multi-packet layouts:
  - Side-by-side packet comparison
  - Packet transformation sequences
  - Protocol stack visualization
  - Packet fragmentation visualization

### AC4: Grid Layout and Bit Alignment
- [ ] Implements precise grid layout algorithm:
  - Each bit represented as equal-width cell
  - Byte boundaries clearly marked (every 8 bits)
  - Word boundaries emphasized (every 16/32 bits depending on architecture)
  - Consistent spacing between fields
- [ ] Bit numbering conventions:
  - Support for both big-endian and little-endian bit numbering
  - Clear MSB/LSB indicators
  - Bit position labels at regular intervals
  - Orientation indicators (left-to-right, right-to-left)
- [ ] Field boundary rendering:
  - Clear visual separation between fields
  - Field labels positioned optimally
  - Long field names handled with wrapping or truncation
  - Field descriptions in tooltips or side panels

### AC5: Text Rendering and Typography
- [ ] Monospace font for bit-level alignment
- [ ] Optimal font size for readability at various zoom levels
- [ ] Text positioning that maintains bit alignment
- [ ] Support for field annotations and descriptions
- [ ] Multi-line text handling for long field descriptions
- [ ] Color coding for different field types:
  - Address fields (IP, MAC) - blue theme
  - Port numbers - green theme
  - Length fields - orange theme
  - Flags and control bits - red theme
  - Checksum/CRC - purple theme
  - Reserved fields - gray theme

### AC6: Performance and Scalability
- [ ] Handles large packet diagrams efficiently:
  - 1500+ byte packets (Ethernet MTU) render within 3 seconds
  - Complex protocols with many fields maintain performance
  - Multiple packet layouts in single diagram render efficiently
  - Memory usage remains stable during large packet rendering
- [ ] Layout optimization for various packet sizes:
  - Automatic scaling for very large packets
  - Responsive layout that adapts to available space
  - Optimized rendering for common packet sizes (Ethernet, IP, TCP)
  - Zoom functionality that maintains text readability

---

## Integration Verification

### IV1: Backward Compatibility
**Verification**: Run all existing tests
- [ ] All existing flowchart tests pass (100%)
- [ ] All existing sequence diagram tests pass (100%)
- [ ] All existing class diagram tests pass (100%)
- [ ] All existing architecture diagram tests pass (100%)
- [ ] All existing GitGraph diagram tests pass (100%)
- [ ] All existing ERD diagram tests pass (100%)
- [ ] All existing ZenUML diagram tests pass (100%)
- [ ] No changes to existing converter output (visual regression)

### IV2: Packet Type Detection
**Verification**: Test `parseMermaidToExcalidraw()` routing
- [ ] Packet diagrams detected by `packet` keyword
- [ ] Parser correctly routed when packet diagram provided
- [ ] Mixed case variations handled (`packet`, `Packet`, `  packet`)
- [ ] Error message displayed for unsupported packet syntax

### IV3: Bit Alignment Precision
**Verification**: Technical accuracy verification
- [ ] Bit boundaries align precisely to grid
- [ ] Byte boundaries occur at correct positions (every 8 bits)
- [ ] Field widths calculated correctly for various bit sizes
- [ ] Monospace font maintains alignment across different zoom levels
- [ ] No floating-point precision errors in positioning

### IV4: Visual Quality Assessment
**Verification**: Manual review of rendered diagrams
- [ ] Grid lines are clear and consistently spaced
- [ ] Field labels don't overlap with grid lines
- [ ] Text remains readable at standard zoom levels
- [ ] Color coding is consistent and meaningful
- [ ] Large packets remain navigable and comprehensible

---

## Technical Implementation

### File Structure
```
src/
├── parser/
│   └── packet.ts                   # NEW
├── converter/types/
│   └── packet.ts                   # NEW
├── utils/
│   ├── packet-layout.ts            # NEW (grid layout algorithms)
│   ├── packet-styles.ts            # NEW (visual styling)
│   └── packet-rendering.ts         # NEW (bit-level rendering)
└── __tests__/
    ├── parser/
    │   └── packet.test.ts          # NEW
    ├── converter/types/
    │   └── packet.test.ts          # NEW
    └── integration/
        └── packet-integration.test.ts # NEW

playground/testcases/
└── packet.ts                       # NEW (example diagrams)
```

### Parser Implementation

```typescript
// src/parser/packet.ts
import type { Packet } from '../types/packet';
import { nanoid } from 'nanoid';

export interface ParsedPacket {
  id: string;
  type: 'packet';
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
  position?: {
    x: number;
    y: number;
  };
}

export interface PacketField {
  id: string;
  name: string;
  startBit: number;
  endBit: number; // inclusive
  bitWidth: number;
  type: FieldType;
  description?: string;
  value?: string | number;
  isOptional?: boolean;
  isVariableLength?: boolean;
  color?: string;
}

export type FieldType =
  | 'address'
  | 'port'
  | 'length'
  | 'flags'
  | 'checksum'
  | 'reserved'
  | 'data'
  | 'custom';

export interface PacketLayout {
  grid: GridLayout;
  text: TextLayout;
  dimensions: {
    width: number;
    height: number;
  };
}

export interface GridLayout {
  cellSize: number;
  cellsPerRow: number;
  totalRows: number;
  bitPositions: Map<number, CellPosition>;
}

export interface TextLayout {
  fontSize: number;
  fontFamily: string;
  labelPositions: Map<string, LabelPosition>;
}

export interface CellPosition {
  x: number;
  y: number;
  row: number;
  col: number;
}

export interface LabelPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  align: 'center' | 'left' | 'right';
  valign: 'top' | 'middle' | 'bottom';
}

export function parsePacket(mermaidCode: string): ParsedPacket {
  // Packet diagrams have unique syntax - parse manually
  const packets: PacketDefinition[] = [];
  const lines = mermaidCode.split('\n').filter(line => line.trim());

  let currentPacket: PacketDefinition | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse packet declaration
    if (trimmed.toLowerCase().startsWith('packet')) {
      currentPacket = parsePacketDeclaration(trimmed);
      packets.push(currentPacket);
    }
    // Parse field definitions
    else if (currentPacket && trimmed.includes(':')) {
      const field = parseFieldDefinition(trimmed, currentPacket);
      currentPacket.fields.push(field);
    }
  }

  // Generate layout for each packet
  packets.forEach(packet => {
    packet.layout = generatePacketLayout(packet);
  });

  return {
    id: nanoid(),
    type: 'packet',
    packets,
    layout: {
      grid: { cellSize: 20, cellsPerRow: 32, totalRows: 1, bitPositions: new Map() },
      text: { fontSize: 12, fontFamily: 'monospace', labelPositions: new Map() },
      dimensions: { width: 800, height: 200 },
    },
  };
}

function parsePacketDeclaration(line: string): PacketDefinition {
  // Example: "packet IPv4Header 160 bits"
  const match = line.match(/packet\s+(\w+)(?:\s+(\d+)\s+bits)?/i);
  if (!match) {
    throw new Error(`Invalid packet declaration: ${line}`);
  }

  const [, name, totalBitsStr] = match;
  const totalBits = totalBitsStr ? parseInt(totalBitsStr) : 0;

  return {
    id: nanoid(),
    name,
    totalBits,
    fields: [],
    orientation: 'horizontal',
    bitOrdering: 'msb-first',
  };
}

function parseFieldDefinition(line: string, packet: PacketDefinition): PacketField {
  // Examples: "0-15: Source Port", "16-31: Destination Port", "32: Version"
  const match = line.match(/^(\d+)(?:-(\d+))?\s*:\s*(.+)$/);
  if (!match) {
    throw new Error(`Invalid field definition: ${line}`);
  }

  const [, startBitStr, endBitStr, label] = match;
  const startBit = parseInt(startBitStr);
  const endBit = endBitStr ? parseInt(endBitStr) : startBit;
  const bitWidth = endBit - startBit + 1;

  const fieldType = inferFieldType(label);
  const color = getFieldColor(fieldType);

  return {
    id: nanoid(),
    name: label.trim(),
    startBit,
    endBit,
    bitWidth,
    type: fieldType,
    color,
  };
}

function inferFieldType(label: string): FieldType {
  const lowerLabel = label.toLowerCase();

  if (lowerLabel.includes('version') || lowerLabel.includes('header')) {
    return 'flags';
  } else if (lowerLabel.includes('address') || lowerLabel.includes('ip') || lowerLabel.includes('mac')) {
    return 'address';
  } else if (lowerLabel.includes('port')) {
    return 'port';
  } else if (lowerLabel.includes('length') || lowerLabel.includes('size')) {
    return 'length';
  } else if (lowerLabel.includes('checksum') || lowerLabel.includes('crc')) {
    return 'checksum';
  } else if (lowerLabel.includes('reserved')) {
    return 'reserved';
  } else if (lowerLabel.includes('flag')) {
    return 'flags';
  } else if (lowerLabel.includes('data') || lowerLabel.includes('payload')) {
    return 'data';
  }

  return 'custom';
}

function getFieldColor(fieldType: FieldType): string {
  switch (fieldType) {
    case 'address': return '#3498db';
    case 'port': return '#2ecc71';
    case 'length': return '#f39c12';
    case 'flags': return '#e74c3c';
    case 'checksum': return '#9b59b6';
    case 'reserved': return '#95a5a6';
    case 'data': return '#34495e';
    default: return '#1e1e1e';
  }
}

function generatePacketLayout(packet: PacketDefinition): PacketLayout {
  const cellSize = 20;
  const cellsPerRow = Math.min(32, packet.totalBits); // 32 bits per row
  const totalRows = Math.ceil(packet.totalBits / cellsPerRow);

  const grid: GridLayout = {
    cellSize,
    cellsPerRow,
    totalRows,
    bitPositions: new Map(),
  };

  // Calculate bit positions
  for (let bit = 0; bit < packet.totalBits; bit++) {
    const row = Math.floor(bit / cellsPerRow);
    const col = bit % cellsPerRow;

    grid.bitPositions.set(bit, {
      x: col * cellSize,
      y: row * cellSize,
      row,
      col,
    });
  }

  return {
    grid,
    text: {
      fontSize: 10,
      fontFamily: 'monospace',
      labelPositions: new Map(),
    },
    dimensions: {
      width: cellsPerRow * cellSize + 100, // Extra space for labels
      height: totalRows * cellSize + 100,
    },
  };
}
```

### Converter Implementation

```typescript
// src/converter/types/packet.ts
import { ExcalidrawElement } from '@excalidraw/excalidraw/types';
import type { ParsedPacket, PacketDefinition, PacketField } from '../../parser/packet';
import { nanoid } from 'nanoid';

export function convertPacketToExcalidraw(
  parsed: ParsedPacket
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
  const { layout } = packet;

  // Position packet vertically
  const yOffset = index * (layout.dimensions.height + 50);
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

  // Create packet title
  const titleElement = createPacketTitle(packet, yOffset);
  elements.push(titleElement);

  return elements;
}

function createGridBackground(packet: PacketDefinition, yOffset: number): ExcalidrawElement {
  const { grid, dimensions } = packet.layout;

  return {
    id: nanoid(),
    type: 'rectangle',
    x: packet.position!.x,
    y: packet.position!.y + 30,
    width: dimensions.width - 100,
    height: dimensions.height - 50,
    angle: 0,
    strokeColor: '#1e1e1e',
    backgroundColor: '#ffffff',
    fillStyle: 'solid',
    strokeWidth: 2,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
  };
}

function createBitNumberingLabels(packet: PacketDefinition, yOffset: number): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const { grid } = packet.layout;

  // Create column headers (bit numbers)
  for (let col = 0; col < grid.cellsPerRow; col++) {
    const bitNumber = packet.bitOrdering === 'msb-first'
      ? packet.totalBits - 1 - col
      : col;

    const bitLabel = {
      id: nanoid(),
      type: 'text',
      x: packet.position!.x + col * grid.cellSize + grid.cellSize / 2,
      y: packet.position!.y + 15,
      width: grid.cellSize,
      height: 12,
      angle: 0,
      strokeColor: '#666666',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 1,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      text: bitNumber.toString(),
      fontSize: 8,
      fontFamily: 1, // monospace
      textAlign: 'center',
      verticalAlign: 'middle',
      containerId: null,
      originalText: bitNumber.toString(),
      link: null,
    };

    elements.push(bitLabel);
  }

  // Add byte boundary indicators
  for (let byte = 1; byte <= Math.ceil(packet.totalBits / 8); byte++) {
    const bitPos = byte * 8;
    if (bitPos < packet.totalBits) {
      const boundaryLine = {
        id: nanoid(),
        type: 'line',
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        angle: 0,
        strokeColor: '#cccccc',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 1,
        strokeStyle: 'dashed',
        roughness: 0,
        opacity: 100,
        points: [
          [packet.position!.x + bitPos * grid.cellSize, packet.position!.y + 30],
          [packet.position!.x + bitPos * grid.cellSize, packet.position!.y + packet.layout.dimensions.height - 20],
        ],
        lastCommittedPoint: null,
        startBinding: null,
        endBinding: null,
        startArrowhead: null,
        endArrowhead: null,
      };

      elements.push(boundaryLine);
    }
  }

  return elements;
}

function createFieldElements(packet: PacketDefinition, yOffset: number): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const { grid } = packet.layout;

  packet.fields.forEach((field) => {
    // Create field rectangle
    const fieldRect = createFieldRectangle(packet, field);
    elements.push(fieldRect);

    // Create field label
    const fieldLabel = createFieldLabel(packet, field);
    elements.push(fieldLabel);
  });

  return elements;
}

function createFieldRectangle(packet: PacketDefinition, field: PacketField): ExcalidrawElement {
  const { grid } = packet.layout;
  const startPos = grid.bitPositions.get(field.startBit);
  const endPos = grid.bitPositions.get(field.endBit);

  if (!startPos || !endPos) {
    throw new Error(`Invalid bit positions for field: ${field.name}`);
  }

  const x = packet.position!.x + startPos.x;
  const y = packet.position!.y + 30 + startPos.y;
  const width = (field.endBit - field.startBit + 1) * grid.cellSize;
  const height = grid.cellSize;

  return {
    id: nanoid(),
    type: 'rectangle',
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor: field.color || '#1e1e1e',
    backgroundColor: getFieldBackgroundColor(field.color),
    fillStyle: 'solid',
    strokeWidth: 1,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
  };
}

function createFieldLabel(packet: PacketDefinition, field: PacketField): ExcalidrawElement {
  const { grid } = packet.layout;
  const startPos = grid.bitPositions.get(field.startBit);
  const endPos = grid.bitPositions.get(field.endBit);

  if (!startPos || !endPos) {
    throw new Error(`Invalid bit positions for field: ${field.name}`);
  }

  const fieldWidth = (field.endBit - field.startBit + 1) * grid.cellSize;
  const x = packet.position!.x + startPos.x + fieldWidth / 2;
  const y = packet.position!.y + 30 + startPos.y + grid.cellSize + 15;

  return {
    id: nanoid(),
    type: 'text',
    x,
    y,
    width: fieldWidth + 20,
    height: 20,
    angle: 0,
    strokeColor: field.color || '#1e1e1e',
    backgroundColor: 'transparent',
    fillStyle: 'solid',
    strokeWidth: 1,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
    text: field.name,
    fontSize: 10,
    fontFamily: 1, // monospace
    textAlign: 'center',
    verticalAlign: 'top',
    containerId: null,
    originalText: field.name,
    link: null,
  };
}

function createPacketTitle(packet: PacketDefinition, yOffset: number): ExcalidrawElement {
  return {
    id: nanoid(),
    type: 'text',
    x: packet.position!.x,
    y: packet.position!.y,
    width: 200,
    height: 20,
    angle: 0,
    strokeColor: '#1e1e1e',
    backgroundColor: 'transparent',
    fillStyle: 'solid',
    strokeWidth: 1,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
    text: `${packet.name} (${packet.totalBits} bits)`,
    fontSize: 14,
    fontFamily: 1, // monospace
    textAlign: 'left',
    verticalAlign: 'top',
    containerId: null,
    originalText: `${packet.name} (${packet.totalBits} bits)`,
    link: null,
  };
}

function getFieldBackgroundColor(color?: string): string {
  if (!color) return '#ffffff';

  // Create lighter version of field color
  const colorMap: Record<string, string> = {
    '#3498db': '#ebf3fd', // address - light blue
    '#2ecc71': '#eafaf1', // port - light green
    '#f39c12': '#fef9e7', // length - light orange
    '#e74c3c': '#fdebeb', // flags - light red
    '#9b59b6': '#f4ecf7', // checksum - light purple
    '#95a5a6': '#f0f0f0', // reserved - light gray
    '#34495e': '#f5f5f5', // data - very light gray
  };

  return colorMap[color] || '#ffffff';
}
```

---

## Test Cases

### Test Case 1: Simple UDP Header
```mermaid
packet UDPHeader 64 bits
0-15: Source Port
16-31: Destination Port
32-47: Length
48-63: Checksum
```

**Expected Output**:
- Grid layout with 64 bits (2 rows of 32 bits)
- 4 field rectangles with appropriate colors (green for ports, orange for length, purple for checksum)
- Bit numbering from 0-63
- Field labels positioned below each field
- Byte boundaries at bit positions 8, 16, 24, 32, 40, 48, 56

---

### Test Case 2: IPv4 Header Structure
```mermaid
packet IPv4Header 160 bits
0-3: Version
4-7: IHL
8-15: Type of Service
16-31: Total Length
32-47: Identification
48-50: Flags
51-63: Fragment Offset
64-79: TTL
80-95: Protocol
96-111: Header Checksum
112-143: Source Address
144-175: Destination Address
```

**Expected Output**:
- Grid layout with 160 bits (5 rows of 32 bits)
- Multiple field types with appropriate color coding
- Address fields (blue) for Source and Destination
- Checksum field (purple) clearly marked
- Proper alignment on 32-bit boundaries

---

### Test Case 3: TCP Header with Options
```mermaid
packet TCPHeader 320 bits
0-15: Source Port
16-31: Destination Port
32-63: Sequence Number
64-95: Acknowledgment Number
96-99: Data Offset
100-105: Reserved
106-111: Flags
112-127: Window Size
128-143: Checksum
144-159: Urgent Pointer
160-319: Options (variable)
```

**Expected Output**:
- Grid layout with 320 bits (10 rows of 32 bits)
- Port fields in green
- Sequence and ACK numbers in default color
- Flags field in red
- Options field shown as single large area
- Clear bit numbering throughout

---

### Test Case 4: Ethernet Frame
```mermaid
packet EthernetFrame 1216 bits
0-47: Destination MAC
48-95: Source MAC
96-111: EtherType
112-1215: Payload (variable)
```

**Expected Output**:
- Grid layout with 1216 bits (38 rows of 32 bits)
- MAC address fields in blue
- EtherType in orange
- Large payload area
- Bit numbering from 0-1215
- Efficient rendering of large packet

---

### Test Case 5: Custom Protocol with Mixed Field Sizes
```mermaid
packet CustomProtocol 88 bits
0-1: Version
2-3: Type
4-7: Reserved
8-23: Session ID
24-39: Sequence Number
40-55: Timestamp
56-71: Data Length
72-87: CRC
```

**Expected Output**:
- Grid layout with 88 bits (3 rows of 32 bits)
- Various field sizes (2-bit, 4-bit, 16-bit)
- Version field in red (flags)
- Session ID and Sequence in default color
- CRC field in purple
- Reserved fields in gray

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV4)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Performance benchmarks met (3 seconds for large packets)
- [ ] Documentation updated (code comments, examples)
- [ ] Playground examples working
- [ ] No regression in existing functionality
- [ ] Bit alignment accuracy verified

---

## Dependencies

**Blocked By**: STORY-1.1, STORY-1.2, STORY-1.3, STORY-1.4 - establishes pattern

**Blocks**:
- STORY-1.6 (Diagram Type Detection) - needs Packet parser to route to
- STORY-4.3 (Template Content) - needs Packet converter for templates

**External Dependencies**:
- Mermaid 10.9.4+ with packet syntax support
- nanoid for unique ID generation

---

## Reference Documentation

- **Mermaid Packet Docs**: https://mermaid.js.org/syntax/packet.html
- **PRD**: docs/prd.md (FR5) - Packet diagram requirements
- **Architecture Doc**: docs/architecture.md (Section 5.1.4, 5.1.5)
- **Epic**: docs/epics/epic-1-new-diagram-types.md
- **Network Protocol Standards**: RFC specifications for common protocols

---

## Notes for Developers

### 1. Bit-Level Precision
- Packet diagrams require exact bit alignment
- No floating-point positioning errors allowed
- Monospace font critical for alignment
- Grid-based rendering essential

### 2. Layout Complexity
- Variable packet sizes require dynamic grid generation
- Multi-row layouts for packets > 32 bits
- Field positioning must respect bit boundaries
- Label positioning optimization for readability

### 3. Visual Design Considerations
- Color coding should be intuitive for network engineers
- Field type recognition through consistent styling
- Text size optimization for various zoom levels
- Grid lines and boundaries clearly visible

### 4. Performance Challenges
- Large packets (1500+ bits) can impact performance
- Grid rendering optimization needed
- Text layout caching for complex diagrams
- Memory management for large bit position maps

### 5. Testing Strategy
- Include common network protocols (IPv4, TCP, UDP, Ethernet)
- Test with various packet sizes and field configurations
- Verify bit alignment accuracy
- Performance testing with large packets

### 6. Future Extensibility
- Support for additional packet features
- Interactive packet exploration
- Protocol validation and analysis
- Custom protocol definition support

---

## Story Points Breakdown

- **Parser Implementation**: 2 points (complex packet syntax parsing)
- **Converter Implementation**: 1.5 points (grid layout, bit alignment)
- **Visual Rendering**: 1 point (field styling, text positioning)
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)