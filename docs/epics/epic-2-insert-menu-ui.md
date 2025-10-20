# Epic 2: Insert Menu & UI Framework

<!-- Powered by BMAD™ Core -->

**Epic ID**: EPIC-2
**Status**: Planned
**Priority**: High
**Estimated Effort**: 5 Stories, 4 Weeks
**Dependencies**: None (can start immediately)
**Target Release**: v2.0.0 Phase 2

---

## Epic Goal

Create intuitive Insert menu system in the playground with five submenus (AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon), providing a modern UI framework for diagram creation and discovery while maintaining Excalidraw's design language.

---

## Business Value

- **Discoverability**: Insert menu makes advanced features easily discoverable for new users
- **User Onboarding**: Reduces learning curve for Mermaid syntax with templates and examples
- **Professional UX**: Matches modern diagramming tools (Figma, Excalidraw, etc.) in UI sophistication
- **Feature Framework**: Provides UI foundation for AI generation and template catalog features
- **Accessibility**: Ensures keyboard navigation and screen reader support for inclusive access

---

## Integration Requirements

- Integrate with existing React 18.2 playground architecture
- Follow Excalidraw's design system (colors, spacing, typography)
- Insert menu state managed via React Context or lightweight state library
- Responsive design for desktop and tablet viewports
- Accessibility compliant (ARIA labels, keyboard navigation)

---

## Technical Approach

### Component Architecture

```
playground/components/InsertMenu/
├── InsertMenu.tsx              # Main menu with dropdown
├── AIDialogForm.tsx           # AI generation modal (Epic 3)
├── DiagramAsCodeMenu.tsx      # Syntax templates submenu
├── DiagramCatalog.tsx         # Template browser (Epic 4)
├── ShapeLibrary.tsx           # Shape picker
├── IconBrowser.tsx            # Icon search (Epic 4)
├── InsertMenuContext.tsx      # State management
└── styles/
    └── InsertMenu.scss        # Component styles
```

### State Management

**React Context** for Insert menu state:
```typescript
interface InsertMenuState {
  isOpen: boolean;
  activeSubmenu: 'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null;
  recentTemplates: string[];
  preferences: {
    lastUsedSubmenu: string;
    aiProvider: string;
  };
}
```

**localStorage Schema**:
```json
{
  "mermaid-to-excalidraw:insertMenu": {
    "lastUsedSubmenu": "ai",
    "recentTemplates": ["arch-microservices-01", "seq-oauth-01"],
    "aiProvider": "openai"
  }
}
```

---

## User Stories

### Story 2.1: Insert Menu Core Component and Navigation

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `InsertMenu.tsx` component with dropdown/modal interface
2. Menu displays 5 submenu options: AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon
3. Each submenu option has descriptive text and icon
4. Menu is accessible via toolbar button and keyboard shortcut (Ctrl/Cmd+I)
5. Menu state persists during session (remembers last opened submenu)
6. Responsive design works on desktop (1920px) and tablet (768px) viewports

**Integration Verification**:
- IV1: Existing playground controls (zoom, pan, export) remain functional
- IV2: Insert menu does not obstruct Excalidraw canvas
- IV3: Menu animations perform smoothly (60fps) without layout thrashing

**Design Notes**:
- Menu position: Top toolbar, left of existing controls
- Menu style: Dropdown panel (desktop), modal (mobile)
- Animation: Slide-down with 200ms ease-out transition

---

### Story 2.2: Diagram as Code Submenu with Syntax Templates

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `DiagramAsCodeMenu.tsx` component listing diagram types:
   - Flow Chart (Visualize process and logic flow)
   - Cloud Architecture (Visualize your infrastructure)
   - BPMN (Visualize business process with swimlanes)
   - Entity Relationship (Visualize data models)
   - Sequence (Visualize system flow and interactions)
   - Image-to-diagram (Import image file - Coming Soon)
2. Each diagram type displays brief description and "Create" button
3. Clicking "Create" inserts syntax template into code editor with placeholder comments
4. Templates include helpful comments explaining syntax (e.g., `%% Add your entities here`)
5. Image-to-diagram option shows "Coming Soon" badge with explanation
6. Submenu includes link to Mermaid.js documentation for each diagram type

**Integration Verification**:
- IV1: Inserting template does not overwrite existing diagram code (confirmation prompt if code exists)
- IV2: Template syntax is valid and renders immediately
- IV3: Code editor cursor positions at first placeholder after insertion

**Template Examples**:
```mermaid
%% Flowchart Template
flowchart TD
    Start[Start] --> Decision{Decision?}
    Decision -->|Yes| ActionA[Action A]
    Decision -->|No| ActionB[Action B]
    ActionA --> End[End]
    ActionB --> End

%% Add your flowchart nodes and connections here
```

---

### Story 2.3: Shape Library Submenu

**Priority**: Medium
**Effort**: 3 points
**Acceptance Criteria**:
1. Create `ShapeLibrary.tsx` component displaying 11 shapes:
   - Rectangle, Ellipse, Diamond, Triangle, Oval
   - Parallelogram, Trapezoid, Cylinder, Document
   - Hexagon, Star
2. Each shape shown as visual preview (SVG) with syntax example below
3. Clicking a shape copies Mermaid syntax to clipboard with confirmation toast
4. Shapes organized by category:
   - Basic (rectangle, ellipse)
   - Flowchart (diamond, parallelogram)
   - Special (cylinder, document)
5. Hover state shows shape name and use case (e.g., "Diamond - Decision point")
6. Responsive grid layout (3-4 columns on desktop, 2 on tablet)

**Integration Verification**:
- IV1: Copied syntax is valid Mermaid flowchart node syntax
- IV2: SVG previews render correctly in all supported browsers
- IV3: Shape library loads instantly (no async data fetching needed)

**Shape Syntax Reference**:
```mermaid
A[Rectangle]
B(Round edges)
C([Stadium])
D[[Subroutine]]
E[(Database)]
F((Circle))
G>Asymmetric]
H{Diamond}
I{{Hexagon}}
J[/Parallelogram/]
K[\Trapezoid\]
```

---

### Story 2.4: UI State Management and Persistence

**Priority**: High
**Effort**: 3 points
**Acceptance Criteria**:
1. Implement React Context (`InsertMenuContext.tsx`) for Insert menu state
2. Store user preferences in localStorage:
   - Last opened submenu
   - Recently used templates (max 10)
   - AI provider selection
3. Persist Insert menu open/closed state during single session
4. Clear state on browser cache clear
5. Graceful fallback if localStorage unavailable (Safari private mode)
6. State management documented in code comments

**Integration Verification**:
- IV1: Existing playground localStorage data (Excalidraw scene) remains unaffected
- IV2: State updates do not cause unnecessary re-renders (React DevTools profiling)
- IV3: localStorage quota limits are respected (< 1MB total usage)

**State Schema**:
```typescript
interface InsertMenuPreferences {
  lastUsedSubmenu: string;
  recentTemplates: string[];
  aiProvider: 'openai' | 'claude' | 'deepseek' | 'glm';
}
```

---

### Story 2.5: Accessibility and Keyboard Navigation

**Priority**: High
**Effort**: 3 points
**Acceptance Criteria**:
1. All Insert menu options accessible via Tab navigation
2. Arrow keys navigate between submenu items
3. Enter/Space activates menu items
4. Escape key closes Insert menu
5. ARIA labels describe all interactive elements
6. Focus trap within modal when Insert menu is open
7. Screen reader announces submenu changes and actions

**Integration Verification**:
- IV1: Keyboard navigation does not conflict with Excalidraw's built-in shortcuts
- IV2: Focus management works across all browser/assistive technology combinations (NVDA, JAWS, VoiceOver)
- IV3: Tab order follows logical visual hierarchy

**Accessibility Standards**:
- WCAG 2.1 Level AA compliance
- ARIA labels for all interactive elements
- Keyboard shortcuts documented in help menu
- Color contrast ratio 4.5:1 minimum

---

## Success Metrics

- **Discoverability**: 80% of new users find Insert menu within 30 seconds
- **Performance**: Menu animations run at 60fps
- **Accessibility**: Passes WAVE and axe DevTools audits
- **State Persistence**: User preferences persist across 100% of sessions
- **Keyboard Navigation**: All features accessible without mouse

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Performance degradation with complex menu animations | Medium | Use CSS transforms, GPU acceleration, React.memo |
| Accessibility gaps in custom components | High | Early testing with screen readers, accessibility audit |
| State management complexity | Medium | Use lightweight React Context, avoid over-engineering |
| Mobile responsiveness issues | Medium | Mobile-first design, test on real devices |
| Conflicts with Excalidraw keyboard shortcuts | Medium | Document all shortcuts, allow customization |

---

## Dependencies

**Upstream**: None (independent epic)

**Downstream**:
- Epic 3 (AI Integration) uses Insert menu for AI dialog
- Epic 4 (Template Catalog) uses Insert menu for catalog browser

**External**:
- React 18.2.0 (existing)
- Excalidraw design tokens (existing)

---

## Design Assets

**Required**:
- Icons for 5 submenus (AI, Code, Catalog, Shape, Icon)
- Shape SVG previews (11 shapes)
- Responsive layout designs (desktop, tablet, mobile)
- Animation specifications

**Design System**:
- Follow Excalidraw's existing color palette
- Use Excalidraw's spacing tokens (4px, 8px, 16px, 24px)
- Match Excalidraw's border radius (4px for buttons, 8px for panels)

---

## Acceptance Criteria for Epic Completion

- ✅ Insert menu accessible from toolbar with keyboard shortcut
- ✅ All 5 submenus functional (AI, Code, Catalog, Shape, Icon)
- ✅ Responsive design works on desktop, tablet, mobile
- ✅ Accessibility audit passes WCAG 2.1 Level AA
- ✅ State persists across sessions
- ✅ Performance: 60fps animations, no layout thrashing
- ✅ Integration with existing playground seamless

---

**Epic Owner**: Frontend Team
**Stakeholders**: UX Designer, Accessibility Team, Product Manager
