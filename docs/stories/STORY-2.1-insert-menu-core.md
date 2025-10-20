# STORY-2.1: Insert Menu Core Component and Navigation

**Epic**: Epic 2 - Insert Menu & UI Framework
**Story ID**: STORY-2.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 2

---

## User Story

**As a** playground user,
**I want** a prominent Insert menu in the toolbar,
**so that** I can easily discover and access diagram creation features.

---

## Business Value

- **Discoverability**: Makes advanced features (AI, templates) easily discoverable for new users
- **User Onboarding**: Reduces learning curve by providing centralized access to all creation tools
- **Professional UX**: Matches modern diagramming tools (Figma, Miro, Excalidraw) in UI sophistication
- **Foundation**: Provides UI framework for all subsequent Epic 2, 3, and 4 features

---

## Acceptance Criteria

### AC1: Insert Menu Component Implementation
- [ ] Create `playground/components/InsertMenu/InsertMenu.tsx` component
- [ ] Menu renders as dropdown on desktop (1920px+)
- [ ] Menu renders as modal on tablet (768px-1919px)
- [ ] Component styled with existing playground SCSS patterns
- [ ] Menu positioned in toolbar, left of existing playground controls
- [ ] Component follows React 18.2 best practices (hooks, TypeScript)

### AC2: Submenu Options Display
- [ ] Menu displays 5 submenu options with icons and descriptions:
  - 🤖 **AI Diagram** - "Generate diagram with natural language"
  - 💻 **Diagram as Code** - "Create diagram using Mermaid syntax"
  - 📚 **Diagram Catalog** - "Browse 100+ ready-made templates"
  - ⬜ **Shape** - "Explore various node shapes"
  - 🎨 **Icon** - "250+ icons available"
- [ ] Each option has hover state (background color change)
- [ ] Each option is clickable (click handler placeholder implemented)
- [ ] Visual hierarchy clear (icons align left, text left-aligned, descriptions smaller)

### AC3: Keyboard Accessibility
- [ ] Menu accessible via toolbar button click
- [ ] Menu accessible via keyboard shortcut: **Ctrl/Cmd+I**
- [ ] Keyboard shortcut registered without conflicts
- [ ] Keyboard shortcut documented in help menu (future)
- [ ] Focus management: menu receives focus when opened

### AC4: State Persistence
- [ ] Menu state (open/closed) persists during browser session
- [ ] Last opened submenu remembered during session (sessionStorage)
- [ ] State cleared on page refresh
- [ ] State management uses React useState hook initially

### AC5: Responsive Design
- [ ] Desktop (1920px): Dropdown panel, 300px width, positioned below toolbar button
- [ ] Tablet (768px-1919px): Modal overlay, 80% viewport width, centered
- [ ] Mobile (< 768px): Full-screen modal (future consideration, not MVP)
- [ ] Animations smooth (200ms ease-out transition)
- [ ] No layout shift when menu opens/closes

---

## Integration Verification

### IV1: Existing Playground Controls Remain Functional
**Verification Steps**:
- [ ] Zoom controls (in/out) work while menu is open
- [ ] Pan canvas works while menu is open (drag not blocked)
- [ ] Export button functional
- [ ] Undo/Redo functional
- [ ] Existing keyboard shortcuts not blocked (Ctrl+Z, Ctrl+Y, etc.)

**Test**: Open Insert menu, try all existing playground controls

---

### IV2: Insert Menu Does Not Obstruct Canvas
**Verification Steps**:
- [ ] Menu positioned above canvas (z-index correct)
- [ ] Menu does not cover drawing area when closed
- [ ] Dropdown/modal has appropriate shadow/border to distinguish from canvas
- [ ] Clicking outside menu closes it (backdrop click handler)
- [ ] Canvas remains interactive when menu is closed

**Test**: Open menu on small screen (768px), verify canvas visible

---

### IV3: Menu Animations Perform Smoothly
**Verification Steps**:
- [ ] Open animation runs at 60fps (no jank)
- [ ] Close animation runs at 60fps
- [ ] No layout thrashing (check Chrome DevTools Performance tab)
- [ ] Animations use CSS transforms (translateY for dropdown)
- [ ] GPU acceleration applied (will-change: transform)

**Test**: Open/close menu rapidly, check DevTools Performance

---

## Technical Implementation

### File Structure
```
playground/components/InsertMenu/
├── InsertMenu.tsx              # Main component
├── InsertMenuButton.tsx        # Toolbar button
├── InsertMenuDropdown.tsx      # Desktop dropdown
├── InsertMenuModal.tsx         # Tablet/mobile modal
├── types.ts                    # TypeScript types
└── styles/
    └── InsertMenu.scss         # Component styles
```

### Dependencies
- React 18.2.0 (existing)
- TypeScript 5.2.2 (existing)
- SCSS (existing playground styling)
- React Hooks: useState, useEffect, useCallback
- No new external dependencies for this story

### Component Architecture

```typescript
// InsertMenu.tsx
import { useState, useEffect, useCallback } from 'react';
import { InsertMenuButton } from './InsertMenuButton';
import { InsertMenuDropdown } from './InsertMenuDropdown';
import { InsertMenuModal } from './InsertMenuModal';

export interface SubmenuOption {
  id: 'ai' | 'code' | 'catalog' | 'shape' | 'icon';
  label: string;
  description: string;
  icon: string;
  onClick: () => void;
}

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
      <InsertMenuButton isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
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

---

## SCSS Styling Example

```scss
// InsertMenu.scss
.insert-menu {
  &__button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: var(--color-primary);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    cursor: pointer;
    transition: background 200ms ease-out;

    &:hover {
      background: var(--color-primary-hover);
    }

    &--active {
      background: var(--color-primary-active);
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
      background: var(--color-background);
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }
  }

  &__option {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px;
    cursor: pointer;
    transition: background 150ms ease-out;

    &:hover {
      background: var(--color-hover);
    }

    &-icon {
      font-size: 24px;
      flex-shrink: 0;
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
    }
  }
}
```

---

## Test Cases

### Test Case 1: Desktop Dropdown Behavior
**Environment**: Desktop browser (1920px width)

**Steps**:
1. Load playground
2. Locate Insert menu button in toolbar
3. Click Insert menu button

**Expected Output**:
- Dropdown panel appears below button
- Width: 300px
- 5 submenu options displayed with icons and descriptions
- Smooth slide-down animation (200ms)
- Clicking outside dropdown closes it

---

### Test Case 2: Keyboard Shortcut
**Environment**: Any browser

**Steps**:
1. Load playground
2. Press **Ctrl+I** (Windows/Linux) or **Cmd+I** (Mac)
3. Press **Ctrl+I** again

**Expected Output**:
- First press: Menu opens
- Second press: Menu closes
- Focus moves to menu when opened
- No conflict with browser shortcuts

---

### Test Case 3: Tablet Modal Behavior
**Environment**: Tablet browser (768px width) or responsive mode

**Steps**:
1. Resize browser to 768px width
2. Click Insert menu button

**Expected Output**:
- Modal overlay appears (full-screen backdrop)
- Modal content centered, 80% viewport width
- Backdrop click closes modal
- Smooth fade-in animation (200ms)

---

### Test Case 4: State Persistence During Session
**Environment**: Desktop browser

**Steps**:
1. Open Insert menu
2. Click away to close it
3. Open Insert menu again
4. Navigate away within playground (don't refresh)
5. Return to toolbar, open menu

**Expected Output**:
- Menu remembers it was previously opened (sessionStorage)
- State persists during single page session
- State cleared on page refresh

---

### Test Case 5: Performance (60fps Animation)
**Environment**: Chrome browser with DevTools

**Steps**:
1. Open Chrome DevTools → Performance tab
2. Start recording
3. Click Insert menu button rapidly (5 times open/close)
4. Stop recording
5. Analyze frame rate

**Expected Output**:
- All animations run at 60fps (16.6ms per frame)
- No dropped frames
- No layout thrashing (minimal "Layout" events)
- GPU acceleration active (check Layers panel)

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC5)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written for InsertMenu component (React Testing Library)
- [ ] Component tests cover:
  - Rendering in desktop mode
  - Rendering in tablet mode
  - Keyboard shortcut functionality
  - Click outside to close
  - State persistence
- [ ] Accessibility tested:
  - Keyboard navigation works
  - ARIA labels present
  - Screen reader announces menu state
- [ ] Performance benchmarked (60fps animations)
- [ ] Documentation updated:
  - Code comments in component
  - README mentions new Insert menu feature
- [ ] No regression in existing playground functionality
- [ ] Responsive design verified on real devices

---

## Dependencies

**Blocked By**: None (foundational story for Epic 2)

**Blocks**:
- STORY-2.2 (Diagram as Code) - needs Insert menu framework
- STORY-2.3 (Shape Library) - needs Insert menu framework
- STORY-2.4 (UI State Management) - will enhance this component
- STORY-2.5 (Accessibility) - will enhance this component

**External Dependencies**:
- React 18.2.0 (existing)
- Excalidraw design tokens/CSS variables (existing)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR27, FR28, FR29)
- **Architecture Doc**: docs/architecture.md (Section 5.1.1)
- **Epic**: docs/epics/epic-2-insert-menu-ui.md
- **Design**: Figma mockups (if available)
- **Excalidraw UI Patterns**: Study existing toolbar components

---

## Notes for Developers

### 1. Design System Alignment
- Use Excalidraw's existing CSS variables for colors, spacing, shadows
- Match existing toolbar button styles
- Maintain visual consistency with Excalidraw's aesthetic

### 2. Responsive Strategy
- Use CSS media queries for breakpoint detection
- Desktop: `@media (min-width: 1920px)`
- Tablet: `@media (min-width: 768px) and (max-width: 1919px)`
- Consider using React's `useMediaQuery` hook or window resize listener

### 3. Animation Performance
- Use CSS transforms (`translateY`, `scale`) instead of `top`, `left`
- Apply `will-change: transform` for GPU acceleration
- Use `requestAnimationFrame` if JavaScript animations needed
- Avoid animating `width`, `height` (causes layout reflow)

### 4. Keyboard Shortcut Registration
- Check for conflicts with Excalidraw's existing shortcuts
- Use `event.preventDefault()` to prevent browser defaults
- Consider using a keyboard shortcut library (future) for complex shortcuts

### 5. Accessibility Considerations
- Add `role="menu"` and `role="menuitem"` ARIA attributes
- Use semantic HTML (`<button>`, `<nav>`)
- Ensure focus visible (outline on focus)
- Trap focus within modal when open (prevent Tab escaping)

### 6. Testing Strategy
- Unit tests: React Testing Library
- Snapshot tests for component rendering
- Integration tests with Excalidraw canvas
- Visual regression tests (Percy/Chromatic) for UI consistency

---

## Story Points Breakdown

- **Component Structure & Basic Rendering**: 1.5 points
- **Responsive Behavior (Desktop/Tablet)**: 1 point
- **Keyboard Shortcut Implementation**: 0.5 points
- **State Persistence**: 0.5 points
- **Styling & Animations**: 1 point
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 20-25 hours (1 week for single developer)
