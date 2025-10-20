# Developer Setup Guide - Story 1.2 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 1.2: GitGraph Diagram Parser and Converter**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Completed**: Story 1.1 (Architecture Diagram) - establishes implementation patterns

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
│   │   └── gitgraph.ts           # ← NEW: GitGraph parser (to be created)
│   ├── converter/types/          # Excalidraw converters
│   │   ├── flowchart.ts          # Flowchart converter (existing)
│   │   ├── sequence.ts           # Sequence converter (existing)
│   │   ├── class.ts              # Class diagram converter (existing)
│   │   ├── architecture.ts       # Architecture converter (from Story 1.1)
│   │   └── gitgraph.ts           # ← NEW: GitGraph converter (to be created)
│   ├── utils/                    # Utility functions
│   │   ├── gitgraph-layout.ts    # ← NEW: Layout algorithms for GitGraph
│   │   └── gitgraph-styles.ts    # ← NEW: Visual styling utilities
│   ├── __tests__/                # Test files
│   │   ├── parser/
│   │   │   └── gitgraph.test.ts  # ← NEW: GitGraph parser tests
│   │   ├── converter/types/
│   │   │   └── gitgraph.test.ts  # ← NEW: GitGraph converter tests
│   │   └── integration/
│   │       └── gitgraph-integration.test.ts # ← NEW: Integration tests
│   ├── parseMermaid.ts           # Main entry point (to be modified)
│   └── ...                      # Other existing files
├── playground/                   # Development playground
│   ├── testcases/               # Test diagram definitions
│   │   ├── architecture.ts      # From Story 1.1
│   │   └── gitgraph.ts          # ← NEW: GitGraph test cases
│   └── ...
├── docs/                        # Documentation
│   └── dev-guide/               # Developer guides
│       ├── STORY-1.1-developer-setup-guide.md
│       └── STORY-1.2-developer-setup-guide.md
└── package.json
```

## Development Workflow

### 1. Understanding the GitGraph Architecture

GitGraph diagrams differ significantly from other diagram types:
- **Temporal Layout**: Commits positioned along timeline
- **Branch Management**: Multiple parallel branches with relationships
- **Merge Complexity**: Curved arrows for merge operations
- **Visual Hierarchy**: Different styling for commit types

**Key Files to Study:**
- `src/parser/architecture.ts` - Recent parser implementation pattern
- `src/converter/types/architecture.ts` - Recent converter pattern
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
- GitLens (for Git-related development context)

## Story 1.2 Implementation Tasks

### Phase 1: GitGraph Parser Implementation

Create `src/parser/gitgraph.ts`:

```typescript
// Based on pattern from src/parser/architecture.ts
export interface GitGraph {
  type: "gitgraph";
  branches: Map<string, GitBranch>;
  commits: GitCommit[];
  merges: GitMerge[];
  tags: GitTag[];
}

export interface GitBranch {
  id: string;
  name: string;
  commits: string[]; // commit IDs
  color?: string;
  order: number; // visual ordering
}

export interface GitCommit {
  id: string;
  hash: string;
  message: string;
  author?: string;
  type: 'normal' | 'merge' | 'tagged';
  branch: string;
  parents: string[];
  children: string[];
  position?: { x: number; y: number };
}

export interface GitMerge {
  id: string;
  fromBranch: string;
  toBranch: string;
  commitId: string;
  type: 'fast-forward' | 'recursive';
}
```

### Phase 2: Layout Algorithm Implementation

Create `src/utils/gitgraph-layout.ts`:

```typescript
export interface GitGraphLayout {
  branches: Map<string, BranchLayout>;
  commits: Map<string, CommitLayout>;
  width: number;
  height: number;
}

export function generateGitGraphLayout(
  branches: Map<string, GitBranch>,
  commits: GitCommit[],
  merges: GitMerge[]
): GitGraphLayout {
  // Implement intelligent layout algorithm:
  // - Minimize line crossings
  // - Proper branch spacing (40-60px)
  // - Sequential commit positioning
  // - Merge routing optimization
}
```

### Phase 3: GitGraph Converter Implementation

Create `src/converter/types/gitgraph.ts`:

```typescript
// Convert GitGraph interface to Excalidraw elements
export function convertGitGraphToExcalidraw(
  parsed: GitGraph
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert branches to lines
  // Convert commits to circles/rectangles
  // Convert merges to curved arrows
  // Add text labels and styling

  return { elements };
}
```

### Phase 4: Integration

Modify `src/parseMermaid.ts`:

```typescript
// Add gitgraph import
import { GitGraph, parseMermaidGitGraphDiagram } from "./parser/gitgraph.js";

// Add case in switch statement (around line 68)
case "gitGraph": {
  data = parseMermaidGitGraphDiagram(diagram, svgContainer);
  break;
}
```

### Phase 5: Testing

Create test files:
- `src/__tests__/parser/gitgraph.test.ts`
- `src/__tests__/converter/types/gitgraph.test.ts`
- `src/__tests__/integration/gitgraph-integration.test.ts`
- `playground/testcases/gitgraph.ts`

## GitGraph-Specific Implementation Details

### 1. GitGraph Syntax Support

```mermaid
gitGraph
    commit
    branch develop
    checkout develop
    commit
    commit
    checkout main
    merge develop
    commit
```

**Supported Features to Implement:**
- Multiple branches (main, develop, feature/*, hotfix/*)
- Merge operations (fast-forward, recursive)
- Commit messages and metadata
- Branch checkout operations
- Cherry-pick operations
- Tags and releases

### 2. Visual Styling Requirements

- **Regular Commits**: Solid circles (8px diameter)
- **Merge Commits**: Larger circles with different fill (12px)
- **Main Branch**: Thicker line (3px), darker color
- **Feature Branches**: Thinner lines (2px), distinct colors
- **Merge Arrows**: Curved paths with arrowheads
- **Text Labels**: Commit hashes, messages, branch names

### 3. Layout Algorithm Strategy

```typescript
// Branch positioning
const BRANCH_SPACING = 80; // Vertical spacing between branches
const COMMIT_SPACING = 120; // Horizontal spacing between commits

// Color scheme for branches
const BRANCH_COLORS = {
  main: '#2d3436',
  develop: '#0984e3',
  feature: '#00b894',
  hotfix: '#e17055',
  release: '#fdcb6e',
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
- Layout algorithm: 90%+ coverage

### 2. Manual Testing in Playground

Test with various Git workflows:

1. **Simple Feature Branch**:
```mermaid
gitGraph
    commit
    branch feature
    checkout feature
    commit
    checkout main
    merge feature
```

2. **GitFlow Workflow**:
```mermaid
gitGraph
    commit
    branch develop
    checkout develop
    commit
    branch feature
    checkout feature
    commit
    checkout develop
    merge feature
    checkout main
    merge develop
```

### 3. Performance Testing

- **Small diagrams** (5-10 commits): <1 second
- **Medium diagrams** (20-30 commits): <2 seconds
- **Large diagrams** (50+ commits): <5 seconds
- **Memory leak detection**: Repeated conversions

## Key Dependencies and APIs

### 1. Mermaid GitGraph API

```typescript
// Access mermaid parser data
mermaid.mermaidAPI.getDiagramFromText(definition)
mermaid.mermaidAPI.render(elementId, definition)

// Extract GitGraph structure from parser
const parser = diagram.parser.yy;
// GitGraph-specific parser methods
```

### 2. Existing Utilities

Import from existing modules:
- `nanoid` - for generating unique IDs
- `src/utils.ts` - helper functions for positioning and text processing
- `src/interfaces.ts` - common type definitions
- Patterns from `src/parser/architecture.ts`

### 3. New Utility Modules

Create specific utilities for GitGraph:
- `src/utils/gitgraph-layout.ts` - layout algorithms
- `src/utils/gitgraph-styles.ts` - visual styling helpers

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. GitGraph-Specific Considerations

- **Branch Naming**: Handle complex branch naming patterns
- **Merge Complexity**: Support various merge types and scenarios
- **Performance**: Optimize for large Git histories
- **Visual Clarity**: Ensure diagrams remain readable at scale

### 3. Testing Requirements

- Test common Git workflows (feature branch, Gitflow, GitHub flow)
- Include edge cases (orphaned commits, circular references)
- Performance testing with large commit histories
- Visual regression testing for layout consistency

## Debugging Tips

### 1. Parser Debugging

```typescript
// Add console.log to inspect mermaid parser output
console.log("GitGraph parser data:", diagram.parser.yy);
console.log("Branches extracted:", branches);
console.log("Commits parsed:", commits);
```

### 2. Layout Debugging

```typescript
// Visualize layout calculations
console.log("Branch positions:", layout.branches);
console.log("Commit positions:", layout.commits);
console.log("Diagram dimensions:", { width, height });
```

### 3. Common Issues

- **Branch Overlap**: Check branch spacing calculations
- **Merge Path Conflicts**: Verify curve routing algorithm
- **Text Overlapping**: Ensure proper text positioning
- **Performance Issues**: Profile layout algorithm for large graphs

## Next Steps

1. **Study Git workflows**: Understand common Git branching patterns
2. **Research Mermaid GitGraph**: https://mermaid.js.org/syntax/gitgraph.html
3. **Create development branch**: `git checkout -b feature/gitgraph-parser`
4. **Implement parser**: Start with basic branch and commit parsing
5. **Develop layout algorithm**: Focus on minimizing crossings
6. **Add converter**: Transform parsed data to Excalidraw elements
7. **Write comprehensive tests**: Cover various Git workflows
8. **Integration**: Add routing logic in parseMermaid.ts
9. **Performance optimization**: Handle large Git histories efficiently

## Resources

- **Mermaid GitGraph Documentation**: https://mermaid.js.org/syntax/gitgraph.html
- **Git Workflow Patterns**: GitFlow, GitHub Flow, GitLab Flow documentation
- **Excalidraw API Documentation**: https://docs.excalidraw.com/
- **Story 1.1 Implementation**: Reference architecture diagram implementation
- **Story 1.2 Documentation**: `docs/stories/STORY-1.2-gitgraph-diagram.md`

## Support

For questions during development:
- Reference Story 1.1 implementation patterns
- Check Mermaid documentation for GitGraph syntax
- Review Story 1.2 acceptance criteria for requirements
- Use playground for manual testing and validation
- Study existing Git workflows for real-world use cases

---

**Remember**: GitGraph diagrams require special attention to layout algorithms and visual hierarchy. Focus on creating clean, readable representations of complex Git histories that developers can easily understand and use for documentation and planning purposes.