# STORY-5.1: Straight Line Rendering Mode - Detailed Story Card

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.1
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1
**Type**: Brownfield Enhancement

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

## Story Context

### Existing System Integration:

- **Integrates with**: Current Mermaid-to-Excalidraw conversion pipeline and Excalidraw rendering system
- **Technology**: TypeScript, Excalidraw element API, existing style management
- **Follows pattern**: Existing utility function patterns and settings integration
- **Touch points**:
  - `playground/utils/` directory for utility functions
  - `src/graphToExcalidraw.ts` conversion pipeline
  - Existing settings panel for user preferences
  - Excalidraw element rendering system
  - Current localStorage integration for settings persistence

### Current System Context:

- Mermaid-to-Excalidraw conversion system is established
- Excalidraw provides APIs for element styling and properties
- Settings panel exists for user preference management
- Utility function patterns are established in codebase
- localStorage integration is available for persistent settings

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

/**
 * Create style preferences from legacy settings
 */
export function createStylePreferences(settings: any): StylePreferences {
  return {
    lineStyle: settings.lineStyle || 'straight',
    roughness: settings.roughness || 0,
    strokeSharpness: settings.strokeSharpness || 'sharp'
  };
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

### AC7: Integration Requirements
- [ ] Style system integrates with existing Mermaid conversion pipeline
- [ ] Settings integration uses existing settings panel infrastructure
- [ ] No breaking changes to existing conversion functionality
- [ ] Backward compatibility maintained for existing diagrams

### AC8: Quality Requirements
- [ ] All functions have comprehensive JSDoc documentation
- [ ] Type safety maintained throughout implementation
- [ ] Performance impact is minimal
- [ ] Code is thoroughly tested with unit and integration tests

---

## Technical Notes

- **Integration Approach**: Extend existing conversion pipeline with style preference system
- **Existing Pattern Reference**: Follow utility function patterns and settings integration
- **Key Constraints**: Must maintain compatibility with existing Excalidraw rendering system

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC6)
- [ ] Integration requirements verified (AC7)
- [ ] Quality requirements met (AC8)
- [ ] Straight lines are default for all new diagrams
- [ ] User can toggle between straight and hand-drawn styles
- [ ] All diagram types render consistently with straight lines
- [ ] Settings persistence works correctly

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Style changes could affect existing Excalidraw functionality
- **Mitigation**: Comprehensive testing with all diagram types and edge cases
- **Rollback**: Previous style behavior can be restored by changing defaults

### Compatibility Verification:

- [ ] No breaking changes to existing conversion pipeline
- [ ] Existing diagrams continue to work unchanged
- [ ] Settings integration doesn't affect other preferences
- [ ] Excalidraw rendering system remains functional

---

## Validation Checklist

### Scope Validation:

- [ ] All diagram types support straight line rendering
- [ ] Style toggle works correctly in settings
- [ ] No performance degradation with style processing
- [ ] Implementation is backward compatible

### Clarity Check:

- [ ] Style requirements clearly specified
- [ ] Integration points with existing system clear
- [ ] User interface requirements well-defined
- [ ] Success criteria measurable and testable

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

### IV4: Performance Impact Assessment
**Verification Steps**:
- [ ] Measure conversion time with style processing
- [ ] Test with large complex diagrams
- [ ] Verify memory usage remains acceptable
- [ ] Test style switching performance
- [ ] Measure impact on rendering performance

**Test**: Performance benchmarks with and without style processing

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

playground/components/
└── SettingsPanel.tsx          # Updated with line style setting
```

### Dependencies
- TypeScript 5.2.2 (existing)
- Excalidraw element APIs (existing)
- Existing settings panel infrastructure
- Current Mermaid conversion pipeline

### Component Architecture

```typescript
// stylePreferences.ts
export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number;
  strokeSharpness: 'round' | 'sharp';
}

export class StyleManager {
  private static instance: StyleManager;
  private preferences: StylePreferences;

  constructor() {
    this.preferences = this.loadFromStorage();
  }

  static getInstance(): StyleManager {
    if (!StyleManager.instance) {
      StyleManager.instance = new StyleManager();
    }
    return StyleManager.instance;
  }

  getPreferences(): StylePreferences {
    return { ...this.preferences };
  }

  updatePreferences(updates: Partial<StylePreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
    this.saveToStorage();
  }

  applyToElement(element: ExcalidrawElement): ExcalidrawElement {
    return applyStylePreferences(element, this.preferences);
  }

  applyToElements(elements: ExcalidrawElement[]): ExcalidrawElement[] {
    return applyStyleToAll(elements, this.preferences);
  }

  private loadFromStorage(): StylePreferences {
    try {
      const stored = localStorage.getItem('stylePreferences');
      return stored ? { ...DEFAULT_STYLE_PREFERENCES, ...JSON.parse(stored) } : DEFAULT_STYLE_PREFERENCES;
    } catch {
      return DEFAULT_STYLE_PREFERENCES;
    }
  }

  private saveToStorage(): void {
    localStorage.setItem('stylePreferences', JSON.stringify(this.preferences));
  }
}
```

---

## Test Cases

### Test Case 1: Style Utility Functions
**Environment**: Unit test environment

**Steps**:
1. Test applyStylePreferences with straight style
2. Test applyStylePreferences with hand-drawn style
3. Test applyStyleToAll with multiple elements
4. Test edge cases (null elements, invalid preferences)
5. Verify TypeScript type checking

**Expected Output**:
- Straight style sets roughness: 0 and strokeSharpness: 'sharp'
- Hand-drawn style sets appropriate roughness and strokeSharpness
- All elements in array receive style preferences
- Edge cases handled gracefully with defaults

---

### Test Case 2: Diagram Conversion with Straight Lines
**Environment**: Conversion testing

**Steps**:
1. Convert various Mermaid diagrams (flowchart, sequence, etc.)
2. Verify generated elements have straight line properties
3. Test conversion performance with style processing
4. Verify output matches Excalidraw straight line rendering
5. Test with large, complex diagrams

**Expected Output**:
- All diagram types convert with straight lines
- Element properties correctly set (roughness: 0, strokeSharpness: 'sharp')
- Conversion time remains acceptable
- Visual output matches expected straight line appearance

---

### Test Case 3: Settings Toggle Functionality
**Environment**: UI integration testing

**Steps**:
1. Open settings panel
2. Change line style from "Straight" to "Hand-drawn"
3. Generate new diagram
4. Verify hand-drawn style applied
5. Change back to "Straight"
6. Generate new diagram
7. Verify straight style applied

**Expected Output**:
- Settings toggle works correctly
- Real-time updates to new diagrams
- Style preferences persist across diagram generations
- Both styles render correctly

---

### Test Case 4: Compatibility Testing
**Environment**: Compatibility verification

**Steps**:
1. Load existing diagrams created before this feature
2. Verify they render correctly (should use existing style)
3. Apply new style settings to existing diagrams
4. Verify style changes apply correctly
5. Test conversion pipeline with all existing functionality

**Expected Output**:
- Existing diagrams continue to work unchanged
- Style changes apply correctly to existing diagrams
- No regression in existing conversion functionality
- Backward compatibility maintained

---

### Test Case 5: Visual Consistency
**Environment**: Visual quality testing

**Steps**:
1. Generate diagrams with straight lines
2. Compare with Excalidraw's native straight line mode
3. Verify line endings are clean and sharp
4. Test connections between elements
5. Verify text alignment and positioning

**Expected Output**:
- Visual output matches Excalidraw straight line rendering
- Line endings are clean without rough edges
- Element connections are precise and accurate
- Text and other properties remain unchanged

---

## Dependencies

**Blocked By**: None (foundational story for Epic 5)

**Blocks**:
- STORY-5.2 (Font Integration) - may use style system for consistency
- STORY-5.3 (Style Preferences UI) - builds on this functionality

**External Dependencies**:
- TypeScript 5.2.2 (existing)
- Excalidraw element APIs (existing)
- Current settings infrastructure

---

## Reference Documentation

- **PRD**: docs/prd.md (Visual style requirements)
- **Architecture Doc**: docs/architecture.md (Rendering system)
- **Epic**: docs/epics/epic-5-visual-style.md
- **Excalidraw API**: Excalidraw element documentation
- **Conversion Pipeline**: Current graphToExcalidraw implementation

---

## Notes for Developers

### 1. Style Implementation Strategy
- Use Excalidraw's native style properties for consistency
- Apply styles during element creation for better performance
- Maintain backward compatibility with existing style systems
- Provide clear defaults that match user expectations

### 2. Performance Considerations
- Style processing should be minimal overhead
- Batch style application for multiple elements
- Cache style preferences to avoid repeated processing
- Monitor performance impact on large diagrams

### 3. User Experience Design
- Make style toggle easily accessible in settings
- Provide clear visual feedback for style changes
- Ensure style changes apply immediately to new diagrams
- Consider showing style preview in settings

### 4. Testing Strategy
- Test all diagram types with both styles
- Verify edge cases and error conditions
- Test performance with large and complex diagrams
- Validate visual consistency across all scenarios

### 5. Future Extensibility
- Design style system to support additional style options
- Consider adding more granular style controls
- Plan for potential animation or transition effects
- Maintain flexibility for future style enhancements

---

## Story Points Breakdown

- **Style Utility Functions**: 1.5 points
- **Conversion Pipeline Integration**: 1.5 points
- **Settings Panel Integration**: 0.5 points
- **Default Style Application**: 0.5 points
- **Testing and Documentation**: 0.5 points
- **Integration Verification**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story implements a comprehensive style preference system that:

1. **Professional Appearance**: Straight lines provide clean, corporate-style diagrams
2. **User Choice**: Users can toggle between straight and hand-drawn styles
3. **Performance**: Minimal overhead in conversion pipeline
4. **Consistency**: Works across all diagram types and elements
5. **Flexibility**: Extensible system for future style enhancements

The straight line rendering mode will significantly enhance the professional appearance of generated diagrams, making them suitable for corporate documentation, presentations, and technical reports.