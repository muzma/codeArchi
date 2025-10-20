# Epic 2: Insert Menu & UI Framework - All Story Cards

**Epic Total**: 5 stories, 19 points, 4 weeks
**Sprint**: Sprint 2 (Weeks 5-8)

---

## Table of Contents

1. [STORY-2.1: Insert Menu Core Component](#story-21-insert-menu-core-component) - 5 pts ⭐ (Full detail in separate file)
2. [STORY-2.2: Diagram as Code Submenu](#story-22-diagram-as-code-submenu) - 5 pts
3. [STORY-2.3: Shape Library Submenu](#story-23-shape-library-submenu) - 3 pts
4. [STORY-2.4: UI State Management](#story-24-ui-state-management) - 3 pts
5. [STORY-2.5: Accessibility and Keyboard Navigation](#story-25-accessibility-and-keyboard-navigation) - 3 pts

---

# STORY-2.2: Diagram as Code Submenu

**Story ID**: STORY-2.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Sprint**: Sprint 2

## User Story

**As a** user new to Mermaid syntax,
**I want** a Diagram as Code submenu with categorized diagram types and syntax examples,
**so that** I can quickly start creating diagrams without memorizing syntax.

## Business Value

- **Reduced Learning Curve**: Users can start creating diagrams immediately without reading docs
- **Discovery**: Showcases all available diagram types in one place
- **Productivity**: Templates save time vs. writing syntax from scratch
- **Education**: Syntax comments teach Mermaid as users create diagrams

## Acceptance Criteria

### AC1: Diagram Type List Implementation
- [ ] Create `DiagramAsCodeMenu.tsx` component
- [ ] Display 6 diagram type options:
  1. **Flow Chart** - "Visualize process and logic flow"
  2. **Cloud Architecture** - "Visualize your infrastructure"
  3. **BPMN** - "Visualize business process with swimlanes"
  4. **Entity Relationship** - "Visualize data models"
  5. **Sequence** - "Visualize system flow and interactions"
  6. **Image-to-diagram** - "Import image file" ⚠️ Coming Soon
- [ ] Each option has icon, title, description, "Create" button
- [ ] "Image-to-diagram" shows "Coming Soon" badge (disabled state)

### AC2: Syntax Template Insertion
- [ ] Clicking "Create" inserts template into code editor
- [ ] Templates include helpful comments:
  ```mermaid
  %% Flowchart Template
  flowchart TD
      Start[Start] --> Decision{Decision?}
      Decision -->|Yes| ActionA[Action A]
      Decision -->|No| ActionB[Action B]
      %% Add your flowchart nodes here
  ```
- [ ] Cursor auto-positions at first placeholder comment
- [ ] If editor has existing code, show confirmation dialog:
  - "Existing diagram will be replaced. Continue?"
  - Buttons: Cancel | Replace

### AC3: Template Content
- [ ] **Flowchart Template**:
  ```mermaid
  flowchart TD
      Start[Start Process]
      Decision{Is Condition Met?}
      Process[Execute Action]
      End[End Process]

      Start --> Decision
      Decision -->|Yes| Process
      Decision -->|No| End
      Process --> End

      %% Add your nodes and connections here
      %% Syntax: NodeID[Label Text]
      %% Connection: NodeA --> NodeB
  ```
- [ ] **Architecture Template**:
  ```mermaid
  architecture-beta
      group cloud(cloud)[Cloud Services]

      service api(server)[API Gateway] in cloud
      service db(database)[PostgreSQL] in cloud

      api:R --> L:db

      %% Add your services and connections here
      %% Syntax: service name(icon)[Label] in group
  ```
- [ ] **ERD Template**:
  ```mermaid
  erDiagram
      USER ||--o{ ORDER : places
      USER {
          int id PK
          string name
          string email
      }
      ORDER {
          int id PK
          int user_id FK
          date created_at
      }

      %% Add your entities and relationships here
  ```
- [ ] **Sequence Template**:
  ```mermaid
  sequenceDiagram
      participant User
      participant Frontend
      participant Backend
      participant Database

      User->>Frontend: Submit Form
      Frontend->>Backend: POST /api/data
      Backend->>Database: INSERT query
      Database-->>Backend: Success
      Backend-->>Frontend: 200 OK
      Frontend-->>User: Show Success

      %% Add your sequence steps here
  ```
- [ ] **BPMN Template** (use flowchart syntax with BPMN-style shapes)
- [ ] **Image-to-diagram**: Disabled placeholder template

### AC4: Documentation Links
- [ ] Each diagram type has "Learn More" link to Mermaid.js docs
- [ ] Links open in new tab:
  - Flowchart: https://mermaid.js.org/syntax/flowchart.html
  - Architecture: https://mermaid.js.org/syntax/architecture.html
  - ERD: https://mermaid.js.org/syntax/entityRelationshipDiagram.html
  - Sequence: https://mermaid.js.org/syntax/sequenceDiagram.html

### AC5: UI/UX Polish
- [ ] Grid layout: 2 columns on desktop, 1 on tablet
- [ ] Each card has hover effect (subtle shadow increase)
- [ ] Icons consistent with Insert menu style
- [ ] Coming Soon badge: Yellow background, "🚧 Coming Soon" text

## Integration Verification

- **IV1**: Inserting template does not overwrite existing code without user confirmation
- **IV2**: Template syntax is valid Mermaid and renders immediately in playground
- **IV3**: Code editor cursor positions at first `%%` comment after insertion

## Test Cases

### Test Case 1: Template Insertion (Empty Editor)
**Steps**:
1. Open Insert Menu → Diagram as Code
2. Click "Create" on Flowchart

**Expected**:
- Flowchart template inserted immediately
- Cursor at line 8 (`%% Add your...`)
- Diagram renders in Excalidraw canvas

### Test Case 2: Template Insertion (Existing Code)
**Steps**:
1. Type some Mermaid code in editor
2. Insert Menu → Diagram as Code → ERD → Create

**Expected**:
- Confirmation dialog: "Existing diagram will be replaced. Continue?"
- Click "Cancel": Dialog closes, no changes
- Click "Replace": Old code replaced with ERD template

### Test Case 3: Documentation Links
**Steps**:
1. Insert Menu → Diagram as Code
2. Click "Learn More" on Architecture

**Expected**:
- New tab opens: https://mermaid.js.org/syntax/architecture.html
- Submenu remains open

## Dependencies

**Blocked By**: STORY-2.1 (Insert Menu Core)

**Blocks**: None

## Reference

- PRD: docs/prd.md (FR11, FR12, FR13)
- Epic: docs/epics/epic-2-insert-menu-ui.md

---

# STORY-2.3: Shape Library Submenu

**Story ID**: STORY-2.3
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Sprint**: Sprint 2

## User Story

**As a** user creating custom diagrams,
**I want** a Shape submenu showing available Mermaid node shapes with visual previews,
**so that** I can see shape options and insert syntax easily.

## Business Value

- **Visual Discovery**: Users learn available shapes through visual examples
- **Copy-Paste Efficiency**: Quick syntax copying saves time
- **Education**: Helps users understand Mermaid shape syntax

## Acceptance Criteria

### AC1: Shape Library Component
- [ ] Create `ShapeLibrary.tsx` component
- [ ] Display 11 shapes with SVG previews:
  1. **Rectangle** - `A[Rectangle]`
  2. **Round Edges** - `B(Round edges)`
  3. **Stadium** - `C([Stadium])`
  4. **Subroutine** - `D[[Subroutine]]`
  5. **Cylinder** - `E[(Database)]`
  6. **Circle** - `F((Circle))`
  7. **Asymmetric** - `G>Asymmetric]`
  8. **Diamond** - `H{Diamond}`
  9. **Hexagon** - `I{{Hexagon}}`
  10. **Parallelogram** - `J[/Parallelogram/]`
  11. **Trapezoid** - `K[\\Trapezoid\\]`

### AC2: Shape Categories
- [ ] Organize shapes into categories:
  - **Basic**: Rectangle, Round Edges, Circle
  - **Flowchart**: Diamond, Parallelogram, Trapezoid
  - **Special**: Cylinder, Document, Hexagon, Star
- [ ] Category tabs or sections for filtering

### AC3: Click-to-Copy Functionality
- [ ] Clicking a shape copies Mermaid syntax to clipboard
- [ ] Toast notification: "✓ Copied: A[Rectangle]"
- [ ] Toast auto-dismisses after 2 seconds
- [ ] Syntax format ready to paste: `NodeID[Label]`

### AC4: Visual Presentation
- [ ] Each shape card shows:
  - SVG preview (centered, 48x48px)
  - Shape name below preview
  - Syntax example in monospace font
  - Use case description on hover (tooltip)
- [ ] Responsive grid:
  - Desktop: 4 columns
  - Tablet: 3 columns
  - Mobile: 2 columns

### AC5: Hover States
- [ ] Hover over shape shows:
  - Name: "Diamond"
  - Use case: "Decision point in flowchart"
  - Syntax: `A{Label}`
- [ ] Tooltip positioned above shape card
- [ ] Hover effect: subtle scale (1.05) and shadow

## Integration Verification

- **IV1**: Copied syntax is valid Mermaid flowchart node syntax
- **IV2**: SVG previews render correctly in all supported browsers (Chrome, Firefox, Safari, Edge)
- **IV3**: Shape library loads instantly (no async data fetching)

## Test Cases

### Test Case 1: Copy Shape Syntax
**Steps**:
1. Insert Menu → Shape
2. Click "Diamond" shape

**Expected**:
- Clipboard contains: `A{Diamond}`
- Toast: "✓ Copied: A{Diamond}"
- Paste into editor works

### Test Case 2: Hover Tooltip
**Steps**:
1. Insert Menu → Shape
2. Hover over "Cylinder"

**Expected**:
- Tooltip appears: "Cylinder - Database or storage"
- Syntax: `A[(Label)]`
- Tooltip follows cursor (or stays above card)

## Dependencies

**Blocked By**: STORY-2.1 (Insert Menu Core)

## Reference

- PRD: docs/prd.md (FR18, FR19)

---

# STORY-2.4: UI State Management and Persistence

**Story ID**: STORY-2.4
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Sprint**: Sprint 2

## User Story

**As a** playground user,
**I want** my Insert menu preferences and recent selections to persist across sessions,
**so that** my workflow is efficient on repeat visits.

## Business Value

- **User Experience**: Remembering preferences reduces friction
- **Productivity**: Fast access to recently used templates
- **Personalization**: Each user's playground adapts to their usage patterns

## Acceptance Criteria

### AC1: State Management Implementation
- [ ] Choose state library:
  - **Option A**: Zustand (recommended, 1KB, simple API)
  - **Option B**: React Context (no dependency, more boilerplate)
- [ ] Create store/context: `InsertMenuContext.tsx`
- [ ] State schema:
  ```typescript
  interface InsertMenuState {
    isOpen: boolean;
    activeSubmenu: 'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null;
    recentTemplates: string[]; // Template IDs, max 10
    preferences: {
      lastUsedSubmenu: string;
      aiProvider: 'openai' | 'claude' | 'deepseek' | 'glm';
    };
  }
  ```

### AC2: localStorage Integration
- [ ] Save state to localStorage on changes
- [ ] Key: `mermaid-to-excalidraw:insertMenu`
- [ ] Load state on playground initialization
- [ ] Data structure:
  ```json
  {
    "lastUsedSubmenu": "code",
    "recentTemplates": ["arch-microservices-01", "seq-oauth-01"],
    "aiProvider": "openai"
  }
  ```

### AC3: Recent Templates Tracking
- [ ] Track last 10 templates inserted
- [ ] Store template ID and timestamp
- [ ] Display in "Recent" section (future story, just track for now)
- [ ] FIFO queue (oldest removed when exceeds 10)

### AC4: Session vs. Persistent State
- [ ] **Session State** (sessionStorage): Menu open/closed during page session
- [ ] **Persistent State** (localStorage): Preferences, recent templates
- [ ] Clear session state on page refresh
- [ ] Persist preferences across page refreshes

### AC5: Graceful Fallbacks
- [ ] Detect if localStorage available:
  ```typescript
  function isLocalStorageAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
  ```
- [ ] If unavailable (Safari private mode):
  - Fall back to in-memory state
  - Show warning: "Preferences won't persist (private browsing)"
- [ ] Handle quota exceeded errors (localStorage full)

## Integration Verification

- **IV1**: Existing playground localStorage (Excalidraw scene) remains unaffected
- **IV2**: State updates don't cause unnecessary re-renders (< 5ms per update)
- **IV3**: localStorage usage < 1MB (quota respected)

## Test Cases

### Test Case 1: State Persistence Across Sessions
**Steps**:
1. Open Insert Menu → Diagram as Code → Create Flowchart
2. Close browser tab
3. Reopen playground in new tab

**Expected**:
- `lastUsedSubmenu` = "code"
- `recentTemplates` includes flowchart template ID
- Insert Menu remembers last state

### Test Case 2: Safari Private Mode Fallback
**Steps**:
1. Open Safari in Private mode
2. Open playground
3. Try to save preferences

**Expected**:
- Warning toast: "Preferences won't persist in private browsing"
- State works in-memory during session
- State lost on page refresh (expected behavior)

## Dependencies

**Blocked By**: STORY-2.1 (Insert Menu Core)

**Enhances**: STORY-2.2, STORY-2.3, STORY-3.5

## Reference

- Architecture: docs/architecture.md (Section 5.1.1, 5.2)

---

# STORY-2.5: Accessibility and Keyboard Navigation

**Story ID**: STORY-2.5
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Sprint**: Sprint 2

## User Story

**As a** user relying on keyboard navigation or assistive technologies,
**I want** full keyboard access to Insert menu and screen reader support,
**so that** I can create diagrams without a mouse.

## Business Value

- **Inclusivity**: Makes playground accessible to users with disabilities
- **Legal Compliance**: Meets WCAG 2.1 Level AA requirements
- **Power Users**: Keyboard navigation faster for advanced users
- **Brand Reputation**: Shows commitment to accessibility

## Acceptance Criteria

### AC1: Keyboard Navigation Implementation
- [ ] **Tab Navigation**:
  - Tab moves focus through submenu options
  - Shift+Tab moves focus backward
  - Focus visible (outline or highlight)
- [ ] **Arrow Key Navigation**:
  - Down arrow: Next submenu item
  - Up arrow: Previous submenu item
  - Right arrow: Open submenu (if has children)
  - Left arrow: Close submenu / back to parent
- [ ] **Activation Keys**:
  - Enter: Activate focused menu item
  - Space: Activate focused menu item
  - Escape: Close Insert menu

### AC2: Focus Management
- [ ] Focus trap: Tab cycles within modal when menu open
- [ ] On menu open: Focus moves to first menu item
- [ ] On menu close: Focus returns to Insert menu button
- [ ] Submenu navigation:
  - Opening submenu focuses first item
  - Closing submenu returns focus to submenu trigger

### AC3: ARIA Attributes
- [ ] Insert Menu button:
  ```html
  <button
    aria-label="Insert menu"
    aria-expanded="false"
    aria-haspopup="menu"
    aria-controls="insert-menu">
    Insert
  </button>
  ```
- [ ] Menu container:
  ```html
  <div
    id="insert-menu"
    role="menu"
    aria-labelledby="insert-menu-button">
  ```
- [ ] Menu items:
  ```html
  <div
    role="menuitem"
    tabindex="0"
    aria-label="AI Diagram - Generate diagram with natural language">
  ```
- [ ] Disabled items (Coming Soon):
  ```html
  <div
    role="menuitem"
    tabindex="-1"
    aria-disabled="true"
    aria-label="Image-to-diagram - Coming soon">
  ```

### AC4: Screen Reader Announcements
- [ ] Menu open announcement: "Insert menu opened, 5 items"
- [ ] Submenu change: "Diagram as Code submenu"
- [ ] Item focus: "AI Diagram, generate diagram with natural language"
- [ ] Action performed: "Flowchart template inserted"
- [ ] Use `aria-live` regions for dynamic announcements:
  ```html
  <div aria-live="polite" aria-atomic="true" class="sr-only">
    {announcement}
  </div>
  ```

### AC5: Keyboard Shortcuts Documentation
- [ ] Add keyboard shortcuts to help menu:
  - **Ctrl/Cmd+I**: Open Insert menu
  - **Arrow keys**: Navigate menu
  - **Enter/Space**: Activate item
  - **Escape**: Close menu
  - **Tab**: Cycle through items
- [ ] Keyboard shortcuts visible in tooltip on hover

### AC6: Focus Indicators
- [ ] Clear focus outline (not default browser style):
  ```css
  .insert-menu__option:focus {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
  ```
- [ ] Focus visible in high contrast mode
- [ ] Focus never hidden (`outline: none` avoided)

## Integration Verification

- **IV1**: Keyboard navigation doesn't conflict with Excalidraw's shortcuts (Ctrl+Z, Ctrl+C, etc.)
- **IV2**: Focus management works across all browsers and assistive technologies:
  - Windows: NVDA, JAWS
  - Mac: VoiceOver
  - Linux: Orca
- **IV3**: Tab order follows logical visual hierarchy (top to bottom, left to right)

## Test Cases

### Test Case 1: Keyboard Navigation Flow
**Steps**:
1. Press **Ctrl/Cmd+I** (open menu)
2. Press **Down arrow** 3 times
3. Press **Enter** (activate Shape Library)

**Expected**:
- Menu opens, focus on "AI Diagram"
- Focus moves: AI → Code → Catalog → Shape
- Shape Library submenu opens

### Test Case 2: Screen Reader Announcement (VoiceOver)
**Steps**:
1. Enable VoiceOver (Cmd+F5 on Mac)
2. Press **Ctrl/Cmd+I**
3. Navigate with arrow keys

**Expected**:
- VoiceOver announces: "Insert menu opened, 5 items"
- On first item: "AI Diagram, generate diagram with natural language, menu item"
- On disabled item: "Image-to-diagram, coming soon, disabled, menu item"

### Test Case 3: Focus Trap
**Steps**:
1. Open Insert menu
2. Press **Tab** repeatedly (10 times)

**Expected**:
- Focus cycles through 5 menu items
- Focus never escapes menu (trapped inside)
- After last item, Tab returns to first item
- Shift+Tab reverses direction

### Test Case 4: WCAG 2.1 Level AA Compliance
**Tool**: axe DevTools or WAVE browser extension

**Steps**:
1. Install axe DevTools Chrome extension
2. Open playground with Insert menu
3. Run axe accessibility scan

**Expected**:
- 0 violations
- All ARIA attributes valid
- Color contrast meets AA standard (4.5:1 for text)
- Focus order logical

## Dependencies

**Enhances**: All STORY-2.* stories (applies accessibility to entire Insert menu)

## Reference

- WCAG 2.1 Level AA: https://www.w3.org/WAI/WCAG21/quickref/
- ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
- PRD: docs/prd.md (NFR9)

---

## Epic 2 Summary

| Story | Points | Priority | Key Deliverable |
|-------|--------|----------|----------------|
| STORY-2.1 | 5 | Critical | Insert menu core component with dropdown/modal |
| STORY-2.2 | 5 | High | Diagram as Code with 6 template types |
| STORY-2.3 | 3 | Medium | Shape library with 11 shapes |
| STORY-2.4 | 3 | High | State management with Zustand + localStorage |
| STORY-2.5 | 3 | High | Full accessibility + keyboard navigation |
| **Total** | **19** | - | Complete Insert menu UI framework |

**Sprint 2 Goal**: Deliver fully functional, accessible Insert menu system that provides foundation for AI (Epic 3) and Templates (Epic 4).

---

**Created**: 2025-10-20
**Epic Owner**: Frontend Team
