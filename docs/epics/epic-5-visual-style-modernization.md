# Epic 5: Visual Style Modernization

<!-- Powered by BMAD™ Core -->

**Epic ID**: EPIC-5
**Status**: Planned
**Priority**: Medium
**Estimated Effort**: 3 Stories, 2 Weeks
**Dependencies**: None (can run in parallel with other epics)
**Target Release**: v2.0.0 Phase 1

---

## Epic Goal

Transform Excalidraw rendering style from hand-drawn to straight lines and update typography to Canva Sans (or similar clean sans-serif), creating a more polished, professional diagram aesthetic while preserving user choice.

---

## Business Value

- **Professional Appearance**: Straight lines create corporate-ready, polished diagrams
- **Modern Typography**: Canva Sans or similar fonts provide contemporary, readable text
- **User Flexibility**: Toggle between styles accommodates different use cases (casual vs. formal)
- **Brand Alignment**: Modern style aligns with professional diagramming tools (Lucidchart, Draw.io)
- **Competitive Advantage**: Differentiate from default Excalidraw hand-drawn aesthetic

---

## Integration Requirements

- Modify Excalidraw element properties: `strokeSharpness: "sharp"`
- Integrate Canva Sans font via Google Fonts or CDN
- Provide style toggle in playground settings (hand-drawn vs. straight)
- Ensure style changes apply to all diagram types (existing + new)
- Maintain backward compatibility: users can opt-in to new style

---

## Technical Approach

### Styling System

**Excalidraw Element Properties**:
```typescript
interface ExcalidrawElement {
  strokeSharpness: 'sharp' | 'architect'; // 'sharp' = straight, 'architect' = hand-drawn
  roughness: number; // 0 = smooth, 1 = very rough
  fontFamily: 1 | 2 | 3; // 1=Virgil, 2=Helvetica, 3=Cascadia (or custom)
}
```

**Style Preference Schema**:
```typescript
interface StylePreferences {
  lineStyle: 'straight' | 'hand-drawn';
  font: 'canva-sans' | 'inter' | 'virgil';
  fontSize: 'small' | 'medium' | 'large';
}
```

**Storage**:
```json
{
  "mermaid-to-excalidraw:style": {
    "lineStyle": "straight",
    "font": "canva-sans",
    "fontSize": "medium"
  }
}
```

### Font Integration Strategy

**Option 1: Google Fonts CDN**
```html
<link href="https://fonts.googleapis.com/css2?family=Canva+Sans:wght@400;600&display=swap" rel="stylesheet">
```

**Option 2: Self-hosted Web Fonts**
```css
@font-face {
  font-family: 'Canva Sans';
  src: url('/fonts/CanvaSans-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
```

**Fallback Stack**:
```css
font-family: 'Canva Sans', 'Inter', 'Helvetica Neue', 'Arial', sans-serif;
```

---

## User Stories

### Story 5.1: Straight Line Rendering Mode

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Create utility function `applyStylePreferences()` in `playground/utils/stylePreferences.ts`:
   - Accepts `ExcalidrawElement[]` and `StylePreferences`
   - Returns modified elements with updated style properties
   - Modifies:
     - `strokeSharpness: "sharp"` (straight lines)
     - `roughness: 0` (disables hand-drawn effect)
2. Apply straight line style to all generated elements by default:
   - Modify `graphToExcalidraw()` converter to check style preferences
   - Apply style before returning elements
3. Add toggle in playground settings:
   - Setting: "Line Style" dropdown
   - Options: "Hand-drawn (Classic)" | "Straight (Modern)"
   - Default: "Straight (Modern)"
   - Tooltip: "Choose between hand-drawn sketch style or clean straight lines"
4. Style preference persists in localStorage:
   - Key: `mermaid-to-excalidraw:style`
   - Loaded on playground initialization
5. Update `graphToExcalidraw()` converter in `src/graphToExcalidraw.ts`:
   - Check style preference from context/config
   - Apply style properties to all element types (rectangles, arrows, text)
6. All diagram types render with consistent style:
   - Flowchart, Sequence, Class (existing)
   - Architecture, GitGraph, ERD, ZenUML, Packet (new)

**Integration Verification**:
- IV1: Existing diagrams created in hand-drawn style are not automatically converted (only new diagrams use new style)
- IV2: Toggling style triggers re-render without data loss (Excalidraw scene remains intact)
- IV3: Excalidraw export (PNG, SVG) respects selected style

**Code Example**:
```typescript
// playground/utils/stylePreferences.ts
export function applyStylePreferences(
  elements: ExcalidrawElement[],
  preferences: StylePreferences
): ExcalidrawElement[] {
  return elements.map(element => ({
    ...element,
    strokeSharpness: preferences.lineStyle === 'straight' ? 'sharp' : 'architect',
    roughness: preferences.lineStyle === 'straight' ? 0 : 1,
  }));
}

// src/graphToExcalidraw.ts
export function graphToExcalidraw(
  parsedData: MermaidGraphData,
  config: ExcalidrawConfig
): { elements: ExcalidrawElement[]; files: BinaryFiles } {
  const elements = convertToElements(parsedData);

  // Apply style preferences if provided
  if (config.stylePreferences) {
    return {
      elements: applyStylePreferences(elements, config.stylePreferences),
      files: {},
    };
  }

  return { elements, files: {} };
}
```

---

### Story 5.2: Canva Sans Font Integration

**Priority**: High
**Effort**: 5 points
**Acceptance Criteria**:
1. Integrate Canva Sans font via Google Fonts or CDN:
   - **License Check**: Verify Canva Sans is available for public use
   - **If available**: Load via Google Fonts CDN
   - **If not available**: Use alternative (Inter, Helvetica Neue)
2. Fallback font stack in CSS:
   ```css
   --font-diagram: 'Canva Sans', 'Inter', 'Helvetica Neue', 'Arial', sans-serif;
   ```
3. Update Excalidraw element `fontFamily` property:
   - Map custom font to Excalidraw's font family system
   - Option 1: Use Excalidraw's fontFamily 2 (Helvetica) as base
   - Option 2: Override Excalidraw's font rendering with CSS
4. Add font selector in playground settings:
   - Setting: "Font" dropdown
   - Options:
     - "Canva Sans (Modern)" - Clean, professional
     - "Inter (Clean)" - Open-source alternative
     - "Virgil (Classic)" - Excalidraw default hand-drawn
   - Default: "Canva Sans (Modern)"
   - Live preview of font change
5. Font preference persists in localStorage:
   - Key: `mermaid-to-excalidraw:style.font`
   - Loaded on playground initialization
6. License compliance check:
   - Document Canva Sans license terms
   - If restricted, default to Inter (SIL Open Font License)
   - Attribution if required
7. Font loads asynchronously without blocking diagram rendering:
   - Use `font-display: swap` for progressive enhancement
   - Show fallback font while custom font loads
   - No layout shift after font loads (size-matched fallback)

**Integration Verification**:
- IV1: Font changes apply to all text elements (node labels, edge labels, standalone text)
- IV2: Font fallback works if CDN is unavailable (offline support, tests with blocked CDN)
- IV3: Text sizing remains consistent across fonts (no layout shifts)

**Font Loading Strategy**:
```typescript
// playground/utils/fontLoader.ts
export async function loadFont(fontName: string): Promise<void> {
  // Check if font already loaded
  if (document.fonts.check(`16px "${fontName}"`)) {
    return;
  }

  // Load from Google Fonts
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@400;600&display=swap`;
  document.head.appendChild(link);

  // Wait for font to load
  await document.fonts.load(`16px "${fontName}"`);
}
```

**Canva Sans Alternatives** (if license unavailable):
1. **Inter** (SIL Open Font License)
   - Clean, modern, highly readable
   - Designed for UI/UX
   - 500+ weights
2. **Helvetica Neue** (pre-installed on most systems)
   - Professional, widely recognized
   - No licensing issues for system font
3. **Roboto** (Apache License 2.0)
   - Google's default font
   - Clean, modern, extensive language support

---

### Story 5.3: Style Preferences UI and Defaults

**Priority**: Medium
**Effort**: 3 points
**Acceptance Criteria**:
1. Create "Appearance" section in playground settings panel:
   - Location: Settings modal → Appearance tab
   - Icon: 🎨 Appearance
2. Settings include:
   - **Line Style**:
     - Dropdown: "Hand-drawn (Classic)" | "Straight (Modern)"
     - Default: "Straight (Modern)"
     - Description: "Choose diagram line rendering style"
   - **Font**:
     - Dropdown: "Canva Sans" | "Inter" | "Virgil"
     - Default: "Canva Sans" (or Inter if Canva Sans unavailable)
     - Description: "Choose diagram text font"
   - **Font Size**:
     - Radio buttons: "Small (16px)" | "Medium (20px)" | "Large (24px)"
     - Default: "Medium (20px)"
     - Description: "Adjust diagram text size"
3. Live preview of style changes before applying:
   - Mini diagram preview showing current settings
   - Updates in real-time as user changes options
4. "Reset to Defaults" button:
   - Resets all appearance settings to defaults
   - Confirmation dialog: "Reset appearance settings to defaults?"
5. Settings changes trigger immediate re-render of current diagram:
   - Preserve diagram data
   - Apply new style properties
   - Update Excalidraw canvas
6. Help tooltips explain each setting:
   - Tooltip appears on hover over ℹ️ icon
   - Clear, concise explanation (1-2 sentences)

**Integration Verification**:
- IV1: Settings panel integrates with existing playground preferences (zoom, grid, theme)
- IV2: Style changes do not affect Excalidraw library state outside playground
- IV3: Settings accessible via keyboard (Tab, Enter, Space navigation)

**UI Mockup**:
```
┌─────────────────────────────────────────────┐
│  Settings                            [X]     │
├─────────────────────────────────────────────┤
│  [General] [Appearance] [AI] [Shortcuts]    │
│                                              │
│  🎨 Appearance                               │
│                                              │
│  Line Style                          ℹ️      │
│  [Straight (Modern)     ▼]                  │
│                                              │
│  Font                                ℹ️      │
│  [Canva Sans            ▼]                  │
│                                              │
│  Font Size                           ℹ️      │
│  ○ Small   ● Medium   ○ Large               │
│                                              │
│  ┌─────────────────────────────────┐        │
│  │ Preview                         │        │
│  │  ┌──────┐                       │        │
│  │  │ Node │──→ Another Node       │        │
│  │  └──────┘                       │        │
│  └─────────────────────────────────┘        │
│                                              │
│  [Reset to Defaults]    [Apply]             │
└─────────────────────────────────────────────┘
```

**Settings Persistence**:
```typescript
// Load settings on playground init
const stylePreferences = loadStylePreferences();
applyStyleToPlayground(stylePreferences);

// Save settings on change
function handleStyleChange(newPreferences: StylePreferences) {
  saveStylePreferences(newPreferences);
  applyStyleToPlayground(newPreferences);
  reRenderDiagram();
}
```

---

## Success Metrics

- **Adoption Rate**: 70%+ of users keep default "Straight (Modern)" style
- **User Satisfaction**: 80%+ of surveyed users prefer straight lines over hand-drawn
- **Performance**: Style changes render within 100ms
- **Font Loading**: < 200ms to load and render custom fonts
- **Backward Compatibility**: 100% of existing diagrams render correctly with style toggle

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Canva Sans font not publicly available | Medium | Default to Inter (open-source), document clearly |
| Font loading delays diagram rendering | Low | Use `font-display: swap`, preload critical fonts |
| Users prefer hand-drawn style | Low | Maintain hand-drawn as option, survey users |
| Style changes break Excalidraw exports | Medium | Test all export formats (PNG, SVG, clipboard) |
| Accessibility issues with font choices | Low | Ensure fonts meet WCAG readability standards |

---

## Dependencies

**Upstream**: None (independent epic)

**Downstream**:
- All other epics benefit from consistent visual style

**External**:
- Google Fonts CDN (or alternative font CDN)
- Canva Sans font license (or fallback to Inter)

---

## Design Specifications

### Line Style Comparison

| Aspect | Hand-drawn (Classic) | Straight (Modern) |
|--------|---------------------|-------------------|
| strokeSharpness | `architect` | `sharp` |
| roughness | `1` | `0` |
| Use Case | Casual, brainstorming, sketches | Professional, documentation, presentations |
| Aesthetic | Friendly, approachable | Clean, polished, corporate |

### Font Specifications

| Font | License | Weights | Use Case |
|------|---------|---------|----------|
| Canva Sans | TBD | 400, 600 | Modern, professional, branded |
| Inter | SIL OFL | 100-900 | Clean, versatile, UI-optimized |
| Virgil | Excalidraw | 400 | Hand-drawn aesthetic (classic) |
| Helvetica Neue | System | 400, 700 | Professional, universally available |

---

## Acceptance Criteria for Epic Completion

- ✅ Straight line rendering mode implemented and set as default
- ✅ Canva Sans font integrated (or Inter if unavailable) with proper fallbacks
- ✅ Appearance settings panel accessible from playground settings
- ✅ Style preferences persist across sessions
- ✅ Live preview of style changes functional
- ✅ All diagram types render correctly with both style options
- ✅ Excalidraw exports (PNG, SVG) respect selected style
- ✅ Font loading does not block diagram rendering

---

## Future Enhancements

**Phase 2 (Future)**:
- Custom color themes (light/dark mode optimized)
- Custom font upload (user-provided fonts)
- Export style presets (save/load style configurations)
- Style marketplace (community-contributed themes)

---

**Epic Owner**: Frontend Team + Design Team
**Stakeholders**: UX Designer, Brand Team, Product Manager
