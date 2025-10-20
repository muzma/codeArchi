# STORY-1.3: Entity Relationship Diagram (ERD) Parser and Converter

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.3
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** database designer or data architect using mermaid-to-excalidraw,
**I want** to convert Mermaid Entity Relationship diagrams to Excalidraw format,
**so that** I can visualize database schemas, entity relationships, and data models in Excalidraw's collaborative canvas.

---

## Business Value

- **Data Modeling**: ERD support attracts database designers and data architects as new users
- **Documentation**: Enables automatic generation of database schema diagrams for documentation
- **Team Collaboration**: Visual representation of data relationships improves team communication
- **Education**: Helps developers understand complex database relationships visually

---

## Acceptance Criteria

### AC1: ERD Parser Implementation
- [ ] Create `src/parser/erd.ts` file
- [ ] Parser extracts entities (tables) from Mermaid ERD syntax
- [ ] Parser extracts attributes with their types and constraints
- [ ] Parser extracts relationships between entities
- [ ] Parser extracts relationship cardinality:
  - One-to-one (1:1)
  - One-to-many (1:N)
  - Many-to-many (M:N)
  - Zero or one (0..1)
  - Zero or many (0..N)
- [ ] Parser handles attribute modifiers:
  - Primary keys (PK)
  - Foreign keys (FK)
  - Composite keys
  - Null constraints
  - Default values
- [ ] Parser supports attribute types:
  - Standard SQL types (VARCHAR, INT, TEXT, DATE, etc.)
  - Custom types
  - Auto-increment fields
  - Enum types

### AC2: ERD Converter Implementation
- [ ] Create `src/converter/types/erd.ts` file
- [ ] Converter transforms entities to Excalidraw rectangles with proper sizing
- [ ] Converter transforms attributes to text lists within entity boxes
- [ ] Converter creates labeled arrows for relationships with cardinality notation
- [ ] Converter applies visual distinction for different attribute types:
  - Primary keys: bold or underlined text
  - Foreign keys: italic text or different color
  - Required fields: visual indicator (asterisk)
  - Optional fields: regular text
- [ ] Converter generates unique IDs for all elements using `nanoid`
- [ ] Converter implements intelligent layout algorithm to minimize line crossings

### AC3: Advanced ERD Features
- [ ] Supports complex relationship patterns:
  - Recursive relationships (self-referencing entities)
  - Ternary relationships (involving three entities)
  - Weak entities (dependent entities)
  - Associative entities (for many-to-many relationships)
- [ ] Handles entity inheritance and generalization:
  - ISA relationships (is-a relationships)
  - Superclass/subclass hierarchies
  - Category relationships
- [ ] Supports constraint notation:
  - Total participation
  - Partial participation
  - Disjoint constraints
  - Overlap constraints
- [ ] Advanced attribute features:
  - Derived attributes (computed fields)
  - Multi-valued attributes
  - Composite attributes (nested attributes)

### AC4: Layout and Visual Design
- [ ] Implements intelligent entity layout algorithm:
  - Entities positioned to minimize relationship line crossings
  - Sufficient spacing between entities (100-150px)
  - Automatic entity sizing based on content
  - Relationship lines with optimal routing
- [ ] Text rendering optimization:
  - Attribute text formatted with type information
  - Clear visual separation between attributes
  - Font size optimization for readability
  - Text wrapping for long attribute names
- [ ] Visual hierarchy and styling:
  - Primary keys visually prominent (bold, underline)
  - Foreign keys clearly marked (italic, different color)
  - Entity titles distinct from attributes
  - Relationship labels positioned clearly

### AC5: Cardinality and Relationship Rendering
- [ ] Supports all cardinality notations:
  - **One**: Single line
  - **Many**: Crow's foot notation (three-pronged fork)
  - **Zero**: Circle notation
  - **One or Many**: Line with crow's foot
  - **Zero or One**: Line with circle
- [ ] Relationship line styles:
  - Solid lines for mandatory relationships
  - Dashed lines for optional relationships
  - Different line weights for relationship strength
- [ ] Cardinality positioning:
  - Cardinality labels positioned near destination entity
  - Clear, readable notation
  - Consistent positioning across all relationships

### AC6: Performance and Scalability
- [ ] Handles large schemas efficiently:
  - 10+ entities with 5+ attributes each render within 3 seconds
  - Complex schemas with 20+ entities render within 5 seconds
  - Memory usage remains stable during large diagram rendering
  - No performance degradation with recursive relationships
- [ ] Layout optimization for large diagrams:
  - Prevents entity overlapping
  - Minimizes relationship line crossings
  - Maintains readability at different zoom levels
  - Responsive layout that adapts to content

---

## Integration Verification

### IV1: Backward Compatibility
**Verification**: Run all existing tests
- [ ] All existing flowchart tests pass (100%)
- [ ] All existing sequence diagram tests pass (100%)
- [ ] All existing class diagram tests pass (100%)
- [ ] All existing architecture diagram tests pass (100%)
- [ ] All existing GitGraph diagram tests pass (100%)
- [ ] No changes to existing converter output (visual regression)

### IV2: ERD Type Detection
**Verification**: Test `parseMermaidToExcalidraw()` routing
- [ ] ERD diagrams detected by `erDiagram` keyword
- [ ] Parser correctly routed when ERD diagram provided
- [ ] Mixed case variations handled (`erdiagram`, `ERDiagram`, `  erDiagram`)
- [ ] Error message displayed for unsupported ERD syntax

### IV3: Layout Quality
**Verification**: Manual review of rendered diagrams
- [ ] Entity boxes don't overlap
- [ ] Relationship lines don't cross unnecessarily
- [ ] Text remains readable at standard zoom levels
- [ ] Cardinality notation is clear and accurate
- [ ] Large schemas maintain visual clarity

### IV4: Schema Complexity Handling
**Verification**: Test with various schema patterns
- [ ] Simple schemas (2-3 entities) render correctly
- [ ] Medium schemas (5-10 entities) maintain layout quality
- [ ] Complex schemas (15+ entities) remain readable
- [ ] Recursive relationships render without infinite loops
- [ ] Many-to-many relationships show correctly with associative entities

---

## Technical Implementation

### File Structure
```
src/
├── parser/
│   └── erd.ts                      # NEW
├── converter/types/
│   └── erd.ts                      # NEW
├── utils/
│   ├── erd-layout.ts               # NEW (layout algorithms)
│   ├── erd-styles.ts               # NEW (visual styling)
│   └── erd-cardinality.ts          # NEW (cardinality rendering)
└── __tests__/
    ├── parser/
    │   └── erd.test.ts             # NEW
    ├── converter/types/
    │   └── erd.test.ts             # NEW
    └── integration/
        └── erd-integration.test.ts # NEW

playground/testcases/
└── erd.ts                          # NEW (example diagrams)
```

### Parser Implementation

```typescript
// src/parser/erd.ts
import type { ERD } from '../types/erd';
import { nanoid } from 'nanoid';

export interface ParsedERD {
  id: string;
  type: 'erd';
  entities: Map<string, ERDEntity>;
  relationships: ERDRelationship[];
  layout: ERDLayout;
}

export interface ERDEntity {
  id: string;
  name: string;
  attributes: ERDAttribute[];
  position?: {
    x: number;
    y: number;
  };
  size?: {
    width: number;
    height: number;
  };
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
  comment?: string;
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

export interface ERDLayout {
  entities: Map<string, EntityLayout>;
  relationships: Map<string, RelationshipLayout>;
  width: number;
  height: number;
}

export interface EntityLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RelationshipLayout {
  points: [number, number][];
  labelPosition: {
    x: number;
    y: number;
  };
}

export function parseERD(mermaidCode: string): ParsedERD {
  // Use Mermaid.js to parse and validate syntax
  const mermaid = require('mermaid');
  const graph = mermaid.mermaidAPI.getGraph(mermaidCode);

  // Extract ERD-specific data
  const entities = new Map<string, ERDEntity>();
  const relationships: ERDRelationship[] = [];

  // Parse ERD syntax
  const lines = mermaidCode.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse entity declarations
    if (trimmed.includes('{')) {
      parseEntity(trimmed, entities);
    }
    // Parse relationships
    else if (trimmed.includes('--')) {
      parseRelationship(trimmed, entities, relationships);
    }
  }

  // Generate layout
  const layout = generateERDLayout(entities, relationships);

  return {
    id: nanoid(),
    type: 'erd',
    entities,
    relationships,
    layout,
  };
}

function parseEntity(line: string, entities: Map<string, ERDEntity>) {
  // Example: USER { int id PK, string name, string email FK }
  const match = line.match(/(\w+)\s*\{([^}]+)\}/);
  if (!match) return;

  const [, entityName, attributesStr] = match;
  const attributes: ERDAttribute[] = [];

  attributesStr.split(',').forEach(attrStr => {
    const trimmed = attrStr.trim();
    const parts = trimmed.split(/\s+/);

    if (parts.length >= 2) {
      const [type, name, ...modifiers] = parts;
      attributes.push({
        id: nanoid(),
        name,
        type,
        isPrimaryKey: modifiers.includes('PK'),
        isForeignKey: modifiers.includes('FK'),
        isRequired: modifiers.includes('NOT') && modifiers.includes('NULL'),
        isUnique: modifiers.includes('UNIQUE'),
      });
    }
  });

  entities.set(entityName, {
    id: nanoid(),
    name: entityName,
    attributes,
  });
}

function parseRelationship(
  line: string,
  entities: Map<string, ERDEntity>,
  relationships: ERDRelationship[]
) {
  // Example: USER ||--o{ ORDER : places
  const match = line.match(/(\w+)\s+(\S+)\s+(\w+)\s*:\s*(\w+)?/);
  if (!match) return;

  const [, fromEntity, cardinalityStr, toEntity, label] = match;

  // Parse cardinality (simplified)
  const [fromCard, toCard] = parseCardinality(cardinalityStr);

  const relationship: ERDRelationship = {
    id: nanoid(),
    fromEntity,
    toEntity,
    fromCardinality: fromCard,
    toCardinality: toCard,
    label,
  };

  relationships.push(relationship);
}

function parseCardinality(cardinalityStr: string): [CardinalityType, CardinalityType] {
  // Simplified cardinality parsing
  if (cardinalityStr.includes('o{')) return ['1', '0..N'];
  if (cardinalityStr.includes('|o')) return ['0..1', '1'];
  if (cardinalityStr.includes('||')) return ['1', '1'];
  if (cardinalityStr.includes('}o')) return ['N', '0..1'];

  return ['1', 'N']; // default
}
```

### Converter Implementation

```typescript
// src/converter/types/erd.ts
import { ExcalidrawElement } from '@excalidraw/excalidraw/types';
import type { ParsedERD, ERDEntity, ERDRelationship, ERDAttribute } from '../../parser/erd';
import { nanoid } from 'nanoid';

export function convertERDToExcalidraw(
  parsed: ParsedERD
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert entities to rectangles with attributes
  const entityElements = convertEntitiesToElements(parsed.entities);
  elements.push(...entityElements);

  // Convert relationships to arrows with cardinality
  const relationshipElements = convertRelationshipsToElements(
    parsed.relationships,
    parsed.entities
  );
  elements.push(...relationshipElements);

  return { elements };
}

function convertEntitiesToElements(
  entities: Map<string, ERDEntity>
): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];

  entities.forEach((entity) => {
    // Create entity rectangle
    const entityBox = createEntityBox(entity);
    elements.push(entityBox);

    // Create attribute text elements
    const attributeElements = createAttributeElements(entity);
    elements.push(...attributeElements);
  });

  return elements;
}

function createEntityBox(entity: ERDEntity): ExcalidrawElement {
  const width = calculateEntityWidth(entity);
  const height = calculateEntityHeight(entity);

  return {
    id: nanoid(),
    type: 'rectangle',
    x: entity.position?.x || 0,
    y: entity.position?.y || 0,
    width,
    height,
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

function createAttributeElements(entity: ERDEntity): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  const startX = entity.position?.x || 0;
  const startY = entity.position?.y || 0;

  // Entity title
  const titleElement = {
    id: nanoid(),
    type: 'text',
    x: startX + 10,
    y: startY + 10,
    width: 100,
    height: 20,
    angle: 0,
    strokeColor: '#1e1e1e',
    backgroundColor: 'transparent',
    fillStyle: 'solid',
    strokeWidth: 2,
    strokeStyle: 'solid',
    roughness: 0,
    opacity: 100,
    text: entity.name,
    fontSize: 16,
    fontFamily: 1, // monospace
    textAlign: 'left',
    verticalAlign: 'top',
    containerId: null,
    originalText: entity.name,
    link: null,
  };

  elements.push(titleElement);

  // Attributes
  let yOffset = 40;
  entity.attributes.forEach((attribute) => {
    const attributeText = formatAttributeText(attribute);
    const textStyle = getAttributeTextStyle(attribute);

    const attributeElement = {
      id: nanoid(),
      type: 'text',
      x: startX + 10,
      y: startY + yOffset,
      width: 150,
      height: 16,
      angle: 0,
      strokeColor: textStyle.color,
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 1,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      text: attributeText,
      fontSize: 12,
      fontFamily: 1, // monospace
      textAlign: 'left',
      verticalAlign: 'top',
      containerId: null,
      originalText: attributeText,
      link: null,
    };

    elements.push(attributeElement);
    yOffset += 18;
  });

  return elements;
}

function convertRelationshipsToElements(
  relationships: ERDRelationship[],
  entities: Map<string, ERDEntity>
): ExcalidrawElement[] {
  return relationships.map((relationship) => {
    const fromEntity = entities.get(relationship.fromEntity);
    const toEntity = entities.get(relationship.toEntity);

    if (!fromEntity || !toEntity) return null;

    const fromPos = fromEntity.position || { x: 0, y: 0 };
    const toPos = toEntity.position || { x: 0, y: 0 };

    return {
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
      strokeWidth: 2,
      strokeStyle: relationship.isWeak ? 'dashed' : 'solid',
      roughness: 0,
      opacity: 100,
      points: [
        [fromPos.x! + calculateEntityWidth(fromEntity), fromPos.y! + calculateEntityHeight(fromEntity) / 2],
        [toPos.x!, toPos.y! + calculateEntityHeight(toEntity) / 2],
      ],
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: createCardinalityNotation(relationship.fromCardinality),
      endArrowhead: createCardinalityNotation(relationship.toCardinality),
    };
  }).filter(Boolean) as ExcalidrawElement[];
}

function formatAttributeText(attribute: ERDAttribute): string {
  const keyMarker = attribute.isPrimaryKey ? '🔑 ' : '';
  const fkMarker = attribute.isForeignKey ? '🔗 ' : '';
  const requiredMarker = attribute.isRequired ? '*' : '';

  return `${keyMarker}${fkMarker}${attribute.name}${requiredMarker}: ${attribute.type}`;
}

function getAttributeTextStyle(attribute: ERDAttribute) {
  if (attribute.isPrimaryKey) {
    return { color: '#e74c3c', bold: true };
  } else if (attribute.isForeignKey) {
    return { color: '#3498db', italic: true };
  } else {
    return { color: '#1e1e1e', normal: true };
  }
}

function calculateEntityWidth(entity: ERDEntity): number {
  const titleWidth = entity.name.length * 8 + 20;
  const maxAttrWidth = Math.max(
    ...entity.attributes.map(attr =>
      formatAttributeText(attr).length * 6 + 20
    )
  );
  return Math.max(200, titleWidth, maxAttrWidth);
}

function calculateEntityHeight(entity: ERDEntity): number {
  const titleHeight = 30;
  const attributesHeight = entity.attributes.length * 18 + 20;
  return titleHeight + attributesHeight;
}

function createCardinalityNotation(cardinality: CardinalityType): string | null {
  switch (cardinality) {
    case '1': return 'arrow';
    case 'N': return 'dots';
    case '0..1': return 'circle';
    case '0..N': return 'bar';
    case '1..N': return 'diamond';
    default: return 'arrow';
  }
}
```

### Layout Algorithm

```typescript
// src/utils/erd-layout.ts
import type { ERDEntity, ERDRelationship } from '../parser/erd';

export function generateERDLayout(
  entities: Map<string, ERDEntity>,
  relationships: ERDRelationship[]
) {
  // Simple grid layout algorithm
  const entityList = Array.from(entities.values());
  const gridSize = Math.ceil(Math.sqrt(entityList.length));

  entityList.forEach((entity, index) => {
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;

    entity.position = {
      x: col * 300 + 100,
      y: row * 250 + 100,
    };
  });

  return {
    width: gridSize * 300 + 200,
    height: Math.ceil(entityList.length / gridSize) * 250 + 200,
  };
}
```

---

## Test Cases

### Test Case 1: Simple User-Order Schema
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

**Expected Output**:
- 2 entity rectangles (USER, ORDER)
- USER with 4 attributes (id highlighted as PK)
- ORDER with 4 attributes (user_id highlighted as FK)
- Relationship arrow with one-to-many cardinality
- Label "places" on relationship

---

### Test Case 2: E-commerce Schema with Multiple Relationships
```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "ordered in"
    CUSTOMER {
        int id PK
        string name
        string email
    }
    ORDER {
        int id PK
        int customer_id FK
        date order_date
        decimal total
    }
    ORDER_ITEM {
        int order_id FK, PK
        int product_id FK, PK
        int quantity
        decimal price
    }
    PRODUCT {
        int id PK
        string name
        decimal price
        int stock
    }
```

**Expected Output**:
- 4 entity rectangles
- Multiple relationships with proper cardinality
- Composite primary key in ORDER_ITEM
- Foreign keys properly marked
- Clear layout without overlapping elements

---

### Test Case 3: Blog Schema with Many-to-Many
```mermaid
erDiagram
    POST ||--o{ POST_TAG : has
    TAG ||--o{ POST_TAG : "tagged with"
    USER ||--o{ POST : writes
    POST {
        int id PK
        string title
        text content
        datetime created_at
        int author_id FK
    }
    POST_TAG {
        int post_id FK, PK
        int tag_id FK, PK
    }
    TAG {
        int id PK
        string name
        string description
    }
    USER {
        int id PK
        string username
        string email
    }
```

**Expected Output**:
- 4 entities with associative entity (POST_TAG)
- Many-to-many relationship via POST_TAG
- Composite keys properly shown
- Foreign key relationships clear
- Layout showing associative entity pattern

---

### Test Case 4: Complex Schema with Recursive Relationship
```mermaid
erDiagram
    EMPLOYEE ||--o{ EMPLOYEE : manages
    DEPARTMENT ||--o{ EMPLOYEE : "has employees"
    EMPLOYEE {
        int id PK
        string name
        string email
        int department_id FK
        int manager_id FK
        decimal salary
    }
    DEPARTMENT {
        int id PK
        string name
        string location
    }
```

**Expected Output**:
- Recursive relationship on EMPLOYEE (manages)
- Two separate relationships (manages, has employees)
- Manager relationship clearly distinguished
- Foreign keys to both department and manager
- Layout prevents line overlap

---

### Test Case 5: Large Enterprise Schema (15+ entities)
```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : assigned
    USER ||--o{ DOCUMENT : creates
    DOCUMENT ||--o{ DOCUMENT_VERSION : has
    USER ||--o{ DOCUMENT_VERSION : edits
    DEPARTMENT ||--o{ USER : belongs_to
    PROJECT ||--o{ DOCUMENT : contains
    USER ||--o{ PROJECT_MEMBER : participates
    PROJECT ||--o{ PROJECT_MEMBER : has
    STATUS ||--o{ DOCUMENT : defines
    CATEGORY ||--o{ DOCUMENT : categorizes
    // ... more entities
```

**Expected Output**:
- Complex schema with multiple relationship types
- Proper layout preventing overlaps
- Performance within 5 seconds
- All relationships clearly visible
- Text remains readable at standard zoom

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV4)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Performance benchmarks met (3-5 seconds for large schemas)
- [ ] Documentation updated (code comments, examples)
- [ ] Playground examples working
- [ ] No regression in existing functionality
- [ ] Visual quality approved by design review

---

## Dependencies

**Blocked By**: STORY-1.1 (Architecture Diagram), STORY-1.2 (GitGraph) - establishes pattern

**Blocks**:
- STORY-1.6 (Diagram Type Detection) - needs ERD parser to route to
- STORY-4.3 (Template Content) - needs ERD converter for templates

**External Dependencies**:
- Mermaid 10.9.4+ with erDiagram syntax support
- nanoid for unique ID generation

---

## Reference Documentation

- **Mermaid ERD Docs**: https://mermaid.js.org/syntax/entityRelationshipDiagram.html
- **PRD**: docs/prd.md (FR3) - ERD requirements
- **Architecture Doc**: docs/architecture.md (Section 5.1.4, 5.1.5)
- **Epic**: docs/epics/epic-1-new-diagram-types.md
- **Database Design Patterns**: ER notation and relationship cardinality standards

---

## Notes for Developers

### 1. ERD Syntax Complexity
- Mermaid ERD syntax has rich features for attributes and relationships
- Cardinality notation can be complex (various symbols and patterns)
- Attribute modifiers (PK, FK, constraints) need special handling
- Relationship types include identifying, non-identifying, and weak relationships

### 2. Layout Challenges
- ERDs can become very complex with many entities and relationships
- Recursive relationships require special handling
- Many-to-many relationships need associative entities
- Line crossing minimization is critical for readability

### 3. Visual Design Considerations
- Primary keys should be visually prominent
- Foreign keys need clear marking
- Cardinality notation must be unambiguous
- Text positioning is critical for attribute lists

### 4. Performance Optimization
- Large schemas can have dozens of entities
- Relationship routing can be computationally expensive
- Text rendering performance for long attribute lists
- Layout algorithm efficiency for complex graphs

### 5. Testing Strategy
- Test various relationship types and cardinalities
- Include recursive and ternary relationships
- Performance testing with large enterprise schemas
- Visual regression testing for layout consistency

### 6. Future Extensibility
- Support for advanced ERD features (constraints, inheritance)
- Interactive features (clickable entities, relationship details)
- Custom styling for different database types
- Export options for different ERD notations

---

## Story Points Breakdown

- **Parser Implementation**: 2 points (complex ERD syntax parsing)
- **Converter Implementation**: 1.5 points (entities, attributes, relationships)
- **Cardinality Rendering**: 1 point (complex notation and layout)
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)