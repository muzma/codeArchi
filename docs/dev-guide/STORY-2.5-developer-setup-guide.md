# Developer Setup Guide - Story 2.5 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 2.5: Accessibility and Keyboard Navigation**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7, 2.1, 2.2, 2.3, and 2.4 - all Insert Menu functionality must be implemented

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd codeArchi

# Install dependencies
yarn install

# Add accessibility testing tools
yarn add --dev @axe-core/react @testing-library/jest-dom

# Start development playground
yarn start
```

### 2. Verify Setup

Open http://localhost:5173 in your browser to verify the playground is running with all Insert Menu components functional.

## Project Structure

```
playground/
├── components/
│   ├── InsertMenu/           # From Stories 2.1-2.3 (existing)
│   ├── DiagramAsCodeMenu/    # From Story 2.2 (existing)
│   ├── ShapeLibrary/          # From Story 2.3 (existing)
│   └── accessibility/         # ← NEW: Accessibility components
│       ├── FocusTrap.tsx      # Focus trap component (to be created)
│       ├── SkipLinks.tsx      # Skip navigation links (to be created)
│       ├── KeyboardHelp.tsx   # Keyboard shortcuts help (to be created)
│       └── AriaLive.tsx        # Live region announcements (to be created)
├── accessibility/             # ← NEW: Accessibility system
│   ├── hooks/
│   │   ├── useKeyboardNavigation.ts   # Keyboard event handling (to be created)
│   │   ├── useFocusManagement.ts      # Focus trap and restoration (to be created)
│   │   ├── useAriaAnnouncer.ts        # Screen reader announcements (to be created)
│   │   └── useScreenReader.ts         # Screen reader utilities (to be created)
│   ├── utils/
│   │   ├── keyboard.ts                # Keyboard event utilities (to be created)
│   │   ├── focus.ts                   # Focus management utilities (to be created)
│   │   ├── aria.ts                    # ARIA utilities (to be created)
│   │   └── contrast.ts                # Color contrast utilities (to be created)
│   └── types/
│       └── accessibility.ts           # Accessibility type definitions (to be created)
├── css/
│   └── accessibility.scss     # Accessibility-specific styles (to be created)
└── components/ExcalidrawApp.tsx # Existing: Main playground app
```

## Development Workflow

### 1. Understanding Story 2.5 Scope

Story 2.5 implements **comprehensive accessibility** for the Insert Menu system:
- **Keyboard Navigation**: Complete keyboard-only operation with logical navigation
- **Focus Management**: Focus traps, restoration, and proper tab order
- **ARIA Implementation**: Screen reader support with proper roles and labels
- **WCAG 2.1 Compliance**: Level AA accessibility standards
- **High Contrast Support**: Windows high contrast mode and visual accessibility
- **Screen Reader Support**: NVDA, JAWS, VoiceOver compatibility

**Key Focus Areas:**
- Legal compliance with accessibility standards (WCAG 2.1 Level AA)
- Inclusive design for users with disabilities
- Power user keyboard shortcuts and navigation
- Cross-platform assistive technology compatibility
- Performance optimization for accessibility features

### 2. Setting up Development Environment

```bash
# Install dependencies (run from project root)
yarn install

# Add accessibility testing dependencies
yarn add --dev @axe-core/react @testing-library/jest-dom axe-core

# Start development server with hot reload
yarn start

# Run linting
yarn test:code

# Format code
yarn prettier --write .
```

### 3. Accessibility Testing Tools Setup

Install browser extensions and tools:
- **axe DevTools**: Automated accessibility testing
- **WAVE Extension**: Visual accessibility evaluation
- **Colour Contrast Analyser**: Color contrast checking
- **Screen reader emulators**: NVDA, JAWS simulation tools

### 4. Development Tools Configuration

**Recommended VS Code Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- React Extension Pack
- Axe Accessibility Linter
- WCAG Color Contrast Checker

## Story 2.5 Implementation Tasks

### Phase 1: Accessibility Types and Utilities

#### 1.1 TypeScript Types

Create `playground/accessibility/types/accessibility.ts`:

```typescript
export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  handler: (event: KeyboardEvent) => void;
  description: string;
}

export interface AriaAttributes {
  role?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  ariaExpanded?: boolean;
  ariaHidden?: boolean;
  ariaDisabled?: boolean;
  ariaSelected?: boolean;
  ariaActiveDescendant?: string;
  ariaOrientation?: 'horizontal' | 'vertical';
  ariaMultiselectable?: boolean;
}

export interface FocusableElement {
  element: HTMLElement;
  tabIndex: number;
  disabled?: boolean;
  role?: string;
}

export interface ScreenReaderAnnouncement {
  message: string;
  priority?: 'high' | 'normal' | 'low';
  timeout?: number;
  politeness?: 'polite' | 'assertive';
}

export interface KeyboardNavigationConfig {
  enabled?: boolean;
  onEscape?: () => void;
  shortcuts?: KeyboardShortcut[];
  scope?: HTMLElement;
}
```

#### 1.2 Keyboard Utilities

Create `playground/accessibility/utils/keyboard.ts`:

```typescript
export const isKeyboardNavigation = (key: string): boolean => {
  return [
    'Tab',
    'Enter',
    'Space',
    'Escape',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
    'PageUp',
    'PageDown'
  ].includes(key);
};

export const getKeyCombo = (event: KeyboardEvent): string => {
  const parts = [];
  if (event.ctrlKey || event.metaKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  parts.push(event.key);
  return parts.join('+');
};

export const isModifierKey = (key: string): boolean => {
  return ['Control', 'Alt', 'Shift', 'Meta'].includes(key);
};

export const handleKeyboardShortcut = (
  event: KeyboardEvent,
  shortcut: KeyboardShortcut
): boolean => {
  const ctrl = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
  const alt = shortcut.alt ? event.altKey : !event.altKey;
  const shift = shortcut.shift ? event.shiftKey : !event.shiftKey;
  const key = event.key.toLowerCase() === shortcut.key.toLowerCase();

  if (ctrl && alt && shift && key) {
    event.preventDefault();
    shortcut.handler(event);
    return true;
  }

  return false;
};
```

#### 1.3 Focus Utilities

Create `playground/accessibility/utils/focus.ts`:

```typescript
export const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  const focusableSelectors = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"])',
    '[role="button"]',
    '[role="menuitem"]',
    '[role="gridcell"]',
    '[role="option"]',
    '[role="tab"]'
  ].join(', ');

  return Array.from(container.querySelectorAll(focusableSelectors)) as HTMLElement[];
};

export const isFocusable = (element: HTMLElement): boolean => {
  if (element.disabled) return false;
  if (element.tabIndex < 0) return false;

  const style = window.getComputedStyle(element);
  if (style.display === 'none') return false;
  if (style.visibility === 'hidden') return false;

  return true;
};

export const focusElement = (element: HTMLElement): boolean => {
  try {
    element.focus();
    return document.activeElement === element;
  } catch (error) {
    console.warn('Failed to focus element:', error);
    return false;
  }
};
```

### Phase 2: Accessibility Hooks

#### 2.1 Keyboard Navigation Hook

Create `playground/accessibility/hooks/useKeyboardNavigation.ts`:

```typescript
import { useEffect, useCallback } from 'react';
import type { KeyboardShortcut, KeyboardNavigationConfig } from '../types';
import { handleKeyboardShortcut } from '../utils/keyboard';

export const useKeyboardNavigation = ({
  enabled = true,
  onEscape,
  shortcuts = [],
  scope = document,
}: KeyboardNavigationConfig) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Handle Escape key
    if (event.key === 'Escape' && onEscape) {
      event.preventDefault();
      onEscape();
      return;
    }

    // Check for registered shortcuts
    for (const shortcut of shortcuts) {
      if (handleKeyboardShortcut(event, shortcut)) {
        return; // Shortcut handled
      }
    }
  }, [enabled, onEscape, shortcuts]);

  useEffect(() => {
    if (enabled) {
      scope.addEventListener('keydown', handleKeyDown);

      return () => {
        scope.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [enabled, handleKeyDown, scope]);

  return {
    handleKeyDown,
  };
};
```

#### 2.2 Focus Management Hook

Create `playground/accessibility/hooks/useFocusManagement.ts`:

```typescript
import { useEffect, useRef, useCallback } from 'react';
import { getFocusableElements, focusElement } from '../utils/focus';

export interface UseFocusManagementProps {
  enabled?: boolean;
  containerRef?: React.RefObject<HTMLElement>;
  onEscape?: () => void;
  restoreFocus?: HTMLElement | null;
}

export const useFocusManagement = ({
  enabled = true,
  containerRef,
  onEscape,
  restoreFocus,
}: UseFocusManagementProps) => {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const containerElementRef = useRef<HTMLElement | null>(null);

  const trapFocus = useCallback((event: KeyboardEvent) => {
    if (!enabled || !containerElementRef.current) return;

    const focusableElements = getFocusableElements(containerElementRef.current);
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.key === 'Tab') {
      if (event.shiftKey) {
        // Shift + Tab (backward)
        if (document.activeElement === firstElement) {
          event.preventDefault();
          focusElement(lastElement);
        }
      } else {
        // Tab (forward)
        if (document.activeElement === lastElement) {
          event.preventDefault();
          focusElement(firstElement);
        }
      }
    }
  }, [enabled]);

  const activateFocusTrap = useCallback(() => {
    if (!containerElementRef.current) return;

    // Store current focus
    previousFocusRef.current = document.activeElement as HTMLElement;

    // Focus first element
    const focusableElements = getFocusableElements(containerElementRef.current);
    if (focusableElements.length > 0) {
      focusElement(focusableElements[0]);
    }

    // Add event listener
    document.addEventListener('keydown', trapFocus);
  }, [trapFocus]);

  const deactivateFocusTrap = useCallback(() => {
    // Remove event listener
    document.removeEventListener('keydown', trapFocus);

    // Restore focus
    const elementToFocus = restoreFocus || previousFocusRef.current;
    if (elementToFocus && typeof elementToFocus.focus === 'function') {
      focusElement(elementToFocus);
    }
  }, [trapFocus, restoreFocus]);

  useEffect(() => {
    if (containerRef?.current) {
      containerElementRef.current = containerRef.current;
    }
  }, [containerRef]);

  return {
    activateFocusTrap,
    deactivateFocusTrap,
  };
};
```

#### 2.3 ARIA Announcer Hook

Create `playground/accessibility/hooks/useAriaAnnouncer.ts`:

```typescript
import { useState, useCallback } from 'react';

export interface UseAriaAnnouncerProps {
  politeness?: 'off' | 'polite' | 'assertive';
  atomic?: boolean;
}

export const useAriaAnnouncer = ({
  politeness = 'polite',
  atomic = true,
}: UseAriaAnnouncerProps = {}) => {
  const [announcement, setAnnouncement] = useState('');
  const [announcements, setAnnouncements] = useState<string[]>([]);

  const announce = useCallback((message: string, options?: {
    priority?: 'high' | 'normal' | 'low';
    timeout?: number;
  }) => {
    const { priority = 'normal', timeout = 3000 } = options || {};

    if (priority === 'high') {
      setAnnouncement(message);
      setTimeout(() => setAnnouncement(''), timeout);
    } else {
      setAnnouncements(prev => [...prev, message]);
      setTimeout(() => {
        setAnnouncements(prev => prev.slice(1));
      }, timeout);
    }
  }, []);

  const clear = useCallback(() => {
    setAnnouncement('');
    setAnnouncements([]);
  }, []);

  return {
    announce,
    clear,
    announcement,
    announcements,
    AnnouncementComponent: () => (
      <>
        {announcement && (
          <div
            aria-live={politeness}
            aria-atomic={atomic}
            className="sr-only"
          >
            {announcement}
          </div>
        )}
        {announcements.map((msg, index) => (
          <div
            key={index}
            aria-live={politeness}
            aria-atomic={atomic}
            className="sr-only"
          >
            {msg}
          </div>
        ))}
      </>
    ),
  };
};
```

### Phase 3: Accessibility Components

#### 3.1 Focus Trap Component

Create `playground/components/accessibility/FocusTrap.tsx`:

```typescript
import React, { useEffect, useRef } from 'react';
import { useFocusManagement } from '../../accessibility/hooks/useFocusManagement';

interface FocusTrapProps {
  children: React.ReactNode;
  enabled?: boolean;
  onEscape?: () => void;
  restoreFocus?: HTMLElement | null;
}

export const FocusTrap: React.FC<FocusTrapProps> = ({
  children,
  enabled = true,
  onEscape,
  restoreFocus,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { activateFocusTrap, deactivateFocusTrap } = useFocusManagement({
    enabled,
    containerRef,
    onEscape,
    restoreFocus,
  });

  useEffect(() => {
    if (enabled) {
      activateFocusTrap();
    }
    return deactivateFocusTrap;
  }, [enabled, activateFocusTrap, deactivateFocusTrap]);

  return (
    <div ref={containerRef} className="focus-trap">
      {children}
    </div>
  );
};
```

#### 3.2 Skip Links Component

Create `playground/components/accessibility/SkipLinks.tsx`:

```typescript
import React from 'react';

export const SkipLinks: React.FC = () => {
  const handleSkipToMain = (e: React.MouseEvent) => {
    e.preventDefault();
    const main = document.querySelector('main, [role="main"]');
    if (main && (main as HTMLElement).focus) {
      (main as HTMLElement).focus();
    } else {
      main?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSkipToInsert = (e: React.MouseEvent) => {
    e.preventDefault();
    const insertButton = document.getElementById('insert-menu-button');
    if (insertButton && insertButton.focus) {
      insertButton.focus();
    } else {
      insertButton?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="skip-links">
      <a
        href="#main-content"
        className="skip-link"
        onClick={handleSkipToMain}
      >
        Skip to main content
      </a>
      <a
        href="#insert-menu-button"
        className="skip-link"
        onClick={handleSkipToInsert}
      >
        Skip to Insert menu
      </a>
    </div>
  );
};
```

#### 3.3 Keyboard Help Component

Create `playground/components/accessibility/KeyboardHelp.tsx`:

```typescript
import React from 'react';
import { useInsertMenuStore } from '../../state/useInsertMenuStore';

interface KeyboardHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardHelp: React.FC<KeyboardHelpProps> = ({
  isOpen,
  onClose
}) => {
  const shortcuts = [
    { key: 'Ctrl/Cmd+I', description: 'Open Insert menu' },
    { key: 'Escape', description: 'Close menu/dialog' },
    { key: 'Tab/Shift+Tab', description: 'Navigate forward/backward' },
    { key: 'Arrow Keys', description: 'Navigate within menus' },
    { key: 'Enter/Space', description: 'Activate focused element' },
    { key: '1-5', description: 'Quick access to menu items' },
    { key: 'Home/End', description: 'First/last item in menu' },
  ];

  if (!isOpen) return null;

  return (
    <div className="keyboard-help" role="dialog" aria-modal="true">
      <div className="keyboard-help__content">
        <div className="keyboard-help__header">
          <h2>Keyboard Shortcuts</h2>
          <button
            className="keyboard-help__close"
            onClick={onClose}
            aria-label="Close keyboard shortcuts help"
          >
            ×
          </button>
        </div>
        <div className="keyboard-help__shortcuts">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="keyboard-help__shortcut">
              <kbd className="keyboard-help__key">{shortcut.key}</kbd>
              <span className="keyboard-help__description">
                {shortcut.description}
              </span>
            </div>
          ))}
        </div>
        <div className="keyboard-help__footer">
          <p>
            Press Ctrl+/ or F1 anytime to show this help.
          </p>
        </div>
      </div>
    </div>
  );
};
```

### Phase 4: Enhanced Insert Menu Components

#### 4.1 Update Insert Menu Button

Modify `playground/components/InsertMenu/InsertMenuButton.tsx` from Story 2.1:

```typescript
import React from 'react';

interface InsertMenuButtonProps {
  isOpen: boolean;
  onClick: () => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
}

export const InsertMenuButton: React.FC<InsertMenuButtonProps> = ({
  isOpen,
  onClick,
  onKeyDown
}) => {
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
    onKeyDown?.(event);
  };

  return (
    <button
      id="insert-menu-button"
      className={`insert-menu__button ${isOpen ? 'insert-menu__button--active' : ''}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      aria-label="Insert menu"
      aria-expanded={isOpen}
      aria-haspopup="menu"
      aria-controls="insert-menu"
      type="button"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <circle cx="12" cy="12" r="1" fill="currentColor"></circle>
      </svg>
      <span>Insert</span>
    </button>
  );
};
```

#### 4.2 Update Main Insert Menu

Modify `playground/components/InsertMenu/InsertMenu.tsx` from Story 2.1:

```typescript
import React, { useEffect, useRef } from 'react';
import { useInsertMenuState } from '../../hooks/useInsertMenuState';
import { useKeyboardNavigation } from '../../accessibility/hooks/useKeyboardNavigation';
import { useAriaAnnouncer } from '../../accessibility/hooks/useAriaAnnouncer';
import { InsertMenuButton } from './InsertMenuButton';
import { FocusTrap } from '../accessibility/FocusTrap';
import { AriaLive } from '../accessibility/AriaLive';

export const InsertMenu: React.FC = () => {
  const {
    isOpen,
    activeSubmenu,
    setActiveSubmenu,
    preferences,
  } = useInsertMenuState();

  const { announce } = useAriaAnnouncer();
  const menuRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcuts
  const shortcuts = [
    {
      key: '1',
      handler: () => setActiveSubmenu('ai'),
      description: 'Go to AI Diagram',
    },
    {
      key: '2',
      handler: () => setActiveSubmenu('code'),
      description: 'Go to Diagram as Code',
    },
    {
      key: '3',
      handler: () => setActiveSubmenu('catalog'),
      description: 'Go to Diagram Catalog',
    },
    {
      key: '4',
      handler: () => setActiveSubmenu('shape'),
      description: 'Go to Shape Library',
    },
    {
      key: '5',
      handler: () => setActiveSubmenu('icon'),
      description: 'Go to Icon Library',
    },
  ];

  useKeyboardNavigation({
    enabled: isOpen,
    onEscape: () => {
      setActiveSubmenu(null);
      announce('Insert menu closed');
    },
    shortcuts,
    scope: document,
  });

  // Announce menu state changes
  useEffect(() => {
    if (isOpen) {
      announce('Insert menu opened, 5 items');
    }
  }, [isOpen, announce]);

  // Announce submenu changes
  useEffect(() => {
    if (activeSubmenu) {
      const submenuNames = {
        ai: 'AI Diagram',
        code: 'Diagram as Code',
        catalog: 'Diagram Catalog',
        shape: 'Shape Library',
        icon: 'Icon Library',
      };
      const name = submenuNames[activeSubmenu as keyof typeof submenuNames];
      announce(`${name} submenu opened`);
    }
  }, [activeSubmenu, announce]);

  return (
    <>
      <SkipLinks />
      <InsertMenuButton
        isOpen={isOpen}
        onClick={() => setOpen(!isOpen)}
      />

      {isOpen && (
        <FocusTrap
          enabled={true}
          onEscape={() => {
            setActiveSubmenu(null);
            announce('Insert menu closed');
          }}
          restoreFocus={document.getElementById('insert-menu-button') as HTMLElement}
        >
          <div
            ref={menuRef}
            id="insert-menu"
            className="insert-menu__dropdown"
            role="menu"
            aria-labelledby="insert-menu-button"
            aria-orientation="vertical"
          >
            {/* Existing menu items with enhanced accessibility */}
          </div>
        </FocusTrap>
      )}

      <AriaLive />
    </>
  );
};
```

### Phase 5: Accessibility Styling

Create `playground/css/accessibility.scss`:

```scss
// Accessibility-specific styles
.skip-links {
  position: fixed;
  top: -40px;
  left: 0;
  right: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;

  .skip-link {
    position: absolute;
    left: -9999px;
    top: auto;
    width: 1px;
    height: 1px;
    overflow: hidden;
    background: var(--color-primary);
    color: white;
    padding: 8px 16px;
    text-decoration: none;
    border-radius: 0 0 4px 4px;
    font-size: 14px;

    &:focus {
      position: static;
      width: auto;
      height: auto;
      overflow: visible;
    }
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

// Focus indicators
.focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;

  // High contrast mode
  @media (prefers-contrast: high) {
    outline: 3px solid Highlight;
    outline-offset: 2px;
  }

  // Windows high contrast mode
  @media (forced-colors: active) {
    outline: 2px solid HighlightText;
    outline-offset: 2px;
  }
}

// Enhanced focus for all interactive elements
.insert-menu {
  &__button,
  &__option,
  &__submenu-item {
    &:focus-visible {
      @extend .focus-visible;
    }
  }
}

// High contrast mode support
@media (prefers-contrast: high) {
  .insert-menu {
    &__option {
      border: 1px solid CanvasText;
    }

    &__option--focused {
      background: Highlight;
      color: HighlightText;
    }
  }
}

// Reduced motion support
@media (prefers-reduced-motion: reduce) {
  .insert-menu {
    &__dropdown,
    &__modal {
      transition: none;
    }
  }
}

// Keyboard navigation indicators
.keyboard-user {
  .insert-menu {
    &__option:hover {
      // Remove hover-only styles for keyboard users
    }

    &__option:focus {
      background: var(--color-keyboard-focus);
      transform: none;
    }
  }
}

// Keyboard help styles
.keyboard-help {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  max-width: 500px;
  width: 90%;

  &__content {
    padding: 24px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }
  }

  &__close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;

    &:hover {
      background: var(--color-hover);
    }
  }

  &__shortcuts {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
  }

  &__shortcut {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__key {
    background: var(--color-code-bg);
    color: var(--color-code-text);
    padding: 4px 8px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 12px;
    border: 1px solid var(--color-border);
    min-width: 120px;
    text-align: center;
  }

  &__description {
    color: var(--color-text-primary);
    font-size: 14px;
  }

  &__footer {
    p {
      margin: 0;
      color: var(--color-text-secondary);
      font-size: 12px;
      font-style: italic;
    }
  }
}

// Touch accessibility (44px minimum)
@media (pointer: coarse) {
  .insert-menu {
    &__option {
      min-height: 44px;
      min-width: 44px;
      padding: 12px;
    }
  }
}
```

## Testing Strategy

### 1. Automated Accessibility Testing

Create `playground/__tests__/accessibility.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ExcalidrawApp } from '../ExcalidrawApp';

expect.extend(toHaveNoViolations);

describe('Accessibility', () => {
  test('Insert menu has no accessibility violations', async () => {
    const { container } = render(<ExcalidrawApp />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Keyboard navigation works correctly', () => {
    render(<ExcalidrawApp />);

    // Test Tab navigation
    const insertButton = screen.getByRole('button', { name: 'Insert menu' });
    insertButton.focus();
    expect(insertButton).toHaveFocus();

    // Test Enter to open menu
    fireEvent.keyDown(insertButton, { key: 'Enter' });
    expect(screen.getByRole('menu')).toBeInTheDocument();

    // Test Escape to close menu
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  test('ARIA attributes are correctly applied', () => {
    render(<ExcalidrawApp />);

    const insertButton = screen.getByRole('button', { name: 'Insert menu' });

    expect(insertButton).toHaveAttribute('aria-expanded', 'false');
    expect(insertButton).toHaveAttribute('aria-haspopup', 'menu');
  });
});
```

### 2. Manual Testing Checklist

#### Keyboard Navigation Testing

- [ ] **Tab Navigation**: Logical order through all interactive elements
- [ ] **Arrow Keys**: Navigate within menus and grids
- [ ] **Escape**: Closes dialogs and returns focus
- [ ] **Enter/Space**: Activates focused elements
- [ ] **Focus Indicators**: Visible and high contrast

#### Screen Reader Testing

- [ ] **NVDA (Windows)**: Full workflow functional
- [ ] **JAWS (Windows)**: Basic navigation and interaction
- [ ] **VoiceOver (Mac)**: Complete workflow functional
- [ ] **TalkBack (Android)**: Basic functionality

#### WCAG 2.1 Level AA Testing

- [ ] **Color Contrast**: 4.5:1 ratio for normal text
- [ ] **Keyboard Access**: All functionality via keyboard
- [ ] **Focus Management**: Proper focus traps and restoration
- [ ] **ARIA Implementation**: Roles, labels, and descriptions
- [ ] **Resizable Text**: 200% zoom functional
- [ ] **High Contrast**: Compatible with Windows high contrast

## Development Best Practices

### 1. Accessibility-First Development

- Implement accessibility from the start, not as an afterthought
- Test with keyboard and screen reader during development
- Use semantic HTML elements appropriately
- Never rely on color alone to convey information

### 2. Testing Requirements

- Include accessibility tests in CI/CD pipeline
- Test with real assistive technologies when possible
- Perform regular accessibility audits
- Include users with disabilities in testing

### 3. Performance Considerations

- Ensure accessibility features don't impact performance
- Use efficient ARIA live regions for announcements
- Optimize keyboard event handling for responsiveness
- Test on lower-end devices

## Debugging Tips

### 1. Keyboard Navigation Issues

```typescript
// Add keyboard event logging
const handleKeyDown = (event: KeyboardEvent) => {
  console.log('Key pressed:', event.key, 'Modifiers:', {
    ctrl: event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    meta: event.metaKey
  });
};
```

### 2. Focus Management Problems

```typescript
// Log focus changes
useEffect(() => {
  const handleFocusChange = () => {
    console.log('Focus element:', document.activeElement);
  };

  document.addEventListener('focusin', handleFocusChange);
  return () => document.removeEventListener('focusin', handleFocusChange);
}, []);
```

### 3. Screen Reader Testing

- Use built-in screen readers to test announcements
- Test with both automated tools and real screen readers
- Verify ARIA labels are descriptive and accurate
- Check for proper role assignments

## Next Steps

1. **Study WCAG 2.1 Guidelines**: Understand Level AA requirements
2. **Set up testing environment**: Install axe DevTools and screen readers
3. **Create development branch**: `git checkout -b feature/accessibility`
4. **Implement keyboard navigation**: Add shortcuts and arrow key support
5. **Add focus management**: Implement focus traps and restoration
6. **Implement ARIA support**: Add roles, labels, and announcements
7. **Create accessibility components**: FocusTrap, SkipLinks, etc.
8. **Add high contrast support**: Ensure compatibility with system themes
9. **Write comprehensive tests**: Automated, manual, and assistive tech testing
10. **Conduct accessibility audit**: Verify WCAG 2.1 Level AA compliance

## Resources

- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **ARIA Authoring Practices**: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
- **axe DevTools**: https://www.deque.com/axe/devtools/
- **WAVE Web Accessibility**: https://wave.webaim.org/
- **NVDA Screen Reader**: https://www.nvaccess.org/
- **VoiceOver (Mac)**: Built into macOS

## Support

For questions during development:
- Use axe DevTools for automated accessibility testing
- Test with multiple screen readers and browsers
- Follow WCAG 2.1 Level AA guidelines
- Include users with disabilities in testing process
- Stay updated on accessibility best practices

---

**Remember**: Accessibility is not optional—it's essential for creating inclusive digital experiences. Story 2.5 ensures that all users, regardless of ability, can access and use the Insert Menu system effectively. Focus on semantic HTML, proper ARIA implementation, and comprehensive keyboard navigation throughout the development process.