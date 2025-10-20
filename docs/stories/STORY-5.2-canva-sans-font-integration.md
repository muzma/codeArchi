# STORY-5.2: Canva Sans Font Integration - Detailed Story Card

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1
**Type**: Brownfield Enhancement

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

## Story Context

### Existing System Integration:

- **Integrates with**: Excalidraw rendering system, style preferences from STORY-5.1, settings panel
- **Technology**: CSS font loading, Excalidraw font API, Google Fonts CDN
- **Follows pattern**: Style preference system established in STORY-5.1
- **Touch points**:
  - `playground/utils/stylePreferences.ts` (from STORY-5.1)
  - Excalidraw canvas rendering system
  - Existing settings panel infrastructure
  - CSS styling system for font overrides
  - localStorage integration for persistence

### Current System Context:

- Style preference system established in STORY-5.1 provides foundation
- Excalidraw supports font customization through fontFamily property
- Settings panel infrastructure exists from previous features
- CSS system available for font loading and styling
- Google Fonts CDN accessible for modern font loading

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
  font-family: 'Inter', 'Helvetica Neue', 'Arial', sans-serif;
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
    fontFamily: 'inter' | 'virgil' | 'cascadia' | 'system'; // NEW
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
    fontFamily: 'inter',
  };
  ```

- [ ] All new diagrams use Inter font by default
- [ ] Existing diagrams update to Inter when font setting changed

### AC6: Font Performance and Fallbacks
- [ ] Optimize font loading for performance:
  - Use font-display: swap for non-blocking loading
  - Load font weights only as needed (400, 500, 600, 700)
  - Implement font loading error handling
  - Fallback to system fonts if custom font fails

- [ ] Test font loading in various network conditions:
  - Slow 3G networks
  - Offline scenarios
  - CDN unavailability
  - Browser compatibility

### AC7: Visual Consistency and Quality
- [ ] Verify font renders correctly across all Excalidraw elements:
  - Text labels in diagrams
  - Arrow labels and annotations
  - Container frames and groups
  - Any custom text elements

- [ ] Test font rendering at different sizes:
  - Small text (12px-14px)
  - Regular text (16px-18px)
  - Large text (24px+)
  - Ensure readability at all sizes

- [ ] Verify font weights render correctly:
  - Regular (400)
  - Medium (500)
  - Semibold (600)
  - Bold (700)

### AC8: Browser Compatibility Testing
- [ ] Test font loading across major browsers:
  - Chrome/Chromium (latest)
  - Firefox (latest)
  - Safari (latest)
  - Edge (Chromium)

- [ ] Test on mobile devices:
  - iOS Safari
  - Android Chrome
  - Samsung Internet

- [ ] Verify fallback behavior:
  - System fonts work if custom font fails
  - No text rendering issues
  - Consistent experience across browsers

### AC9: Integration Requirements
- [ ] Font system integrates with STORY-5.1 style preferences
- [ ] Font selector integrates with existing settings panel
- [ ] Font updates apply to both existing and new diagrams
- [ ] No breaking changes to existing conversion functionality

### AC10: Quality Requirements
- [ ] Font loading is optimized for performance
- [ ] Visual consistency maintained across all elements
- [ ] Comprehensive testing across browsers and devices
- [ ] License compliance documented and verified

---

## Technical Notes

- **Integration Approach**: Extend existing style system from STORY-5.1 with font preferences
- **Existing Pattern Reference**: Follow style preference patterns and settings integration
- **Key Constraints**: Must work within Excalidraw's font system limitations

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC9)
- [ ] Integration requirements verified (AC10)
- [ ] Modern font (Inter) is default for all new diagrams
- [ ] User can select from multiple font options
- [ ] Font loading is optimized and reliable
- [ ] All browsers render fonts consistently

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Canva Sans licensing issues may require fallback to Inter
- **Mitigation**: Research Inter as primary alternative, document licensing clearly
- **Rollback**: Previous font behavior can be restored by changing defaults

### Compatibility Verification:

- [ ] Font loading works across all major browsers
- [ ] Fallback behavior ensures text always renders
- [ ] No breaking changes to existing Excalidraw functionality
- [ ] Settings integration maintains consistency

---

## Validation Checklist

### Scope Validation:

- [ ] All font options load correctly
- [ ] Default font updated to modern choice
- [ ] Performance optimized for font loading
- [ ] Browser compatibility verified

### Clarity Check:

- [ ] Font requirements clearly specified
- [ ] Licensing requirements addressed
- [ ] Integration points with existing system clear
- [ ] Success criteria measurable and testable

---

## Integration Verification

### IV1: Font Loading and Rendering
**Verification Steps**:
- [ ] Load page and verify Inter font loads
- [ ] Check network tab for font requests
- [ ] Inspect CSS font-family values on text elements
- [ ] Verify custom font renders correctly

**Test**: Manual testing with browser DevTools

---

### IV2: Font Selector Functionality
**Verification Steps**:
- [ ] Open settings panel
- [ ] Change font selection
- [ ] Verify existing text updates immediately
- [ ] Generate new diagram
- [ ] Verify new diagram uses selected font

**Test**: UI integration testing

---

### IV3: Performance Impact
**Verification Steps**:
- [ ] Measure font loading time on slow network
- [ ] Test page load with and without font loading
- [ ] Verify font-display: swap works correctly
- [ ] Test memory usage with font loading

**Test**: Performance testing with network simulation

---

### IV4: Cross-Browser Compatibility
**Verification Steps**:
- [ ] Test font rendering in Chrome
- [ ] Test font rendering in Firefox
- [ ] Test font rendering in Safari
- [ ] Test font rendering in Edge
- [ ] Verify consistent appearance across browsers

**Test**: Browser compatibility testing

---

## Technical Implementation

### File Structure
```
playground/utils/
├── stylePreferences.ts        # Extended with font preferences
└── __tests__/
    └── stylePreferences.test.ts

public/
├── fonts/
│   ├── inter-v12-latin-regular.woff2
│   ├── inter-v12-latin-500.woff2
│   ├── inter-v12-latin-600.woff2
│   └── inter-v12-latin-700.woff2
└── index.html               # Updated with font preconnect

src/
├── components/
│   └── SettingsPanel.tsx    # Updated with font selector
└── graphToExcalidraw.ts       # Updated converter

styles/
└── typography.scss           # Font styles and overrides
```

### Dependencies
- Google Fonts CDN or self-hosted font files
- TypeScript 5.2.2 (existing)
- Excalidraw font APIs (existing)
- Existing style preference system (from STORY-5.1)

### Font Loading Implementation

```typescript
// stylePreferences.ts - Extended interface
export interface StylePreferences {
  lineStyle: 'hand-drawn' | 'straight';
  roughness: number;
  strokeSharpness: 'round' | 'sharp';
  fontFamily: 'inter' | 'virgil' | 'cascadia' | 'system';
}

export const DEFAULT_STYLE_PREFERENCES: StylePreferences = {
  lineStyle: 'straight',
  roughness: 0,
  strokeSharpness: 'sharp',
  fontFamily: 'inter',
};

// Font family mapping for Excalidraw
export const FONT_FAMILY_MAP = {
  'virgil': 1,      // Hand-drawn (Excalidraw default)
  'helvetica': 2,   // System sans-serif
  'cascadia': 3,    // Monospace
  'inter': 2,       // Map to Helvetica slot
  'system': 2,
};

export function mapFontFamily(fontChoice: string): number {
  return FONT_FAMILY_MAP[fontChoice] || 2;
}

// Font loader utility
export class FontLoader {
  private static instance: FontLoader;
  private loadedFonts = new Set<string>();

  static getInstance(): FontLoader {
    if (!FontLoader.instance) {
      FontLoader.instance = new FontLoader();
    }
    return FontLoader.instance;
  }

  async loadGoogleFont(fontFamily: string): Promise<void> {
    if (this.loadedFonts.has(fontFamily)) {
      return;
    }

    try {
      // Load Google Font
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${fontFamily}:wght@400;500;600;700&display=swap`;
      link.crossOrigin = 'anonymous';

      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = reject;
        document.head.appendChild(link);
      });

      this.loadedFonts.add(fontFamily);
      console.log(`✓ Loaded font: ${fontFamily}`);
    } catch (error) {
      console.error(`Failed to load font ${fontFamily}:`, error);
      throw error;
    }
  }

  isFontLoaded(fontFamily: string): boolean {
    return this.loadedFonts.has(fontFamily);
  }
}
```

### CSS Font Styles

```scss
// typography.scss
// Font preconnect for performance
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// Custom font definitions
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: local('Inter Regular'), local('Inter-Regular'),
    url('/fonts/inter-v12-latin-regular.woff2') format('woff2');
}

@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: local('Inter Medium'), local('Inter-Medium'),
    url('/fonts/inter-v12-latin-500.woff2') format('woff2');
}

@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: local('Inter Semibold'), local('Inter-SemiBold'),
    url('/fonts/inter-v12-latin-600.woff2') format('woff2');
}

@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: local('Inter Bold'), local('Inter-Bold'),
    url('/fonts/inter-v12-latin-700.woff2') format('woff2');
}

// Excalidraw font overrides
.excalidraw-canvas {
  &[data-font-family="2"] {
    font-family: 'Inter', 'Helvetica Neue', 'Arial', sans-serif !important;
    // Ensure text remains readable
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  &[data-font-family="1"] {
    // Virgil (hand-drawn) remains unchanged
    font-family: 'Virgil', 'Segoe UI', sans-serif !important;
  }

  &[data-font-family="3"] {
    // Cascadia (monospace)
    font-family: 'Cascadia Code', 'Cascadia Mono', 'Segoe UI Mono', monospace !important;
  }
}

// Fallback for when custom fonts fail to load
@supports not (font-variation-settings: normal) {
  .excalidraw-canvas[data-font-family="2"] {
    font-family: 'Helvetica Neue', 'Arial', sans-serif !important;
  }
}
```

---

## Test Cases

### Test Case 1: Font Loading and Rendering
**Environment**: Browser testing with DevTools

**Steps**:
1. Load page with default font settings
2. Check Network tab for font requests
3. Inspect text elements for correct font-family
4. Verify Inter font renders correctly
5. Test font weights (400, 500, 600, 700)

**Expected Output**:
- Google Fonts CDN request made successfully
- Text elements render with Inter font
- Font weights render correctly
- No FOIT (Flash of Invisible Text)

---

### Test Case 2: Font Selector Functionality
**Environment**: Settings panel testing

**Steps**:
1. Open settings panel
2. Navigate to Appearance section
3. Change font from "Inter" to "Virgil"
4. Verify existing text updates immediately
5. Generate new diagram
6. Verify new diagram uses selected font

**Expected Output**:
- Font selector shows all available options
- Text updates immediately when changed
- New diagrams use selected font
- Font preference persists correctly

---

### Test Case 3: Performance Testing
**Environment**: Network simulation

**Steps**:
1. Simulate slow 3G network
2. Measure font loading time
3. Test page load with and without font loading
4. Verify font-display: swap behavior
5. Test fallback to system fonts

**Expected Output**:
- Font loads efficiently on slow networks
- Page remains usable during font loading
- System fonts work as fallback
- Performance impact is minimal

---

### Test Case 4: Browser Compatibility
**Environment**: Multi-browser testing

**Steps**:
1. Test font rendering in Chrome
2. Test font rendering in Firefox
3. Test font rendering in Safari
4. Test font rendering in Edge
5. Compare visual appearance across browsers

**Expected Output**:
- Font renders consistently across all browsers
- Visual appearance matches expectations
- No rendering issues or inconsistencies
- Fallback behavior works if needed

---

### Test Case 5: Accessibility Testing
**Environment**: Accessibility testing tools

**Steps**:
1. Test font rendering with high contrast mode
2. Test font sizing at different levels
3. Verify text remains readable
4. Test with screen readers
5. Validate accessibility guidelines compliance

**Expected Output**:
- Fonts remain readable in high contrast mode
- Text sizing scales appropriately
- Screen readers announce text correctly
- Accessibility guidelines are met

---

## Dependencies

**Blocked By**: STORY-5.1 (Style Preferences System)

**Blocks**:
- STORY-5.3 (Style Preferences UI) - builds on font functionality

**External Dependencies**:
- Google Fonts CDN (preferred) or self-hosted font files
- Inter font files (if self-hosting)
- Excalidraw font APIs (existing)

---

## Reference Documentation

- **PRD**: docs/prd.md (Font and typography requirements)
- **Architecture Doc**: docs/architecture.md (Styling system)
- **Epic**: docs/epics/epic-5-visual-style.md
- **Inter Font**: https://rsms.me/inter/
- **Google Fonts**: https://fonts.google.com/
- **CSS Font Loading**: https://web.dev/font-display/

---

## Notes for Developers

### 1. Font Licensing Considerations
- Ensure all fonts have appropriate licenses for commercial use
- Document license compliance clearly in repository
- Prefer open-source fonts with permissive licenses
- Have fallback options ready if primary font unavailable

### 2. Performance Optimization
- Use font-display: swap for non-blocking loading
- Load only necessary font weights
- Preconnect to font domains for faster loading
- Monitor font loading performance impact

### 3. Browser Compatibility
- Test across all major browsers and versions
- Provide robust fallback mechanisms
- Consider mobile browser limitations
- Monitor web standards compliance

### 4. User Experience Design
- Make font selection easily accessible
- Provide real-time preview of font changes
- Ensure smooth transitions between fonts
- Consider font loading states in UI

### 5. Future Extensibility
- Design font system to support additional fonts
- Consider adding more granular font controls
- Plan for potential font loading strategies
- Maintain flexibility for future typography enhancements

---

## Story Points Breakdown

- **Font Loading Implementation**: 1.5 points
- **Excalidraw Integration**: 1 point
- **Settings Panel Integration**: 1 point
- **Performance Optimization**: 0.5 points
- **Testing and Compatibility**: 0.5 points
- **Documentation and Licensing**: 0.5 points
- **Integration Verification**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story implements a comprehensive font integration system that:

1. **Modern Typography**: Inter font provides clean, contemporary appearance
2. **Performance Optimized**: Efficient loading with minimal performance impact
3. **User Choice**: Multiple font options with real-time updates
4. **Accessibility**: Fallback mechanisms ensure text always renders
5. **Future-Ready**: Extensible system for additional font options

The font integration will significantly enhance the visual quality of generated diagrams, making them more professional and readable for modern audiences.