# Epic 1: New Mermaid Diagram Type Support

<!-- Powered by BMAD™ Core -->

**Epic ID**: EPIC-1
**Status**: Planned
**Priority**: Critical
**Estimated Effort**: 5-7 Stories, 4 Weeks
**Dependencies**: None (foundational epic)
**Target Release**: v2.0.0 Phase 1

---

## Epic Goal

Expand mermaid-to-excalidraw library to support 5 additional Mermaid diagram types (Architecture, GitGraph, ERD, ZenUML, Packet), following existing parser-converter architecture pattern while maintaining backward compatibility with existing flowchart, sequence, and class diagrams.

---

## Business Value

- **Market Expansion**: Support for Architecture diagrams enables cloud infrastructure visualization, a high-demand use case
- **Developer Experience**: GitGraph diagrams help teams document branching strategies and Git workflows
- **Data Modeling**: ERD support attracts database designers and data architects
- **Protocol Documentation**: Packet diagrams serve network engineers and protocol designers
- **Competitive Parity**: Matches feature set of commercial diagramming tools while remaining open-source

---

## Integration Requirements

- Integrate with existing `parseMermaid()` orchestrator to detect and route new diagram types
- Follow established pattern: `src/parser/{type}.ts` extracts Mermaid graph data → `src/converter/types/{type}.ts` transforms to Excalidraw elements
- Maintain `parseMermaidToExcalidraw()` API contract, extending `MermaidConfig` interface as needed
- Ensure new diagram types render correctly in existing playground without UI changes

---

## Technical Approach

### Architecture Pattern

Each diagram type follows the existing three-layer architecture:

1. **Detection Layer** (`src/parseMermaid.ts`):
   - Detect diagram type from Mermaid syntax keywords
   - Route to appropriate parser

2. **Parser Layer** (`src/parser/{type}.ts`):
   - Use Mermaid.js `mermaid.parse()` to validate syntax
   - Extract graph structure via `mermaid.mermaidAPI.getGraph()`
   - Transform to intermediate representation

3. **Converter Layer** (`src/converter/types/{type}.ts`):
   - Map intermediate representation to Excalidraw elements
   - Apply styling (stroke, fill, font)
   - Generate unique IDs with `nanoid`
   - Return `{elements, files}` structure

### File Structure

```
src/
├── parser/
│   ├── architecture.ts    # NEW
│   ├── gitgraph.ts       # NEW
│   ├── erd.ts            # NEW
│   ├── zenuml.ts         # NEW
│   ├── packet.ts         # NEW
│   └── [existing]
├── converter/types/
│   ├── architecture.ts    # NEW
│   ├── gitgraph.ts       # NEW
│   ├── erd.ts            # NEW
│   ├── zenuml.ts         # NEW
│   ├── packet.ts         # NEW
│   └── [existing]
└── parseMermaid.ts       # MODIFIED: Add routing
```

---

## User Stories

### Story 1.1: Architecture Diagram Parser and Converter

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Parser (`src/parser/architecture.ts`) extracts services (nodes), edges (connections), and group containers from Mermaid Architecture syntax
2. Converter (`src/converter/types/architecture.ts`) transforms parsed data into Excalidraw rectangles (services), arrows (edges), and frames (groups)
3. Supports basic Architecture diagram features: service nodes, directional edges, service groups, labels
4. Handles edge cases: overlapping groups, circular dependencies, missing labels
5. Unit tests achieve 80%+ coverage for parser and converter
6. Example Architecture diagram renders correctly in playground

**Integration Verification**:
- IV1: Existing flowchart, sequence, and class diagram conversions produce identical output
- IV2: `parseMermaidToExcalidraw()` correctly detects "architecture" diagram type
- IV3: Architecture diagram with 50 services renders within 2 seconds

**Reference**: https://mermaid.js.org/syntax/architecture.html

---

### Story 1.2: GitGraph Diagram Parser and Converter

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Parser (`src/parser/gitgraph.ts`) extracts commits, branches, merges, cherry-picks from GitGraph syntax
2. Converter (`src/converter/types/gitgraph.ts`) transforms to Excalidraw elements: circles (commits), lines (branches), curved arrows (merges)
3. Supports GitGraph features: multiple branches, merge commits, commit messages, branch labels
4. Handles complex scenarios: merge conflicts visualization, detached HEAD states, multiple parallel branches
5. Unit tests cover common Git workflows (feature branch, hotfix, gitflow patterns)
6. Example GitGraph diagram renders with proper spacing and readability

**Integration Verification**:
- IV1: Existing diagram types remain functional
- IV2: GitGraph diagrams with 20+ commits render without overlapping elements
- IV3: Commit message text renders at readable font size

**Reference**: https://mermaid.js.org/syntax/gitgraph.html

---

### Story 1.3: Entity Relationship Diagram (ERD) Parser and Converter

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Parser (`src/parser/erd.ts`) extracts entities, attributes, and relationships from ERD syntax
2. Converter (`src/converter/types/erd.ts`) creates Excalidraw rectangles (entities) with text lists (attributes) and labeled arrows (relationships)
3. Supports relationship cardinality: one-to-one (1:1), one-to-many (1:N), many-to-many (M:N)
4. Displays primary keys, foreign keys, and attribute types clearly
5. Handles large schemas: 10+ entities with 5+ attributes each
6. Unit tests cover common database patterns (user-post-comment, e-commerce, etc.)

**Integration Verification**:
- IV1: Existing diagram types unaffected
- IV2: ERD layouts prevent overlapping entities and crossing relationship lines where possible
- IV3: Attribute text remains readable in Excalidraw's zoom levels

**Reference**: https://mermaid.js.org/syntax/entityRelationshipDiagram.html

---

### Story 1.4: ZenUML Diagram Parser and Converter

**Priority**: Medium
**Effort**: 5 points
**Acceptance Criteria**:
1. Parser (`src/parser/zenuml.ts`) extracts participants, messages, control structures (loops, alt/opt blocks) from ZenUML syntax
2. Converter (`src/converter/types/zenuml.ts`) creates Excalidraw participant boxes, message arrows, and frame boxes for control structures
3. Supports ZenUML features: synchronous/asynchronous messages, return messages, activation bars, nested control structures
4. Differentiates from existing sequence diagram converter (different syntax, potentially different visual style)
5. Handles complex scenarios: deeply nested loops, multiple participants, long message labels
6. Unit tests include authentication flows, microservice communication patterns

**Integration Verification**:
- IV1: Existing Mermaid sequence diagram parser continues to work (both sequence types coexist)
- IV2: ZenUML diagrams with 5+ participants and 20+ messages render without overlap
- IV3: Control structure frames (alt/loop) are visually distinct and properly nested

**Reference**: https://mermaid.js.org/syntax/zenuml.html

---

### Story 1.5: Packet Diagram Parser and Converter

**Priority**: Medium
**Effort**: 5 points
**Acceptance Criteria**:
1. Parser (`src/parser/packet.ts`) extracts packet bit ranges, labels, and field descriptions from Packet syntax
2. Converter (`src/converter/types/packet.ts`) creates Excalidraw grid layout representing packet bits with labeled sections
3. Supports variable bit widths, multi-byte fields, and descriptive labels
4. Renders packet diagrams with clear bit numbering (0-31 for 32-bit words)
5. Handles complex protocols: TCP header, IPv4 header, custom protocol formats
6. Unit tests cover standard network protocol examples

**Integration Verification**:
- IV1: Existing diagram types remain functional
- IV2: Packet diagrams render with monospace font for bit alignment
- IV3: Grid layout scales properly for different packet sizes (8-bit, 16-bit, 32-bit widths)

**Reference**: https://mermaid.js.org/syntax/packet.html

---

### Story 1.6: Diagram Type Detection and Routing Enhancement

**Priority**: Critical
**Effort**: 3 points
**Acceptance Criteria**:
1. Extend `parseMermaid()` in `src/parseMermaid.ts` to detect "architecture", "gitGraph", "erDiagram", "zenuml", "packet" keywords
2. Route each diagram type to its corresponding parser module
3. Provide clear error messages for unsupported diagram types
4. Update TypeScript types to include new diagram type literals
5. Integration test validates all 8 diagram types (3 existing + 5 new) route correctly
6. Documentation updated with diagram type detection logic

**Integration Verification**:
- IV1: All existing diagram type detection tests pass
- IV2: Mixed-case diagram type keywords are handled gracefully
- IV3: Invalid diagram syntax produces helpful error messages referencing Mermaid.js docs

---

### Story 1.7: Comprehensive Regression Testing and Documentation

**Priority**: Critical
**Effort**: 3 points
**Acceptance Criteria**:
1. Regression test suite runs all existing flowchart, sequence, and class diagram tests
2. README.md updated with examples for all 5 new diagram types
3. CHANGELOG.md documents new diagram types as major feature addition
4. TypeScript type definitions exported for new diagram-specific config options
5. Playground test cases include at least 2 examples per new diagram type
6. CI pipeline validates all diagram types on every commit

**Integration Verification**:
- IV1: All existing tests pass without modification
- IV2: Bundle size increase is < 30% compared to v1.1.0
- IV3: NPM package publishes successfully with updated types

---

## Success Metrics

- **Code Coverage**: 80%+ for new parsers and converters
- **Performance**: All diagram types render within 2 seconds for up to 100 nodes
- **Backward Compatibility**: 100% of existing tests pass
- **Bundle Size**: Increase < 30% from v1.1.0
- **Documentation**: All 5 diagram types have working examples in README

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Mermaid.js syntax changes between versions | High | Pin Mermaid version, monitor changelog |
| Complex diagram layouts causing overlaps | Medium | Implement smart layout algorithms, provide manual adjustment |
| Performance degradation with large diagrams | Medium | Implement progressive rendering, optimize algorithms |
| Inconsistent visual style across diagram types | Low | Define common styling utilities |

---

## Dependencies

**Upstream**: None (foundational epic)

**Downstream**:
- Epic 4 (Template Catalog) needs diagram types to create templates
- Epic 5 (Visual Style) applies to all diagram types

**External**:
- Mermaid.js 10.9.4+ with stable syntax for new diagram types

---

## Acceptance Criteria for Epic Completion

- ✅ All 5 new diagram types parse and convert correctly
- ✅ 100% backward compatibility with existing diagram types
- ✅ Comprehensive test coverage (80%+)
- ✅ Documentation complete with examples
- ✅ Performance targets met
- ✅ Code review approved by maintainers
- ✅ CI/CD pipeline validates all diagram types

---

**Epic Owner**: Development Team
**Stakeholders**: Library consumers, Excalidraw team, Open-source community
