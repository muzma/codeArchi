# Developer Setup Guide - Story 2.3 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 2.3: Shape Library Submenu**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7, 2.1, and 2.2 - all core functionality and Insert Menu framework must be implemented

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

Open http://localhost:5173 in your browser to verify the playground is running with the Insert Menu and Diagram as Code submenu functional.

## Project Structure

```
playground/
├── components/
│   ├── InsertMenu/
│   │   ├── InsertMenu.tsx           # From Story 2.1 (existing)
│   │   ├── DiagramAsCodeMenu.tsx    # From Story 2.2 (existing)
│   │   └── styles/                  # Existing styles
│   └── ShapeLibrary/                # ← NEW: Shape library submenu structure
│       ├── ShapeLibrary.tsx         # Main component (to be created)
│       ├── ShapeCard.tsx            # Individual shape card (to be created)
│       ├── ShapeTooltip.tsx         # Hover tooltip (to be created)
│       ├── CategoryTabs.tsx         # Category filter tabs (to be created)
│       ├── SearchBar.tsx            # Search functionality (to be created)
│       ├── ToastNotification.tsx    # Copy confirmation toast (to be created)
│       ├── shapes/                  # Shape definitions
│       │   ├── index.ts             # Shape registry (to be created)
│       │   ├── basicShapes.ts       # Basic shape definitions (to be created)
│       │   ├── flowchartShapes.ts   # Flowchart shape definitions (to be created)
│       │   ├── specializedShapes.ts # Specialized shape definitions (to be created)
│       │   └── svgGenerators.ts     # SVG generation utilities (to be created)
│       ├── types.ts                 # TypeScript types (to be created)
│       └── styles/
│           └── ShapeLibrary.scss    # Component styles (to be created)
├── hooks/                           # ← NEW: Custom React hooks
│   ├── useClipboard.ts             # Clipboard functionality (to be created)
│   └── useDebounce.ts              # Search debouncing (to be created)
└── components/ExcalidrawApp.tsx    # Existing: Main playground app
```

## Development Workflow

### 1. Understanding Story 2.3 Scope

Story 2.3 implements the **Shape Library submenu** within the Insert Menu:
- **11 Core Mermaid Shapes**: Rectangle, Round Edges, Stadium, Subroutine, Cylinder, Circle, Asymmetric, Diamond, Hexagon, Parallelogram, Trapezoid
- **Visual Previews**: SVG previews (48x48px) for each shape
- **Click-to-Copy**: Copy syntax to clipboard with toast notifications
- **Category System**: Basic, Flowchart, Specialized categories with filtering
- **Search Functionality**: Real-time search with debouncing
- **Responsive Grid**: 4 columns desktop, 3 tablet, 2 mobile

**Key Focus Areas:**
- High-quality SVG previews that match Mermaid rendering
- Robust clipboard API with fallback support
- Intuitive categorization and search
- Performance optimization (<50ms load time)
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
- SVG Preview extension

## Story 2.3 Implementation Tasks

### Phase 1: Custom Hooks Implementation

#### 1.1 Clipboard Hook

Create `playground/hooks/useClipboard.ts`:

```typescript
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
```

#### 1.2 Debounce Hook

Create `playground/hooks/useDebounce.ts`:

```typescript
import { useState, useEffect } from 'react';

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

### Phase 2: Shape Registry System

#### 2.1 TypeScript Types

Create `playground/components/ShapeLibrary/types.ts`:

```typescript
export type ShapeCategory = 'basic' | 'flowchart' | 'specialized';

export interface Shape {
  id: string;
  name: string;
  syntax: string;
  description: string;
  useCase: string;
  category: ShapeCategory;
  svgPath: string;
}

export interface ShapeLibraryProps {
  onShapeSelect?: (shape: Shape) => void;
}

export interface ShapeCardProps {
  shape: Shape;
  onClick: () => void;
  searchTerm?: string;
}
```

#### 2.2 Shape Registry

Create `playground/components/ShapeLibrary/shapes/index.ts`:

```typescript
import { basicShapes } from './basicShapes';
import { flowchartShapes } from './flowchartShapes';
import { specializedShapes } from './specializedShapes';
import type { Shape, ShapeCategory } from '../types';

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

#### 2.3 Basic Shapes

Create `playground/components/ShapeLibrary/shapes/basicShapes.ts`:

```typescript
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
];
```

#### 2.4 Flowchart Shapes

Create `playground/components/ShapeLibrary/shapes/flowchartShapes.ts`:

```typescript
import type { Shape } from '../types';

export const flowchartShapes: Shape[] = [
  {
    id: 'diamond',
    name: 'Diamond',
    syntax: 'A{Diamond}',
    description: 'Diamond shape for decision points and branches',
    useCase: 'Decision point or branch',
    category: 'flowchart',
    svgPath: 'M 24 8 L 40 24 L 24 40 L 8 24 Z'
  },
  {
    id: 'parallelogram',
    name: 'Parallelogram',
    syntax: 'A[/Parallelogram/]',
    description: 'Leaning shape for input/output operations',
    useCase: 'Input/output operation',
    category: 'flowchart',
    svgPath: 'M 12 8 L 36 8 L 40 40 L 16 40 Z'
  },
  {
    id: 'trapezoid',
    name: 'Trapezoid',
    syntax: 'A[\\Trapezoid\\]',
    description: 'Trapezoid shape for manual operations or data entry',
    useCase: 'Manual operation or data entry',
    category: 'flowchart',
    svgPath: 'M 16 8 L 32 8 L 40 40 L 8 40 Z'
  }
];
```

#### 2.5 Specialized Shapes

Create `playground/components/ShapeLibrary/shapes/specializedShapes.ts`:

```typescript
import type { Shape } from '../types';

export const specializedShapes: Shape[] = [
  {
    id: 'cylinder',
    name: 'Cylinder',
    syntax: 'A[(Database)]',
    description: 'Cylinder shape for databases and storage systems',
    useCase: 'Database or storage',
    category: 'specialized',
    svgPath: 'M 12 8 L 36 8 L 36 32 L 12 32 Z M 12 32 L 36 32 L 36 40 L 12 40 Z'
  },
  {
    id: 'subroutine',
    name: 'Subroutine',
    syntax: 'A[[Subroutine]]',
    description: 'Double-bordered rectangle for subroutines and procedures',
    useCase: 'Subroutine or procedure',
    category: 'specialized',
    svgPath: 'M 8 8 L 40 8 L 40 40 L 8 40 Z M 12 12 L 36 12 L 36 36 L 12 36 Z'
  },
  {
    id: 'stadium',
    name: 'Stadium',
    syntax: 'A([Stadium])',
    description: 'Capsule shape with rounded ends',
    useCase: 'Process with curved appearance',
    category: 'specialized',
    svgPath: 'M 8 16 A 8 8 0 0 1 24 8 L 24 40 A 8 8 0 0 1 8 32 Z'
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    syntax: 'A{{Hexagon}}',
    description: 'Six-sided polygon for special processes',
    useCase: 'Special process or state',
    category: 'specialized',
    svgPath: 'M 16 8 L 32 8 L 40 24 L 32 40 L 16 40 L 8 24 Z'
  },
  {
    id: 'asymmetric',
    name: 'Asymmetric',
    syntax: 'A>Asymmetric]',
    description: 'Right-pointing shape for directional processes',
    useCase: 'Directional process or message',
    category: 'specialized',
    svgPath: 'M 8 8 L 32 8 L 40 24 L 32 40 L 8 40 Z'
  }
];
```

### Phase 3: Main Component Implementation

#### 3.1 Shape Library Component

Create `playground/components/ShapeLibrary/ShapeLibrary.tsx`:

```typescript
import React, { useState, useMemo } from 'react';
import { ShapeCard } from './ShapeCard';
import { CategoryTabs } from './CategoryTabs';
import { SearchBar } from './SearchBar';
import { ToastNotification } from './ToastNotification';
import { getAllShapes, getShapesByCategory } from './shapes';
import { useClipboard } from '../../hooks/useClipboard';
import { useDebounce } from '../../hooks/useDebounce';
import type { Shape, ShapeCategory } from './types';

export const ShapeLibrary: React.FC = () => {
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

      // Clear toast after 2 seconds
      setTimeout(() => setCopiedShape(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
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

#### 3.2 Shape Card Component

Create `playground/components/ShapeLibrary/ShapeCard.tsx`:

```typescript
import React, { useState } from 'react';
import { ShapeTooltip } from './ShapeTooltip';
import { generateShapeSVG } from './shapes/svgGenerators';
import type { ShapeCardProps } from './types';

export const ShapeCard: React.FC<ShapeCardProps> = ({
  shape,
  onClick,
  searchTerm = ''
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipTimeout, setTooltipTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    const timeout = setTimeout(() => setShowTooltip(true), 300);
    setTooltipTimeout(timeout);
  };

  const handleMouseLeave = () => {
    if (tooltipTimeout) {
      clearTimeout(tooltipTimeout);
      setTooltipTimeout(null);
    }
    setShowTooltip(false);
  };

  const highlightText = (text: string) => {
    if (!searchTerm) return text;

    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <span key={index} className="shape-card__highlight">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div
      className="shape-card"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      title={shape.name}
    >
      <div
        className="shape-card__svg"
        dangerouslySetInnerHTML={{
          __html: generateShapeSVG(shape, 48)
        }}
      />

      <h4 className="shape-card__name">
        {highlightText(shape.name)}
      </h4>

      <div className="shape-card__syntax">
        {highlightText(shape.syntax)}
      </div>

      {showTooltip && (
        <ShapeTooltip text={shape.useCase} />
      )}
    </div>
  );
};
```

### Phase 4: Supporting Components

#### 4.1 Search Bar

Create `playground/components/ShapeLibrary/SearchBar.tsx`:

```typescript
import React from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onClear
}) => {
  return (
    <div className="search-bar">
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search shapes..."
      />
      {value && (
        <button
          className="search-bar__clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
};
```

#### 4.2 Category Tabs

Create `playground/components/ShapeLibrary/CategoryTabs.tsx`:

```typescript
import React from 'react';
import type { ShapeCategory } from './types';

interface CategoryTabsProps {
  selectedCategory: ShapeCategory | 'all';
  onCategoryChange: (category: ShapeCategory | 'all') => void;
}

const categories = [
  { id: 'all' as const, label: 'All' },
  { id: 'basic' as const, label: 'Basic' },
  { id: 'flowchart' as const, label: 'Flowchart' },
  { id: 'specialized' as const, label: 'Specialized' }
];

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  selectedCategory,
  onCategoryChange
}) => {
  return (
    <div className="category-tabs">
      {categories.map((category) => (
        <button
          key={category.id}
          className={`category-tabs__tab ${
            selectedCategory === category.id
              ? 'category-tabs__tab--active'
              : ''
          }`}
          onClick={() => onCategoryChange(category.id)}
          type="button"
        >
          {category.label}
        </button>
      ))}
    </div>
  );
};
```

#### 4.3 Toast Notification

Create `playground/components/ShapeLibrary/ToastNotification.tsx`:

```typescript
import React from 'react';

interface ToastNotificationProps {
  message: string;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  message
}) => {
  return (
    <div className="toast-notification">
      {message}
    </div>
  );
};
```

#### 4.4 Shape Tooltip

Create `playground/components/ShapeLibrary/ShapeTooltip.tsx`:

```typescript
import React from 'react';

interface ShapeTooltipProps {
  text: string;
}

export const ShapeTooltip: React.FC<ShapeTooltipProps> = ({ text }) => {
  return (
    <div className="shape-tooltip">
      {text}
    </div>
  );
};
```

### Phase 5: SVG Generation System

Create `playground/components/ShapeLibrary/shapes/svgGenerators.ts`:

```typescript
import type { Shape } from '../types';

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

### Phase 6: SCSS Styling

Create `playground/components/ShapeLibrary/styles/ShapeLibrary.scss`:

```scss
// Import Excalidraw CSS variables (adjust path as needed)
@import "../../css/variables.scss";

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

    svg {
      width: 100%;
      height: 100%;
    }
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
    font-size: 16px;
    line-height: 1;

    &:hover {
      background: var(--color-hover);
      color: var(--color-text-primary);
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

### Phase 7: Integration with Insert Menu

#### 7.1 Update Insert Menu Options

Modify `playground/components/InsertMenu/InsertMenu.tsx` from Story 2.1:

```typescript
// In InsertMenu.tsx, update the submenuOptions:
const submenuOptions: SubmenuOption[] = [
  {
    id: 'ai',
    label: 'AI Diagram',
    description: 'Generate diagram with natural language',
    icon: '🤖',
    onClick: () => setActiveSubmenu('ai'),
  },
  {
    id: 'code',
    label: 'Diagram as Code',
    description: 'Create diagram using Mermaid syntax',
    icon: '💻',
    onClick: () => setActiveSubmenu('code'),
  },
  {
    id: 'shape',
    label: 'Shape',
    description: 'Explore various node shapes',
    icon: '⬜',
    onClick: () => setActiveSubmenu('shape'), // NEW
  },
  // ... other options
];
```

#### 7.2 Update Main App Integration

Modify `playground/components/ExcalidrawApp.tsx`:

```typescript
import React, { useState } from 'react';
import { InsertMenu } from './InsertMenu/InsertMenu';
import { DiagramAsCodeMenu } from './DiagramAsCodeMenu/DiagramAsCodeMenu';
import { ShapeLibrary } from './ShapeLibrary/ShapeLibrary';

export const ExcalidrawApp: React.FC = () => {
  const [activeSubmenu, setActiveSubmenu] = useState<'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null>(null);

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

      {activeSubmenu === 'shape' && (
        <ShapeLibrary />
      )}

      {/* Other submenu components */}
    </div>
  );
};
```

## Testing Strategy

### 1. Unit Tests

Create `playground/components/ShapeLibrary/__tests__/ShapeLibrary.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShapeLibrary } from '../ShapeLibrary';

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined)
  }
});

describe('ShapeLibrary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders all shapes by default', () => {
    render(<ShapeLibrary />);

    expect(screen.getByText('Shape Library')).toBeInTheDocument();
    expect(screen.getByText('Rectangle')).toBeInTheDocument();
    expect(screen.getByText('Circle')).toBeInTheDocument();
    expect(screen.getByText('Diamond')).toBeInTheDocument();
  });

  test('filters shapes by category', () => {
    render(<ShapeLibrary />);

    // Click Basic category
    fireEvent.click(screen.getByText('Basic'));
    expect(screen.getByText('Rectangle')).toBeInTheDocument();
    expect(screen.queryByText('Diamond')).not.toBeInTheDocument();

    // Click Flowchart category
    fireEvent.click(screen.getByText('Flowchart'));
    expect(screen.getByText('Diamond')).toBeInTheDocument();
    expect(screen.queryByText('Rectangle')).not.toBeInTheDocument();
  });

  test('searches shapes by name and syntax', async () => {
    render(<ShapeLibrary />);

    const searchInput = screen.getByPlaceholderText('Search shapes...');
    fireEvent.change(searchInput, { target: { value: 'diamond' } });

    expect(screen.getByText('Diamond')).toBeInTheDocument();
    expect(screen.queryByText('Rectangle')).not.toBeInTheDocument();
  });

  test('copies shape syntax to clipboard', async () => {
    render(<ShapeLibrary />);

    fireEvent.click(screen.getByText('Rectangle'));

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('A[Rectangle]');
    });

    expect(screen.getByText('✓ Copied: A[Rectangle]')).toBeInTheDocument();
  });
});
```

### 2. Hook Tests

Create `playground/hooks/__tests__/useClipboard.test.ts`:

```typescript
import { renderHook } from '@testing-library/react';
import { useClipboard } from '../useClipboard';

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined)
  }
});

describe('useClipboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('copies text to clipboard', async () => {
    const { result } = renderHook(() => useClipboard());

    const success = await result.current.copyToClipboard('test text');

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('test text');
    expect(success).toBe(true);
  });

  test('handles clipboard API failure', async () => {
    const errorMessage = 'Clipboard API not available';
    jest.spyOn(console, 'error').mockImplementation(() => {});
    (navigator.clipboard.writeText as jest.Mock).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useClipboard());

    const success = await result.current.copyToClipboard('test text');

    expect(console.error).toHaveBeenCalledWith('Clipboard copy failed:', expect.any(Error));
    expect(success).toBe(false);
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

### 2. Performance Optimization

- Use React.memo for ShapeCard components to prevent unnecessary re-renders
- Implement debounced search to reduce filtering operations
- Cache generated SVGs to avoid repeated string interpolation
- Use CSS transforms for animations instead of layout changes

### 3. Accessibility Requirements

- WCAG 2.1 Level AA compliance
- Keyboard navigation through shape grid
- Screen reader support with ARIA labels
- Focus management within the component
- High contrast ratios for text and shapes

### 4. Clipboard API Considerations

- Modern browsers: Use Clipboard API (navigator.clipboard)
- Legacy fallback: Use document.execCommand for older browsers
- Security context: Check for secure context (HTTPS) availability
- Error handling: Graceful fallback when clipboard operations fail

## Debugging Tips

### 1. SVG Rendering Issues

```typescript
// Add debug logging to SVG generation
const svgContent = generateShapeSVG(shape, 48);
console.log('Generated SVG:', svgContent);
```

### 2. Clipboard Problems

```typescript
// Add debug logging to clipboard operations
const handleShapeClick = async (shape: Shape) => {
  console.log('Copying to clipboard:', shape.syntax);
  try {
    await copyToClipboard(shape.syntax);
    console.log('Copy successful');
  } catch (error) {
    console.error('Copy failed:', error);
  }
};
```

### 3. Common Issues

- **SVG Path Coordinates**: Ensure paths fit within 48x48 viewBox
- **Clipboard Permissions**: Some browsers require user interaction before clipboard access
- **Search Performance**: Debounce search to avoid excessive re-renders
- **Responsive Layout**: Test grid columns at different breakpoints

## Next Steps

1. **Study Mermaid shape syntax**: Understand how shapes render in Mermaid diagrams
2. **Create development branch**: `git checkout -b feature/shape-library`
3. **Implement custom hooks**: useClipboard and useDebounce
4. **Build shape registry**: Create all 11 shape definitions with SVG paths
5. **Implement main component**: ShapeLibrary with search and filtering
6. **Create subcomponents**: ShapeCard, CategoryTabs, SearchBar, etc.
7. **Add responsive styling**: Grid layout with different column counts
8. **Implement clipboard functionality**: Modern API with fallback support
9. **Write comprehensive tests**: Unit tests for components and hooks
10. **Performance optimization**: Ensure <50ms load time and 60fps animations

## Resources

- **Mermaid.js Shape Documentation**: https://mermaid.js.org/syntax/flowchart.html#node-shapes
- **Clipboard API**: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API
- **SVG Path Data**: https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/d
- **CSS Grid Layout**: https://css-tricks.com/snippets/css/complete-guide-grid/
- **React Performance**: https://react.dev/learn/render-and-commit#keeping-components-pure

## Support

For questions during development:
- Reference Story 2.1 Insert Menu implementation patterns
- Test all shape syntax in Mermaid live editor for validation
- Use browser DevTools to debug clipboard API issues
- Test responsive behavior across different viewport sizes
- Verify accessibility with screen reader tools

---

**Remember**: Story 2.3 provides visual learning through shape previews and quick copy functionality. Focus on creating accurate SVG representations that match how Mermaid renders shapes, and ensure the clipboard API works reliably across all supported browsers. The search and categorization features make the library scalable for future shape additions.