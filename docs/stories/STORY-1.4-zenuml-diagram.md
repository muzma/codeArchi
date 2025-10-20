# STORY-1.4: ZenUML Diagram Parser and Converter

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.4
**Priority**: Medium
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** developer using mermaid-to-excalidraw,
**I want** to convert Mermaid ZenUML diagrams to Excalidraw format,
**so that** I can visualize sequence diagrams with ZenUML syntax and advanced control structures in Excalidraw's collaborative canvas.

---

## Business Value

- **Alternative Sequence Syntax**: Provides developers with choice between Mermaid sequence and ZenUML syntax
- **Enhanced Control Structures**: ZenUML offers more sophisticated control flow (loops, alt blocks) than standard sequence diagrams
- **Microservice Documentation**: Better suited for documenting complex microservice interactions and API flows
- **Modern Syntax**: ZenUML's concise syntax appeals to developers familiar with modern programming languages

---

## Acceptance Criteria

### AC1: ZenUML Parser Implementation
- [ ] Create `src/parser/zenuml.ts` file
- [ ] Parser extracts participants (actors, systems, databases) from ZenUML syntax
- [ ] Parser extracts messages between participants with directional information
- [ ] Parser extracts control structures:
  - Alternative blocks (alt/else/end)
  - Loop blocks (loop/end)
  - Optional blocks (opt/end)
  - Parallel blocks (par/end)
  - Critical sections (critical/end)
- [ ] Parser supports message types:
  - Synchronous messages (solid arrows)
  - Asynchronous messages (open arrows)
  - Return messages (dashed lines)
  - Self messages (recursive calls)
- [ ] Parser handles activation bars and lifelines:
  - Automatic activation on message receipt
  - Explicit activation/deactivation commands
  - Nested activation bars for complex scenarios

### AC2: ZenUML Converter Implementation
- [ ] Create `src/converter/types/zenuml.ts` file
- [ ] Converter transforms participants to Excalidraw rectangles with proper labels
- [ ] Converter creates vertical lifelines for each participant
- [ ] Converter renders messages as arrows with appropriate styling:
  - Solid arrows for synchronous calls
  - Open arrows for asynchronous calls
  - Dashed arrows for return messages
  - Curved arrows for self-referencing messages
- [ ] Converter generates activation bars showing when participants are active
- [ ] Converter creates frame boxes for control structures with clear labeling
- [ ] Converter generates unique IDs for all elements using `nanoid`

### AC3: Advanced ZenUML Features
- [ ] Supports nested control structures:
  - Loops within alternative blocks
  - Multiple nested levels of control structures
  - Mixed control structures (alt within loop, etc.)
- [ ] Handles complex message patterns:
  - Multiple parallel execution paths
  - Complex return message routing
  - Message passing between control structure levels
  - Participant creation and destruction during execution
- [ ] Supports ZenUML-specific syntax features:
  - Concise message syntax without parentheses
  - Inline condition expressions
  - Loop counters and iteration variables
  - Return value assignment
- [ ] Advanced participant features:
  - Dynamic participant creation
  - Participant aliasing and renaming
  - Participant type differentiation (actor, system, database)

### AC4: Control Structure Rendering
- [ ] Frame boxes for different control structure types:
  - **alt** boxes: Alternative flow with labeled sections
  - **loop** boxes: Loop constructs with iteration indicators
  - **opt** boxes: Optional execution blocks
  - **par** boxes: Parallel execution regions
  - **critical** boxes: Critical section indicators
- [ ] Nested frame rendering:
  - Proper nesting hierarchy maintained
  - Visual distinction between different frame types
  - Frame borders don't overlap with lifelines
  - Clear labeling with condition text
- [ ] Frame positioning and sizing:
  - Automatic sizing based on content
  - Proper alignment with participant lifelines
  - Sufficient spacing between nested frames
  - Frame labels positioned clearly without overlap

### AC5: Layout and Visual Design
- [ ] Implements intelligent sequence layout algorithm:
  - Participants positioned horizontally with equal spacing
  - Vertical lifelines spanning full diagram height
  - Messages positioned chronologically from top to bottom
  - Activation bars aligned with message timing
  - Control structure frames properly nested and positioned
- [ ] Message routing optimization:
  - Direct horizontal arrows where possible
  - Diagonal routing for cross-participant messages
  - Curved paths for self-referencing messages
  - Minimal message line crossings
- [ ] Text rendering optimization:
  - Message labels positioned above arrows
  - Frame labels clearly visible
  - Participant names in header area
  - Condition text readable within frames

### AC6: Performance and Scalability
- [ ] Handles complex ZenUML diagrams efficiently:
  - 10+ participants with 50+ messages render within 3 seconds
  - Deeply nested control structures (5+ levels) render properly
  - Complex scenarios with mixed control structures maintain performance
  - Memory usage remains stable during large diagram rendering
- [ ] Layout optimization for complex scenarios:
  - Prevents element overlapping in dense diagrams
  - Maintains readability with many participants
  - Optimizes frame nesting for visual clarity
  - Responsive layout that adapts to message density

---

## Integration Verification

### IV1: Coexistence with Mermaid Sequence Diagrams
**Verification**: Test both sequence types
- [ ] Existing Mermaid sequence diagram parser continues to work
- [ ] ZenUML parser routes only ZenUML syntax (not standard sequence)
- [ ] Both sequence types can coexist in same codebase
- [ ] No conflicts between sequence diagram converters

### IV2: ZenUML Type Detection
**Verification**: Test `parseMermaidToExcalidraw()` routing
- [ ] ZenUML diagrams detected by ZenUML syntax patterns
- [ ] Standard sequence diagrams routed to existing parser
- [ ] Mixed or ambiguous syntax handled gracefully
- [ ] Error message displayed for unsupported ZenUML features

### IV3: Visual Quality Assessment
**Verification**: Manual review of rendered diagrams
- [ ] Participant lifelines don't overlap with elements
- [ ] Message arrows follow logical paths
- [ ] Control structure frames properly contain their content
- [ ] Text remains readable at standard zoom levels
- [ ] Activation bars align correctly with messages

### IV4: Complex Scenario Handling
**Verification**: Test with various control structure combinations
- [ ] Nested alt/loop/opt blocks render correctly
- [ ] Parallel execution paths are visually distinct
- [ ] Self-referencing messages use curved paths
- [ ] Complex message flows remain readable
- [ ] Frame nesting doesn't cause visual confusion

---

## Technical Implementation

### File Structure
```
src/
├── parser/
│   └── zenuml.ts                   # NEW
├── converter/types/
│   └── zenuml.ts                   # NEW
├── utils/
│   ├── zenuml-layout.ts            # NEW (layout algorithms)
│   ├── zenuml-styles.ts            # NEW (visual styling)
│   └── zenuml-control-structures.ts # NEW (frame rendering)
└── __tests__/
    ├── parser/
    │   └── zenuml.test.ts          # NEW
    ├── converter/types/
    │   └── zenuml.test.ts          # NEW
    └── integration/
        └── zenuml-integration.test.ts # NEW

playground/testcases/
└── zenuml.ts                       # NEW (example diagrams)
```

### Parser Implementation

```typescript
// src/parser/zenuml.ts
import type { ZenUML } from '../types/zenuml';
import { nanoid } from 'nanoid';

export interface ParsedZenUML {
  id: string;
  type: 'zenuml';
  participants: Map<string, ZenUMLParticipant>;
  messages: ZenUMLMessage[];
  controlStructures: ZenUMLControlStructure[];
  layout: ZenUMLLayout;
}

export interface ZenUMLParticipant {
  id: string;
  name: string;
  type: 'actor' | 'participant' | 'system' | 'database';
  alias?: string;
  position?: {
    x: number;
    y: number;
  };
}

export interface ZenUMLMessage {
  id: string;
  from: string;
  to: string;
  type: 'sync' | 'async' | 'return' | 'create' | 'destroy';
  label: string;
  timestamp: number; // chronological position
  activationId?: string; // associated activation bar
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
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface ZenUMLActivation {
  id: string;
  participantId: string;
  startMessage: number;
  endMessage: number;
  level: number; // for nested activations
}

export interface ZenUMLLayout {
  participants: Map<string, ParticipantLayout>;
  messages: Map<string, MessageLayout>;
  controlStructures: Map<string, ControlStructureLayout>;
  activations: Map<string, ActivationLayout>;
  width: number;
  height: number;
}

export interface ParticipantLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MessageLayout {
  points: [number, number][];
  labelPosition: {
    x: number;
    y: number;
  };
}

export function parseZenUML(mermaidCode: string): ParsedZenUML {
  // ZenUML has different syntax than standard Mermaid
  // Parse line by line rather than using Mermaid.js AST

  const participants = new Map<string, ZenUMLParticipant>();
  const messages: ZenUMLMessage[] = [];
  const controlStructures: ZenUMLControlStructure[] = [];
  const activations: ZenUMLActivation[] = [];

  const lines = mermaidCode.split('\n').filter(line => line.trim());
  let messageIndex = 0;
  const structureStack: ZenUMLControlStructure[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse participant declarations
    if (trimmed.startsWith('@') || trimmed.startsWith('actor ') || trimmed.startsWith('participant ')) {
      parseParticipant(trimmed, participants);
    }
    // Parse control structures
    else if (isControlStructureStart(trimmed)) {
      const structure = parseControlStructureStart(trimmed, messageIndex);
      structureStack.push(structure);
      controlStructures.push(structure);
    }
    else if (isControlStructureEnd(trimmed)) {
      const structure = structureStack.pop();
      if (structure) {
        structure.endMessage = messageIndex - 1;
      }
    }
    // Parse messages
    else if (trimmed.includes('->') || trimmed.includes('-->') || trimmed.includes('=>')) {
      const message = parseMessage(trimmed, messageIndex, participants);
      messages.push(message);

      // Handle activation bars
      handleActivation(message, activations, participants);
      messageIndex++;
    }
  }

  // Generate layout
  const layout = generateZenUMLLayout(
    participants,
    messages,
    controlStructures,
    activations
  );

  return {
    id: nanoid(),
    type: 'zenuml',
    participants,
    messages,
    controlStructures,
    layout,
  };
}

function parseParticipant(line: string, participants: Map<string, ZenUMLParticipant>) {
  // Examples: "actor User", "@API: Service", "participant Database as DB"
  const actorMatch = line.match(/^actor\s+(\w+)/);
  const participantMatch = line.match(/^participant\s+(\w+)/);
  const aliasMatch = line.match(/^@?(\w+):\s*(\w+)/);
  const asMatch = line.match(/(\w+)\s+as\s+(\w+)/);

  let name: string;
  let alias: string | undefined;
  let type: ZenUMLParticipant['type'] = 'participant';

  if (actorMatch) {
    name = actorMatch[1];
    type = 'actor';
  } else if (participantMatch) {
    name = participantMatch[1];
  } else if (aliasMatch) {
    name = aliasMatch[2];
    alias = aliasMatch[1];
  } else if (asMatch) {
    name = asMatch[1];
    alias = asMatch[2];
  } else {
    return; // invalid participant syntax
  }

  participants.set(alias || name, {
    id: nanoid(),
    name: alias || name,
    type,
    alias,
  });
}

function parseMessage(line: string, index: number, participants: Map<string, ZenUMLParticipant>): ZenUMLMessage {
  // Examples: "User->API: login()", "API=>Database: query", "Database--User: result"
  const messageMatch = line.match(/(\w+)\s*(->|-->|=>)\s*(\w+)\s*:\s*(.*)/);
  if (!messageMatch) {
    throw new Error(`Invalid message syntax: ${line}`);
  }

  const [, from, arrow, to, label] = messageMatch;
  const type = getMessageType(arrow);
  const isSelfMessage = from === to;

  // Ensure participants exist
  if (!participants.has(from)) {
    participants.set(from, {
      id: nanoid(),
      name: from,
      type: 'participant',
    });
  }
  if (!participants.has(to)) {
    participants.set(to, {
      id: nanoid(),
      name: to,
      type: 'participant',
    });
  }

  return {
    id: nanoid(),
    from,
    to,
    type,
    label,
    timestamp: index,
    isSelfMessage,
  };
}

function getMessageType(arrow: string): ZenUMLMessage['type'] {
  switch (arrow) {
    case '->': return 'sync';
    case '-->': return 'async';
    case '=>': return 'return';
    default: return 'sync';
  }
}

function isControlStructureStart(line: string): boolean {
  return /^(alt|loop|opt|par|critical)/.test(line.trim());
}

function isControlStructureEnd(line: string): boolean {
  return line.trim() === 'end';
}

function parseControlStructureStart(line: string, messageIndex: number): ZenUMLControlStructure {
  const trimmed = line.trim();
  const typeMatch = trimmed.match(/^(alt|loop|opt|par|critical)/);
  const conditionMatch = trimmed.match(/\s+(.+)$/);

  return {
    id: nanoid(),
    type: typeMatch?.[1] as ZenUMLControlStructure['type'],
    label: conditionMatch?.[1] || '',
    condition: conditionMatch?.[1],
    startMessage: messageIndex,
    endMessage: -1, // Will be set when 'end' is encountered
    nestedStructures: [],
  };
}

function handleActivation(
  message: ZenUMLMessage,
  activations: ZenUMLActivation[],
  participants: Map<string, ZenUMLParticipant>
) {
  if (message.type === 'sync' && !message.isSelfMessage) {
    // Create activation for target participant
    const activation: ZenUMLActivation = {
      id: nanoid(),
      participantId: message.to,
      startMessage: message.timestamp,
      endMessage: -1, // Will be set when return message or end is encountered
      level: 1, // Simplified - could track nesting
    };
    activations.push(activation);
    message.activationId = activation.id;
  }
}
```

### Converter Implementation

```typescript
// src/converter/types/zenuml.ts
import { ExcalidrawElement } from '@excalidraw/excalidraw/types';
import type { ParsedZenUML, ZenUMLParticipant, ZenUMLMessage, ZenUMLControlStructure } from '../../parser/zenuml';
import { nanoid } from 'nanoid';

export function convertZenUMLToExcalidraw(
  parsed: ParsedZenUML
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert participants to lifelines and boxes
  const participantElements = convertParticipantsToElements(parsed.participants);
  elements.push(...participantElements);

  // Convert messages to arrows
  const messageElements = convertMessagesToElements(parsed.messages, parsed.participants);
  elements.push(...messageElements);

  // Convert control structures to frames
  const frameElements = convertControlStructuresToElements(parsed.controlStructures, parsed.participants);
  elements.push(...frameElements);

  return { elements };
}

function convertParticipantsToElements(
  participants: Map<string, ZenUMLParticipant>
): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const participantWidth = 120;
  const participantHeight = 60;

  participants.forEach((participant, index) => {
    const x = index * 200 + 100;
    const y = 50;

    // Update participant position
    participant.position = { x, y };

    // Create participant box
    const participantBox = {
      id: nanoid(),
      type: participant.type === 'actor' ? 'ellipse' : 'rectangle',
      x,
      y,
      width: participantWidth,
      height: participantHeight,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: '#ffffff',
      fillStyle: 'solid',
      strokeWidth: 2,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
    };

    elements.push(participantBox);

    // Create participant label
    const participantLabel = {
      id: nanoid(),
      type: 'text',
      x: x + participantWidth / 2,
      y: y + participantHeight / 2,
      width: participantWidth - 20,
      height: 20,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 1,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      text: participant.name,
      fontSize: 14,
      fontFamily: 1, // monospace
      textAlign: 'center',
      verticalAlign: 'middle',
      containerId: null,
      originalText: participant.name,
      link: null,
    };

    elements.push(participantLabel);

    // Create lifeline
    const lifeline = {
      id: nanoid(),
      type: 'line',
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 1,
      strokeStyle: 'dashed',
      roughness: 0,
      opacity: 100,
      points: [
        [x + participantWidth / 2, y + participantHeight],
        [x + participantWidth / 2, 800], // Extend to reasonable height
      ],
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: null,
      endArrowhead: null,
    };

    elements.push(lifeline);
  });

  return elements;
}

function convertMessagesToElements(
  messages: ZenUMLMessage[],
  participants: Map<string, ZenUMLParticipant>
): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const messageHeight = 30;

  messages.forEach((message, index) => {
    const fromParticipant = participants.get(message.from);
    const toParticipant = participants.get(message.to);

    if (!fromParticipant || !toParticipant) return;

    const fromX = fromParticipant.position!.x + 60; // Center of participant
    const fromY = 150 + index * messageHeight;
    const toX = toParticipant.position!.x + 60;
    const toY = fromY;

    const arrowStyle = getArrowStyle(message.type);

    // Create message arrow
    const messageArrow = {
      id: nanoid(),
      type: 'arrow',
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: arrowStyle.strokeWidth,
      strokeStyle: arrowStyle.strokeStyle,
      roughness: 0,
      opacity: 100,
      points: message.isSelfMessage
        ? [
            [fromX, fromY],
            [fromX + 50, fromY],
            [fromX + 50, fromY + 30],
            [fromX, fromY + 30],
          ]
        : [
            [fromX, fromY],
            [toX, toY],
          ],
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: arrowStyle.startArrowhead,
      endArrowhead: arrowStyle.endArrowhead,
    };

    elements.push(messageArrow);

    // Create message label
    const labelX = message.isSelfMessage ? fromX + 25 : (fromX + toX) / 2;
    const labelY = fromY - 10;

    const messageLabel = {
      id: nanoid(),
      type: 'text',
      x: labelX,
      y: labelY,
      width: 150,
      height: 16,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 1,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      text: message.label,
      fontSize: 12,
      fontFamily: 1, // monospace
      textAlign: 'center',
      verticalAlign: 'bottom',
      containerId: null,
      originalText: message.label,
      link: null,
    };

    elements.push(messageLabel);
  });

  return elements;
}

function convertControlStructuresToElements(
  controlStructures: ZenUMLControlStructure[],
  participants: Map<string, ZenUMLParticipant>
): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];

  controlStructures.forEach((structure) => {
    const frameBox = createControlStructureFrame(structure, participants);
    elements.push(frameBox);

    const frameLabel = createControlStructureLabel(structure, frameBox);
    elements.push(frameLabel);
  });

  return elements;
}

function createControlStructureFrame(
  structure: ZenUMLControlStructure,
  participants: Map<string, ZenUMLParticipant>
): ExcalidrawElement {
  const participantArray = Array.from(participants.values());
  const firstParticipant = participantArray[0];
  const lastParticipant = participantArray[participantArray.length - 1];

  const startX = firstParticipant.position!.x - 20;
  const startY = 150 + structure.startMessage * 30;
  const width = (lastParticipant.position!.x + 140) - startX;
  const height = (structure.endMessage - structure.startMessage + 1) * 30 + 40;

  // Update structure position
  structure.position = { x: startX, y: startY, width, height };

  return {
    id: nanoid(),
    type: 'rectangle',
    x: startX,
    y: startY,
    width,
    height,
    angle: 0,
    strokeColor: getFrameColor(structure.type),
    backgroundColor: getFrameBackgroundColor(structure.type),
    fillStyle: 'solid',
    strokeWidth: 2,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
  };
}

function createControlStructureLabel(
  structure: ZenUMLControlStructure,
  frameBox: ExcalidrawElement
): ExcalidrawElement {
  const labelText = `${structure.type}${structure.condition ? ': ' + structure.condition : ''}`;

  return {
    id: nanoid(),
    type: 'text',
    x: frameBox.x + 10,
    y: frameBox.y + 5,
    width: 200,
    height: 16,
    angle: 0,
    strokeColor: getFrameColor(structure.type),
    backgroundColor: 'transparent',
    fillStyle: 'solid',
    strokeWidth: 1,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
    text: labelText,
    fontSize: 12,
    fontFamily: 1, // monospace
    textAlign: 'left',
    verticalAlign: 'top',
    containerId: null,
    originalText: labelText,
    link: null,
  };
}

function getArrowStyle(messageType: ZenUMLMessage['type']) {
  switch (messageType) {
    case 'sync':
      return {
        strokeWidth: 2,
        strokeStyle: 'solid' as const,
        startArrowhead: null,
        endArrowhead: 'arrow' as const,
      };
    case 'async':
      return {
        strokeWidth: 2,
        strokeStyle: 'solid' as const,
        startArrowhead: null,
        endArrowhead: 'dots' as const,
      };
    case 'return':
      return {
        strokeWidth: 1,
        strokeStyle: 'dashed' as const,
        startArrowhead: null,
        endArrowhead: 'arrow' as const,
      };
    default:
      return {
        strokeWidth: 2,
        strokeStyle: 'solid' as const,
        startArrowhead: null,
        endArrowhead: 'arrow' as const,
      };
  }
}

function getFrameColor(structureType: ZenUMLControlStructure['type']): string {
  switch (structureType) {
    case 'alt': return '#3498db';
    case 'loop': return '#e74c3c';
    case 'opt': return '#f39c12';
    case 'par': return '#2ecc71';
    case 'critical': return '#9b59b6';
    default: return '#1e1e1e';
  }
}

function getFrameBackgroundColor(structureType: ZenUMLControlStructure['type']): string {
  switch (structureType) {
    case 'alt': return '#ebf3fd';
    case 'loop': return '#fdebeb';
    case 'opt': return '#fef9e7';
    case 'par': return '#eafaf1';
    case 'critical': return '#f4ecf7';
    default: return '#ffffff';
  }
}
```

### Layout Algorithm

```typescript
// src/utils/zenuml-layout.ts
import type { ZenUMLParticipant, ZenUMLMessage, ZenUMLControlStructure } from '../parser/zenuml';

export function generateZenUMLLayout(
  participants: Map<string, ZenUMLParticipant>,
  messages: ZenUMLMessage[],
  controlStructures: ZenUMLControlStructure[]
) {
  // Position participants horizontally
  let xOffset = 100;
  participants.forEach((participant) => {
    participant.position = {
      x: xOffset,
      y: 50,
    };
    xOffset += 200;
  });

  return {
    width: xOffset + 100,
    height: Math.max(800, messages.length * 30 + 200),
  };
}
```

---

## Test Cases

### Test Case 1: Simple ZenUML Sequence
```zenuml
actor User
User->API: login()
API->Database: validate credentials
Database-->User: authentication result
```

**Expected Output**:
- 2 participants (User as actor ellipse, API as rectangle)
- 3 messages with appropriate arrow styles
- User->API: solid arrow (sync)
- API->Database: solid arrow (sync)
- Database-->User: dashed arrow (return)
- Clear chronological layout from top to bottom

---

### Test Case 2: Control Structures with Nested Blocks
```zenuml
actor Client
participant Server
participant Database

Client->Server: request data()
alt data in cache
    Server-->Client: return cached data
else data not in cache
    Server->Database: query database()
    loop for each record
        Database-->Server: record data
    end
    Server-->Client: return fresh data
end
```

**Expected Output**:
- 3 participants with lifelines
- alt frame with two sections (data in cache / data not in cache)
- nested loop frame within else section
- Messages properly positioned within control structures
- Frame colors distinguishable (blue for alt, red for loop)

---

### Test Case 3: Parallel Execution and Complex Flow
```zenuml
actor User
participant API Gateway
participant Service A
participant Service B
participant Database

User->API Gateway: process request()
par
    API Gateway->Service A: process part A()
    Service A->Database: update A data()
    Database-->Service A: confirmation
and
    API Gateway->Service B: process part B()
    Service B->Database: update B data()
    Database-->Service B: confirmation
end
API Gateway-->User: processing complete
```

**Expected Output**:
- 5 participants with proper spacing
- par (parallel) frame showing two execution paths
- Parallel messages positioned side by side
- Clear visual distinction between parallel paths
- All messages chronologically ordered within their paths

---

### Test Case 4: Self Messages and Recursive Calls
```zenuml
participant Service
Service->Service: initialize()
Service->Service: validate()
Service->Service: process()
Service->Service: cleanup()
```

**Expected Output**:
- Single participant with lifeline
- Self-referencing messages using curved arrow paths
- Messages arranged vertically on same participant
- Curved arrows clearly show recursive nature
- No overlapping of message arrows

---

### Test Case 5: Complex Microservice Interaction
```zenuml
actor User
participant Gateway
participant Auth Service
participant User Service
participant Order Service
participant Notification Service
participant Database

User->Gateway: place order()
Gateway->Auth Service: validate token()
Auth Service-->Gateway: token valid
Gateway->Order Service: create order()
opt user has premium
    Order Service->User Service: upgrade benefits()
    User Service-->Order Service: benefits applied
end
Order Service->Database: save order()
Database-->Order Service: order saved
Order Service->Notification Service: send confirmation()
Notification Service-->User: order confirmed
Gateway-->User: order created
```

**Expected Output**:
- 7 participants with proper horizontal spacing
- Multiple message types (sync, async, return)
- opt block for conditional premium processing
- Complex message flow across multiple services
- Clear visual hierarchy and readable layout

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV4)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Performance benchmarks met (3 seconds for complex diagrams)
- [ ] Documentation updated (code comments, examples)
- [ ] Playground examples working
- [ ] No regression in existing functionality
- [ ] Visual quality approved by design review

---

## Dependencies

**Blocked By**: STORY-1.1, STORY-1.2, STORY-1.3 - establishes pattern

**Blocks**:
- STORY-1.6 (Diagram Type Detection) - needs ZenUML parser to route to
- STORY-4.3 (Template Content) - needs ZenUML converter for templates

**External Dependencies**:
- Mermaid 10.9.4+ with ZenUML syntax support
- nanoid for unique ID generation

---

## Reference Documentation

- **Mermaid ZenUML Docs**: https://mermaid.js.org/syntax/zenuml.html
- **PRD**: docs/prd.md (FR4) - ZenUML requirements
- **Architecture Doc**: docs/architecture.md (Section 5.1.4, 5.1.5)
- **Epic**: docs/epics/epic-1-new-diagram-types.md
- **Sequence Diagram Standards**: UML sequence diagram notation and best practices

---

## Notes for Developers

### 1. ZenUML Syntax Distinctions
- ZenUML has different syntax than standard Mermaid sequence diagrams
- More concise message syntax without parentheses
- Advanced control structures not available in standard sequence
- Different participant declaration syntax (@prefix, as aliases)

### 2. Control Structure Complexity
- Nested control structures require careful positioning
- Frame boxes must properly contain their content
- Different frame types need visual distinction
- Frame labels should include conditions clearly

### 3. Layout Challenges
- Self-referencing messages need curved arrow paths
- Parallel execution paths require special handling
- Deep nesting of control structures
- Maintaining chronological order within complex flows

### 4. Visual Design Considerations
- Different arrow styles for different message types
- Frame colors should be distinct but harmonious
- Text positioning critical for readability
- Activation bars and lifelines alignment

### 5. Performance Optimization
- Complex control structures can be computationally expensive
- Message routing algorithms for optimal paths
- Frame positioning calculations for nested structures
- Large number of participants optimization

### 6. Future Extensibility
- Support for additional ZenUML features
- Interactive features (clickable messages, participant details)
- Custom styling for different message types
- Animation support for message flows

---

## Story Points Breakdown

- **Parser Implementation**: 2 points (complex ZenUML syntax parsing)
- **Converter Implementation**: 1.5 points (messages, control structures, frames)
- **Control Structure Rendering**: 1 point (nested frames, positioning)
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)