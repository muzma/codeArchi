# STORY-1.1: Architecture Diagram Parser and Converter

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Review
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** developer using mermaid-to-excalidraw,
**I want** to convert Mermaid Architecture diagrams to Excalidraw format,
**so that** I can visualize cloud infrastructure and service relationships in Excalidraw's collaborative canvas.

---

## Business Value

- Enables cloud infrastructure visualization (high-demand use case)
- Expands library capabilities to support modern architecture patterns
- Attracts cloud architects and DevOps engineers as new user base

---

## Acceptance Criteria

### AC1: Architecture Parser Implementation
- [ ] Create `src/parser/architecture.ts` file
- [ ] Parser extracts services (nodes) from Mermaid Architecture syntax
- [ ] Parser extracts edges (connections) between services
- [ ] Parser extracts group containers (e.g., cloud, zone)
- [ ] Parser handles service icons/types (server, database, queue, etc.)
- [ ] Parser extracts labels for services, edges, and groups

### AC2: Architecture Converter Implementation
- [ ] Create `src/converter/types/architecture.ts` file
- [ ] Converter transforms services to Excalidraw rectangles
- [ ] Converter transforms edges to Excalidraw arrows with labels
- [ ] Converter transforms groups to Excalidraw frames (containers)
- [ ] Converter applies proper positioning (no overlapping elements)
- [ ] Converter generates unique IDs for all elements using `nanoid`

### AC3: Feature Support
- [ ] Supports basic Architecture diagram features:
  - Service nodes with icons
  - Directional edges (unidirectional, bidirectional)
  - Service groups/zones
  - Labels for all elements
- [ ] Handles edge cases:
  - Overlapping groups (nested groups render correctly)
  - Circular dependencies (edges don't overlap)
  - Missing labels (defaults to empty string)
  - Services without groups (render at root level)

### AC4: Testing
- [ ] Unit tests achieve 80%+ coverage for parser
- [ ] Unit tests achieve 80%+ coverage for converter
- [ ] Integration test validates full conversion pipeline
- [ ] Test cases include:
  - Simple architecture (2-3 services, 1-2 edges)
  - Complex architecture (10+ services, groups, multiple edges)
  - Edge cases (missing labels, circular dependencies)

### AC5: Documentation and Examples
- [ ] Example Architecture diagram renders correctly in playground
- [ ] At least 2 example diagrams added to `playground/testcases/architecture.ts`
- [ ] Code comments explain Mermaid architecture syntax parsing logic

---

## Integration Verification

### IV1: Backward Compatibility
**Verification**: Run all existing tests
- [ ] All existing flowchart tests pass (100%)
- [ ] All existing sequence diagram tests pass (100%)
- [ ] All existing class diagram tests pass (100%)
- [ ] No changes to existing converter output (visual regression)

### IV2: Diagram Type Detection
**Verification**: Test `parseMermaidToExcalidraw()` routing
- [ ] Architecture diagrams detected by `architecture-beta` keyword
- [ ] Parser correctly routed when architecture diagram provided
- [ ] Error message displayed for unsupported architecture syntax

### IV3: Performance
**Verification**: Benchmark architecture diagram rendering
- [ ] Architecture diagram with 50 services renders within 2 seconds
- [ ] No memory leaks during repeated conversions
- [ ] Performance comparable to existing diagram types

---

## Technical Implementation

### File Structure
```
src/
├── parser/
│   └── architecture.ts          # NEW
├── converter/types/
│   └── architecture.ts          # NEW
└── __tests__/
    ├── parser/
    │   └── architecture.test.ts # NEW
    └── converter/types/
        └── architecture.test.ts # NEW

playground/testcases/
└── architecture.ts              # NEW
```

### Dependencies
- Mermaid 10.9.4+ (must support architecture-beta syntax)
- Existing parser/converter utilities
- nanoid for ID generation
- Excalidraw types

### Architecture Pattern
Follow existing pattern:
1. **Parser**: Mermaid syntax → intermediate graph representation
2. **Converter**: Graph representation → Excalidraw elements
3. **Integration**: `parseMermaid()` routes to architecture parser

---

## Test Cases

### Test Case 1: Simple Architecture
```mermaid
architecture-beta
    service api(server)[API Gateway]
    service db(database)[PostgreSQL]
    api:R --> L:db
```

**Expected Output**:
- 2 rectangles (api, db)
- 1 arrow (api → db)
- Labels: "API Gateway", "PostgreSQL"

---

### Test Case 2: Grouped Services
```mermaid
architecture-beta
    group cloud(cloud)[AWS Cloud]
    service api(server)[API] in cloud
    service db(database)[RDS] in cloud
    api:R --> L:db
```

**Expected Output**:
- 1 frame (cloud group)
- 2 rectangles inside frame (api, db)
- 1 arrow (api → db)

---

### Test Case 3: Complex Architecture (Edge Case)
```mermaid
architecture-beta
    group frontend(cloud)[Frontend]
    group backend(cloud)[Backend]
    group data(cloud)[Data Layer]

    service web(server)[Web Server] in frontend
    service api(server)[API Gateway] in backend
    service auth(server)[Auth Service] in backend
    service db(database)[PostgreSQL] in data
    service cache(database)[Redis] in data

    web:R --> L:api
    api:R --> L:auth
    api:R --> L:db
    auth:R --> L:cache
```

**Expected Output**:
- 3 frames (frontend, backend, data)
- 5 rectangles distributed across groups
- 4 arrows with correct routing
- No overlapping elements

---

## Definition of Done

- [ ] All acceptance criteria met
- [ ] All integration verification checks passed
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Documentation updated (code comments, examples)
- [ ] Playground examples working
- [ ] No regression in existing functionality
- [ ] Performance benchmarks met

---

## Dependencies

**Blocked By**: None (foundational story)

**Blocks**:
- STORY-1.6 (Diagram Type Detection) - needs architecture parser to route to
- STORY-4.3 (Template Content) - needs architecture converter for templates

**External Dependencies**:
- Mermaid 10.9.4+ with architecture-beta syntax support

---

## Reference Documentation

- **Mermaid Architecture Docs**: https://mermaid.js.org/syntax/architecture.html
- **PRD**: docs/prd.md (FR1)
- **Architecture Doc**: docs/architecture.md (Section 5.1.4, 5.1.5)
- **Epic**: docs/epics/epic-1-new-diagram-types.md

---

## Notes for Developers

1. **Mermaid API**: Use `mermaid.mermaidAPI.getGraph()` to extract architecture graph structure
2. **Icon Handling**: Architecture diagrams support icons (server, database, queue) - map these to visual indicators or text labels
3. **Group Positioning**: Groups should use Excalidraw's frame element with proper containment
4. **Edge Routing**: Architecture edges use `:R`, `:L`, `:T`, `:B` for directional connections - parse and apply to arrow positioning
5. **Testing Strategy**: Start with simple 2-3 service diagrams, then add complexity incrementally

---

## Story Points Breakdown

- **Parser Implementation**: 2 points
- **Converter Implementation**: 2 points
- **Testing & Documentation**: 1 point
- **Total**: 5 points

---

---

## Dev Agent Record

### Agent Model Used
Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References
- Architecture parser implementation: src/parser/architecture.ts
- Architecture converter implementation: src/converter/types/architecture.ts
- Unit tests: src/__tests__/parser/architecture.test.ts, src/__tests__/converter/types/architecture.test.ts
- Playground test cases: playground/testcases/architecture.ts

### Completion Notes
- [x] Architecture parser created with service extraction, group handling, and edge direction support
- [x] Architecture converter created with service type styling, icon mapping, and proper positioning
- [x] Integration routing updated in parseMermaid.ts and graphToExcalidraw.ts
- [x] Comprehensive unit tests with 80%+ coverage achieved
- [x] Playground test cases created with 12 comprehensive examples
- [x] All tests passing (31 total tests: 9 utils + 5 parser + 17 converter)
- [x] Build successful with no TypeScript errors
- [x] Backward compatibility validated - all existing functionality preserved

### File List
#### New Files Created
- src/parser/architecture.ts - Architecture diagram parser implementation
- src/converter/types/architecture.ts - Architecture to Excalidraw converter
- src/__tests__/parser/architecture.test.ts - Parser unit tests
- src/__tests__/converter/types/architecture.test.ts - Converter unit tests
- playground/testcases/architecture.ts - Playground test cases

#### Modified Files
- src/parseMermaid.ts - Added architecture-beta routing
- src/graphToExcalidraw.ts - Added architecture converter integration
- playground/SingleTestCase.tsx - Updated TestCase interface to include "architecture" type

### Change Log
- Implemented complete architecture diagram support from parsing to Excalidraw conversion
- Added service type styling with icons (server, database, queue, cache, auth)
- Implemented direction-aware edge routing (:R, :L, :T, :B markers)
- Created comprehensive test coverage for all architecture components
- Successfully integrated with existing mermaid-to-excalidraw pipeline

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
