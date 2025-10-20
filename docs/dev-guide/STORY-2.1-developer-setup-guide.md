# Developer Setup Guide - Story 2.1 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 2.1: Insert Menu Core Component and Navigation**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7 - all diagram parsers and detection system must be implemented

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

Open http://localhost:5173 in your browser to verify the playground is running with all diagram types working.

## Project Structure

```
playground/
├── components/
│   ├── InsertMenu/             # ← NEW: Insert menu component structure
│   │   ├── InsertMenu.tsx         # Main component (to be created)
│   │   ├── InsertMenuButton.tsx   # Toolbar button (to be created)
│   │   ├── InsertMenuDropdown.tsx # Desktop dropdown (to be created)
│   │   ├── InsertMenuModal.tsx    # Tablet modal (to be created)
│   │   ├── types.ts              # TypeScript types (to be created)
│   │   └── styles/
│   │       └── InsertMenu.scss   # Component styles (to be created)
│   ├── ExcalidrawApp.tsx      # Existing: Main playground app
│   ├── Toolbar.tsx            # Existing: Toolbar component
│   └── Editor.tsx             # Existing: Code editor component
├── css/                     # Existing: Playground styles
│   └── main.scss
├── index.html              # Existing: Main HTML
└── main.tsx               # Existing: React entry point
```

## Development Workflow

### 1. Understanding Story 2.1 Scope

Story 2.1 creates the **UI foundation** for all future Epic 2 features:
- **Insert Menu Component**: Main dropdown/modal interface
- **5 Submenu Options**: AI Diagram, Diagram as Code, Diagram Catalog, Shape, Icon
- **Responsive Design**: Desktop dropdown, tablet modal behavior
- **Keyboard Accessibility**: Ctrl/Cmd+I shortcut support
- **State Management**: Session persistence and responsive handling

**Key Focus Areas:**
- Modern React 18.2 patterns with TypeScript
- Excalidraw design system integration
- Responsive UI (desktop: dropdown, tablet: modal)
- Performance optimization (60fps animations)
- Accessibility compliance (WCAG 2.1)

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

## Story 2.1 Implementation Tasks

### Phase 1: Component Structure Setup

#### 1.1 TypeScript Types

Create `playground/components/InsertMenu/types.ts`:

```typescript
export type SubmenuId = 'ai' | 'code' | 'catalog' | 'shape' | 'icon';

export interface SubmenuOption {
  id: SubmenuId;
  label: string;
  description: string;
  icon: string;
  onClick: () => void;
}

export interface InsertMenuState {
  isOpen: boolean;
  activeSubmenu: SubmenuId | null;
  isMobile: boolean;
}

export interface InsertMenuProps {
  onSubmenuSelect?: (submenuId: SubmenuId) => void;
}
```

#### 1.2 Main Component Structure

Create `playground/components/InsertMenu/InsertMenu.tsx`:

```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { InsertMenuButton } from './InsertMenuButton';
import { InsertMenuDropdown } from './InsertMenuDropdown';
import { InsertMenuModal } from './InsertMenuModal';
import type { SubmenuOption, SubmenuId } from './types';

export const InsertMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1920);

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Responsive resize handler
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1920);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      onClick: () => console.log('Diagram as Code - TODO'),
    },
    {
      id: 'catalog',
      label: 'Diagram Catalog',
      description: 'Browse 100+ ready-made templates',
      icon: '📚',
      onClick: () => console.log('Diagram Catalog - TODO'),
    },
    {
      id: 'shape',
      label: 'Shape',
      description: 'Explore various node shapes',
      icon: '⬜',
      onClick: () => console.log('Shape - TODO'),
    },
    {
      id: 'icon',
      label: 'Icon',
      description: '250+ icons available',
      icon: '🎨',
      onClick: () => console.log('Icon - TODO'),
    },
  ];

  return (
    <>
      <InsertMenuButton
        isOpen={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      />
      {isOpen && (
        isMobile ? (
          <InsertMenuModal
            options={submenuOptions}
            onClose={() => setIsOpen(false)}
          />
        ) : (
          <InsertMenuDropdown
            options={submenuOptions}
            onClose={() => setIsOpen(false)}
          />
        )
      )}
    </>
  );
};
```

### Phase 2: Subcomponents Implementation

#### 2.1 Toolbar Button

Create `playground/components/InsertMenu/InsertMenuButton.tsx`:

```typescript
import React from 'react';

interface InsertMenuButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

export const InsertMenuButton: React.FC<InsertMenuButtonProps> = ({
  isOpen,
  onClick
}) => {
  return (
    <button
      className={`insert-menu__button ${isOpen ? 'insert-menu__button--active' : ''}`}
      onClick={onClick}
      aria-label="Insert diagram menu (Ctrl+I)"
      aria-expanded={isOpen}
      type="button"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <circle cx="12" cy="12" r="1" fill="currentColor"></circle>
      </svg>
      <span>Insert</span>
    </button>
  );
};
```

#### 2.2 Desktop Dropdown

Create `playground/components/InsertMenu/InsertMenuDropdown.tsx`:

```typescript
import React from 'react';
import type { SubmenuOption } from './types';

interface InsertMenuDropdownProps {
  options: SubmenuOption[];
  onClose: () => void;
}

export const InsertMenuDropdown: React.FC<InsertMenuDropdownProps> = ({
  options,
  onClose
}) => {
  // Handle click outside to close
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.insert-menu__dropdown')) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div className="insert-menu__dropdown">
      <div role="menu" aria-label="Insert diagram options">
        {options.map((option) => (
          <button
            key={option.id}
            className="insert-menu__option"
            onClick={option.onClick}
            role="menuitem"
            type="button"
          >
            <span className="insert-menu__option-icon">{option.icon}</span>
            <div className="insert-menu__option-content">
              <div className="insert-menu__option-label">{option.label}</div>
              <div className="insert-menu__option-description">{option.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
```

#### 2.3 Tablet Modal

Create `playground/components/InsertMenu/InsertMenuModal.tsx`:

```typescript
import React from 'react';
import type { SubmenuOption } from './types';

interface InsertMenuModalProps {
  options: SubmenuOption[];
  onClose: () => void;
}

export const InsertMenuModal: React.FC<InsertMenuModalProps> = ({
  options,
  onClose
}) => {
  // Handle Escape key to close
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="insert-menu__modal" onClick={onClose}>
      <div
        className="insert-menu__modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="insert-menu-title"
      >
        <h2 id="insert-menu-title" className="insert-menu__modal-title">
          Insert Diagram
        </h2>
        <div role="menu" aria-label="Insert diagram options">
          {options.map((option) => (
            <button
              key={option.id}
              className="insert-menu__option"
              onClick={option.onClick}
              role="menuitem"
              type="button"
            >
              <span className="insert-menu__option-icon">{option.icon}</span>
              <div className="insert-menu__option-content">
                <div className="insert-menu__option-label">{option.label}</div>
                <div className="insert-menu__option-description">{option.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
```

### Phase 3: SCSS Styling

Create `playground/components/InsertMenu/styles/InsertMenu.scss`:

```scss
// Import Excalidraw CSS variables (adjust path as needed)
@import "../../css/variables.scss";

.insert-menu {
  &__button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: var(--color-primary);
    color: var(--color-white);
    border: 1px solid var(--color-primary-light);
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 200ms ease-out;

    &:hover {
      background: var(--color-primary-hover);
      border-color: var(--color-primary-hover);
    }

    &--active {
      background: var(--color-primary-active);
      border-color: var(--color-primary-active);
    }

    svg {
      width: 20px;
      height: 20px;
    }

    span {
      white-space: nowrap;
    }
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    width: 300px;
    background: var(--color-background);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    animation: slideDown 200ms ease-out;
    will-change: transform;

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  }

  &__modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.5);
    z-index: 2000;
    animation: fadeIn 200ms ease-out;

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    &-content {
      width: 80%;
      max-width: 600px;
      max-height: 80vh;
      background: var(--color-background);
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
      overflow-y: auto;
    }

    &-title {
      padding: 20px 24px 16px;
      font-size: 18px;
      font-weight: 600;
      color: var(--color-text-primary);
      border-bottom: 1px solid var(--color-border);
      margin: 0;
    }
  }

  &__option {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px;
    background: transparent;
    border: none;
    border-bottom: 1px solid var(--color-border);
    cursor: pointer;
    transition: background 150ms ease-out;
    width: 100%;
    text-align: left;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: var(--color-hover);
    }

    &:focus {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }

    &-icon {
      font-size: 24px;
      flex-shrink: 0;
      line-height: 1;
    }

    &-content {
      flex: 1;
    }

    &-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--color-text-primary);
      margin-bottom: 2px;
    }

    &-description {
      font-size: 12px;
      color: var(--color-text-secondary);
      line-height: 1.4;
    }
  }
}

// Responsive styles
@media (min-width: 1920px) {
  .insert-menu {
    // Desktop-specific styles
    position: relative;
  }
}

@media (max-width: 1919px) and (min-width: 768px) {
  .insert-menu {
    // Tablet-specific styles
    &__button {
      // May adjust button styles for tablet
    }
  }
}
```

### Phase 4: Integration with Playground

#### 4.1 Update Toolbar Component

Modify existing `playground/components/Toolbar.tsx` to include InsertMenu:

```typescript
import React from 'react';
import { InsertMenu } from './InsertMenu/InsertMenu';

// Existing imports...

export const Toolbar: React.FC = () => {
  return (
    <div className="toolbar">
      {/* Existing toolbar controls */}

      {/* Insert menu - new */}
      <div className="toolbar__section toolbar__section--insert">
        <InsertMenu />
      </div>

      {/* Existing toolbar controls */}
    </div>
  );
};
```

#### 4.2 Update Main SCSS

Add Insert menu styles to existing playground CSS file:

```scss
// playground/css/main.scss (existing file - modify)

// Import Insert menu styles
@import "../components/InsertMenu/styles/InsertMenu.scss";

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
  background: var(--toolbar-background);
  border-bottom: 1px solid var(--color-border);

  &__section {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}
```

## Testing Strategy

### 1. Unit Tests

Create `playground/components/InsertMenu/__tests__/InsertMenu.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { InsertMenu } from '../InsertMenu';

describe('InsertMenu', () => {
  beforeEach(() => {
    // Mock window.innerWidth
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920, // Desktop
    });
  });

  test('renders button initially', () => {
    render(<InsertMenu />);

    const button = screen.getByRole('button', { name: /insert diagram menu/i });
    expect(button).toBeInTheDocument();
    expect(button).not.toHaveAttribute('aria-expanded', 'true');
  });

  test('opens dropdown on button click (desktop)', () => {
    render(<InsertMenu />);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  test('shows 5 submenu options', () => {
    render(<InsertMenu />);

    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByText('AI Diagram')).toBeInTheDocument();
    expect(screen.getByText('Diagram as Code')).toBeInTheDocument();
    expect(screen.getByText('Diagram Catalog')).toBeInTheDocument();
    expect(screen.getByText('Shape')).toBeInTheDocument();
    expect(screen.getByText('Icon')).toBeInTheDocument();
  });

  test('closes on click outside', () => {
    render(<InsertMenu />);

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
```

### 2. Integration Tests

Create `playground/__tests__/InsertMenu-integration.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExcalidrawApp } from '../ExcalidrawApp';

describe('InsertMenu Integration', () => {
  test('insert menu integrates with playground', () => {
    render(<ExcalidrawApp />);

    // Verify Insert menu appears in playground
    const insertButton = screen.getByRole('button', { name: /insert/i });
    expect(insertButton).toBeInTheDocument();
  });

  test('insert menu does not break existing functionality', () => {
    render(<ExcalidrawApp />);

    // Verify other toolbar controls still exist
    expect(screen.getByRole('button', { name: /zoom/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
  });
});
```

### 3. Performance Testing

Manual performance testing steps:

1. **Open Chrome DevTools → Performance tab**
2. **Start recording**
3. **Click Insert menu button rapidly (5 times)**
4. **Stop recording and analyze**:
   - Frame rate should be 60fps (16.6ms per frame)
   - No dropped frames
   - Minimal layout events
   - GPU acceleration active

### 4. Accessibility Testing

```typescript
// Accessibility test examples
describe('InsertMenu Accessibility', () => {
  test('keyboard shortcut works', () => {
    render(<InsertMenu />);

    // Mock Ctrl+I key combination
    fireEvent.keyDown(document, { key: 'i', ctrlKey: true });

    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  test('ARIA attributes present', () => {
    render(<InsertMenu />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label');
    expect(button).toHaveAttribute('aria-expanded');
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

### 2. React Best Practices

- Use functional components with hooks
- Implement proper TypeScript types
- Use React.memo for performance optimization
- Follow React 18.2 patterns and best practices
- Use proper event handling and cleanup

### 3. Performance Considerations

- Use CSS transforms for animations
- Apply will-change for GPU acceleration
- Use requestAnimationFrame for JS animations
- Avoid layout thrashing
- Implement click outside detection efficiently

### 4. Accessibility Requirements

- WCAG 2.1 Level AA compliance
- Proper ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader compatibility

## Debugging Tips

### 1. Component Rendering Issues

```typescript
// Add debug logging to component lifecycle
useEffect(() => {
  console.log('InsertMenu mounted, isMobile:', isMobile);
  return () => console.log('InsertMenu unmounted');
}, [isMobile]);
```

### 2. Event Handler Issues

```typescript
// Add logging to event handlers
const handleKeyDown = (e: KeyboardEvent) => {
  console.log('Key pressed:', e.key, 'Ctrl:', e.ctrlKey, 'Meta:', e.metaKey);
  // ... existing logic
};
```

### 3. Common Issues

- **Responsive detection**: Ensure window resize listeners are properly cleaned up
- **Event conflicts**: Check for conflicts with existing Excalidraw shortcuts
- **Z-index issues**: Ensure menu appears above other UI elements
- **CSS conflicts**: Verify SCSS variables are imported correctly

## Next Steps

1. **Study Excalidraw design system**: Understand existing CSS variables and patterns
2. **Create development branch**: `git checkout -b feature/insert-menu-core`
3. **Implement basic component structure**: TypeScript types, main component
4. **Create subcomponents**: Button, dropdown, modal with proper styling
5. **Integrate with playground**: Add to Toolbar component
6. **Add responsive behavior**: Desktop dropdown, tablet modal
7. **Implement keyboard shortcuts**: Ctrl/Cmd+I support
8. **Write comprehensive tests**: Unit tests, integration tests, accessibility tests
9. **Performance optimization**: Ensure 60fps animations
10. **Accessibility audit**: WCAG compliance verification

## Resources

- **React Documentation**: https://react.dev/
- **Excalidraw Codebase**: Study existing UI patterns and design tokens
- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **TypeScript React**: https://react-typescript-cheatsheet.netlify.app/
- **CSS Animation Best Practices**: https://web.dev/animation-guide/

## Support

For questions during development:
- Reference existing playground component patterns
- Study Excalidraw's toolbar implementation
- Use React DevTools for component debugging
- Test keyboard shortcuts in different browsers
- Verify responsive behavior across viewports

---

**Remember**: Story 2.1 is the foundational UI component that will be used by all subsequent Epic 2 stories. Focus on creating a robust, accessible, and performant component that integrates seamlessly with the existing Excalidraw playground while providing the flexibility needed for future enhancements.