# STORY-5.3: Style Preferences UI and Defaults - Detailed Story Card

**Epic**: Epic 5 - Visual Style Modernization
**Story ID**: STORY-5.3
**Priority**: Medium
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 1
**Type**: Brownfield Enhancement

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

## Story Context

### Existing System Integration:

- **Integrates with**: Style preferences from STORY-5.1 and font system from STORY-5.2
- **Technology**: React components, localStorage, existing settings panel infrastructure
- **Follows pattern**: Settings UI patterns from existing application
- **Touch points**:
  - `playground/utils/stylePreferences.ts` (from STORY-5.1)
  - Font loading system from STORY-5.2
  - Existing settings panel or modal infrastructure
  - Excalidraw real-time rendering system
  - Current localStorage integration

### Current System Context:

- Style preference system established in STORY-5.1 provides foundation
- Font system from STORY-5.2 provides typography options
- Settings infrastructure exists from previous features
- Excalidraw supports real-time element updates
- localStorage integration available for persistent settings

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

### AC10: Integration Requirements
- [ ] Settings UI integrates with STORY-5.1 style preference system
- [ ] Font integration uses STORY-5.2 font loading system
- [ ] Real-time updates work with Excalidraw rendering
- [ ] No breaking changes to existing settings functionality

### AC11: Quality Requirements
- [ ] Settings UI follows established design patterns
- [ ] All controls are fully accessible
- [ ] Real-time updates are smooth and performant
- [ ] Comprehensive testing covers all scenarios

---

## Technical Notes

- **Integration Approach**: Build comprehensive settings UI on top of existing style system
- **Existing Pattern Reference**: Follow existing settings patterns and UI components
- **Key Constraints**: Must provide real-time updates without performance degradation

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC9)
- [ ] Integration requirements verified (AC10)
- [ ] Quality requirements met (AC11)
- [ ] Appearance section provides clear access to all style preferences
- [ ] Live preview works smoothly for all settings
- [ ] Settings persist correctly across sessions
- [ ] Accessibility compliance verified

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Real-time updates could cause performance issues
- **Mitigation**: Efficient update mechanisms and performance monitoring
- **Rollback**: Previous settings behavior can be restored by changing defaults

### Compatibility Verification:

- [ ] Settings UI integrates with existing settings infrastructure
- [ ] Real-time updates work with existing Excalidraw rendering
- [ ] Settings persistence remains compatible
- [ ] Accessibility features follow established patterns

---

## Validation Checklist

### Scope Validation:

- [ ] All style preferences have UI controls
- [ ] Live preview works for all settings
- [ ] Settings persistence is reliable
- [ ] Responsive design works across devices

### Clarity Check:

- [ ] Settings requirements clearly specified
- [ ] UI/UX design well-defined
- [ ] Integration points with existing system clear
- [ ] Success criteria measurable and testable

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
- [ ] Navigate entire settings panel with keyboard
- [ ] Test screen reader announces all controls and values
- [ ] Verify ARIA labels and roles are correct
- [ ] Test focus management in settings modal
- [ ] Validate keyboard navigation efficiency

**Test**: Accessibility testing with screen readers and keyboard

---

### IV4: Performance Impact Assessment
**Verification Steps**:
- [ ] Measure performance of real-time updates
- [ ] Test with large, complex diagrams
- [ ] Verify memory usage during settings changes
- [ ] Test rapid setting changes
- [ ] Monitor for performance regressions

**Test**: Performance benchmarks with style updates

---

## Technical Implementation

### File Structure
```
playground/components/
├── SettingsPanel.tsx            # Main settings panel
├── AppearanceSettings.tsx        # Appearance settings section
└── styles/
    └── SettingsPanel.scss

playground/utils/
├── stylePreferences.ts            # Extended from STORY-5.1
├── settingsStorage.ts            # Settings persistence utility
└── __tests__/
    └── settingsStorage.test.ts
```

### Component Architecture

```typescript
// AppearanceSettings.tsx
import { useState, useEffect } from 'react';
import { StyleManager } from '../../utils/stylePreferences';
import type { StylePreferences } from '../../utils/stylePreferences';

export const AppearanceSettings: React.FC = () => {
  const [preferences, setPreferences] = useState<StylePreferences>();
  const [isResetting, setIsResetting] = useState(false);

  const styleManager = StyleManager.getInstance();

  useEffect(() => {
    setPreferences(styleManager.getPreferences());
  }, []);

  const handleSettingChange = (key: keyof StylePreferences, value: any) => {
    const updatedPreferences = { ...preferences, [key]: value };
    setPreferences(updatedPreferences);
    styleManager.updatePreferences({ [key]: value });
  };

  const handleReset = () => {
    if (!confirm('Reset all appearance settings to defaults?')) {
      return;
    }

    setIsResetting(true);

    const defaults = {
      lineStyle: 'straight',
      roughness: 0,
      strokeSharpness: 'sharp',
      fontFamily: 'inter',
      fontSize: 16,
    };

    setPreferences(defaults);
    styleManager.updatePreferences(defaults);

    setTimeout(() => setIsResetting(false), 100);
  };

  const getFontPreviewStyle = () => {
    switch (preferences.fontFamily) {
      case 'inter':
        return {
          fontFamily: "'Inter', 'Helvetica Neue', 'Arial', sans-serif",
        };
      case 'virgil':
        return {
          fontFamily: "'Virgil', 'Segoe UI', sans-serif",
        };
      case 'cascadia':
        return {
          fontFamily: "'Cascadia Code', 'Cascadia Mono', monospace",
        };
      default:
        return {
          fontFamily: "'Helvetica Neue', 'Arial', sans-serif",
        };
    }
  };

  const getFontSizeStyle = () => {
    return {
      fontSize: `${preferences.fontSize}px`,
    };
  };

  return (
    <div className="appearance-settings">
      <h3>Appearance</h3>

      <div className="setting-group">
        <label className="setting-label">Line Style</label>
        <select
          value={preferences.lineStyle}
          onChange={(e) => handleSettingChange('lineStyle', e.target.value)}
          className="setting-control"
          aria-label="Line style"
        >
          <option value="straight">Straight</option>
          <option value="hand-drawn">Hand-drawn</option>
        </select>
        <p className="setting-description">
          Choose between clean straight lines (professional) or hand-drawn sketchy style (casual).
        </p>
      </div>

      <div className="setting-group">
        <label className="setting-label">Font</label>
        <select
          value={preferences.fontFamily}
          onChange={(e) => handleSettingChange('fontFamily', e.target.value)}
          className="setting-control"
          aria-label="Font selection"
        >
          <option value="inter">Inter (Recommended)</option>
          <option value="virgil">Virgil (Hand-drawn)</option>
          <option value="cascadia">Cascadia (Monospace)</option>
          <option value="system">System (Helvetica/Arial)</option>
        </select>
        <div
          className="font-preview"
          style={getFontPreviewStyle()}
          aria-label={`Font preview: ${preferences.fontFamily}`}
        >
          The quick brown fox jumps over the lazy dog
        </div>
        <p className="setting-description">
          Choose a font for diagram text. Inter provides a modern, professional look.
        </p>
      </div>

      <div className="setting-group">
        <label className="setting-label">Font Size</label>
        <select
          value={preferences.fontSize}
          onChange={(e) => handleSettingChange('fontSize', parseInt(e.target.value))}
          className="setting-control"
          aria-label="Font size"
        >
          <option value={12}>Small (12px)</option>
          <option value={16}>Medium (16px)</option>
          <option value={20}>Large (20px)</option>
          <option value={24}>Extra Large (24px)</option>
        </select>
        <div
          className="font-size-preview"
          style={getFontSizeStyle()}
          aria-label={`Font size preview: ${preferences.fontSize}px`}
        >
          <span style={{ ...getFontPreviewStyle(), ...getFontSizeStyle() }}>
            Sample Text
          </span>
        </div>
        <p className="setting-description">
          Adjust text size for better readability.
        </p>
      </div>

      <div className="setting-actions">
        <button
          onClick={handleReset}
          disabled={isResetting}
          className="reset-button"
          aria-label="Reset all appearance settings to defaults"
        >
          {isResetting ? 'Resetting...' : 'Reset to Defaults'}
        </button>
      </div>
    </div>
  );
};
```

### Settings Storage Implementation

```typescript
// settingsStorage.ts
export class SettingsStorage {
  private static SETTINGS_KEY = 'mermaid-to-excalidraw-style';

  static saveSettings(settings: Partial<StylePreferences>): void {
    try {
      const existing = this.loadSettings();
      const merged = { ...existing, ...settings };
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(merged));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  static loadSettings(): Partial<StylePreferences> {
    try {
      const stored = localStorage.getItem(this.SETTINGS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to load settings:', error);
      return {};
    }
  }

  static clearSettings(): void {
    try {
      localStorage.removeItem(this.SETTINGS_KEY);
    } catch (error) {
      console.error('Failed to clear settings:', error);
    }
  }

  static isStorageAvailable(): boolean {
    try {
      const test = '__test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}
```

---

## Test Cases

### Test Case 1: Settings UI Functionality
**Environment**: Component testing with React Testing Library

**Steps**:
1. Render AppearanceSettings component
2. Test line style dropdown functionality
3. Test font dropdown functionality
4. Test font size dropdown functionality
5. Test reset to defaults button

**Expected Output**:
- All dropdowns render correctly
- Value changes trigger appropriate callbacks
- Reset button confirms before resetting
- Component handles all user interactions correctly

---

### Test Case 2: Real-Time Updates
**Environment**: Integration testing with Excalidraw

**Steps**:
1. Load a diagram with some text elements
2. Change line style from "Straight" to "Hand-drawn"
3. Verify diagram updates immediately
4. Change font from "Inter" to "Virgil"
5. Verify text updates immediately
6. Change font size and verify text size updates

**Expected Output**:
- Diagram elements update immediately when settings change
- Line style changes affect strokes and roughness
- Font changes affect text rendering
- Font size changes affect text dimensions
- All updates are smooth without jarring behavior

---

### Test Case 3: Settings Persistence
**Environment**: Browser localStorage testing

**Steps**:
1. Change all settings to non-default values
2. Close settings panel
3. Refresh page
4. Reopen settings panel
5. Verify all settings match previous values
6. Test settings on browser restart

**Expected Output**:
- All settings persist across page refresh
- Settings remain after browser restart
- Default values preserved if no changes made
- Settings load correctly on page initialization

---

### Test Case 4: Accessibility Testing
**Environment**: Screen reader and keyboard testing

**Steps**:
1. Navigate settings panel using only keyboard
2. Test each dropdown with Tab, Arrow keys, Enter
3. Test reset button accessibility
4. Test with screen reader
5. Verify ARIA labels and announcements

**Expected Output**:
- Full keyboard navigation works
- Screen reader announces all controls and values
- ARIA attributes are correct
- Focus management works properly
- No accessibility barriers present

---

### Test Case 5: Responsive Design
**Environment**: Multi-device testing

**Steps**:
1. Test settings panel on desktop (1920px+)
2. Test settings panel on tablet (768px-1919px)
3. Test settings panel on mobile (<768px)
4. Test font preview on narrow screens
5. Verify all controls remain usable

**Expected Output**:
- Desktop shows sidebar layout
- Tablet shows modal layout
- Mobile shows full-screen layout
- Font preview adapts to narrow screens
- All controls remain accessible

---

## Dependencies

**Blocked By**: STORY-5.1 (Style Preferences), STORY-5.2 (Font Integration)

**Blocks**:
- None (completes Epic 5)

**External Dependencies**:
- React 18.2.0 (existing)
- Excalidraw rendering system (existing)
- localStorage API (existing)
- Existing settings panel infrastructure

---

## Reference Documentation

- **PRD**: docs/prd.md (UI customization requirements)
- **Architecture Doc**: docs/architecture.md (Settings system)
- **Epic**: docs/epics/epic-5-visual-style.md
- **Style Preferences**: STORY-5.1 implementation
- **Font System**: STORY-5.2 implementation

---

## Notes for Developers

### 1. UI Design Principles
- Use consistent spacing and alignment
- Provide clear labels and descriptions
- Group related settings logically
- Use appropriate control types for each setting

### 2. Real-time Update Strategy
- Implement efficient update mechanisms
- Avoid unnecessary re-renders
- Batch multiple updates when possible
- Monitor performance impact

### 3. Accessibility Implementation
- Follow WCAG 2.1 Level AA guidelines
- Use semantic HTML elements
- Provide clear ARIA labels and descriptions
- Ensure keyboard navigation works for all controls

### 4. Settings Storage Best Practices
- Use localStorage for client-side persistence
- Implement error handling for storage failures
- Provide graceful fallbacks when storage unavailable
- Validate settings before saving

### 5. Future Extensibility
- Design UI to accommodate additional settings
- Use consistent patterns for new settings
- Consider adding advanced style options
- Plan for visual theme support

---

## Story Points Breakdown

- **Settings UI Components**: 1 point
- **Real-time Updates Integration**: 0.5 points
- **Settings Persistence**: 0.5 points
- **Responsive Design**: 0.5 points
- **Accessibility Implementation**: 0.5 points
- **Testing and Validation**: 0.5 points
- **Total**: 3 points

---

## Implementation Notes

This story creates a comprehensive style preferences UI that:

1. **User Control**: Provides intuitive access to all visual customization options
2. **Real-Time Feedback**: Live preview eliminates guesswork and frustration
3. **Professional Interface**: Polished settings UI signals product quality
4. **Accessibility**: Fully accessible design following established patterns
5. **Extensibility**: Built to accommodate future style customization options

The style preferences UI will significantly enhance the user experience by making diagram customization intuitive and immediate, empowering users to create diagrams that match their specific needs and preferences.