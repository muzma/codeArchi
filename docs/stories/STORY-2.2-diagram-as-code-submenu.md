# STORY-2.2: Diagram as Code Submenu

**Epic**: Epic 2 - Insert Menu & UI Framework
**Story ID**: STORY-2.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 2

---

## User Story

**As a** user new to Mermaid syntax,
**I want** a Diagram as Code submenu with categorized diagram types and syntax examples,
**so that** I can quickly start creating diagrams without memorizing syntax.

---

## Business Value

- **Reduced Learning Curve**: Users can start creating diagrams immediately without reading docs
- **Discovery**: Showcases all available diagram types in one place
- **Productivity**: Templates save time vs. writing syntax from scratch
- **Education**: Syntax comments teach Mermaid as users create diagrams

---

## Acceptance Criteria

### AC1: Diagram Type List Implementation
- [ ] Create `playground/components/DiagramAsCodeMenu/DiagramAsCodeMenu.tsx` component
- [ ] Display 6 diagram type options in grid layout:
  1. **Flow Chart** - "Visualize process and logic flow" - 🔄 icon
  2. **Cloud Architecture** - "Visualize your infrastructure" - ☁️ icon
  3. **BPMN** - "Visualize business process with swimlanes" - 📊 icon
  4. **Entity Relationship** - "Visualize data models" - 🗄️ icon
  5. **Sequence** - "Visualize system flow and interactions" - 🔗 icon
  6. **Image-to-diagram** - "Import image file" - 🖼️ icon ⚠️ Coming Soon
- [ ] Each option has icon, title, description, "Create" button
- [ ] "Image-to-diagram" shows "Coming Soon" badge (disabled state)
- [ ] Component follows React 18.2 best practices (hooks, TypeScript)

### AC2: Syntax Template Insertion
- [ ] Clicking "Create" inserts template into code editor
- [ ] Templates include helpful comments explaining syntax
- [ ] Cursor auto-positions at first placeholder comment line
- [ ] If editor has existing code, show confirmation dialog:
  - Title: "Replace Existing Diagram?"
  - Message: "Existing diagram will be replaced. Continue?"
  - Buttons: Cancel | Replace
- [ ] Replace operation clears editor completely before inserting new template

### AC3: Template Content Standards
- [ ] **Flowchart Template**:
  ```mermaid
  %% Flowchart Template - Process Flow
  flowchart TD
      Start[Start Process] --> Decision{Is Condition Met?}
      Process[Execute Action]
      End[End Process]

      Decision -->|Yes| Process
      Decision -->|No| End
      Process --> End

      %% Add your nodes and connections here
      %% Syntax: NodeID[Label Text]
      %% Connection: NodeA --> NodeB
      %% For decision: NodeA -->|Label| NodeB
  ```
- [ ] **Architecture Template**:
  ```mermaid
  %% Architecture Template - Cloud Infrastructure
  architecture-beta
      group cloud(cloud)[Cloud Services]
      group db(cloud)[Database Layer]

      service api(server)[API Gateway] in cloud
      service app(server)[App Server] in cloud
      service db(database)[PostgreSQL] in db
      service cache(database)[Redis Cache] in db

      api:R --> L:app
      app:R --> L:db
      app:R --> L:cache

      %% Add your services and connections here
      %% Syntax: service name(icon)[Label] in group
      %% Connection: name:direction --> direction:name
  ```
- [ ] **ERD Template**:
  ```mermaid
  %% Entity Relationship Diagram Template
  erDiagram
      USER ||--o{ ORDER : places
      USER ||--o{ PROFILE : has
      ORDER ||--|{ ITEM : contains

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
      ITEM {
          int id PK
          int order_id FK
          string product_name
          int quantity
      }

      %% Add your entities and relationships here
      %% Syntax: Entity1 ||--o{ Entity2 : relationship
      %% One-to-many: ||--o{
      %% One-to-one: ||--||
      %% Many-to-many: }o--o{
  ```
- [ ] **Sequence Diagram Template**:
  ```mermaid
  %% Sequence Diagram Template - API Interaction
  sequenceDiagram
      participant User
      participant Frontend
      participant Backend
      participant Database
      participant ExternalAPI

      User->>Frontend: Submit Request
      Frontend->>Backend: POST /api/endpoint
      Backend->>Database: Query Data
      Database-->>Backend: Return Results
      Backend->>ExternalAPI: Validate Data
      ExternalAPI-->>Backend: Validation Response
      Backend-->>Frontend: JSON Response
      Frontend-->>User: Display Results

      %% Add your sequence steps here
      %% Syntax: Participant->>Receiver: Message
      %% Return: Receiver-->>Participant: Response
      %% Activate/Deactivate: activate/deactivate participant
  ```
- [ ] **BPMN Template** (using flowchart with BPMN-style shapes):
  ```mermaid
  %% BPMN Process Template - Business Workflow
  flowchart TD
      Start([Start Event]) --> Gateway{Decision}
      Gateway -->|Approved| Task1[Process Task]
      Gateway -->|Rejected| End1([End Event - Rejected])
      Task1 --> Task2[Review Task]
      Task2 --> Gateway2{Quality Check}
      Gateway2 -->|Pass| End2([End Event - Success])
      Gateway2 -->|Fail| Task3[Rework Task]
      Task3 --> Task2

      %% Add your BPMN process steps here
      %% Start/End Events: ([Label])
      %% Tasks: [Label]
      %% Gateways: {Label}
  ```
- [ ] **Image-to-diagram**: Disabled placeholder with message "🚧 Coming Soon - Convert images to diagrams automatically"

### AC4: Documentation Links Integration
- [ ] Each diagram type has "Learn More" link to official Mermaid.js docs
- [ ] Links open in new tab (target="_blank")
- [ ] Link destinations:
  - Flowchart: https://mermaid.js.org/syntax/flowchart.html
  - Architecture: https://mermaid.js.org/syntax/architecture.html
  - ERD: https://mermaid.js.org/syntax/entityRelationshipDiagram.html
  - Sequence: https://mermaid.js.org/syntax/sequenceDiagram.html
  - BPMN: https://mermaid.js.org/syntax/flowchart.html#bpmn-diagrams
- [ ] External link icon (↗) shown next to "Learn More" text

### AC5: UI/UX Design Standards
- [ ] Grid layout: 2 columns on desktop (1920px+), 1 on tablet (768px-1919px)
- [ ] Each diagram card:
  - Minimum height: 180px
  - Card border: 1px solid var(--color-border)
  - Border radius: 8px
  - Padding: 16px
  - Hover effect: Subtle shadow increase and transform (translateY(-2px))
  - Transition: All 200ms ease-out
- [ ] Icon styling:
  - Size: 32x32px
  - Consistent color: var(--color-primary)
  - Positioned top-left of card content
- [ ] Typography:
  - Title: 16px, font-weight 600, color var(--color-text-primary)
  - Description: 14px, color var(--color-text-secondary), line-height 1.4
- [ ] "Create" button:
  - Primary button style (blue background)
  - Full width at bottom of card
  - Hover state: Darker background
- [ ] "Coming Soon" badge:
  - Yellow background (#FFC107)
  - Text color: #000
  - Font size: 12px, font-weight 600
  - Padding: 4px 8px
  - Border radius: 4px
  - Positioned top-right corner

---

## Integration Verification

### IV1: Editor Integration Safety
**Verification Steps**:
- [ ] Opening Diagram as Code submenu doesn't interfere with existing code
- [ ] Clicking "Cancel" in confirmation dialog leaves existing code unchanged
- [ ] Clicking "Replace" completely replaces editor content
- [ ] Template insertion works with both empty and populated editor
- [ ] Editor maintains focus and cursor position after template insertion

**Test**: Open editor with existing Mermaid code, try to insert different templates

---

### IV2: Template Syntax Validation
**Verification Steps**:
- [ ] All templates generate valid Mermaid syntax
- [ ] Inserted templates render immediately in Excalidraw canvas
- [ ] Template comments don't interfere with diagram rendering
- [ ] Complex templates (Architecture, ERD) render without errors
- [ ] Template structure matches Mermaid.js documentation examples

**Test**: Insert each template type and verify immediate canvas rendering

---

### IV3: Performance and Responsiveness
**Verification Steps**:
- [ ] Submenu opens instantly (< 100ms)
- [ ] Template insertion completes instantly (< 50ms)
- [ ] Grid layout adapts smoothly between desktop and tablet views
- [ ] No layout shift when loading or switching between diagram types
- [ ] Hover animations maintain 60fps performance

**Test**: Open submenu rapidly, test template insertion, resize browser window

---

## Technical Implementation

### File Structure
```
playground/components/DiagramAsCodeMenu/
├── DiagramAsCodeMenu.tsx          # Main component
├── DiagramCard.tsx                # Individual diagram card
├── ConfirmationDialog.tsx         # Replace confirmation dialog
├── templates/
│   ├── flowchart.ts               # Flowchart template
│   ├── architecture.ts            # Architecture template
│   ├── erd.ts                     # ERD template
│   ├── sequence.ts                # Sequence template
│   ├── bpmn.ts                    # BPMN template
│   └── index.ts                   # Template registry
├── types.ts                       # TypeScript types
└── styles/
    └── DiagramAsCodeMenu.scss     # Component styles
```

### Component Architecture

```typescript
// DiagramAsCodeMenu.tsx
import React, { useState } from 'react';
import { DiagramCard } from './DiagramCard';
import { ConfirmationDialog } from './ConfirmationDialog';
import { getDiagramTemplates } from './templates';
import type { DiagramTemplate, DiagramType } from './types';

export interface DiagramAsCodeMenuProps {
  onTemplateInsert: (template: string) => void;
  existingCode: string;
}

export const DiagramAsCodeMenu: React.FC<DiagramAsCodeMenuProps> = ({
  onTemplateInsert,
  existingCode
}) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<string>('');

  const templates = getDiagramTemplates();

  const handleCreateClick = (template: DiagramTemplate) => {
    if (existingCode.trim()) {
      setPendingTemplate(template.content);
      setShowConfirmation(true);
    } else {
      insertTemplate(template.content);
    }
  };

  const insertTemplate = (content: string) => {
    onTemplateInsert(content);
    setShowConfirmation(false);
    setPendingTemplate('');
  };

  const handleConfirmReplace = () => {
    insertTemplate(pendingTemplate);
  };

  const handleCancelReplace = () => {
    setShowConfirmation(false);
    setPendingTemplate('');
  };

  return (
    <div className="diagram-as-code-menu">
      <div className="diagram-grid">
        {templates.map((template) => (
          <DiagramCard
            key={template.id}
            template={template}
            onCreateClick={() => handleCreateClick(template)}
          />
        ))}
      </div>

      {showConfirmation && (
        <ConfirmationDialog
          title="Replace Existing Diagram?"
          message="Existing diagram will be replaced. Continue?"
          onConfirm={handleConfirmReplace}
          onCancel={handleCancelReplace}
        />
      )}
    </div>
  );
};
```

### Template Registry

```typescript
// templates/index.ts
import { flowchartTemplate } from './flowchart';
import { architectureTemplate } from './architecture';
import { erdTemplate } from './erd';
import { sequenceTemplate } from './sequence';
import { bpmnTemplate } from './bpmn';

export interface DiagramTemplate {
  id: string;
  type: DiagramType;
  title: string;
  description: string;
  icon: string;
  content: string;
  docsUrl: string;
  isComingSoon?: boolean;
}

export type DiagramType = 'flowchart' | 'architecture' | 'erd' | 'sequence' | 'bpmn' | 'image-to-diagram';

export function getDiagramTemplates(): DiagramTemplate[] {
  return [
    flowchartTemplate,
    architectureTemplate,
    erdTemplate,
    sequenceTemplate,
    bpmnTemplate,
    {
      id: 'image-to-diagram',
      type: 'image-to-diagram',
      title: 'Image-to-diagram',
      description: 'Import image file',
      icon: '🖼️',
      content: '',
      docsUrl: '',
      isComingSoon: true
    }
  ];
}
```

### Types Definition

```typescript
// types.ts
export interface DiagramTemplate {
  id: string;
  type: DiagramType;
  title: string;
  description: string;
  icon: string;
  content: string;
  docsUrl: string;
  isComingSoon?: boolean;
}

export type DiagramType = 'flowchart' | 'architecture' | 'erd' | 'sequence' | 'bpmn' | 'image-to-diagram';

export interface DiagramCardProps {
  template: DiagramTemplate;
  onCreateClick: () => void;
}
```

---

## SCSS Styling

```scss
// DiagramAsCodeMenu.scss
.diagram-as-code-menu {
  padding: 16px;
  min-width: 600px;

  &__header {
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--color-border);

    &-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--color-text-primary);
      margin: 0;
    }

    &-subtitle {
      font-size: 14px;
      color: var(--color-text-secondary);
      margin: 4px 0 0 0;
    }
  }

  .diagram-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    @media (max-width: 1919px) {
      grid-template-columns: 1fr;
    }
  }
}

.diagram-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 16px;
  background: var(--color-background);
  transition: all 200ms ease-out;
  cursor: pointer;
  position: relative;
  min-height: 180px;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    border-color: var(--color-primary);
  }

  &--disabled {
    opacity: 0.6;
    cursor: not-allowed;

    &:hover {
      transform: none;
      box-shadow: none;
      border-color: var(--color-border);
    }
  }

  &__icon {
    font-size: 32px;
    margin-bottom: 12px;
    color: var(--color-primary);
  }

  &__content {
    flex: 1;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0 0 8px 0;
  }

  &__description {
    font-size: 14px;
    color: var(--color-text-secondary);
    line-height: 1.4;
    margin: 0 0 16px 0;
  }

  &__actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
  }

  &__create-btn {
    flex: 1;
    padding: 8px 16px;
    background: var(--color-primary);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background 200ms ease-out;
    margin-right: 8px;

    &:hover:not(:disabled) {
      background: var(--color-primary-hover);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__learn-more {
    color: var(--color-primary);
    text-decoration: none;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;

    &:hover {
      text-decoration: underline;
    }

    &::after {
      content: '↗';
      font-size: 12px;
    }
  }

  &__coming-soon {
    position: absolute;
    top: 8px;
    right: 8px;
    background: #FFC107;
    color: #000;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 4px;
  }
}

.confirmation-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;

  &__content {
    background: var(--color-background);
    border-radius: 8px;
    padding: 24px;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0 0 12px 0;
  }

  &__message {
    font-size: 14px;
    color: var(--color-text-secondary);
    margin: 0 0 24px 0;
    line-height: 1.4;
  }

  &__actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }

  &__btn {
    padding: 8px 16px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 200ms ease-out;

    &--cancel {
      background: var(--color-background);
      color: var(--color-text-primary);

      &:hover {
        background: var(--color-hover);
      }
    }

    &--confirm {
      background: var(--color-primary);
      color: white;
      border-color: var(--color-primary);

      &:hover {
        background: var(--color-primary-hover);
      }
    }
  }
}
```

---

## Test Cases

### Test Case 1: Template Insertion (Empty Editor)
**Environment**: Desktop browser (1920px width)

**Steps**:
1. Load playground with empty code editor
2. Open Insert Menu → Diagram as Code
3. Click "Create" on Flowchart card

**Expected Output**:
- Flowchart template inserted immediately into editor
- Cursor positioned at line 11 (`%% Add your nodes and connections here`)
- Diagram renders immediately in Excalidraw canvas
- No confirmation dialog shown (editor was empty)

---

### Test Case 2: Template Insertion with Existing Code
**Environment**: Desktop browser

**Steps**:
1. Type existing Mermaid code in editor:
   ```mermaid
   graph LR
       A --> B
   ```
2. Open Insert Menu → Diagram as Code
3. Click "Create" on Architecture card
4. In confirmation dialog, click "Cancel"
5. Click "Create" on ERD card
6. In confirmation dialog, click "Replace"

**Expected Output**:
- Step 3: Confirmation dialog appears
- Step 4: Dialog closes, original code remains unchanged
- Step 5: Confirmation dialog appears again
- Step 6: Original code replaced with ERD template, new diagram renders

---

### Test Case 3: Documentation Links
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Diagram as Code
2. Click "Learn More" link on Sequence diagram card
3. Verify new tab opens with correct documentation

**Expected Output**:
- New browser tab opens: https://mermaid.js.org/syntax/sequenceDiagram.html
- Submenu remains open in original tab
- Focus stays in original tab

---

### Test Case 4: Coming Soon Functionality
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Diagram as Code
2. Try to click "Create" on Image-to-diagram card
3. Hover over the card

**Expected Output**:
- "Create" button is disabled (not clickable)
- "Coming Soon" badge visible in top-right corner
- Hover effect is minimal (card doesn't lift/shadow)
- Cursor shows "not-allowed" on button hover

---

### Test Case 5: Responsive Behavior
**Environment**: Browser responsive testing

**Steps**:
1. Start at 1920px width (desktop)
2. Resize to 768px width (tablet)
3. Resize to 1200px width (desktop again)

**Expected Output**:
- 1920px: 2-column grid layout
- 768px: 1-column layout, cards stack vertically
- 1200px: Returns to 2-column layout
- No layout shift or content overflow during transitions

---

### Test Case 6: Template Content Quality
**Environment**: Desktop browser

**Steps**:
1. Insert each template type one by one
2. Verify each template renders without syntax errors
3. Check that all template comments are helpful and accurate

**Expected Output**:
- All 5 template types render immediately in canvas
- No syntax errors or missing elements
- Comments provide clear guidance for customization
- Template syntax matches Mermaid.js official documentation

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC5)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written for:
  - DiagramAsCodeMenu component rendering
  - Template insertion functionality
  - Confirmation dialog behavior
  - Template registry functionality
- [ ] Component tests cover:
  - All 5 template types
  - Empty vs populated editor scenarios
  - Documentation link functionality
  - Responsive grid layout
- [ ] Accessibility tested:
  - Keyboard navigation through template cards
  - Screen reader announces template information
  - Focus management in confirmation dialog
- [ ] Performance benchmarked:
  - Submenu opens < 100ms
  - Template insertion < 50ms
  - 60fps hover animations
- [ ] Documentation updated:
  - Code comments in all components
  - Template documentation clear and helpful
  - Component README with usage examples
- [ ] No regression in existing Insert menu functionality
- [ ] Templates tested against latest Mermaid.js version
- [ ] Cross-browser compatibility verified (Chrome, Firefox, Safari, Edge)

---

## Dependencies

**Blocked By**:
- STORY-2.1 (Insert Menu Core Component) - provides menu framework and structure

**Blocks**:
- None (this story enables template functionality but doesn't block others)

**External Dependencies**:
- React 18.2.0 (existing)
- Mermaid.js (existing) - template syntax must be compatible
- Excalidraw (existing) - templates must render correctly

---

## Reference Documentation

- **PRD**: docs/prd.md (FR11, FR12, FR13) - Diagram as Code requirements
- **Epic**: docs/epics/epic-2-insert-menu-ui.md - Epic 2 context
- **Mermaid.js Documentation**: https://mermaid.js.org/ - Template syntax reference
- **Excalidraw Integration**: docs/integration.md - Editor integration patterns

---

## Notes for Developers

### 1. Template Management Strategy
- Keep templates in separate files for maintainability
- Use TypeScript interfaces to ensure template consistency
- Consider external template loading in future (user-defined templates)
- Templates should be self-contained with helpful comments

### 2. Editor Integration Best Practices
- Use existing Excalidraw code editor APIs
- Preserve undo/redo functionality when replacing content
- Consider user experience for large diagrams (scroll to inserted content)
- Handle edge cases (malformed existing code, very large existing content)

### 3. Confirmation Dialog UX
- Use clear, concise language in confirmation messages
- Provide visual indication of what will be replaced
- Consider showing a preview of the template to be inserted
- Ensure keyboard accessibility (Escape to cancel, Enter to confirm)

### 4. Template Content Guidelines
- Templates should be comprehensive but not overwhelming
- Include realistic, practical examples
- Comments should teach syntax concepts
- Consider progressive disclosure (simple to complex variations)

### 5. Performance Considerations
- Template content should be static (no runtime generation)
- Minimize re-renders when switching between template views
- Consider lazy loading for template previews if needed
- Optimize grid layout for smooth responsive transitions

### 6. Future Extensibility
- Design template registry to support user-defined templates
- Consider template categories or tags for better organization
- Plan for template search functionality in future iterations
- Design for template versioning and updates

---

## Story Points Breakdown

- **Component Structure & Setup**: 1 point
- **Template Creation & Registry**: 1.5 points (5 templates with comments)
- **Grid Layout & Responsive Design**: 0.5 points
- **Editor Integration & Confirmation Flow**: 1 point
- **Documentation Links & External References**: 0.5 points
- **Styling & UI Polish**: 0.5 points
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)