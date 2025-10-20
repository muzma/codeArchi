# STORY-2.5: Accessibility and Keyboard Navigation

**Epic**: Epic 2 - Insert Menu & UI Framework
**Story ID**: STORY-2.5
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 2

---

## User Story

**As a** user relying on keyboard navigation or assistive technologies,
**I want** full keyboard access to Insert menu and screen reader support,
**so that** I can create diagrams without a mouse.

---

## Business Value

- **Inclusivity**: Makes playground accessible to users with disabilities
- **Legal Compliance**: Meets WCAG 2.1 Level AA requirements for web accessibility
- **Power Users**: Keyboard navigation faster for advanced users
- **Brand Reputation**: Demonstrates commitment to accessibility and inclusion

---

## Acceptance Criteria

### AC1: Comprehensive Keyboard Navigation
- [ ] **Primary Navigation**:
  - **Tab**: Move focus through Insert menu elements in logical order
  - **Shift+Tab**: Move focus backward through menu elements
  - **Enter**: Activate focused menu item or button
  - **Space**: Activate focused menu item or button
  - **Escape**: Close current menu/submenu and return to previous level
- [ ] **Arrow Key Navigation** (within menus):
  - **Down Arrow**: Move to next menu item
  - **Up Arrow**: Move to previous menu item
  - **Right Arrow**: Open submenu or move to next column (grid layouts)
  - **Left Arrow**: Close submenu or move to previous column
- [ ] **Page Navigation**:
  - **Home**: Move to first item in current menu/grid
  - **End**: Move to last item in current menu/grid
  - **Page Up**: Move up one page in scrollable content
  - **Page Down**: Move down one page in scrollable content
- [ ] **Menu-specific Shortcuts**:
  - **Ctrl/Cmd+I**: Open Insert menu (from STORY-2.1)
  - **1-5**: Quick access to main menu items (when menu open)
  - **Escape**: Close menu and return focus to Insert button

### AC2: Advanced Focus Management
- [ ] **Focus Trap Implementation**:
  - When Insert menu opens, focus is trapped within menu
  - Tab cycles through menu elements without escaping
  - Focus never leaves menu until Escape is pressed or menu closed
- [ ] **Focus Restoration**:
  - When menu opens, focus moves to first menu item
  - When menu closes, focus returns to Insert menu button
  - When submenu closes, focus returns to parent menu trigger
  - Focus restoration works even after complex navigation paths
- [ ] **Skip Links Implementation**:
  - "Skip to main content" link visible on keyboard focus
  - "Skip to Insert menu" link within playground for quick access
  - Skip links appear at top of page when focused
- [ ] **Focus Indicators**:
  - Clear, visible focus outline on all interactive elements
  - Focus indicator meets 3:1 contrast ratio requirement
  - Focus never hidden (no `outline: none` without replacement)
  - High contrast mode compatibility

### AC3: Complete ARIA Implementation
- [ ] **Insert Menu Button**:
  ```html
  <button
    id="insert-menu-button"
    class="insert-menu__button"
    aria-label="Insert menu"
    aria-expanded="false"
    aria-haspopup="menu"
    aria-controls="insert-menu">
    <span class="sr-only">Insert</span>
    <svg aria-hidden="true">...</svg>
  </button>
  ```
- [ ] **Menu Container**:
  ```html
  <div
    id="insert-menu"
    class="insert-menu__dropdown"
    role="menu"
    aria-labelledby="insert-menu-button"
    aria-orientation="vertical">
  ```
- [ ] **Menu Items**:
  ```html
  <div
    role="menuitem"
    tabindex="-1"
    aria-label="AI Diagram - Generate diagram with natural language"
    aria-describedby="ai-diagram-description">
    <span class="menu-item__icon" aria-hidden="true">🤖</span>
    <span class="menu-item__content">
      <span class="menu-item__label">AI Diagram</span>
      <span id="ai-diagram-description" class="sr-only">
        Generate diagram with natural language
      </span>
    </span>
  </div>
  ```
- [ ] **Disabled Items**:
  ```html
  <div
    role="menuitem"
    tabindex="-1"
    aria-disabled="true"
    aria-label="Image-to-diagram - Coming soon">
    <span class="menu-item__badge">Coming Soon</span>
  </div>
  ```
- [ ] **Grid Layouts** (Shape Library, Diagram Templates):
  ```html
  <div
    role="grid"
    aria-label="Shape library, 4 columns"
    aria-rowcount="3"
    aria-colcount="4">
    <div role="row">
      <div
        role="gridcell"
        tabindex="0"
        aria-label="Rectangle shape, press Enter to copy syntax">
        <!-- Shape content -->
      </div>
    </div>
  </div>
  ```

### AC4: Screen Reader Support and Announcements
- [ ] **Dynamic Content Announcements**:
  - Menu open: "Insert menu opened, 5 items"
  - Submenu change: "Diagram as Code submenu, 6 items"
  - Template insertion: "Flowchart template inserted"
  - Copy confirmation: "Rectangle syntax copied to clipboard"
  - Error messages: "Failed to copy to clipboard"
- [ ] **Live Regions Implementation**:
  ```html
  <div
    aria-live="polite"
    aria-atomic="true"
    class="sr-only announcements">
    {announcement}
  </div>
  ```
- [ ] **Contextual Descriptions**:
  - Complex menu items have extended descriptions
  - Icon-only buttons have descriptive labels
  - Form inputs have associated labels and help text
  - Progress indicators announce current status
- [ ] **Navigation Instructions**:
  - Help text available via keyboard shortcut (Ctrl+/ or F1)
  - Modal with all keyboard shortcuts
  - Contextual help for complex interactions

### AC5: High Contrast and Visual Accessibility
- [ ] **Color Contrast Compliance**:
  - All text meets WCAG 4.5:1 contrast ratio (AA standard)
  - Large text (18pt+) meets 3:1 contrast ratio
  - Interactive elements have enhanced contrast indicators
  - Focus indicators visible in high contrast mode
- [ ] **High Contrast Mode Support**:
  - Windows High Contrast Mode compatibility
  - Forced color mode compatibility
  - Custom properties respect user preferences
  - No reliance on color alone for information
- [ ] **Text Scaling and Zoom**:
  - Interface functional at 200% zoom
  - Text reflows properly at larger sizes
  - No horizontal scrolling at 400% zoom
  - Touch targets remain accessible (minimum 44x44px)

### AC6: Keyboard Shortcut Documentation
- [ ] **Comprehensive Help System**:
  - **Ctrl/Cmd+I**: Open Insert menu
  - **Ctrl/Cmd+/**: Show keyboard shortcuts help
  - **F1**: Show contextual help
  - **Escape**: Close current menu/dialog
  - **Tab/Shift+Tab**: Navigate forward/backward
  - **Arrow Keys**: Navigate within menus
  - **Enter/Space**: Activate focused element
  - **Home/End**: Jump to first/last item
  - **1-5**: Quick access to main menu items
- [ ] **Visual Shortcuts Display**:
  - Keyboard shortcuts shown in tooltips
  - Shortcuts visible in help modal
  - Contextual shortcuts displayed where relevant
- [ ] **Shortcut Conflict Resolution**:
  - No conflicts with browser defaults
  - No conflicts with Excalidraw shortcuts
  - Customizable shortcuts in preferences (future)

---

## Integration Verification

### IV1: Keyboard Shortcut Conflict Testing
**Verification Steps**:
- [ ] Test all Insert menu shortcuts don't conflict with browser shortcuts
- [ ] Verify no conflicts with Excalidraw's existing shortcuts (Ctrl+Z, Ctrl+Y, etc.)
- [ ] Test shortcuts work across different operating systems (Windows, Mac, Linux)
- [ ] Verify shortcut behavior in different browser contexts

**Test**: Test all shortcuts while canvas has focus, while editing text, etc.

---

### IV2: Assistive Technology Compatibility
**Verification Steps**:
- [ ] Test with NVDA (Windows) - navigation and announcements work correctly
- [ ] Test with JAWS (Windows) - all elements accessible and functional
- [ ] Test with VoiceOver (Mac) - complete workflow via keyboard and voice
- [ ] Test with Orca (Linux) - basic navigation and interaction
- [ ] Verify screen readers announce menu states, content changes, and errors

**Test**: Complete user journey using only screen reader and keyboard

---

### IV3: WCAG 2.1 Level AA Compliance
**Verification Steps**:
- [ ] Run automated accessibility testing (axe, WAVE)
- [ ] Manual testing against WCAG 2.1 Level AA criteria
- [ ] Color contrast testing for all text and UI elements
- [ ] Keyboard-only navigation testing
- [ ] Screen reader testing with multiple assistive technologies
- [ ] Mobile accessibility testing (VoiceOver, TalkBack)

**Test**: Use axe DevTools, WAVE extension, and manual testing protocols

---

## Technical Implementation

### File Structure
```
playground/accessibility/
├── hooks/
│   ├── useKeyboardNavigation.ts   # Keyboard event handling
│   ├── useFocusManagement.ts      # Focus trap and restoration
│   ├── useAriaAnnouncer.ts        # Screen reader announcements
│   └── useScreenReader.ts         # Screen reader utilities
├── components/
│   ├── FocusTrap.tsx              # Focus trap component
│   ├── SkipLinks.tsx              # Skip navigation links
│   ├── KeyboardHelp.tsx           # Keyboard shortcuts help
│   └── AriaLive.tsx               # Live region announcements
├── utils/
│   ├── keyboard.ts                # Keyboard event utilities
│   ├── focus.ts                   # Focus management utilities
│   ├── aria.ts                    # ARIA utilities
│   └── contrast.ts                # Color contrast utilities
└── types/
    └── accessibility.ts           # Accessibility type definitions
```

### Keyboard Navigation Hook

```typescript
// hooks/useKeyboardNavigation.ts
import { useEffect, useCallback, useRef } from 'react';
import type { KeyboardShortcut, KeyboardNavigationConfig } from '../types';

export interface UseKeyboardNavigationProps {
  enabled?: boolean;
  onEscape?: () => void;
  shortcuts?: KeyboardShortcut[];
  scope?: HTMLElement;
}

export function useKeyboardNavigation({
  enabled = true,
  onEscape,
  shortcuts = [],
  scope = document,
}: UseKeyboardNavigationProps) {
  const scopeRef = useRef<HTMLElement | null>(null);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Handle Escape key
    if (event.key === 'Escape' && onEscape) {
      event.preventDefault();
      onEscape();
      return;
    }

    // Check for registered shortcuts
    const matchingShortcut = shortcuts.find(shortcut => {
      const ctrl = shortcut.ctrl ? event.ctrlKey || event.metaKey : true;
      const alt = shortcut.alt ? event.altKey : true;
      const shift = shortcut.shift ? event.shiftKey : true;
      const key = event.key.toLowerCase() === shortcut.key.toLowerCase();

      return ctrl && alt && shift && key;
    });

    if (matchingShortcut) {
      event.preventDefault();
      matchingShortcut.handler(event);
    }
  }, [enabled, onEscape, shortcuts]);

  useEffect(() => {
    const element = scopeRef.current || scope;
    element.addEventListener('keydown', handleKeyDown);

    return () => {
      element.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, scope]);

  return {
    scopeRef,
  };
}

// Usage example for Insert Menu
const insertMenuShortcuts: KeyboardShortcut[] = [
  {
    key: 'i',
    ctrl: true,
    handler: () => insertMenuStore.setOpen(true),
    description: 'Open Insert menu',
  },
  {
    key: 'escape',
    handler: () => insertMenuStore.setOpen(false),
    description: 'Close Insert menu',
  },
  {
    key: '1',
    handler: () => navigateToSubmenu('ai'),
    description: 'Go to AI Diagram',
  },
  // ... more shortcuts
];
```

### Focus Management Hook

```typescript
// hooks/useFocusManagement.ts
import { useEffect, useRef, useCallback } from 'react';

export interface UseFocusTrapProps {
  enabled?: boolean;
  containerRef?: React.RefObject<HTMLElement>;
  onEscape?: () => void;
  restoreFocus?: HTMLElement | null;
}

export function useFocusTrap({
  enabled = true,
  containerRef,
  onEscape,
  restoreFocus,
}: UseFocusTrapProps) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const containerElementRef = useRef<HTMLElement | null>(null);

  const getFocusableElements = useCallback((container: HTMLElement) => {
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[role="menuitem"]',
      '[role="gridcell"]',
    ].join(', ');

    return Array.from(container.querySelectorAll(focusableSelectors)) as HTMLElement[];
  }, []);

  const trapFocus = useCallback((event: KeyboardEvent) => {
    if (!enabled || !containerElementRef.current) return;

    const focusableElements = getFocusableElements(containerElementRef.current);
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.key === 'Tab') {
      if (event.shiftKey) {
        // Shift + Tab (backward)
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab (forward)
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    }

    if (event.key === 'Escape' && onEscape) {
      onEscape();
    }
  }, [enabled, getFocusableElements, onEscape]);

  const activateFocusTrap = useCallback(() => {
    if (!containerElementRef.current) return;

    // Store current focus
    previousFocusRef.current = document.activeElement as HTMLElement;

    // Focus first element
    const focusableElements = getFocusableElements(containerElementRef.current);
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    // Add event listener
    document.addEventListener('keydown', trapFocus);
  }, [getFocusableElements, trapFocus]);

  const deactivateFocusTrap = useCallback(() => {
    // Remove event listener
    document.removeEventListener('keydown', trapFocus);

    // Restore focus
    const elementToFocus = restoreFocus || previousFocusRef.current;
    if (elementToFocus && typeof elementToFocus.focus === 'function') {
      elementToFocus.focus();
    }
  }, [trapFocus, restoreFocus]);

  useEffect(() => {
    if (containerRef?.current) {
      containerElementRef.current = containerRef.current;
    }
  }, [containerRef]);

  useEffect(() => {
    if (enabled) {
      activateFocusTrap();
    } else {
      deactivateFocusTrap();
    }

    return deactivateFocusTrap;
  }, [enabled, activateFocusTrap, deactivateFocusTrap]);

  return {
    activateFocusTrap,
    deactivateFocusTrap,
  };
}
```

### ARA Announcer Hook

```typescript
// hooks/useAriaAnnouncer.ts
import { useState, useEffect, useCallback } from 'react';

export interface UseAriaAnnouncerProps {
  politeness?: 'off' | 'polite' | 'assertive';
  atomic?: boolean;
}

export function useAriaAnnouncer({
  politeness = 'polite',
  atomic = true,
}: UseAriaAnnouncerProps = {}) {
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
            className="sr-only">
            {announcement}
          </div>
        )}
        {announcements.map((msg, index) => (
          <div
            key={index}
            aria-live={politeness}
            aria-atomic={atomic}
            className="sr-only">
            {msg}
          </div>
        ))}
      </>
    ),
  };
}

// Usage in Insert Menu component
const { announce, AnnouncementComponent } = useAriaAnnouncer();

// When menu opens
useEffect(() => {
  if (isOpen) {
    announce('Insert menu opened, 5 items');
  }
}, [isOpen, announce]);

// When template inserted
const handleTemplateInsert = (template: Template) => {
  insertTemplate(template);
  announce(`${template.name} template inserted`);
};
```

### Focus Trap Component

```typescript
// components/FocusTrap.tsx
import React, { useEffect, useRef, ReactNode } from 'react';
import { useFocusManagement } from '../hooks/useFocusManagement';

interface FocusTrapProps {
  children: ReactNode;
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

### Skip Links Component

```typescript
// components/SkipLinks.tsx
import React from 'react';

export const SkipLinks: React.FC = () => {
  const handleSkipToMain = () => {
    const main = document.querySelector('main');
    main?.focus();
  };

  const handleSkipToInsert = () => {
    const insertButton = document.getElementById('insert-menu-button');
    insertButton?.focus();
  };

  return (
    <div className="skip-links">
      <a
        href="#main-content"
        className="skip-link"
        onClick={handleSkipToMain}>
        Skip to main content
      </a>
      <a
        href="#insert-menu-button"
        className="skip-link"
        onClick={handleSkipToInsert}>
        Skip to Insert menu
      </a>
    </div>
  );
};
```

### Accessibility Types

```typescript
// types/accessibility.ts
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
```

---

## SCSS Styling for Accessibility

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

  &__link {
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

.focus-visible {
  // High contrast focus indicator
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;

  // Ensure focus visible in all themes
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

// Ensure all interactive elements have focus styles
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
      // Enhanced focus styles for keyboard users
      background: var(--color-keyboard-focus);
      transform: none;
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

---

## Test Cases

### Test Case 1: Complete Keyboard Navigation Flow
**Environment**: Desktop browser, keyboard only

**Steps**:
1. Press **Ctrl+I** to open Insert menu
2. Use **Down Arrow** to navigate to "Shape Library"
3. Press **Enter** to open Shape Library submenu
4. Use **Arrow Keys** to navigate shape grid
5. Press **Enter** on "Diamond" shape
6. Press **Escape** to close submenu
7. Press **Escape** to close main menu

**Expected Output**:
- Each step works smoothly with keyboard
- Focus moves logically through interface
- All actions trigger appropriate responses
- Focus returns to Insert button at end

---

### Test Case 2: Screen Reader Complete Workflow (VoiceOver)
**Environment**: Mac with VoiceOver enabled

**Steps**:
1. Enable VoiceOver (Cmd+F5)
2. Navigate to Insert menu button
3. Activate button (VO+Space)
4. Navigate through menu items (VO+Arrow keys)
5. Activate "Diagram as Code" submenu
6. Navigate to Flowchart template
7. Activate Flowchart template
8. Listen for confirmation announcements

**Expected Output**:
- VoiceOver announces all menu elements clearly
- Menu states announced (opened, closed, submenu changes)
- Template insertion announced
- All interactions accessible via VoiceOver

---

### Test Case 3: WCAG 2.1 Level AA Compliance Testing
**Environment**: Browser with accessibility testing tools

**Steps**:
1. Install axe DevTools extension
2. Open playground with Insert menu
3. Navigate through all Insert menu states
4. Run axe accessibility scan
5. Test with WAVE browser extension
6. Manual color contrast testing
7. Keyboard-only navigation test

**Expected Output**:
- 0 axe violations
- All WAVE errors and alerts resolved
- Color contrast ratios meet AA standards (4.5:1)
- Full keyboard navigation functionality

---

### Test Case 4: Focus Management and Trap Testing
**Environment**: Desktop browser

**Steps**:
1. Open Insert menu
2. Press **Tab** repeatedly (15+ times)
3. Verify focus cycles within menu only
4. Press **Shift+Tab** to go backwards
5. Press **Escape** to close menu
6. Verify focus returns to Insert button

**Expected Output**:
- Focus never escapes menu while open
- Tab order follows logical visual hierarchy
- Focus restoration works correctly
- No focus loss or unexpected behavior

---

### Test Case 5: High Contrast Mode Testing
**Environment**: Windows with high contrast mode enabled

**Steps**:
1. Enable Windows high contrast mode
2. Open Insert menu
3. Navigate through all elements
4. Verify all elements visible and accessible
5. Test focus indicators in high contrast
6. Verify text readability

**Expected Output**:
- All interface elements visible in high contrast
- Focus indicators meet high contrast requirements
- Text remains readable with system color schemes
- No information lost due to color dependency

---

### Test Case 6: Mobile Accessibility Testing
**Environment**: Mobile device with screen reader

**Steps**:
1. Enable TalkBack (Android) or VoiceOver (iOS)
2. Navigate to playground
3. Access Insert menu via touch and screen reader
4. Navigate menu items with swipe gestures
5. Activate menu items with double-tap
6. Verify screen reader announcements

**Expected Output**:
- Touch targets meet minimum 44x44px requirement
- Screen reader announces all interactive elements
- Touch navigation works correctly
- All functionality accessible via touch

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved by maintainer
- [ ] Accessibility audit completed with 0 violations:
  - axe DevTools automated testing
  - WAVE accessibility evaluation
  - Manual WCAG 2.1 Level AA compliance testing
- [ ] Unit tests written for:
  - Keyboard navigation logic
  - Focus management utilities
  - ARIA announcement system
  - Screen reader compatibility
- [ ] Integration tests cover:
  - Complete keyboard workflows
  - Screen reader navigation paths
  - Focus trap and restoration
  - Cross-browser compatibility
- [ ] Assistive technology testing:
  - NVDA (Windows) - full workflow functional
  - JAWS (Windows) - basic navigation and interaction
  - VoiceOver (Mac) - complete workflow functional
  - TalkBack (Android) - basic functionality
- [ ] Performance benchmarks met:
  - Keyboard response time < 50ms
  - Focus operations < 10ms
  - Screen reader announcements < 100ms
- [ ] Documentation updated:
  - Accessibility implementation guide
  - Keyboard shortcuts reference
  - Screen reader testing procedures
- [ ] No regression in existing functionality
- [ ] Accessibility compliance verified by external audit if possible

---

## Dependencies

**Enhances**: All STORY-2.* stories (applies accessibility to entire Insert menu system)
**Enhances**: All future stories that add UI components

**External Dependencies**:
- React 18.2.0 (existing)
- Browser ARIA support (modern browsers)
- Assistive technology compatibility (NVDA, JAWS, VoiceOver, etc.)

---

## Reference Documentation

- **WCAG 2.1 Level AA**: https://www.w3.org/WAI/WCAG21/quickref/
- **ARIA Authoring Practices**: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
- **axe DevTools**: https://www.deque.com/axe/devtools/
- **WAVE Web Accessibility Evaluation**: https://wave.webaim.org/
- **PRD**: docs/prd.md (NFR9) - Accessibility requirements
- **Epic**: docs/epics/epic-2-insert-menu-ui.md - Epic 2 context

---

## Notes for Developers

### 1. Accessibility First Development
- Implement accessibility from the start, not as an afterthought
- Test with keyboard and screen reader during development
- Use semantic HTML elements appropriately
- Never rely on color alone to convey information

### 2. Keyboard Navigation Best Practices
- Ensure logical tab order following visual layout
- Provide visible focus indicators for all interactive elements
- Handle all keyboard events appropriately
- Test without mouse to ensure complete functionality

### 3. Screen Reader Considerations
- Provide descriptive labels for all interactive elements
- Use ARIA attributes correctly and appropriately
- Announce dynamic content changes
- Test with multiple screen readers for compatibility

### 4. Focus Management Strategy
- Implement focus traps for modals and dropdowns
- Restore focus to appropriate elements when closing menus
- Ensure focus never gets lost or trapped unintentionally
- Provide visible focus indicators that work in all themes

### 5. Testing and Validation
- Include accessibility in automated testing where possible
- Perform regular manual testing with assistive technologies
- Test with real users with disabilities when possible
- Stay updated on accessibility best practices and guidelines

### 6. Performance and Accessibility
- Ensure accessibility features don't impact performance
- Use efficient ARIA live regions for announcements
- Optimize keyboard event handling for responsiveness
- Test accessibility on lower-end devices and slower connections

---

## Story Points Breakdown

- **Keyboard Navigation Implementation**: 1 point (shortcuts, arrow keys, focus)
- **ARIA Implementation**: 0.5 points (attributes, roles, labels)
- **Screen Reader Support**: 0.5 points (announcements, descriptions)
- **Focus Management**: 0.5 points (traps, restoration, indicators)
- **High Contrast & Visual Accessibility**: 0.5 points (contrast, colors, scaling)
- **Testing & Documentation**: 0.5 points (WCAG testing, assistive tech testing)
- **Total**: 3 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 12-15 hours (3-4 days for single developer)