# STORY-1.2: GitGraph Diagram Parser and Converter

**Epic**: Epic 1 - New Mermaid Diagram Type Support
**Story ID**: STORY-1.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** developer using mermaid-to-excalidraw,
**I want** to convert Mermaid GitGraph diagrams to Excalidraw format,
**so that** I can visualize Git branching strategies, commit histories, and merge patterns in Excalidraw's collaborative canvas.

---

## Business Value

- **Developer Experience**: GitGraph diagrams help teams document branching strategies and Git workflows
- **Team Collaboration**: Visual representation of Git history improves team communication and understanding
- **Documentation**: Enables automatic generation of Git workflow diagrams for project documentation
- **Training**: Helps new team members understand complex Git branching patterns visually

---

## Acceptance Criteria

### AC1: GitGraph Parser Implementation
- [ ] Create `src/parser/gitgraph.ts` file
- [ ] Parser extracts commits (nodes) from Mermaid GitGraph syntax
- [ ] Parser extracts branches (main, feature, hotfix, etc.) and their relationships
- [ ] Parser extracts merge commits and cherry-pick operations
- [ ] Parser extracts commit messages and author information
- [ ] Parser handles branch labels and colors if specified
- [ ] Parser supports GitGraph features:
  - Multiple branches (main, develop, feature/*, hotfix/*)
  - Merge commits (fast-forward and recursive merges)
  - Commit messages and descriptions
  - Branch labels and checkout operations
  - Cherry-pick operations
  - Commit tags and releases

### AC2: GitGraph Converter Implementation
- [ ] Create `src/converter/types/gitgraph.ts` file
- [ ] Converter transforms commits to Excalidraw circles or rectangles
- [ ] Converter transforms branches to horizontal or vertical lines
- [ ] Converter transforms merges to curved arrows with proper routing
- [ ] Converter applies different visual styles for different commit types:
  - Regular commits: solid circles
  - Merge commits: larger circles with different fill
  - Tagged commits: special highlighting
  - Branch points: junction indicators
- [ ] Converter generates unique IDs for all elements using `nanoid`
- [ ] Converter applies proper positioning to prevent overlapping elements

### AC3: Advanced GitGraph Features
- [ ] Supports complex Git workflows:
  - Feature branch workflow
  - Gitflow workflow (main, develop, feature, release, hotfix branches)
  - GitHub flow (main + feature branches)
  - GitLab flow (main + environment branches)
- [ ] Handles edge cases:
  - Merge conflicts visualization (special merge commit styling)
  - Detached HEAD states (commits without branch pointers)
  - Multiple parallel branches with complex merge patterns
  - Circular references prevention (invalid Git histories)
  - Orphaned commits detection and handling
- [ ] Branch naming and labeling:
  - Preserves original branch names in labels
  - Colors different branches distinctly
  - Shows branch creation and deletion points
  - Handles branch renaming scenarios

### AC4: Layout and Visual Design
- [ ] Implements intelligent commit layout algorithm:
  - Commits positioned to minimize line crossings
  - Branches rendered as horizontal timelines
  - Merge arrows use curved paths for clarity
  - Sufficient spacing between branches (40-60px)
  - Commit messages positioned clearly without overlap
- [ ] Text rendering optimization:
  - Commit messages truncated if too long with ellipsis
  - Short commit hashes displayed (first 7 characters)
  - Branch names clearly labeled
  - Author information optional display
- [ ] Visual hierarchy:
  - Main branch visually emphasized (thicker line, bold label)
  - Feature branches thinner but distinct
  - Merge commits larger with distinct fill
  - Tagged commits with special badge or highlighting

### AC5: Testing and Validation
- [ ] Unit tests achieve 80%+ coverage for parser
- [ ] Unit tests achieve 80%+ coverage for converter
- [ ] Integration test validates full conversion pipeline
- [ ] Test cases include common Git workflows:
  - Simple feature branch (main → feature → merge)
  - Multiple parallel features
  - Gitflow pattern (main, develop, feature, release, hotfix)
  - Cherry-pick operations
  - Tag and release visualization
  - Merge conflict resolution visualization
- [ ] Performance test with 50+ commits completes within 2 seconds
- [ ] Memory leak detection for large Git histories

### AC6: Error Handling and Edge Cases
- [ ] Handles invalid GitGraph syntax gracefully
- [ ] Provides clear error messages for common issues:
  - Circular branch references
  - Invalid commit ordering
  - Missing branch declarations
  - Malformed merge operations
- [ ] Fallback behavior for unsupported GitGraph features
- [ ] Validation of Git history logical consistency

---

## Integration Verification

### IV1: Backward Compatibility
**Verification**: Run all existing tests
- [ ] All existing flowchart tests pass (100%)
- [ ] All existing sequence diagram tests pass (100%)
- [ ] All existing class diagram tests pass (100%)
- [ ] All existing architecture diagram tests pass (100%)
- [ ] No changes to existing converter output (visual regression)

### IV2: GitGraph Type Detection
**Verification**: Test `parseMermaidToExcalidraw()` routing
- [ ] GitGraph diagrams detected by `gitGraph` keyword
- [ ] Parser correctly routed when GitGraph diagram provided
- [ ] Mixed case and whitespace variations handled (`gitgraph`, `GitGraph`, `  gitGraph`)
- [ ] Error message displayed for unsupported GitGraph syntax

### IV3: Layout Performance
**Verification**: Benchmark GitGraph diagram rendering
- [ ] GitGraph with 20 commits renders within 2 seconds
- [ ] GitGraph with 50 commits renders within 5 seconds
- [ ] Complex merge scenarios don't cause performance degradation
- [ ] Memory usage remains stable during large diagram rendering
- [ ] No memory leaks during repeated conversions

### IV4: Visual Quality Assessment
**Verification**: Manual review of rendered diagrams
- [ ] Commits and branches don't overlap
- [ ] Text remains readable at standard zoom levels
- [ ] Merge arrows follow logical paths
- [ ] Branch colors are distinguishable
- [ ] Visual hierarchy clearly communicates Git relationships

---

## Technical Implementation

### File Structure
```
src/
├── parser/
│   └── gitgraph.ts                 # NEW
├── converter/types/
│   └── gitgraph.ts                 # NEW
├── utils/
│   ├── gitgraph-layout.ts          # NEW (layout algorithms)
│   └── gitgraph-styles.ts          # NEW (visual styling)
└── __tests__/
    ├── parser/
    │   └── gitgraph.test.ts        # NEW
    ├── converter/types/
    │   └── gitgraph.test.ts        # NEW
    └── integration/
        └── gitgraph-integration.test.ts # NEW

playground/testcases/
└── gitgraph.ts                     # NEW (example diagrams)
```

### Parser Implementation

```typescript
// src/parser/gitgraph.ts
import type { GitGraph } from '../types/gitgraph';
import { nanoid } from 'nanoid';

export interface ParsedGitGraph {
  id: string;
  type: 'gitgraph';
  branches: Map<string, GitBranch>;
  commits: GitCommit[];
  merges: GitMerge[];
  tags: GitTag[];
  layout: GitGraphLayout;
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
  timestamp?: number;
  type: 'normal' | 'merge' | 'tagged';
  branch: string;
  parents: string[];
  children: string[];
  position?: {
    x: number;
    y: number;
  };
}

export interface GitMerge {
  id: string;
  fromBranch: string;
  toBranch: string;
  commitId: string;
  type: 'fast-forward' | 'recursive';
}

export interface GitTag {
  id: string;
  commitId: string;
  name: string;
  type: 'tag' | 'release';
}

export function parseGitGraph(mermaidCode: string): ParsedGitGraph {
  // Use Mermaid.js to parse and validate syntax
  const mermaid = require('mermaid');
  const graph = mermaid.mermaidAPI.getGraph(mermaidCode);

  // Extract GitGraph-specific data
  const branches = new Map<string, GitBranch>();
  const commits: GitCommit[] = [];
  const merges: GitMerge[] = [];
  const tags: GitTag[] = [];

  // Parse GitGraph syntax
  // This is a simplified example - actual implementation would parse Mermaid's AST
  const lines = mermaidCode.split('\n');
  let currentBranch = 'main';
  let commitOrder = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse branch declarations
    if (trimmed.startsWith('branch ')) {
      const branchName = trimmed.substring(8).trim();
      branches.set(branchName, {
        id: nanoid(),
        name: branchName,
        commits: [],
        order: branches.size,
      });
    }

    // Parse checkout operations
    else if (trimmed.startsWith('checkout ')) {
      currentBranch = trimmed.substring(10).trim();
    }

    // Parse commit operations
    else if (trimmed === 'commit' || trimmed.startsWith('commit ')) {
      const commit: GitCommit = {
        id: nanoid(),
        hash: generateCommitHash(),
        message: extractCommitMessage(trimmed),
        type: 'normal',
        branch: currentBranch,
        parents: [],
        children: [],
      };

      commits.push(commit);

      // Add commit to branch
      const branch = branches.get(currentBranch);
      if (branch) {
        branch.commits.push(commit.id);
      }
    }

    // Parse merge operations
    else if (trimmed.startsWith('merge ')) {
      const fromBranch = trimmed.substring(7).trim();
      const merge: GitMerge = {
        id: nanoid(),
        fromBranch,
        toBranch: currentBranch,
        commitId: '', // Will be set when merge commit is created
        type: 'recursive',
      };
      merges.push(merge);
    }
  }

  // Generate layout
  const layout = generateGitGraphLayout(branches, commits, merges);

  return {
    id: nanoid(),
    type: 'gitgraph',
    branches,
    commits,
    merges,
    tags,
    layout,
  };
}
```

### Converter Implementation

```typescript
// src/converter/types/gitgraph.ts
import { ExcalidrawElement } from '@excalidraw/excalidraw/types';
import type { ParsedGitGraph, GitCommit, GitBranch, GitMerge } from '../../parser/gitgraph';
import { nanoid } from 'nanoid';

export function convertGitGraphToExcalidraw(
  parsed: ParsedGitGraph
): { elements: ExcalidrawElement[]; files?: any[] } {
  const elements: ExcalidrawElement[] = [];

  // Convert branches to lines
  const branchLines = convertBranchesToLines(parsed.branches);
  elements.push(...branchLines);

  // Convert commits to circles/rectangles
  const commitElements = convertCommitsToElements(parsed.commits);
  elements.push(...commitElements);

  // Convert merges to curved arrows
  const mergeArrows = convertMergesToArrows(parsed.merges, parsed.commits);
  elements.push(...mergeArrows);

  // Add text labels
  const textElements = addTextLabels(parsed);
  elements.push(...textElements);

  return { elements };
}

function convertBranchesToLines(branches: Map<string, GitBranch>): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];

  branches.forEach((branch, branchName) => {
    const branchLine = {
      id: nanoid(),
      type: 'line',
      x: 0,
      y: 0,
      width: 800,
      height: 0,
      angle: 0,
      strokeColor: getBranchColor(branchName),
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: branchName === 'main' ? 3 : 2,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      points: [
        [0, branch.order * 80 + 100],
        [800, branch.order * 80 + 100],
      ],
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: null,
      endArrowhead: null,
    };

    elements.push(branchLine);
  });

  return elements;
}

function convertCommitsToElements(commits: GitCommit[]): ExcalidrawElement[] {
  return commits.map((commit) => {
    const isMerge = commit.parents.length > 1;
    const size = isMerge ? 12 : 8;

    return {
      id: nanoid(),
      type: 'ellipse',
      x: (commit.position?.x || 0) - size / 2,
      y: (commit.position?.y || 0) - size / 2,
      width: size,
      height: size,
      angle: 0,
      strokeColor: '#1e1e1e',
      backgroundColor: isMerge ? '#ffd93d' : '#ffffff',
      fillStyle: 'solid',
      strokeWidth: 2,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
    };
  });
}

function convertMergesToArrows(
  merges: GitMerge[],
  commits: GitCommit[]
): ExcalidrawElement[] {
  return merges.map((merge) => {
    const fromCommit = commits.find(c => c.branch === merge.fromBranch);
    const toCommit = commits.find(c => c.id === merge.commitId);

    if (!fromCommit || !toCommit) return null;

    return {
      id: nanoid(),
      type: 'arrow',
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      angle: 0,
      strokeColor: '#ff6b6b',
      backgroundColor: 'transparent',
      fillStyle: 'solid',
      strokeWidth: 2,
      strokeStyle: 'solid',
      roughness: 0,
      opacity: 100,
      points: [
        [fromCommit.position?.x || 0, fromCommit.position?.y || 0],
        [toCommit.position?.x || 0, toCommit.position?.y || 0],
      ],
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: null,
      endArrowhead: 'arrow',
    };
  }).filter(Boolean) as ExcalidrawElement[];
}

function getBranchColor(branchName: string): string {
  const colors = {
    main: '#2d3436',
    develop: '#0984e3',
    feature: '#00b894',
    hotfix: '#e17055',
    release: '#fdcb6e',
  };

  // Extract branch type from name
  const branchType = branchName.includes('feature') ? 'feature' :
                    branchName.includes('hotfix') ? 'hotfix' :
                    branchName.includes('release') ? 'release' :
                    branchName === 'develop' ? 'develop' : 'main';

  return colors[branchType as keyof typeof colors] || '#636e72';
}
```

### Layout Algorithm

```typescript
// src/utils/gitgraph-layout.ts
import type { GitBranch, GitCommit, GitMerge } from '../parser/gitgraph';

export interface GitGraphLayout {
  branches: Map<string, BranchLayout>;
  commits: Map<string, CommitLayout>;
  width: number;
  height: number;
}

export interface BranchLayout {
  y: number;
  height: number;
  color: string;
}

export interface CommitLayout {
  x: number;
  y: number;
}

export function generateGitGraphLayout(
  branches: Map<string, GitBranch>,
  commits: GitCommit[],
  merges: GitMerge[]
): GitGraphLayout {
  const layout: GitGraphLayout = {
    branches: new Map(),
    commits: new Map(),
    width: 800,
    height: 400,
  };

  // Calculate vertical positions for branches
  let yOffset = 100;
  branches.forEach((branch, name) => {
    layout.branches.set(name, {
      y: yOffset,
      height: 60,
      color: getBranchColor(name),
    });
    yOffset += 80;
  });

  // Calculate horizontal positions for commits
  const branchPositions = new Map<string, number>();
  let xOffset = 100;

  // Simple layout algorithm - position commits sequentially
  commits.forEach((commit) => {
    if (!branchPositions.has(commit.branch)) {
      branchPositions.set(commit.branch, xOffset);
      xOffset += 200;
    }

    const branchLayout = layout.branches.get(commit.branch);
    if (branchLayout) {
      layout.commits.set(commit.id, {
        x: branchPositions.get(commit.branch)!,
        y: branchLayout.y,
      });

      // Update commit position
      commit.position = layout.commits.get(commit.id);
    }
  });

  layout.width = xOffset + 100;
  layout.height = yOffset;

  return layout;
}
```

---

## Test Cases

### Test Case 1: Simple Feature Branch Workflow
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

**Expected Output**:
- Main branch line with 2 commits
- Develop branch line with 2 commits
- Merge arrow from develop to main
- Branch labels: "main", "develop"

---

### Test Case 2: GitFlow Workflow
```mermaid
gitGraph
    commit
    branch develop
    checkout develop
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout develop
    merge feature
    commit
    checkout main
    merge develop
    branch release
    checkout release
    commit
    checkout main
    merge release
```

**Expected Output**:
- Main branch (bold/thick line)
- Develop branch
- Feature branch (off develop)
- Release branch (off develop)
- Multiple merge arrows showing proper GitFlow workflow
- All branches properly colored and labeled

---

### Test Case 3: Multiple Parallel Features
```mermaid
gitGraph
    commit
    branch feature-a
    checkout feature-a
    commit
    commit
    checkout main
    branch feature-b
    checkout feature-b
    commit
    checkout main
    merge feature-a
    merge feature-b
    commit
```

**Expected Output**:
- Main branch line
- Two parallel feature branches
- Sequential merges back to main
- No overlapping elements
- Clear visual hierarchy

---

### Test Case 4: Merge Conflict Visualization
```mermaid
gitGraph
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout main
    commit
    merge feature
    commit
```

**Expected Output**:
- Feature branch with 2 commits
- Main branch with intermediate commit
- Merge commit (different styling) showing conflict resolution
- Proper visual indication of merge complexity

---

### Test Case 5: Large Repository Simulation (50+ commits)
```mermaid
gitGraph
    commit id: "initial"
    branch develop
    checkout develop
    commit id: "dev-1"
    commit id: "dev-2"
    commit id: "dev-3"
    branch feature-auth
    checkout feature-auth
    commit id: "auth-1"
    commit id: "auth-2"
    commit id: "auth-3"
    checkout develop
    commit id: "dev-4"
    merge feature-auth
    commit id: "dev-5"
    branch feature-ui
    checkout feature-ui
    commit id: "ui-1"
    commit id: "ui-2"
    checkout develop
    merge feature-ui
    commit id: "dev-6"
    checkout main
    merge develop
    commit id: "release-1.0"
    // ... more commits
```

**Expected Output**:
- Complex branching structure with multiple features
- Proper layout without overlaps
- Performance within 2 seconds
- All commits and merges clearly visible

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV4)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written and passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] Performance benchmarks met (2-5 seconds for large diagrams)
- [ ] Documentation updated (code comments, examples)
- [ ] Playground examples working
- [ ] No regression in existing functionality
- [ ] Visual quality approved by design review

---

## Dependencies

**Blocked By**: STORY-1.1 (Architecture Diagram) - establishes pattern for new diagram types

**Blocks**:
- STORY-1.6 (Diagram Type Detection) - needs GitGraph parser to route to
- STORY-4.3 (Template Content) - needs GitGraph converter for templates

**External Dependencies**:
- Mermaid 10.9.4+ with gitGraph syntax support
- nanoid for unique ID generation

---

## Reference Documentation

- **Mermaid GitGraph Docs**: https://mermaid.js.org/syntax/gitgraph.html
- **PRD**: docs/prd.md (FR2) - GitGraph requirements
- **Architecture Doc**: docs/architecture.md (Section 5.1.4, 5.1.5)
- **Epic**: docs/epics/epic-1-new-diagram-types.md
- **Git Workflow Patterns**: Common branching strategies documentation

---

## Notes for Developers

### 1. Mermaid API Usage
- Use `mermaid.mermaidAPI.getGraph()` to extract GitGraph structure
- GitGraph parsing may require handling Mermaid's internal AST format
- Consider parsing the raw text as fallback for complex scenarios

### 2. Layout Challenges
- GitGraphs can become complex with many branches and merges
- Implement intelligent layout algorithm to minimize crossings
- Consider both horizontal and vertical layout options
- Handle edge cases like orphaned commits and circular references

### 3. Visual Design Considerations
- Use distinct colors for different branch types
- Merge commits should be visually distinct from regular commits
- Text positioning critical for readability
- Consider zoom behavior for large repositories

### 4. Performance Optimization
- Large Git histories can have hundreds of commits
- Implement progressive rendering for very large diagrams
- Optimize layout algorithm for complex merge scenarios
- Consider virtualization for extremely large graphs

### 5. Testing Strategy
- Test common Git workflows (feature branch, Gitflow, GitHub flow)
- Include edge cases and error conditions
- Performance testing with large commit histories
- Visual regression testing for layout consistency

### 6. Future Extensibility
- Design to support additional GitGraph features
- Consider Git-specific visual elements (tags, releases)
- Plan for interactive features (clickable commits, branch exploration)
- Support for custom branch styling and colors

---

## Story Points Breakdown

- **Parser Implementation**: 2 points (complex Git syntax parsing)
- **Converter Implementation**: 1.5 points (visual elements and layout)
- **Layout Algorithm**: 1 point (complex positioning logic)
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)