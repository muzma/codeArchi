# Developer Setup Guide - Story 2.2 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 2.2: Diagram as Code Submenu**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7 and Story 2.1 - all diagram parsers, detection system, and Insert Menu core must be implemented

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

Open http://localhost:5173 in your browser to verify the playground is running with the Insert Menu core component functional.

## Project Structure

```
playground/
├── components/
│   ├── InsertMenu/
│   │   ├── InsertMenu.tsx           # From Story 2.1 (existing)
│   │   ├── types.ts                 # From Story 2.1 (existing)
│   │   └── styles/
│   │       └── InsertMenu.scss     # From Story 2.1 (existing)
│   └── DiagramAsCodeMenu/           # ← NEW: Diagram as Code submenu structure
│       ├── DiagramAsCodeMenu.tsx    # Main component (to be created)
│       ├── DiagramCard.tsx          # Individual diagram card (to be created)
│       ├── ConfirmationDialog.tsx   # Replace confirmation dialog (to be created)
│       ├── templates/               # Template definitions
│       │   ├── flowchart.ts         # Flowchart template (to be created)
│       │   ├── architecture.ts      # Architecture template (to be created)
│       │   ├── erd.ts               # ERD template (to be created)
│       │   ├── sequence.ts          # Sequence template (to be created)
│       │   ├── bpmn.ts              # BPMN template (to be created)
│       │   └── index.ts             # Template registry (to be created)
│       ├── types.ts                 # TypeScript types (to be created)
│       └── styles/
│           └── DiagramAsCodeMenu.scss # Component styles (to be created)
├── components/Editor.tsx           # Existing: Code editor component
└── components/ExcalidrawApp.tsx    # Existing: Main playground app
```

## Development Workflow

### 1. Understanding Story 2.2 Scope

Story 2.2 implements the **Diagram as Code submenu** within the Insert Menu:
- **6 Diagram Types**: Flowchart, Architecture, ERD, Sequence, BPMN, Image-to-diagram (disabled)
- **Template System**: Pre-built Mermaid syntax templates with helpful comments
- **Editor Integration**: Safe template insertion with confirmation for existing content
- **Documentation Links**: Links to Mermaid.js official documentation for each type
- **Responsive Design**: Desktop 2-column grid, tablet 1-column layout

**Key Focus Areas:**
- High-quality, educational template content
- Safe editor integration with confirmation dialogs
- Clean, responsive grid layout
- Performance optimization (<100ms load time)
- Accessibility and keyboard navigation

### 2. Setting up Development Environment

```bash
# Install dependencies (run from project root)
yarn install

# Start development server with hot reload
yarn start

# Run linting
yarn test:code

# Format code
yarn prettier --write .
```

### 3. Development Tools Configuration

**Recommended VS Code Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- React Extension Pack
- Auto Rename Tag
- GitLens

## Story 2.2 Implementation Tasks

### Phase 1: TypeScript Types and Template System

#### 1.1 Component Types

Create `playground/components/DiagramAsCodeMenu/types.ts`:

```typescript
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

export interface DiagramAsCodeMenuProps {
  onTemplateInsert: (template: string) => void;
  existingCode: string;
}

export interface ConfirmationDialogProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}
```

#### 1.2 Template Registry

Create `playground/components/DiagramAsCodeMenu/templates/index.ts`:

```typescript
import { flowchartTemplate } from './flowchart';
import { architectureTemplate } from './architecture';
import { erdTemplate } from './erd';
import { sequenceTemplate } from './sequence';
import { bpmnTemplate } from './bpmn';
import type { DiagramTemplate } from '../types';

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

#### 1.3 Flowchart Template

Create `playground/components/DiagramAsCodeMenu/templates/flowchart.ts`:

```typescript
import type { DiagramTemplate } from '../types';

export const flowchartTemplate: DiagramTemplate = {
  id: 'flowchart',
  type: 'flowchart',
  title: 'Flow Chart',
  description: 'Visualize process and logic flow',
  icon: '🔄',
  docsUrl: 'https://mermaid.js.org/syntax/flowchart.html',
  content: `%% Flowchart Template - Process Flow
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
`
};
```

#### 1.4 Other Templates

Create similar template files for:
- `architecture.ts` - Architecture template with services and groups
- `erd.ts` - Entity Relationship template with USER/ORDER entities
- `sequence.ts` - Sequence diagram template with API interactions
- `bpmn.ts` - BPMN template using flowchart syntax with BPMN-style shapes

### Phase 2: Main Component Implementation

#### 2.1 DiagramAsCodeMenu Component

Create `playground/components/DiagramAsCodeMenu/DiagramAsCodeMenu.tsx`:

```typescript
import React, { useState } from 'react';
import { DiagramCard } from './DiagramCard';
import { ConfirmationDialog } from './ConfirmationDialog';
import { getDiagramTemplates } from './templates';
import type { DiagramAsCodeMenuProps } from './types';

export const DiagramAsCodeMenu: React.FC<DiagramAsCodeMenuProps> = ({
  onTemplateInsert,
  existingCode
}) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<string>('');

  const templates = getDiagramTemplates();

  const handleCreateClick = (templateContent: string) => {
    if (existingCode.trim()) {
      setPendingTemplate(templateContent);
      setShowConfirmation(true);
    } else {
      insertTemplate(templateContent);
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
      <div className="diagram-as-code-menu__header">
        <h2 className="diagram-as-code-menu__header-title">
          Diagram as Code
        </h2>
        <p className="diagram-as-code-menu__header-subtitle">
          Choose a diagram type and start creating with Mermaid syntax
        </p>
      </div>

      <div className="diagram-grid">
        {templates.map((template) => (
          <DiagramCard
            key={template.id}
            template={template}
            onCreateClick={() => handleCreateClick(template.content)}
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

#### 2.2 Diagram Card Component

Create `playground/components/DiagramAsCodeMenu/DiagramCard.tsx`:

```typescript
import React from 'react';
import type { DiagramCardProps } from './types';

export const DiagramCard: React.FC<DiagramCardProps> = ({
  template,
  onCreateClick
}) => {
  return (
    <div
      className={`diagram-card ${template.isComingSoon ? 'diagram-card--disabled' : ''}`}
    >
      {template.isComingSoon && (
        <div className="diagram-card__coming-soon">
          Coming Soon
        </div>
      )}

      <div className="diagram-card__icon">
        {template.icon}
      </div>

      <div className="diagram-card__content">
        <h3 className="diagram-card__title">
          {template.title}
        </h3>
        <p className="diagram-card__description">
          {template.description}
        </p>
      </div>

      <div className="diagram-card__actions">
        <button
          className="diagram-card__create-btn"
          onClick={onCreateClick}
          disabled={template.isComingSoon}
        >
          Create
        </button>

        {template.docsUrl && (
          <a
            href={template.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="diagram-card__learn-more"
          >
            Learn More
          </a>
        )}
      </div>
    </div>
  );
};
```

#### 2.3 Confirmation Dialog

Create `playground/components/DiagramAsCodeMenu/ConfirmationDialog.tsx`:

```typescript
import React from 'react';
import type { ConfirmationDialogProps } from './types';

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  title,
  message,
  onConfirm,
  onCancel
}) => {
  // Handle Escape key to close
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onCancel]);

  return (
    <div className="confirmation-dialog" onClick={onCancel}>
      <div
        className="confirmation-dialog__content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title" className="confirmation-dialog__title">
          {title}
        </h2>
        <p className="confirmation-dialog__message">
          {message}
        </p>
        <div className="confirmation-dialog__actions">
          <button
            className="confirmation-dialog__btn confirmation-dialog__btn--cancel"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="confirmation-dialog__btn confirmation-dialog__btn--confirm"
            onClick={onConfirm}
          >
            Replace
          </button>
        </div>
      </div>
    </div>
  );
};
```

### Phase 3: SCSS Styling

Create `playground/components/DiagramAsCodeMenu/styles/DiagramAsCodeMenu.scss`:

```scss
// Import Excalidraw CSS variables (adjust path as needed)
@import "../../css/variables.scss";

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

  &:hover:not(.diagram-card--disabled) {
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

### Phase 4: Integration with Insert Menu

#### 4.1 Update Insert Menu Options

Modify `playground/components/InsertMenu/InsertMenu.tsx` from Story 2.1:

```typescript
// In InsertMenu.tsx, update the submenuOptions:
const submenuOptions: SubmenuOption[] = [
  {
    id: 'ai',
    label: 'AI Diagram',
    description: 'Generate diagram with natural language',
    icon: '🤖',
    onClick: () => console.log('AI Diagram - TODO'),
  },
  {
    id: 'code',
    label: 'Diagram as Code',
    description: 'Create diagram using Mermaid syntax',
    icon: '💻',
    onClick: () => setActiveSubmenu('code'), // NEW
  },
  // ... other options
];
```

#### 4.2 Update Main App Integration

Modify `playground/components/ExcalidrawApp.tsx` or similar main component:

```typescript
import React, { useState } from 'react';
import { InsertMenu } from './InsertMenu/InsertMenu';
import { DiagramAsCodeMenu } from './DiagramAsCodeMenu/DiagramAsCodeMenu';

export const ExcalidrawApp: React.FC = () => {
  const [activeSubmenu, setActiveSubmenu] = useState<'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null>(null);
  const [mermaidCode, setMermaidCode] = useState('');

  const handleTemplateInsert = (templateContent: string) => {
    setMermaidCode(templateContent);
    setActiveSubmenu(null);
  };

  return (
    <div className="excalidraw-app">
      <InsertMenu
        activeSubmenu={activeSubmenu}
        onSubmenuSelect={setActiveSubmenu}
      />

      {activeSubmenu === 'code' && (
        <DiagramAsCodeMenu
          onTemplateInsert={handleTemplateInsert}
          existingCode={mermaidCode}
        />
      )}

      {/* Other submenu components */}
      <Editor
        value={mermaidCode}
        onChange={setMermaidCode}
      />

      <ExcalidrawCanvas mermaidCode={mermaidCode} />
    </div>
  );
};
```

## Testing Strategy

### 1. Unit Tests

Create `playground/components/DiagramAsCodeMenu/__tests__/DiagramAsCodeMenu.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DiagramAsCodeMenu } from '../DiagramAsCodeMenu';

describe('DiagramAsCodeMenu', () => {
  const mockOnTemplateInsert = jest.fn();

  beforeEach(() => {
    mockOnTemplateInsert.mockClear();
  });

  test('renders all diagram types', () => {
    render(
      <DiagramAsCodeMenu
        onTemplateInsert={mockOnTemplateInsert}
        existingCode=""
      />
    );

    expect(screen.getByText('Flow Chart')).toBeInTheDocument();
    expect(screen.getByText('Cloud Architecture')).toBeInTheDocument();
    expect(screen.getByText('Entity Relationship')).toBeInTheDocument();
    expect(screen.getByText('Sequence')).toBeInTheDocument();
    expect(screen.getByText('BPMN')).toBeInTheDocument();
    expect(screen.getByText('Image-to-diagram')).toBeInTheDocument();
  });

  test('shows confirmation dialog when editor has content', () => {
    render(
      <DiagramAsCodeMenu
        onTemplateInsert={mockOnTemplateInsert}
        existingCode="graph LR\n    A --> B"
      />
    );

    const createButton = screen.getAllByText('Create')[0];
    fireEvent.click(createButton);

    expect(screen.getByText('Replace Existing Diagram?')).toBeInTheDocument();
    expect(screen.getByText('Existing diagram will be replaced. Continue?')).toBeInTheDocument();
  });

  test('inserts template directly when editor is empty', () => {
    render(
      <DiagramAsCodeMenu
        onTemplateInsert={mockOnTemplateInsert}
        existingCode=""
      />
    );

    const createButton = screen.getAllByText('Create')[0];
    fireEvent.click(createButton);

    expect(mockOnTemplateInsert).toHaveBeenCalledWith(
      expect.stringContaining('%% Flowchart Template')
    );
  });
});
```

### 2. Template Tests

Create `playground/components/DiagramAsCodeMenu/__tests__/templates.test.ts`:

```typescript
import { getDiagramTemplates } from '../templates';

describe('Template Registry', () => {
  test('returns correct number of templates', () => {
    const templates = getDiagramTemplates();
    expect(templates).toHaveLength(6);
  });

  test('image-to-diagram template is disabled', () => {
    const templates = getDiagramTemplates();
    const imageTemplate = templates.find(t => t.id === 'image-to-diagram');

    expect(imageTemplate?.isComingSoon).toBe(true);
  });

  test('all templates have required fields', () => {
    const templates = getDiagramTemplates();

    templates.forEach(template => {
      expect(template).toHaveProperty('id');
      expect(template).toHaveProperty('title');
      expect(template).toHaveProperty('description');
      expect(template).toHaveProperty('icon');
      expect(template).toHaveProperty('content');
      expect(template).toHaveProperty('docsUrl');
    });
  });
});
```

### 3. Integration Tests

Create `playground/__tests__/DiagramAsCodeMenu-integration.test.tsx`:

```typescript
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ExcalidrawApp } from '../ExcalidrawApp';

describe('DiagramAsCodeMenu Integration', () => {
  test('submenu opens when Diagram as Code selected', () => {
    render(<ExcalidrawApp />);

    // Click Insert menu button
    const insertButton = screen.getByRole('button', { name: /insert/i });
    fireEvent.click(insertButton);

    // Click Diagram as Code option
    const codeOption = screen.getByText('Diagram as Code');
    fireEvent.click(codeOption);

    // Verify submenu content appears
    expect(screen.getByText('Flow Chart')).toBeInTheDocument();
  });

  test('template insertion updates editor content', () => {
    render(<ExcalidrawApp />);

    // Navigate to Diagram as Code submenu and click Create on Flowchart
    // (Implementation depends on your exact UI)

    // Verify editor content was updated
    const editor = screen.getByRole('textbox');
    expect(editor.value).toContain('%% Flowchart Template');
  });
});
```

## Development Best Practices

### 1. Code Style

```bash
# Run linting before commits
yarn test:code

# Format code
yarn prettier --write .
```

### 2. Template Management

- Keep templates in separate files for maintainability
- Use TypeScript interfaces to ensure template consistency
- Include helpful, educational comments in templates
- Test templates against Mermaid.js syntax validation

### 3. Performance Considerations

- Template content should be static (no runtime generation)
- Use React.memo for card components to prevent unnecessary re-renders
- Implement lazy loading if template list grows significantly
- Minimize re-renders when switching between views

### 4. Accessibility Requirements

- WCAG 2.1 Level AA compliance
- Keyboard navigation through template cards
- Screen reader support for template information
- Focus management in confirmation dialogs
- High contrast and readable text sizing

## Debugging Tips

### 1. Template Integration Issues

```typescript
// Add debug logging to template insertion
const handleTemplateInsert = (content: string) => {
  console.log('Inserting template:', content.length, 'characters');
  onTemplateInsert(content);
  console.log('Template inserted successfully');
};
```

### 2. Editor Integration Problems

```typescript
// Verify editor state before and after insertion
const insertTemplate = (content: string) => {
  console.log('Before insertion - existing code length:', existingCode.length);
  onTemplateInsert(content);
  console.log('After insertion - new content length:', content.length);
};
```

### 3. Common Issues

- **Template Syntax**: Ensure all templates use valid Mermaid syntax
- **Editor APIs**: Use correct Excalidraw editor integration methods
- **State Management**: Prevent infinite re-renders with proper dependency arrays
- **CSS Conflicts**: Ensure SCSS variables are imported correctly
- **Responsive Layout**: Test grid layout at different breakpoints

## Next Steps

1. **Study Excalidraw editor APIs**: Understand how to integrate with code editor
2. **Create development branch**: `git checkout -b feature/diagram-as-code-submenu`
3. **Implement template system**: Create all template files with educational content
4. **Build component structure**: DiagramAsCodeMenu, DiagramCard, ConfirmationDialog
5. **Add responsive styling**: Desktop 2-column, tablet 1-column layouts
6. **Implement editor integration**: Safe template insertion with confirmation
7. **Add documentation links**: Connect to Mermaid.js official docs
8. **Write comprehensive tests**: Unit tests, integration tests, template validation
9. **Performance optimization**: Ensure <100ms load time and 60fps animations
10. **Accessibility audit**: Verify WCAG compliance and keyboard navigation

## Resources

- **Mermaid.js Documentation**: https://mermaid.js.org/ - Template syntax reference
- **React Documentation**: https://react.dev/ - Component patterns
- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/ - Accessibility standards
- **CSS Grid Layout**: https://css-tricks.com/snippets/css/complete-guide-grid/ - Responsive grid patterns
- **Excalidraw Integration**: Study existing editor and playground integration patterns

## Support

For questions during development:
- Reference Story 2.1 Insert Menu implementation patterns
- Test all templates in Mermaid live editor for syntax validation
- Use React DevTools for component state debugging
- Test responsive behavior across different viewport sizes
- Verify all template content renders correctly in Excalidraw canvas

---

**Remember**: Story 2.2 provides educational value through high-quality templates that teach Mermaid syntax while providing immediate value. Focus on creating templates that are comprehensive enough to be useful but simple enough for beginners to understand and modify. The confirmation dialog is crucial for preventing accidental data loss.