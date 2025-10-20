# STORY-2.3: Shape Library Submenu

**Epic**: Epic 2 - Insert Menu & UI Framework
**Story ID**: STORY-2.3
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 2

---

## User Story

**As a** user creating custom diagrams,
**I want** a Shape submenu showing available Mermaid node shapes with visual previews,
**so that** I can see shape options and insert syntax easily.

---

## Business Value

- **Visual Discovery**: Users learn available shapes through visual examples
- **Copy-Paste Efficiency**: Quick syntax copying saves time
- **Education**: Helps users understand Mermaid shape syntax without reading documentation
- **Consistency**: Ensures users use correct syntax for available shapes

---

## Acceptance Criteria

### AC1: Shape Library Component Implementation
- [ ] Create `playground/components/ShapeLibrary/ShapeLibrary.tsx` component
- [ ] Display 11 core Mermaid shapes with visual previews and syntax:
  1. **Rectangle** - `A[Rectangle]` - Standard rectangular node
  2. **Round Edges** - `B(Round edges)` - Rectangle with rounded corners
  3. **Stadium** - `C([Stadium])` - Rounded capsule shape
  4. **Subroutine** - `D[[Subroutine]]` - Double-bordered rectangle
  5. **Cylinder** - `E[(Database)]` - Cylinder shape for databases
  6. **Circle** - `F((Circle))` - Perfect circle
  7. **Asymmetric** - `G>Asymmetric]` - Right-pointing shape
  8. **Diamond** - `H{Diamond}` - Diamond shape for decisions
  9. **Hexagon** - `I{{Hexagon}}` - Hexagonal shape
  10. **Parallelogram** - `J[/Parallelogram/]` - Leaning parallelogram (right)
  11. **Trapezoid** - `K[\\Trapezoid\\]` - Trapezoid shape
- [ ] Each shape includes: SVG preview (48x48px), name, syntax example
- [ ] Component follows React 18.2 best practices (hooks, TypeScript)

### AC2: Shape Categorization System
- [ ] Organize shapes into 3 logical categories:
  - **Basic Shapes**: Rectangle, Round Edges, Circle
  - **Flowchart Shapes**: Diamond, Parallelogram, Trapezoid
  - **Specialized Shapes**: Cylinder, Subroutine, Stadium, Hexagon, Asymmetric
- [ ] Category tabs at top of shape library for filtering
- [ ] Default view shows all shapes
- [ ] Active category tab highlighted (blue background)
- [ ] Category switching instant (no loading delay)

### AC3: Click-to-Copy Functionality
- [ ] Clicking any shape copies its Mermaid syntax to clipboard
- [ ] Copied syntax format: `NodeID[Label Text]` (ready to paste)
- [ ] Toast notification appears: "✓ Copied: A[Rectangle]"
- [ ] Toast auto-dismisses after 2 seconds
- [ ] Toast positioned at bottom-right of shape library
- [ ] Multiple clicks update toast with latest copied shape
- [ ] Clipboard API fallback for older browsers if needed

### AC4: Visual Design and Layout
- [ ] Shape cards in responsive grid:
  - Desktop (1920px+): 4 columns
  - Tablet (768px-1919px): 3 columns
  - Mobile (< 768px): 2 columns
- [ ] Each shape card design:
  - Size: Minimum 120x120px
  - Border: 1px solid var(--color-border)
  - Border radius: 8px
  - Padding: 12px
  - Hover effect: Subtle shadow and scale (1.05)
  - Cursor: Pointer
  - Background: var(--color-background)
- [ ] SVG preview styling:
  - Size: 48x48px centered
  - Stroke: var(--color-primary)
  - Fill: Transparent (or very light fill)
  - Stroke width: 2px
- [ ] Typography:
  - Shape name: 14px, font-weight 600, color var(--color-text-primary)
  - Syntax example: 12px, monospace font, color var(--color-text-secondary)

### AC5: Interactive Hover States and Tooltips
- [ ] Hover over shape card shows:
  - Enhanced shadow effect
  - Scale transform (1.05)
  - Border color change to var(--color-primary)
  - Brief tooltip with use case information
- [ ] Tooltip content varies by shape:
  - Rectangle: "Standard process or action"
  - Diamond: "Decision point or branch"
  - Cylinder: "Database or storage"
  - Circle: "Start/end point or connector"
  - Parallelogram: "Input/output operation"
  - Trapezoid: "Manual operation or data entry"
  - etc.
- [ ] Tooltip positioning: Above shape card, centered
- [ ] Tooltip delay: Show after 300ms, hide on mouse leave
- [ ] Tooltip styling: Black background, white text, border radius 4px

### AC6: Search and Filter Functionality
- [ ] Search bar at top of shape library
- [ ] Real-time filtering as user types
- [ ] Search works on shape names and syntax
- [ ] "Clear" button appears when search text present
- [ ] Search placeholder: "Search shapes..."
- [ ] Search highlights matching text in shape names
- [ ] Empty state: "No shapes found" with clear button

---

## Integration Verification

### IV1: Clipboard Integration Compatibility
**Verification Steps**:
- [ ] Click-to-copy works on all supported browsers (Chrome, Firefox, Safari, Edge)
- [ ] Copied syntax is valid Mermaid and renders when pasted
- [ ] Clipboard fallback works for older browsers without Clipboard API
- [ ] Copy functionality doesn't interfere with system clipboard operations
- [ ] Multiple rapid clicks don't cause clipboard errors

**Test**: Click each shape, paste into editor to verify syntax validity

---

### IV2: SVG Rendering Consistency
**Verification Steps**:
- [ ] All shape SVGs render correctly at 48x48px
- [ ] SVGs maintain aspect ratio and visual clarity
- [ ] Stroke width and colors consistent across all shapes
- [ ] SVGs scale properly in responsive grid layouts
- [ ] No pixelation or rendering artifacts on high-DPI displays

**Test**: Test on different screen sizes and pixel densities

---

### IV3: Performance and Responsiveness
**Verification Steps**:
- [ ] Shape library opens instantly (< 50ms)
- [ ] Category filtering instant (< 10ms)
- [ ] Search filtering responds quickly (< 20ms for 11 shapes)
- [ ] Hover animations maintain 60fps performance
- [ ] Grid layout adapts smoothly across breakpoints

**Test**: Rapid category switching, typing search terms, resize browser

---

## Technical Implementation

### File Structure
```
playground/components/ShapeLibrary/
├── ShapeLibrary.tsx                # Main component
├── ShapeCard.tsx                   # Individual shape card
├── ShapeTooltip.tsx                # Hover tooltip component
├── CategoryTabs.tsx                # Category filter tabs
├── SearchBar.tsx                   # Search functionality
├── ToastNotification.tsx           # Copy confirmation toast
├── shapes/
│   ├── index.ts                    # Shape registry
│   ├── basicShapes.ts              # Basic shape definitions
│   ├── flowchartShapes.ts          # Flowchart shape definitions
│   ├── specializedShapes.ts        # Specialized shape definitions
│   └── svgGenerators.ts            # SVG generation utilities
├── types.ts                        # TypeScript types
└── styles/
    └── ShapeLibrary.scss           # Component styles
```

### Component Architecture

```typescript
// ShapeLibrary.tsx
import React, { useState, useMemo } from 'react';
import { ShapeCard } from './ShapeCard';
import { CategoryTabs } from './CategoryTabs';
import { SearchBar } from './SearchBar';
import { ToastNotification } from './ToastNotification';
import { getAllShapes, getShapesByCategory } from './shapes';
import { useClipboard } from '../../hooks/useClipboard';
import { useDebounce } from '../../hooks/useDebounce';
import type { Shape, ShapeCategory } from './types';

export interface ShapeLibraryProps {
  onShapeSelect?: (shape: Shape) => void;
}

export const ShapeLibrary: React.FC<ShapeLibraryProps> = ({ onShapeSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState<ShapeCategory | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedShape, setCopiedShape] = useState<Shape | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 200);
  const { copyToClipboard } = useClipboard();

  const filteredShapes = useMemo(() => {
    let shapes = selectedCategory === 'all'
      ? getAllShapes()
      : getShapesByCategory(selectedCategory);

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      shapes = shapes.filter(shape =>
        shape.name.toLowerCase().includes(searchLower) ||
        shape.syntax.toLowerCase().includes(searchLower)
      );
    }

    return shapes;
  }, [selectedCategory, debouncedSearch]);

  const handleShapeClick = async (shape: Shape) => {
    try {
      await copyToClipboard(shape.syntax);
      setCopiedShape(shape);
      onShapeSelect?.(shape);

      // Clear toast after 2 seconds
      setTimeout(() => setCopiedShape(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      // Fallback: select text for manual copy
      // Could show "Press Ctrl+C to copy" message
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleSearchClear = () => {
    setSearchTerm('');
  };

  return (
    <div className="shape-library">
      <div className="shape-library__header">
        <h3 className="shape-library__title">Shape Library</h3>
        <SearchBar
          value={searchTerm}
          onChange={handleSearchChange}
          onClear={handleSearchClear}
        />
      </div>

      <CategoryTabs
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <div className="shape-library__grid">
        {filteredShapes.map((shape) => (
          <ShapeCard
            key={shape.id}
            shape={shape}
            onClick={() => handleShapeClick(shape)}
            searchTerm={debouncedSearch}
          />
        ))}
      </div>

      {filteredShapes.length === 0 && (
        <div className="shape-library__empty">
          <p>No shapes found matching "{debouncedSearch}"</p>
          <button onClick={handleSearchClear}>Clear search</button>
        </div>
      )}

      {copiedShape && (
        <ToastNotification
          message={`✓ Copied: ${copiedShape.syntax}`}
        />
      )}
    </div>
  );
};
```

### Shape Registry System

```typescript
// shapes/index.ts
import { basicShapes } from './basicShapes';
import { flowchartShapes } from './flowchartShapes';
import { specializedShapes } from './specializedShapes';
import type { Shape, ShapeCategory } from '../types';

export type ShapeCategory = 'basic' | 'flowchart' | 'specialized';

export interface Shape {
  id: string;
  name: string;
  syntax: string;
  description: string;
  useCase: string;
  category: ShapeCategory;
  svgPath: string; // SVG path data
}

export function getAllShapes(): Shape[] {
  return [...basicShapes, ...flowchartShapes, ...specializedShapes];
}

export function getShapesByCategory(category: ShapeCategory): Shape[] {
  return getAllShapes().filter(shape => shape.category === category);
}

export function getShapeById(id: string): Shape | undefined {
  return getAllShapes().find(shape => shape.id === id);
}
```

### Shape Definitions Example

```typescript
// shapes/basicShapes.ts
import type { Shape } from '../types';

export const basicShapes: Shape[] = [
  {
    id: 'rectangle',
    name: 'Rectangle',
    syntax: 'A[Rectangle]',
    description: 'Standard rectangular node for processes or actions',
    useCase: 'Standard process or action',
    category: 'basic',
    svgPath: 'M 8 8 L 40 8 L 40 40 L 8 40 Z'
  },
  {
    id: 'circle',
    name: 'Circle',
    syntax: 'A((Circle))',
    description: 'Perfect circular node for start/end points',
    useCase: 'Start/end point or connector',
    category: 'basic',
    svgPath: 'M 24 8 A 16 16 0 1 1 24 40 A 16 16 0 1 1 24 8'
  },
  {
    id: 'round-edges',
    name: 'Round Edges',
    syntax: 'A(Round edges)',
    description: 'Rectangle with rounded corners for softer appearance',
    useCase: 'Process with friendly appearance',
    category: 'basic',
    svgPath: 'M 12 8 L 36 8 A 4 4 0 0 1 40 12 L 40 36 A 4 4 0 0 1 36 40 L 12 40 A 4 4 0 0 1 8 36 L 8 12 A 4 4 0 0 1 12 8 Z'
  }
  // ... more basic shapes
];
```

### SVG Generation System

```typescript
// shapes/svgGenerators.ts
export function generateShapeSVG(shape: Shape, size: number = 48): string {
  const center = size / 2;
  const scale = size / 48; // Base size is 48x48

  return `
    <svg
      width="${size}"
      height="${size}"
      viewBox="0 0 ${size} ${size}"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="${shape.svgPath}"
        fill="none"
        stroke="currentColor"
        stroke-width="${2 * scale}"
        transform="scale(${scale})"
      />
    </svg>
  `;
}
```

### Custom Hooks

```typescript
// hooks/useClipboard.ts
export function useClipboard() {
  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
      }
    } catch (error) {
      console.error('Clipboard copy failed:', error);
      return false;
    }
  };

  return { copyToClipboard };
}

// hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

---

## SCSS Styling

```scss
// ShapeLibrary.scss
.shape-library {
  padding: 16px;
  min-width: 500px;
  max-width: 800px;

  &__header {
    margin-bottom: 16px;

    &-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--color-text-primary);
      margin: 0 0 12px 0;
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;

    @media (max-width: 1919px) {
      grid-template-columns: repeat(3, 1fr);
    }

    @media (max-width: 1023px) {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  &__empty {
    text-align: center;
    padding: 40px 20px;
    color: var(--color-text-secondary);

    p {
      margin: 0 0 16px 0;
      font-size: 16px;
    }

    button {
      padding: 8px 16px;
      background: var(--color-primary);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;

      &:hover {
        background: var(--color-primary-hover);
      }
    }
  }
}

.shape-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 12px;
  background: var(--color-background);
  cursor: pointer;
  transition: all 200ms ease-out;
  position: relative;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: var(--color-primary);
  }

  &__svg {
    width: 48px;
    height: 48px;
    margin-bottom: 8px;
    color: var(--color-primary);
  }

  &__name {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0 0 4px 0;
  }

  &__syntax {
    font-size: 12px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    color: var(--color-text-secondary);
    background: var(--color-hover);
    padding: 2px 6px;
    border-radius: 3px;
    word-break: break-all;
  }

  &__highlight {
    background: yellow;
    font-weight: 600;
  }
}

.category-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--color-border);

  &__tab {
    padding: 8px 16px;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: all 200ms ease-out;
    font-size: 14px;
    font-weight: 500;

    &:hover {
      color: var(--color-text-primary);
      background: var(--color-hover);
    }

    &--active {
      color: var(--color-primary);
      border-bottom-color: var(--color-primary);
      background: var(--color-hover);
    }
  }
}

.search-bar {
  position: relative;
  margin-bottom: 16px;

  &__input {
    width: 100%;
    padding: 8px 36px 8px 12px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    font-size: 14px;
    background: var(--color-background);

    &:focus {
      outline: none;
      border-color: var(--color-primary);
    }

    &::placeholder {
      color: var(--color-text-placeholder);
    }
  }

  &__clear {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: var(--color-text-secondary);
    cursor: pointer;
    padding: 4px;
    border-radius: 2px;

    &:hover {
      background: var(--color-hover);
      color: var(--color-text-primary);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

.shape-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: #333;
  color: white;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 1000;
  pointer-events: none;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: #333;
  }
}

.toast-notification {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: var(--color-success, #4CAF50);
  color: white;
  padding: 12px 16px;
  border-radius: 4px;
  font-size: 14px;
  z-index: 3000;
  animation: slideInRight 200ms ease-out;

  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
}
```

---

## Test Cases

### Test Case 1: Copy Shape Syntax
**Environment**: Desktop browser (1920px width)

**Steps**:
1. Open Insert Menu → Shape
2. Click on "Diamond" shape card

**Expected Output**:
- Clipboard contains: `A{Diamond}`
- Toast notification appears: "✓ Copied: A{Diamond}"
- Toast auto-dismisses after 2 seconds
- Pasting into code editor inserts valid Mermaid syntax

---

### Test Case 2: Category Filtering
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Shape
2. Click "Basic" category tab
3. Click "Flowchart" category tab
4. Click "Specialized" category tab
5. Click "All" to return to full view

**Expected Output**:
- "Basic" tab: Shows 3 shapes (Rectangle, Circle, Round Edges)
- "Flowchart" tab: Shows 3 shapes (Diamond, Parallelogram, Trapezoid)
- "Specialized" tab: Shows 5 shapes (Cylinder, Subroutine, Stadium, Hexagon, Asymmetric)
- "All" tab: Shows all 11 shapes
- Active tab highlighted with blue underline

---

### Test Case 3: Search Functionality
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Shape
2. Type "diamond" in search bar
3. Type "c" in search bar
4. Type "A[" in search bar
5. Clear search

**Expected Output**:
- "diamond": Shows only Diamond shape
- "c": Shows Cylinder, Circle (highlighted matching text)
- "A[": Shows Rectangle, Subroutine (syntax match)
- Clear search: Returns to showing all shapes in current category

---

### Test Case 4: Responsive Grid Layout
**Environment**: Browser responsive testing

**Steps**:
1. Start at 1920px width
2. Resize to 1200px width
3. Resize to 800px width
4. Resize to 600px width

**Expected Output**:
- 1920px: 4 columns
- 1200px: 4 columns
- 800px: 3 columns
- 600px: 2 columns
- All shapes remain visible and properly sized

---

### Test Case 5: Hover States and Tooltips
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Shape
2. Hover over "Cylinder" shape card
3. Wait 300ms
4. Move mouse away

**Expected Output**:
- Card scales to 1.05 and shows shadow
- Border color changes to primary blue
- Tooltip appears: "Database or storage"
- Tooltip disappears when mouse leaves

---

### Test Case 6: Clipboard Fallback (Legacy Browser)
**Environment**: Simulate older browser without Clipboard API

**Steps**:
1. Disable navigator.clipboard in DevTools
2. Click on shape card
3. Check console for fallback behavior

**Expected Output**:
- Fallback method executed successfully
- Text selected via document.execCommand('copy')
- Toast notification still appears
- No JavaScript errors in console

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written for:
  - ShapeLibrary component rendering
  - Copy to clipboard functionality
  - Category filtering logic
  - Search functionality
  - Responsive grid layout
- [ ] Component tests cover:
  - All 11 shape types
  - Category switching behavior
  - Search filtering with various terms
  - Toast notification display
  - Clipboard fallback mechanism
- [ ] Accessibility tested:
  - Keyboard navigation through shape grid
  - Screen reader announces shape information
  - Focus management with category tabs and search
  - ARIA labels on shape cards
- [ ] Performance benchmarked:
  - Library opens < 50ms
  - Category filtering < 10ms
  - Search response < 20ms
  - 60fps hover animations
- [ ] Cross-browser compatibility verified:
  - Chrome, Firefox, Safari, Edge
  - Clipboard API support and fallbacks
  - SVG rendering consistency
- [ ] Documentation updated:
  - Component code comments
  - Shape registry documentation
  - Usage examples and guidelines
- [ ] No regression in existing Insert menu functionality

---

## Dependencies

**Blocked By**:
- STORY-2.1 (Insert Menu Core Component) - provides menu framework

**Blocks**:
- None (standalone feature)

**External Dependencies**:
- React 18.2.0 (existing)
- Clipboard API (with fallback support)
- CSS Grid (existing browser support)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR18, FR19) - Shape library requirements
- **Epic**: docs/epics/epic-2-insert-menu-ui.md - Epic 2 context
- **Mermaid.js Shape Documentation**: https://mermaid.js.org/syntax/flowchart.html#node-shapes
- **Clipboard API**: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API

---

## Notes for Developers

### 1. Shape Data Management
- Keep shape definitions in separate files for maintainability
- Use TypeScript interfaces to ensure consistency across shape data
- Consider internationalization for shape names and descriptions in future
- Design for extensibility (easy to add new shapes later)

### 2. SVG Generation Strategy
- Use SVG paths rather than embedded SVG files for performance
- Ensure SVGs scale properly at different sizes
- Use consistent stroke width and colors across all shapes
- Consider adding subtle fills for better visual distinction

### 3. Search Implementation
- Use debounced search for performance
- Highlight matching text in shape names
- Consider fuzzy search for better user experience
- Search should be case-insensitive

### 4. Category Organization
- Choose categories that make sense to users
- Consider user workflow and common shape combinations
- Keep categories balanced (not too many shapes in one category)
- Allow for future category additions

### 5. Accessibility Considerations
- Ensure shape cards are keyboard accessible
- Provide screen reader labels for visual shapes
- Use ARIA attributes for category tabs
- Maintain logical tab order through the interface

### 6. Performance Optimization
- Use React.memo for shape cards to prevent unnecessary re-renders
- Implement virtual scrolling if shape count grows significantly
- Optimize SVG rendering (use symbol references if possible)
- Minimize layout thrashing during animations

---

## Story Points Breakdown

- **Component Structure & Setup**: 0.5 points
- **Shape Registry & SVG Generation**: 1 point (11 shapes with SVGs)
- **Grid Layout & Responsive Design**: 0.5 points
- **Copy to Clipboard Functionality**: 0.5 points
- **Category Filtering & Search**: 0.5 points
- **Hover States & Tooltips**: 0.5 points
- **Styling & Polish**: 0.5 points
- **Testing & Documentation**: 0.5 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 12-15 hours (3-4 days for single developer)