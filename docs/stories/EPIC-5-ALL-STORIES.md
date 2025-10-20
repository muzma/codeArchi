# Epic 5: Visual Style Modernization - All Story Cards

**Epic**: Epic 5 - Visual Style Modernization
**Total Story Points**: 13
**Sprint**: Sprint 1 (Weeks 1-4)
**Stories**: 3

---

## Table of Contents

- [STORY-5.1: Straight Line Rendering Mode](#story-51-straight-line-rendering-mode) (5 pts)
- [STORY-5.2: Canva Sans Font Integration](#story-52-canva-sans-font-integration) (5 pts)
- [STORY-5.3: Style Preferences UI and Defaults](#story-53-style-preferences-ui-and-defaults) (3 pts)

---

# STORY-5.1: Straight Line Rendering Mode

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.1
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** user creating professional diagrams,
**I want** straight, clean lines instead of hand-drawn style,
**so that** my diagrams have a polished, corporate appearance.

---

## Business Value

- **Professional Appeal**: Straight lines match corporate design standards
- **User Preference**: Many users prefer clean, technical diagrams over sketchy style
- **Versatility**: Straight lines work better for technical documentation, presentations, reports
- **Competitive Parity**: Matches expectation set by tools like Lucidchart, draw.io, Visio

---

## Acceptance Criteria

### AC1: Style Utility Function Implementation
- [ ] Create `playground/utils/stylePreferences.ts` utility module:

```typescript
export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number; // 0 (smooth) to 2 (very rough)
  strokeSharpness: 'round' | 'sharp';
}

export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
  lineStyle: 'straight',
  roughness: 0,
  strokeSharpness: 'sharp',
};

/**
 * Apply style preferences to Excalidraw element properties
 */
export function applyStylePreferences(
  element: ExcalidrawElement,
  preferences: StylePreferences
): ExcalidrawElement {
  const styled = { ...element };

  if (preferences.lineStyle === 'straight') {
    styled.roughness = 0;
    styled.strokeSharpness = 'sharp';
  } else {
    // Hand-drawn style
    styled.roughness = preferences.roughness || 1;
    styled.strokeSharpness = 'round';
  }

  return styled;
}

/**
 * Apply style preferences to all elements in array
 */
export function applyStyleToAll(
  elements: ExcalidrawElement[],
  preferences: StylePreferences
): ExcalidrawElement[] {
  return elements.map(el => applyStylePreferences(el, preferences));
}
```

- [ ] Utility functions are pure (no side effects)
- [ ] TypeScript strict mode compliant
- [ ] Unit tests cover all style combinations

### AC2: Integration with graphToExcalidraw Converter
- [ ] Update `src/graphToExcalidraw.ts` to accept style preferences:

```typescript
export function graphToExcalidraw(
  graph: ParsedGraphData,
  options?: {
    stylePreferences?: StylePreferences;
    // ... other options
  }
): ExcalidrawElement[] {
  const preferences = options?.stylePreferences || DEFAULT_STYLE_PREFERENCES;

  // Generate elements as before
  const elements = generateElements(graph);

  // Apply style preferences to all generated elements
  return applyStyleToAll(elements, preferences);
}
```

- [ ] Style preferences applied during element creation (not as post-process)
- [ ] All element types respect style settings:
  - Rectangles (nodes)
  - Arrows (edges)
  - Text labels
  - Container frames (groups)
- [ ] Existing conversion tests still pass
- [ ] New tests verify straight line rendering

### AC3: Apply Straight Lines by Default
- [ ] Default `lineStyle` set to `'straight'` in conversion pipeline
- [ ] Default `roughness` set to `0`
- [ ] Default `strokeSharpness` set to `'sharp'`
- [ ] All newly generated diagrams use straight lines (unless user changes setting)
- [ ] Playground initialization uses straight line defaults

### AC4: Settings Toggle for Line Style
- [ ] Add "Line Style" setting in playground settings panel:
  - Label: "Line Style"
  - Control: Dropdown with options:
    - "Straight" (default)
    - "Hand-drawn"
  - Location: Appearance section of settings
- [ ] Toggle updates style preferences in real-time
- [ ] Setting persists in localStorage
- [ ] Setting loaded on page load

### AC5: Consistent Rendering Across All Diagram Types
- [ ] Test straight line rendering with all 8 diagram types:
  - Flowchart: ✓ All nodes and arrows straight
  - Sequence: ✓ Lifelines, activation bars, messages straight
  - Class Diagram: ✓ Classes and relationships straight
  - ER Diagram: ✓ Entities and relationships straight
  - Architecture: ✓ Services, edges, groups straight
  - GitGraph: ✓ Commits and branches straight (where applicable)
  - ZenUML: ✓ Participants and messages straight
  - Packet: ✓ Grid lines straight
- [ ] No regression in hand-drawn mode (should still work if user selects it)

### AC6: Visual Consistency with Excalidraw Ecosystem
- [ ] Rendered diagrams visually match Excalidraw's "sharp" mode
- [ ] Line endings are clean (no rough edges)
- [ ] Connections between elements are precise
- [ ] Text alignment unchanged (still centered/aligned properly)
- [ ] Colors and stroke widths unchanged (only line style changes)

---

## Integration Verification

### IV1: Conversion Pipeline Applies Straight Lines
**Verification Steps**:
- [ ] Create flowchart Mermaid code
- [ ] Convert to Excalidraw with default settings
- [ ] Inspect generated elements
- [ ] Verify `roughness: 0` and `strokeSharpness: 'sharp'` on all elements

**Test**: Unit test checking element properties

---

### IV2: Toggle Updates Existing Diagram
**Verification Steps**:
- [ ] Load diagram with hand-drawn lines
- [ ] Open settings, change "Line Style" to "Straight"
- [ ] Verify diagram updates immediately
- [ ] Change back to "Hand-drawn"
- [ ] Verify diagram updates to rough style

**Test**: Integration test with playground UI

---

### IV3: Style Persists Across Sessions
**Verification Steps**:
- [ ] Set "Line Style" to "Straight"
- [ ] Refresh page
- [ ] Generate new diagram
- [ ] Verify straight lines applied
- [ ] Check localStorage has correct value

**Test**: Manual testing with browser DevTools

---

## Technical Implementation

### File Structure
```
playground/utils/
├── stylePreferences.ts        # Style utility functions
└── __tests__/
    └── stylePreferences.test.ts

src/
└── graphToExcalidraw.ts       # Updated converter

playground/components/Settings/
└── AppearanceSettings.tsx     # Settings UI
```

### Dependencies
- TypeScript 5.2.2 (existing)
- Excalidraw 0.17.1 (existing)
- No new external dependencies

### Detailed Implementation of applyStylePreferences

```typescript
// playground/utils/stylePreferences.ts
import type { ExcalidrawElement } from '@excalidraw/excalidraw/types/element/types';

export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number;
  strokeSharpness: 'round' | 'sharp';
}

export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
  lineStyle: 'straight',
  roughness: 0,
  strokeSharpness: 'sharp',
};

export const HAND_DRAWN_STYLE: StylePreferences = {
  lineStyle: 'hand-drawn',
  roughness: 1,
  strokeSharpness: 'round',
};

export function applyStylePreferences(
  element: ExcalidrawElement,
  preferences: StylePreferences = DEFAULT_STYLE_PREFERENCES
): ExcalidrawElement {
  // Deep clone to avoid mutations
  const styled: ExcalidrawElement = JSON.parse(JSON.stringify(element));

  // Apply line style
  if (preferences.lineStyle === 'straight') {
    styled.roughness = 0;
    styled.strokeSharpness = 'sharp';
  } else {
    styled.roughness = preferences.roughness;
    styled.strokeSharpness = preferences.strokeSharpness;
  }

  // Preserve other properties (stroke color, fill, etc.)
  return styled;
}

export function applyStyleToAll(
  elements: ExcalidrawElement[],
  preferences: StylePreferences = DEFAULT_STYLE_PREFERENCES
): ExcalidrawElement[] {
  return elements.map(element => applyStylePreferences(element, preferences));
}

/**
 * Load style preferences from localStorage
 */
export function loadStylePreferences(): StylePreferences {
  try {
    const stored = localStorage.getItem('mermaid-to-excalidraw-style');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load style preferences:', error);
  }

  return DEFAULT_STYLE_PREFERENCES;
}

/**
 * Save style preferences to localStorage
 */
export function saveStylePreferences(preferences: StylePreferences): void {
  try {
    localStorage.setItem('mermaid-to-excalidraw-style', JSON.stringify(preferences));
  } catch (error) {
    console.error('Failed to save style preferences:', error);
  }
}
```

### Updated graphToExcalidraw Function

```typescript
// src/graphToExcalidraw.ts
import { applyStyleToAll, type StylePreferences, DEFAULT_STYLE_PREFERENCES } from '../playground/utils/stylePreferences';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/types/element/types';
import type { ParsedGraphData } from './types';

export interface ConversionOptions {
  stylePreferences?: StylePreferences;
  layout?: 'auto' | 'horizontal' | 'vertical';
  spacing?: number;
}

export function graphToExcalidraw(
  graph: ParsedGraphData,
  options: ConversionOptions = {}
): ExcalidrawElement[] {
  const { stylePreferences = DEFAULT_STYLE_PREFERENCES } = options;

  // Generate elements based on graph data
  const elements: ExcalidrawElement[] = [];

  // Add nodes
  graph.nodes.forEach(node => {
    const element = createNodeElement(node);
    elements.push(element);
  });

  // Add edges
  graph.edges.forEach(edge => {
    const element = createEdgeElement(edge);
    elements.push(element);
  });

  // Apply style preferences to all elements
  return applyStyleToAll(elements, stylePreferences);
}

function createNodeElement(node: any): ExcalidrawElement {
  // Create basic rectangle element
  // (roughness and strokeSharpness will be applied later)
  return {
    type: 'rectangle',
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    // ... other properties
    roughness: 1, // Temporary value (will be overridden)
    strokeSharpness: 'round', // Temporary value
  } as ExcalidrawElement;
}

function createEdgeElement(edge: any): ExcalidrawElement {
  return {
    type: 'arrow',
    x: edge.startX,
    y: edge.startY,
    // ... other properties
    roughness: 1, // Temporary value
    strokeSharpness: 'round',
  } as ExcalidrawElement;
}
```

### Settings UI Component

```typescript
// playground/components/Settings/AppearanceSettings.tsx
import { useState, useEffect } from 'react';
import { loadStylePreferences, saveStylePreferences, DEFAULT_STYLE_PREFERENCES, HAND_DRAWN_STYLE } from '../../utils/stylePreferences';
import type { StylePreferences } from '../../utils/stylePreferences';

export const AppearanceSettings: React.FC = () => {
  const [stylePreferences, setStylePreferences] = useState<StylePreferences>(
    loadStylePreferences()
  );

  const handleLineStyleChange = (lineStyle: 'straight' | 'hand-drawn') => {
    const newPreferences: StylePreferences =
      lineStyle === 'straight' ? DEFAULT_STYLE_PREFERENCES : HAND_DRAWN_STYLE;

    setStylePreferences(newPreferences);
    saveStylePreferences(newPreferences);

    // Trigger re-render of existing diagram (if any)
    window.dispatchEvent(new CustomEvent('style-preferences-changed', {
      detail: newPreferences,
    }));
  };

  return (
    <div className="appearance-settings">
      <h3>Appearance</h3>

      <div className="setting-group">
        <label htmlFor="line-style">Line Style</label>
        <select
          id="line-style"
          value={stylePreferences.lineStyle}
          onChange={(e) => handleLineStyleChange(e.target.value as 'straight' | 'hand-drawn')}
        >
          <option value="straight">Straight</option>
          <option value="hand-drawn">Hand-drawn</option>
        </select>
        <p className="setting-description">
          Choose between clean straight lines (professional) or hand-drawn sketchy style (casual).
        </p>
      </div>
    </div>
  );
};
```

---

## Test Cases

### Test Case 1: Straight Lines Applied by Default
**Environment**: Playground

**Steps**:
1. Open playground
2. Enter Mermaid flowchart code:
   ```mermaid
   flowchart TD
       A[Start] --> B[Process]
       B --> C[End]
   ```
3. Click "Convert to Excalidraw"
4. Inspect generated elements (dev console)

**Expected Output**:
- All rectangle elements have `roughness: 0`
- All arrow elements have `strokeSharpness: 'sharp'`
- Visual appearance: Clean, straight edges

---

### Test Case 2: Toggle to Hand-Drawn Style
**Environment**: Playground

**Steps**:
1. Generate diagram (straight lines by default)
2. Open Settings → Appearance
3. Change "Line Style" to "Hand-drawn"
4. Observe diagram

**Expected Output**:
- Diagram updates to hand-drawn style
- Edges become slightly rough
- Lines have `roughness: 1`

---

### Test Case 3: Style Persists After Page Refresh
**Environment**: Playground

**Steps**:
1. Set "Line Style" to "Straight"
2. Refresh page (F5)
3. Generate new diagram
4. Check style

**Expected Output**:
- Straight lines still applied
- localStorage contains `{ "lineStyle": "straight", "roughness": 0, "strokeSharpness": "sharp" }`

---

### Test Case 4: All Diagram Types Render Straight
**Environment**: Playground

**Steps**:
1. Generate flowchart (straight lines)
2. Generate sequence diagram (straight lines)
3. Generate ER diagram (straight lines)
4. Generate architecture diagram (straight lines)
5. Visual inspection

**Expected Output**:
- All diagram types use straight lines
- No element has rough edges
- Connections are precise

---

### Test Case 5: No Regression in Hand-Drawn Mode
**Environment**: Playground

**Steps**:
1. Set "Line Style" to "Hand-drawn"
2. Generate flowchart
3. Inspect roughness values

**Expected Output**:
- Elements have `roughness: 1`
- Visual appearance: Sketchy, rough edges
- Functionality unchanged from Excalidraw default

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written (85%+ coverage for stylePreferences.ts)
- [ ] Integration tests with all 8 diagram types
- [ ] Visual regression tests (compare before/after screenshots)
- [ ] Settings UI tested (manual testing)
- [ ] Style persistence tested (localStorage)
- [ ] Documentation updated:
  - User guide explains line style setting
  - Developer docs explain style preferences API
- [ ] No regression in existing diagram types

---

## Dependencies

**Blocked By**: None (can be developed independently)

**Blocks**:
- STORY-5.3 (Style Preferences UI) - needs style utility functions

**External Dependencies**: None (uses existing Excalidraw properties)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR24, NFR4)
- **Architecture**: docs/architecture.md (Section 5.5.1)
- **Epic**: docs/epics/epic-5-visual-style-modernization.md
- **Excalidraw Element Docs**: https://docs.excalidraw.com/docs/api-reference/element

---

## Notes for Developers

### Excalidraw Style Properties
- **`roughness`**: 0 = perfectly smooth, 1 = default rough, 2 = very rough
- **`strokeSharpness`**: 'round' = rounded corners, 'sharp' = sharp corners
- Both properties affect visual appearance but not functionality

### Testing Strategy
1. **Unit Tests**: Test `applyStylePreferences()` with various inputs
2. **Integration Tests**: Test conversion pipeline with both styles
3. **Visual Tests**: Screenshot comparison (before/after style change)
4. **Manual Tests**: User acceptance testing in playground

### Common Pitfalls
- **Mutation**: Always return new objects from style functions (avoid mutations)
- **Persistence**: Handle localStorage quota exceeded errors
- **Defaults**: Ensure defaults match user expectations (straight lines for v2.0)

---

## Story Points Breakdown

- **Style Utility Functions**: 1.5 points
- **Integration with graphToExcalidraw**: 1.5 points
- **Settings Toggle**: 0.75 points
- **Testing & Verification**: 1 point
- **Documentation**: 0.25 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-5.2: Canva Sans Font Integration

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** user seeking modern typography,
**I want** professional sans-serif fonts like Canva Sans or Inter,
**so that** my diagrams have a clean, contemporary look.

---

## Business Value

- **Modern Aesthetic**: Canva Sans represents contemporary design trends
- **Readability**: Sans-serif fonts more legible on screens
- **Brand Consistency**: Users can match diagrams to brand guidelines
- **Competitive Appeal**: Premium diagramming tools offer font choices

---

## Acceptance Criteria

### AC1: Font Selection and Licensing
- [ ] **Primary Font Choice**: Canva Sans (if publicly available) OR Inter (open-source alternative)
- [ ] **License Verification**:
  - Check Canva Sans availability and license (may require permission)
  - If unavailable, use **Inter** (SIL Open Font License 1.1, free for commercial use)
  - Document license compliance in repository
- [ ] **Fallback Stack**:
  ```css
  font-family: 'Canva Sans', 'Inter', 'Helvetica Neue', 'Arial', sans-serif;
  ```
- [ ] If Canva Sans not available, rename feature to "Inter Font" or "Modern Font"

### AC2: Font Loading Strategy
- [ ] Load font via Google Fonts CDN or self-hosted:
  - **Google Fonts** (preferred for speed):
    ```html
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    ```
  - **Self-Hosted** (backup if CDN unavailable):
    - Download font files (.woff2, .woff)
    - Place in `public/fonts/`
    - Use `@font-face` CSS

- [ ] Use `font-display: swap` to prevent FOIT (Flash of Invisible Text):
  ```css
  @font-face {
    font-family: 'Inter';
    src: url('/fonts/Inter.woff2') format('woff2');
    font-display: swap;
  }
  ```

- [ ] Async font loading (non-blocking):
  - Font loads in background while system font renders
  - Swap to custom font when loaded

### AC3: Update Excalidraw fontFamily Property
- [ ] Extend `StylePreferences` interface to include font:
  ```typescript
  export interface StylePreferences {
    lineStyle: 'hand-drawn' | 'straight';
    roughness: number;
    strokeSharpness: 'round' | 'sharp';
    fontFamily: 'canva-sans' | 'inter' | 'virgil' | 'system'; // NEW
  }
  ```

- [ ] Update `applyStylePreferences()` to apply font:
  ```typescript
  export function applyStylePreferences(
    element: ExcalidrawElement,
    preferences: StylePreferences
  ): ExcalidrawElement {
    const styled = { ...element };

    // Apply line style (existing)
    if (preferences.lineStyle === 'straight') {
      styled.roughness = 0;
      styled.strokeSharpness = 'sharp';
    }

    // Apply font family (NEW)
    if (element.type === 'text' || 'text' in element) {
      styled.fontFamily = mapFontFamily(preferences.fontFamily);
    }

    return styled;
  }

  function mapFontFamily(fontChoice: string): number {
    // Excalidraw uses numeric font family IDs
    const fontMap = {
      'virgil': 1,      // Hand-drawn (Excalidraw default)
      'helvetica': 2,   // System sans-serif
      'cascadia': 3,    // Monospace
      'canva-sans': 2,  // Map to Helvetica slot (we'll override CSS)
      'inter': 2,       // Map to Helvetica slot
      'system': 2,
    };
    return fontMap[fontChoice] || 2;
  }
  ```

- [ ] Override Excalidraw's default font CSS:
  ```scss
  // Override Excalidraw's font family for fontFamily=2
  .excalidraw-canvas {
    &[data-font-family="2"] {
      font-family: 'Inter', 'Helvetica Neue', 'Arial', sans-serif !important;
    }
  }
  ```

### AC4: Font Selector in Settings UI
- [ ] Add "Font" setting in Appearance section:
  - Label: "Font"
  - Control: Dropdown with options:
    - **"Inter (Recommended)"** (default for v2.0)
    - "Virgil (Hand-drawn)" (Excalidraw default)
    - "Cascadia (Monospace)"
    - "System (Helvetica/Arial)"
  - Preview: Show sample text in selected font

- [ ] Setting updates in real-time:
  - Change font in dropdown
  - Existing text elements update immediately
  - New diagrams use selected font

- [ ] Setting persists in localStorage

### AC5: Default Font Update
- [ ] Change default font from Virgil (hand-drawn) to Inter (modern sans-serif)
- [ ] Update `DEFAULT_STYLE_PREFERENCES`:
  ```typescript
  export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
    lineStyle: 'straight',
    roughness: 0,
    strokeSharpness: 'sharp',
    fontFamily: 'inter', // NEW DEFAULT (was 'virgil')
  };
  ```
- [ ] All newly generated diagrams use Inter font by default
- [ ] Existing user preferences preserved (if already set)

### AC6: Font Loading Performance
- [ ] Measure font loading impact:
  - Initial page load should increase < 100ms
  - Font file size < 200KB (woff2 format)
  - Use font subsetting (only Latin characters if possible)

- [ ] Preload font for critical rendering path:
  ```html
  <link rel="preload" href="https://fonts.gstatic.com/s/inter/v12/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.woff2" as="font" type="font/woff2" crossorigin>
  ```

- [ ] Fallback handling:
  - If font fails to load, use system font (Helvetica/Arial)
  - No broken rendering (always show text)

### AC7: License Compliance and Attribution
- [ ] Add license file to repository:
  - `docs/licenses/INTER-LICENSE.txt` (if using Inter)
  - Include SIL Open Font License text

- [ ] Add attribution in About/Settings:
  - "Fonts: Inter by Rasmus Andersson (SIL OFL 1.1)"

- [ ] Verify font usage complies with license terms:
  - Inter: Free for commercial use, no attribution required (but nice to have)
  - Self-hosted files match license requirements

---

## Integration Verification

### IV1: Font Applied to All Text Elements
**Verification Steps**:
- [ ] Generate flowchart with node labels
- [ ] Inspect text elements
- [ ] Verify `fontFamily` property set correctly
- [ ] Verify visual rendering uses Inter font

**Test**: Integration test with text-heavy diagrams

---

### IV2: Font Selector Works Across Diagram Types
**Verification Steps**:
- [ ] Generate sequence diagram (participant names)
- [ ] Change font to "Virgil"
- [ ] Verify text updates to hand-drawn font
- [ ] Change font back to "Inter"
- [ ] Verify text updates to Inter

**Test**: Manual testing with font switcher

---

### IV3: Font Loading Performance Acceptable
**Verification Steps**:
- [ ] Run Lighthouse audit with font loading
- [ ] Measure First Contentful Paint (FCP)
- [ ] Verify FCP increase < 100ms
- [ ] Check font file size < 200KB

**Test**: Chrome DevTools Performance audit

---

## Technical Implementation

### File Structure
```
public/fonts/          # Self-hosted fonts (if needed)
├── Inter-Regular.woff2
├── Inter-Medium.woff2
├── Inter-SemiBold.woff2
└── Inter-Bold.woff2

docs/licenses/
└── INTER-LICENSE.txt

playground/styles/
└── fonts.scss         # Font loading CSS

playground/utils/
└── stylePreferences.ts  # Updated with font support

playground/components/Settings/
└── AppearanceSettings.tsx  # Font selector UI
```

### Dependencies
- **Inter Font** (Google Fonts or self-hosted, SIL OFL 1.1)
- No new npm packages (font loaded via CDN or static files)

### Font Loading Implementation

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mermaid to Excalidraw</title>

  <!-- Preconnect to Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

  <!-- Preload Inter font (critical for FCP) -->
  <link rel="preload" href="https://fonts.gstatic.com/s/inter/v12/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.woff2" as="font" type="font/woff2" crossorigin>

  <!-- Load Inter font -->
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

### CSS Font Override

```scss
// playground/styles/fonts.scss

// Override Excalidraw's default fonts
.excalidraw {
  // Font Family 1: Virgil (Hand-drawn) - keep default
  &[data-font-family="1"] {
    font-family: 'Virgil', cursive;
  }

  // Font Family 2: Helvetica (System) - override with Inter
  &[data-font-family="2"] {
    font-family: 'Inter', 'Helvetica Neue', 'Arial', sans-serif !important;
  }

  // Font Family 3: Cascadia (Monospace) - keep default
  &[data-font-family="3"] {
    font-family: 'Cascadia', 'Courier New', monospace;
  }
}

// Ensure Inter loads with font-display: swap
@font-face {
  font-family: 'Inter';
  src: url('https://fonts.gstatic.com/s/inter/v12/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Inter';
  src: url('https://fonts.gstatic.com/s/inter/v12/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa25L7W7xOQ-xsU0tA.woff2') format('woff2');
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
```

### Updated stylePreferences.ts

```typescript
// playground/utils/stylePreferences.ts
export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number;
  strokeSharpness: 'round' | 'sharp';
  fontFamily: 'inter' | 'virgil' | 'cascadia' | 'system'; // NEW
}

export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
  lineStyle: 'straight',
  roughness: 0,
  strokeSharpness: 'sharp',
  fontFamily: 'inter', // NEW DEFAULT
};

export function applyStylePreferences(
  element: ExcalidrawElement,
  preferences: StylePreferences = DEFAULT_STYLE_PREFERENCES
): ExcalidrawElement {
  const styled: ExcalidrawElement = JSON.parse(JSON.stringify(element));

  // Apply line style (existing)
  if (preferences.lineStyle === 'straight') {
    styled.roughness = 0;
    styled.strokeSharpness = 'sharp';
  } else {
    styled.roughness = preferences.roughness;
    styled.strokeSharpness = preferences.strokeSharpness;
  }

  // Apply font family (NEW)
  if (element.type === 'text' || 'text' in element) {
    styled.fontFamily = mapFontFamily(preferences.fontFamily);
  }

  return styled;
}

function mapFontFamily(fontChoice: string): number {
  const fontMap: Record<string, number> = {
    'virgil': 1,      // Hand-drawn
    'inter': 2,       // Modern sans-serif (Inter)
    'system': 2,      // System sans-serif (Helvetica/Arial)
    'cascadia': 3,    // Monospace
  };
  return fontMap[fontChoice] || 2;
}
```

### Settings UI with Font Preview

```typescript
// playground/components/Settings/AppearanceSettings.tsx
import { useState } from 'react';
import { loadStylePreferences, saveStylePreferences } from '../../utils/stylePreferences';
import type { StylePreferences } from '../../utils/stylePreferences';

export const AppearanceSettings: React.FC = () => {
  const [stylePreferences, setStylePreferences] = useState<StylePreferences>(
    loadStylePreferences()
  );

  const handleFontChange = (fontFamily: StylePreferences['fontFamily']) => {
    const newPreferences = { ...stylePreferences, fontFamily };
    setStylePreferences(newPreferences);
    saveStylePreferences(newPreferences);

    // Trigger diagram re-render
    window.dispatchEvent(new CustomEvent('style-preferences-changed', {
      detail: newPreferences,
    }));
  };

  return (
    <div className="appearance-settings">
      <h3>Appearance</h3>

      {/* ... Line Style setting ... */}

      <div className="setting-group">
        <label htmlFor="font-family">Font</label>
        <select
          id="font-family"
          value={stylePreferences.fontFamily}
          onChange={(e) => handleFontChange(e.target.value as StylePreferences['fontFamily'])}
        >
          <option value="inter">Inter (Recommended)</option>
          <option value="virgil">Virgil (Hand-drawn)</option>
          <option value="cascadia">Cascadia (Monospace)</option>
          <option value="system">System (Helvetica/Arial)</option>
        </select>

        <div className="font-preview" style={{ fontFamily: getFontFamilyCSS(stylePreferences.fontFamily) }}>
          The quick brown fox jumps over the lazy dog
        </div>

        <p className="setting-description">
          Choose a font for diagram text. Inter provides a modern, professional look.
        </p>
      </div>
    </div>
  );
};

function getFontFamilyCSS(fontChoice: string): string {
  const fontMap: Record<string, string> = {
    'inter': "'Inter', 'Helvetica Neue', 'Arial', sans-serif",
    'virgil': "'Virgil', cursive",
    'cascadia': "'Cascadia', 'Courier New', monospace",
    'system': "'Helvetica Neue', 'Arial', sans-serif",
  };
  return fontMap[fontChoice] || fontMap['inter'];
}
```

---

## Test Cases

### Test Case 1: Inter Font Loads Successfully
**Environment**: Playground

**Steps**:
1. Open playground
2. Open DevTools → Network tab
3. Filter by "font"
4. Generate diagram

**Expected Output**:
- Inter font files load from Google Fonts CDN
- Font status: 200 OK
- Font applied to text elements

---

### Test Case 2: Font Selector Changes Font
**Environment**: Playground

**Steps**:
1. Generate flowchart with text labels
2. Open Settings → Appearance
3. Change Font to "Virgil (Hand-drawn)"
4. Observe text

**Expected Output**:
- Text changes to hand-drawn font
- Visual style update is immediate

---

### Test Case 3: Default Font is Inter
**Environment**: Playground (fresh session)

**Steps**:
1. Clear localStorage
2. Refresh page
3. Generate new diagram
4. Inspect text elements

**Expected Output**:
- Text uses Inter font (not Virgil)
- `fontFamily: 2` in element properties

---

### Test Case 4: Font Fallback on Load Failure
**Environment**: Playground with blocked Google Fonts

**Steps**:
1. Block fonts.googleapis.com in DevTools
2. Load playground
3. Generate diagram

**Expected Output**:
- Diagram still renders
- Text uses fallback font (Helvetica/Arial)
- No errors in console

---

### Test Case 5: Font Loading Performance
**Environment**: Chrome Lighthouse

**Steps**:
1. Run Lighthouse audit
2. Check Performance score
3. Check First Contentful Paint (FCP)

**Expected Output**:
- Performance score > 90
- FCP increase < 100ms (compared to baseline)
- No render-blocking font loads

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Font license verified and documented
- [ ] Inter font loads correctly (Google Fonts or self-hosted)
- [ ] Font selector works in settings
- [ ] Default font changed to Inter
- [ ] Font applies to all text elements across all diagram types
- [ ] Font loading performance tested (< 100ms impact)
- [ ] Fallback fonts tested (works without CDN)
- [ ] Visual regression tests (compare fonts in screenshots)
- [ ] Documentation updated:
  - User guide explains font settings
  - License file added
  - Attribution in About section

---

## Dependencies

**Blocked By**: None (can be developed independently)

**Blocks**:
- STORY-5.3 (Style Preferences UI) - needs font preference in settings

**External Dependencies**:
- Inter font (Google Fonts CDN or self-hosted)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR25, NFR4)
- **Architecture**: docs/architecture.md (Section 5.5.2)
- **Epic**: docs/epics/epic-5-visual-style-modernization.md
- **Inter Font**: https://rsms.me/inter/
- **Google Fonts**: https://fonts.google.com/specimen/Inter

---

## Notes for Developers

### Font Licensing Notes
- **Inter**: SIL Open Font License 1.1 (free for commercial use)
- **Canva Sans**: Check Canva's website for availability (may be proprietary)
- If Canva Sans unavailable, Inter is excellent modern alternative

### Font Loading Best Practices
1. **Preconnect** to font CDN: Saves DNS lookup time
2. **Preload** font files: Critical for FCP
3. **font-display: swap**: Prevents invisible text (FOIT)
4. **Subset fonts**: Load only needed characters (Latin only if possible)

### Font File Formats
- **woff2**: Modern, best compression (use first)
- **woff**: Fallback for older browsers
- **ttf**: Avoid (large file size)

### Excalidraw Font Family IDs
- `1`: Virgil (hand-drawn)
- `2`: Helvetica (system sans-serif) - **override with Inter**
- `3`: Cascadia (monospace)

---

## Story Points Breakdown

- **Font Selection & Licensing**: 0.5 points
- **Font Loading Implementation**: 1.5 points
- **Update Excalidraw fontFamily Logic**: 1.5 points
- **Settings UI for Font Selector**: 1 point
- **Testing & Verification**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-5.3: Style Preferences UI and Defaults

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.3
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1

---

## User Story

**As a** playground administrator,
**I want** clear UI for style preferences with live preview,
**so that** users can easily customize diagram appearance.

---

## Business Value

- **User Control**: Empowers users to customize diagrams to their needs
- **Onboarding**: Clear UI helps users discover customization features
- **User Satisfaction**: Live preview reduces trial-and-error frustration
- **Professional UX**: Polished settings interface signals quality product

---

## Acceptance Criteria

### AC1: Appearance Section in Settings
- [ ] Create dedicated "Appearance" section in playground settings panel
- [ ] Section location: Settings sidebar (accessible via gear icon)
- [ ] Section displays all visual style preferences:
  - Line Style (from STORY-5.1)
  - Font (from STORY-5.2)
  - Font Size (new)
- [ ] Section has clear header: "Appearance"
- [ ] Settings organized vertically with labels aligned

### AC2: Line Style Setting
- [ ] Control: Dropdown
- [ ] Label: "Line Style"
- [ ] Options:
  - **"Straight"** (default, professional clean lines)
  - "Hand-drawn" (sketchy Excalidraw style)
- [ ] Description: "Choose between clean straight lines (professional) or hand-drawn sketchy style (casual)."
- [ ] Change triggers immediate diagram update

### AC3: Font Setting
- [ ] Control: Dropdown
- [ ] Label: "Font"
- [ ] Options:
  - **"Inter (Recommended)"** (default, modern sans-serif)
  - "Virgil (Hand-drawn)" (Excalidraw default)
  - "Cascadia (Monospace)" (code-style font)
  - "System (Helvetica/Arial)" (fallback)
- [ ] Font preview below dropdown:
  - Shows sample text: "The quick brown fox jumps over the lazy dog"
  - Text rendered in selected font
- [ ] Description: "Choose a font for diagram text. Inter provides a modern, professional look."

### AC4: Font Size Setting
- [ ] Control: Dropdown
- [ ] Label: "Font Size"
- [ ] Options:
  - "Small (12px)"
  - **"Medium (16px)"** (default)
  - "Large (20px)"
  - "Extra Large (24px)"
- [ ] Font size applies to all text elements in diagram
- [ ] Change triggers immediate diagram update
- [ ] Description: "Adjust text size for better readability."

### AC5: Live Preview of Changes
- [ ] All setting changes apply immediately to existing diagram (if one is loaded)
- [ ] No "Apply" button needed (changes are instant)
- [ ] Preview updates smoothly (no jarring reloads)
- [ ] If no diagram loaded, settings apply to next generated diagram

### AC6: Reset to Defaults Button
- [ ] Button: "Reset to Defaults"
- [ ] Location: Bottom of Appearance section
- [ ] Click resets all appearance settings to defaults:
  - Line Style: Straight
  - Font: Inter
  - Font Size: Medium
- [ ] Confirmation dialog: "Reset all appearance settings to defaults?"
- [ ] After reset, diagram updates immediately

### AC7: Settings Persistence
- [ ] All settings persist in localStorage across sessions
- [ ] Settings loaded on page load
- [ ] Settings key: `mermaid-to-excalidraw-style`
- [ ] Settings JSON structure:
  ```json
  {
    "lineStyle": "straight",
    "roughness": 0,
    "strokeSharpness": "sharp",
    "fontFamily": "inter",
    "fontSize": 16
  }
  ```
- [ ] Graceful fallback if localStorage unavailable (use defaults)

### AC8: Keyboard Accessibility
- [ ] All dropdowns keyboard-accessible (Tab, Arrow keys, Enter)
- [ ] "Reset to Defaults" button keyboard-accessible (Tab, Enter)
- [ ] Settings panel can be navigated without mouse
- [ ] Focus visible on all controls (outline on focus)
- [ ] Screen reader announces setting changes

### AC9: Responsive Design
- [ ] Settings panel responsive on desktop, tablet, mobile
- [ ] Desktop (1920px+): Settings sidebar 300px width
- [ ] Tablet (768px-1919px): Settings panel full-width modal
- [ ] Mobile (< 768px): Settings panel full-screen
- [ ] Font preview wraps on narrow screens

---

## Integration Verification

### IV1: Settings UI Integrates with Style Utilities
**Verification Steps**:
- [ ] Change Line Style in settings
- [ ] Verify `applyStylePreferences()` called with correct parameters
- [ ] Change Font in settings
- [ ] Verify diagram text updates
- [ ] Change Font Size in settings
- [ ] Verify text size updates

**Test**: Integration test with settings UI and style utilities

---

### IV2: Settings Persist and Load Correctly
**Verification Steps**:
- [ ] Change all settings to non-defaults
- [ ] Close settings panel
- [ ] Refresh page
- [ ] Reopen settings panel
- [ ] Verify all settings match previous values

**Test**: Manual testing with browser DevTools (check localStorage)

---

### IV3: Accessibility Compliance
**Verification Steps**:
- [ ] Navigate settings using only keyboard
- [ ] Verify all controls reachable with Tab
- [ ] Verify Arrow keys work in dropdowns
- [ ] Use screen reader (NVDA/JAWS)
- [ ] Verify announcements clear and helpful

**Test**: Accessibility audit with axe DevTools

---

## Technical Implementation

### File Structure
```
playground/components/Settings/
├── SettingsPanel.tsx          # Main settings container
├── AppearanceSettings.tsx     # Appearance section (this story)
├── GeneralSettings.tsx        # Other settings
└── styles/
    └── Settings.scss

playground/utils/
└── stylePreferences.ts        # Updated with fontSize
```

### Dependencies
- React 18.2.0 (existing)
- stylePreferences utilities (from STORY-5.1, 5.2)
- No new external dependencies

### Updated StylePreferences Interface

```typescript
// playground/utils/stylePreferences.ts
export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number;
  strokeSharpness: 'round' | 'sharp';
  fontFamily: 'inter' | 'virgil' | 'cascadia' | 'system';
  fontSize: number; // NEW: 12, 16, 20, 24
}

export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
  lineStyle: 'straight',
  roughness: 0,
  strokeSharpness: 'sharp',
  fontFamily: 'inter',
  fontSize: 16, // NEW DEFAULT
};

export function applyStylePreferences(
  element: ExcalidrawElement,
  preferences: StylePreferences = DEFAULT_STYLE_PREFERENCES
): ExcalidrawElement {
  const styled: ExcalidrawElement = JSON.parse(JSON.stringify(element));

  // Apply line style
  if (preferences.lineStyle === 'straight') {
    styled.roughness = 0;
    styled.strokeSharpness = 'sharp';
  } else {
    styled.roughness = preferences.roughness;
    styled.strokeSharpness = preferences.strokeSharpness;
  }

  // Apply font family
  if (element.type === 'text' || 'text' in element) {
    styled.fontFamily = mapFontFamily(preferences.fontFamily);
    styled.fontSize = preferences.fontSize; // NEW
  }

  return styled;
}
```

### AppearanceSettings Component Implementation

```typescript
// playground/components/Settings/AppearanceSettings.tsx
import { useState, useEffect } from 'react';
import { loadStylePreferences, saveStylePreferences, DEFAULT_STYLE_PREFERENCES } from '../../utils/stylePreferences';
import type { StylePreferences } from '../../utils/stylePreferences';
import './styles/Settings.scss';

export const AppearanceSettings: React.FC = () => {
  const [preferences, setPreferences] = useState<StylePreferences>(
    loadStylePreferences()
  );

  const updatePreference = <K extends keyof StylePreferences>(
    key: K,
    value: StylePreferences[K]
  ) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    saveStylePreferences(updated);

    // Notify diagram to re-render with new styles
    window.dispatchEvent(new CustomEvent('style-preferences-changed', {
      detail: updated,
    }));
  };

  const resetToDefaults = () => {
    if (confirm('Reset all appearance settings to defaults?')) {
      setPreferences(DEFAULT_STYLE_PREFERENCES);
      saveStylePreferences(DEFAULT_STYLE_PREFERENCES);

      window.dispatchEvent(new CustomEvent('style-preferences-changed', {
        detail: DEFAULT_STYLE_PREFERENCES,
      }));
    }
  };

  return (
    <div className="appearance-settings">
      <h3>Appearance</h3>

      {/* Line Style */}
      <div className="setting-group">
        <label htmlFor="line-style">Line Style</label>
        <select
          id="line-style"
          value={preferences.lineStyle}
          onChange={(e) => updatePreference('lineStyle', e.target.value as 'straight' | 'hand-drawn')}
        >
          <option value="straight">Straight</option>
          <option value="hand-drawn">Hand-drawn</option>
        </select>
        <p className="setting-description">
          Choose between clean straight lines (professional) or hand-drawn sketchy style (casual).
        </p>
      </div>

      {/* Font */}
      <div className="setting-group">
        <label htmlFor="font-family">Font</label>
        <select
          id="font-family"
          value={preferences.fontFamily}
          onChange={(e) => updatePreference('fontFamily', e.target.value as StylePreferences['fontFamily'])}
        >
          <option value="inter">Inter (Recommended)</option>
          <option value="virgil">Virgil (Hand-drawn)</option>
          <option value="cascadia">Cascadia (Monospace)</option>
          <option value="system">System (Helvetica/Arial)</option>
        </select>

        <div className="font-preview" style={{ fontFamily: getFontFamilyCSS(preferences.fontFamily) }}>
          The quick brown fox jumps over the lazy dog
        </div>

        <p className="setting-description">
          Choose a font for diagram text. Inter provides a modern, professional look.
        </p>
      </div>

      {/* Font Size */}
      <div className="setting-group">
        <label htmlFor="font-size">Font Size</label>
        <select
          id="font-size"
          value={preferences.fontSize}
          onChange={(e) => updatePreference('fontSize', parseInt(e.target.value))}
        >
          <option value={12}>Small (12px)</option>
          <option value={16}>Medium (16px)</option>
          <option value={20}>Large (20px)</option>
          <option value={24}>Extra Large (24px)</option>
        </select>
        <p className="setting-description">
          Adjust text size for better readability.
        </p>
      </div>

      {/* Reset Button */}
      <button className="reset-button" onClick={resetToDefaults}>
        Reset to Defaults
      </button>
    </div>
  );
};

function getFontFamilyCSS(fontChoice: string): string {
  const fontMap: Record<string, string> = {
    'inter': "'Inter', 'Helvetica Neue', 'Arial', sans-serif",
    'virgil': "'Virgil', cursive",
    'cascadia': "'Cascadia', 'Courier New', monospace",
    'system': "'Helvetica Neue', 'Arial', sans-serif",
  };
  return fontMap[fontChoice] || fontMap['inter'];
}
```

### Settings.scss Styling

```scss
// playground/components/Settings/styles/Settings.scss
.appearance-settings {
  padding: 20px;

  h3 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 16px;
    color: var(--color-text-primary);
  }

  .setting-group {
    margin-bottom: 24px;

    label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--color-text-primary);
    }

    select {
      width: 100%;
      padding: 8px 12px;
      font-size: 14px;
      border: 1px solid var(--color-border);
      border-radius: 4px;
      background: var(--color-background);
      color: var(--color-text-primary);
      cursor: pointer;

      &:focus {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
      }
    }

    .setting-description {
      font-size: 12px;
      color: var(--color-text-secondary);
      margin-top: 8px;
      line-height: 1.4;
    }

    .font-preview {
      margin-top: 12px;
      padding: 12px;
      background: var(--color-background-secondary);
      border: 1px solid var(--color-border);
      border-radius: 4px;
      font-size: 14px;
      color: var(--color-text-primary);
    }
  }

  .reset-button {
    width: 100%;
    padding: 10px 16px;
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text-secondary);
    background: var(--color-background-secondary);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    cursor: pointer;
    transition: all 150ms ease-out;

    &:hover {
      background: var(--color-background-tertiary);
      border-color: var(--color-border-hover);
    }

    &:focus {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }
}

// Responsive design
@media (max-width: 767px) {
  .appearance-settings {
    padding: 16px;

    .setting-group {
      margin-bottom: 20px;
    }
  }
}
```

---

## Test Cases

### Test Case 1: Change Line Style
**Environment**: Playground

**Steps**:
1. Generate flowchart diagram
2. Open Settings → Appearance
3. Change Line Style from "Straight" to "Hand-drawn"
4. Observe diagram

**Expected Output**:
- Diagram updates immediately
- Lines become slightly rough
- No page reload

---

### Test Case 2: Change Font
**Environment**: Playground

**Steps**:
1. Generate diagram with text
2. Open Settings → Appearance
3. Change Font to "Virgil (Hand-drawn)"
4. Observe text

**Expected Output**:
- Text changes to hand-drawn font
- Font preview updates immediately
- Diagram text updates

---

### Test Case 3: Change Font Size
**Environment**: Playground

**Steps**:
1. Generate diagram with text
2. Open Settings → Appearance
3. Change Font Size to "Large (20px)"
4. Observe text

**Expected Output**:
- Text size increases
- Labels remain readable
- No layout overflow

---

### Test Case 4: Reset to Defaults
**Environment**: Playground

**Steps**:
1. Change all settings to non-defaults
2. Click "Reset to Defaults"
3. Confirm dialog

**Expected Output**:
- Confirmation dialog appears
- After confirming, all settings reset:
  - Line Style: Straight
  - Font: Inter
  - Font Size: Medium
- Diagram updates immediately

---

### Test Case 5: Settings Persist
**Environment**: Playground

**Steps**:
1. Change Font to "Cascadia"
2. Refresh page
3. Open Settings → Appearance

**Expected Output**:
- Font still set to "Cascadia"
- localStorage contains `{ "fontFamily": "cascadia", ... }`

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC9)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests for AppearanceSettings component (80%+ coverage)
- [ ] Integration tests with diagram updates
- [ ] Accessibility tested:
  - Keyboard navigation works
  - Screen reader announces changes
  - WCAG 2.1 Level AA compliance
- [ ] Responsive design tested:
  - Desktop (1920px)
  - Tablet (768px)
  - Mobile (375px)
- [ ] Settings persistence tested (localStorage)
- [ ] Visual regression tests (screenshots before/after changes)
- [ ] Documentation updated:
  - User guide explains all appearance settings
  - Component API documented

---

## Dependencies

**Blocked By**:
- STORY-5.1 (Straight Line Rendering) - needs line style preferences
- STORY-5.2 (Canva Sans Font Integration) - needs font preferences

**Blocks**: None (final story for Epic 5)

**External Dependencies**: None

---

## Reference Documentation

- **PRD**: docs/prd.md (FR26, NFR4)
- **Architecture**: docs/architecture.md (Section 5.5.3)
- **Epic**: docs/epics/epic-5-visual-style-modernization.md

---

## Notes for Developers

### Settings Panel Design Principles
1. **Immediate Feedback**: Changes apply instantly (no "Apply" button)
2. **Clear Labels**: Each setting has descriptive label and help text
3. **Visual Preview**: Font preview helps users make informed choices
4. **Sensible Defaults**: Inter font and straight lines for modern look
5. **Easy Reset**: One-click reset to defaults

### LocalStorage Key Structure
```json
{
  "mermaid-to-excalidraw-style": {
    "lineStyle": "straight",
    "roughness": 0,
    "strokeSharpness": "sharp",
    "fontFamily": "inter",
    "fontSize": 16
  }
}
```

### Event-Driven Architecture
- Settings changes dispatch `style-preferences-changed` custom event
- Diagram component listens for event and re-renders
- Decouples settings UI from diagram logic

---

## Story Points Breakdown

- **Settings Panel UI**: 1 point
- **Live Preview Implementation**: 0.75 points
- **Settings Persistence**: 0.5 points
- **Accessibility & Responsive Design**: 0.5 points
- **Testing & Documentation**: 0.25 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Estimated Hours**: 12-15 hours

---

**End of Epic 5 Story Cards**

---

# All Story Cards Summary

**Total Stories Created**: 18 across 3 epics
**Total Story Points**: 65
**Epics Covered**: Epic 3, Epic 4, Epic 5

## Epic 3: AI Diagram Generation (26 pts)
1. STORY-3.1: AI Provider Abstraction Layer (5 pts)
2. STORY-3.2: OpenAI Provider Implementation (5 pts)
3. STORY-3.3: Additional AI Provider Implementations (8 pts)
4. STORY-3.4: AI Diagram Dialog and User Experience (5 pts)
5. STORY-3.5: AI Settings and Credential Management (3 pts)

## Epic 4: Template Catalog & Icon Library (26 pts)
1. STORY-4.1: Template Data Structure and Storage (5 pts)
2. STORY-4.2: Template Catalog UI Component (5 pts)
3. STORY-4.3: Curated Template Content (70+ Templates) (8 pts)
4. STORY-4.4: Icon Library Integration (5 pts)
5. STORY-4.5: Template and Icon Asset Optimization (3 pts)

## Epic 5: Visual Style Modernization (13 pts)
1. STORY-5.1: Straight Line Rendering Mode (5 pts)
2. STORY-5.2: Canva Sans Font Integration (5 pts)
3. STORY-5.3: Style Preferences UI and Defaults (3 pts)

All story cards include:
- Complete acceptance criteria
- Integration verification steps
- Detailed technical implementation
- Test cases with expected outputs
- Definition of done
- Dependencies
- Story points breakdown

These story cards are ready for Sprint 1 (Epic 5), Sprint 3 (Epic 3, Epic 4), and Sprint 4 (Epic 4) execution.
