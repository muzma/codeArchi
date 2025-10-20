# STORY-3.5: AI Settings and Credential Management - Detailed Story Card

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.5
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** playground user managing multiple AI providers,
**I want** a centralized settings panel for AI configuration,
**so that** I can manage API keys, preferences, and usage across all providers.

---

## Business Value

- **User Convenience**: One place to manage all AI settings
- **Transparency**: Clear visibility into API usage and costs
- **Security**: Centralized key management with clear security warnings
- **Debugging**: Test connection feature helps troubleshoot issues

---

## Story Context

### Existing System Integration:

- **Integrates with**: AI providers from STORY-3.1-3.3 and AI dialog from STORY-3.4
- **Technology**: React 18.2.0, TypeScript, localStorage, Zustand state management
- **Follows pattern**: Existing settings panel structure and UI patterns
- **Touch points**:
  - `playground/components/Settings/` directory structure
  - Existing settings UI patterns and styling
  - State management from STORY-2.4
  - AI provider factory from STORY-3.1
  - AI dialog configuration from STORY-3.4

### Current System Context:

- Settings infrastructure is established in the application
- State management patterns are in place from STORY-2.4
- AI providers are implemented and available from STORY-3.1-3.3
- AI dialog from STORY-3.4 will consume these settings
- Existing localStorage patterns for persistence are available

---

## Acceptance Criteria

### AC1: AI Settings Panel Component
- [ ] Create `playground/components/Settings/AISettingsPanel.tsx` component
- [ ] Panel accessible from playground settings (gear icon)
- [ ] Panel has tabs for each provider: OpenAI, Claude, Deepseek, GLM, General
- [ ] General tab includes:
  - Default provider dropdown
  - Default diagram type
  - Timeout setting (seconds)
  - "Clear All Credentials" button
- [ ] Panel uses existing playground settings UI patterns

### AC2: Per-Provider Configuration
- [ ] Each provider tab displays:
  - **API Key Input**:
    - Masked by default (show as `••••••••`)
    - "Show/Hide" toggle button
    - "Save for Session" checkbox
    - "Test Connection" button
    - Security warning: "API keys are stored locally in your browser. Never share your keys."
  - **Model Selection**:
    - Dropdown with available models
    - Model info (max tokens, cost per 1K tokens)
    - "Use as default" checkbox
  - **Advanced Settings** (collapsible):
    - Temperature slider (0.0-1.0, step 0.1)
    - Max tokens input
    - Custom endpoint URL (for enterprise/custom deployments)
  - **Usage Statistics**:
    - Requests this session (counter)
    - Estimated tokens used this session
    - Estimated cost this session (if pricing available)
    - "Reset Stats" button
- [ ] Settings auto-save on change (debounced 500ms)

### AC3: Test Connection Feature
- [ ] Click "Test Connection" validates API key
- [ ] Shows loading state during test
- [ ] Success state:
  - Green checkmark icon
  - Message: "✓ Connected successfully to [Provider]"
  - Shows account info if available (e.g., rate limits, tier)
- [ ] Failure state:
  - Red X icon
  - Error message from provider
  - Actionable help (link to provider's API key page)
- [ ] Test completes in < 5s (timeout)

### AC4: Settings Persistence with localStorage
- [ ] All settings stored in `localStorage` with keys:
  - `ai_settings_[provider]` (JSON object per provider)
  - `ai_default_provider`
  - `ai_default_diagram_type`
  - `ai_timeout`
- [ ] Settings persist across browser sessions
- [ ] Graceful fallback if localStorage unavailable:
  - Show warning: "Settings cannot be saved (browser storage disabled)"
  - Use in-memory state (session-only)
- [ ] localStorage quota respected (< 500KB total)

### AC5: Export/Import Settings
- [ ] "Export Settings" button in General tab:
  - Generates JSON file with all settings
  - Excludes API keys for security (warning shown)
  - Filename: `ai-settings-export-[date].json`
- [ ] "Import Settings" button:
  - Accepts JSON file
  - Validates structure before importing
  - Shows preview of settings to import
  - Confirmation dialog: "This will overwrite your current settings. Continue?"
  - Imports successfully → toast: "Settings imported"
- [ ] Export/import includes:
  - Default provider
  - Model preferences per provider
  - Advanced settings (temperature, max tokens)
  - Custom endpoints
  - Excludes: API keys, usage stats

### AC6: Security Warnings and Best Practices
- [ ] Prominent warning banner at top of AI Settings:
  - "⚠️ Security Notice: API keys are stored in your browser's local storage. Only use this feature on trusted devices."
  - Link to "API Key Best Practices" doc
- [ ] "Clear All Credentials" button:
  - Confirmation dialog: "This will delete all saved API keys. Continue?"
  - Clears all API keys from sessionStorage and localStorage
  - Toast: "All credentials cleared"
  - Does not clear other settings
- [ ] Help text on "Save for Session" checkbox:
  - "Session-only: Cleared when you close this browser tab"
  - "Saved: Persists across browser sessions (less secure)"

### AC7: Usage Statistics Tracking
- [ ] Track per-provider usage during session:
  - Request count (increment on each `generateDiagram()` call)
  - Total tokens used (sum of `tokensUsed` from responses)
  - Estimated cost (tokens × model cost per 1K)
- [ ] Usage stats displayed in provider tab:
  - "Requests this session: 5"
  - "Tokens used: 1,234"
  - "Estimated cost: $0.03"
- [ ] "Reset Stats" button clears session stats (not stored in localStorage)
- [ ] Stats persist during page navigation (within session)
- [ ] Stats cleared on page refresh

### AC8: Integration Requirements
- [ ] Settings panel integrates with existing playground settings system
- [ ] AI dialog from STORY-3.4 reads default settings from this panel
- [ ] Test connection uses AI providers from STORY-3.1-3.3
- [ ] State management integrates with STORY-2.4 patterns
- [ ] Existing settings functionality continues to work unchanged

### AC9: Quality Requirements
- [ ] Components follow existing React/TypeScript patterns
- [ ] Security best practices are followed for API key storage
- [ ] Error handling is comprehensive and user-friendly
- [ ] Performance meets requirements (fast loading/saving)
- [ ] Accessibility features are maintained

---

## Technical Notes

- **Integration Approach**: Extend existing settings system with AI-specific configuration
- **Existing Pattern Reference**: Follow settings panel patterns from existing application settings
- **Key Constraints**: Must handle sensitive API keys securely while maintaining usability

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC7)
- [ ] Integration requirements verified (AC8)
- [ ] Quality requirements met (AC9)
- [ ] Settings panel is accessible from playground settings
- [ ] All AI providers can be configured and tested
- [ ] Security warnings and best practices are implemented
- [ ] Export/import functionality works correctly
- [ ] Usage tracking is accurate and useful

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: API key storage could expose sensitive information
- **Mitigation**: Local storage only, clear security warnings, session-only options
- **Rollback**: Remove AI settings panel, AI dialog falls back to inline configuration

### Compatibility Verification:

- [ ] No breaking changes to existing settings functionality
- [ ] Existing settings patterns and styling are preserved
- [ ] State management integration is seamless
- [ ] localStorage usage respects existing quotas and patterns

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in development session (~3-4 hours)
- [ ] Integration approach builds on existing settings infrastructure
- [ ] All dependencies are available (React, localStorage, AI providers)
- [ ] Security requirements are clear and achievable

### Clarity Check:

- [ ] Settings requirements are clearly specified
- [ ] Security handling is well-defined
- [ ] Integration points with existing system are clear
- [ ] Success criteria are measurable and testable

---

---

## Integration Verification

### IV1: Settings Integration with AI Dialog
**Verification Steps**:
- [ ] Configure default provider in AI Settings
- [ ] Set default model and API key
- [ ] Open AI Dialog (STORY-3.4)
- [ ] Verify settings pre-populate correctly
- [ ] Test provider switching updates settings

**Test**: Integration test between STORY-3.5 and STORY-3.4

---

### IV2: Test Connection Integration
**Verification Steps**:
- [ ] Test connection for all 4 providers (OpenAI, Claude, Deepseek, GLM)
- [ ] Verify connection uses STORY-3.1-3.3 provider implementations
- [ ] Test error handling displays correct messages
- [ ] Validate connection status persists in settings
- [ ] Test failed connections show actionable help

**Test**: Integration tests with all AI providers

---

### IV3: Settings Persistence Integration
**Verification Steps**:
- [ ] Save settings to localStorage
- [ ] Refresh page and verify settings persist
- [ ] Test export/import functionality
- [ ] Validate settings apply to AI dialog immediately
- [ ] Test settings don't conflict with STORY-2.4 state management

**Test**: Settings persistence and synchronization test

---

### IV4: Usage Statistics Integration
**Verification Steps**:
- [ ] Generate diagrams with AI dialog
- [ ] Verify usage stats update in settings panel
- [ ] Test stats reset functionality
- [ ] Validate cost calculations are accurate
- [ ] Test stats persist across sessions

**Test**: Usage tracking integration with AI dialog

---

## Technical Implementation

### File Structure
```
playground/components/Settings/
├── AISettingsPanel.tsx           # Main settings panel
├── AIProviderTab.tsx             # Per-provider settings tab
├── AIUsageStats.tsx              # Usage statistics display
├── AITestConnection.tsx          # Test connection button & logic
├── AIExportImport.tsx            # Export/import functionality
├── AISecurityWarning.tsx         # Security notices component
└── styles/
    ├── AISettingsPanel.scss
    └── AIProviderTab.scss
```

### Dependencies
- React 18.2.0 (existing)
- STORY-3.1-3.3 AI providers - for testing and validation
- STORY-3.4 AI Dialog - for settings integration
- STORY-2.4 State management - for persistence patterns
- Native localStorage API - for settings storage

### Component Architecture

```typescript
// AISettingsPanel.tsx
import { useState, useEffect } from 'react';
import type { AIProviderType } from '../../services/ai/types';
import { createProvider } from '../../services/ai/providerFactory';
import { AIProviderTab } from './AIProviderTab';
import { AIUsageStats } from './AIUsageStats';
import { AIExportImport } from './AIExportImport';
import { AISecurityWarning } from './AISecurityWarning';

export const AISettingsPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AIProviderType | 'general'>('general');
  const [settings, setSettings] = useState({});
  const [defaultProvider, setDefaultProvider] = useState<AIProviderType>('openai');

  // Settings management implementation
  // localStorage integration
  // Provider testing functionality
  // Export/import logic

  return (
    <div className="ai-settings-panel">
      <AISecurityWarning />
      {/* Tab navigation and content */}
    </div>
  );
};
```

---

## Test Cases

### Test Case 1: Settings Persistence and Loading
**Environment**: Browser localStorage testing

**Steps**:
1. Configure settings for all 4 providers
2. Set general preferences (default provider, timeout)
3. Refresh browser page
4. Verify all settings are preserved
5. Test settings auto-save on change

**Expected Output**:
- All settings persist across page refresh
- Settings save automatically when changed
- No data loss during browser sessions

---

### Test Case 2: Provider Test Connection
**Environment**: Integration test with real APIs

**Steps**:
1. Enter valid API key for OpenAI
2. Click "Test Connection"
3. Verify success message appears
4. Enter invalid API key for Claude
5. Click "Test Connection"
6. Verify error message appears
7. Repeat for Deepseek and GLM

**Expected Output**:
- Valid keys show success with provider info
- Invalid keys show clear error messages
- Connection tests complete within 5 seconds
- Error messages include actionable help

---

### Test Case 3: Export/Import Functionality
**Environment**: File system testing

**Steps**:
1. Configure comprehensive settings
2. Export settings to JSON file
3. Inspect exported file (verify structure, no API keys)
4. Clear all settings
5. Import previously exported file
6. Verify settings restored correctly

**Expected Output**:
- Export creates valid JSON with all non-sensitive settings
- API keys excluded from export for security
- Import restores all settings correctly
- Invalid import files show clear error messages

---

## Dependencies

**Blocked By**: STORY-3.1, STORY-3.2, STORY-3.3 (AI Providers), STORY-3.4 (AI Dialog)

**Blocks**: None (completes Epic 3)

**External Dependencies**:
- React 18.2.0 (existing)
- Native localStorage API (browser built-in)
- No new npm dependencies

---

## Reference Documentation

- **PRD**: docs/prd.md (AI configuration requirements)
- **Architecture Doc**: docs/architecture.md (Settings system patterns)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **AI Providers**: STORY-3.1-3.3 interfaces and implementations
- **AI Dialog**: STORY-3.4 integration points
- **State Management**: STORY-2.4 persistence patterns

---

## Notes for Developers

### 1. Security Considerations
- Never log API keys or include them in error messages
- Implement proper input validation for all settings
- Use secure storage practices for sensitive data
- Provide clear user education about API key security

### 2. User Experience Design
- Make settings discoverable and intuitive
- Provide clear feedback for all operations
- Use progressive disclosure for advanced settings
- Include helpful tooltips and documentation links

### 3. Integration Best Practices
- Follow existing settings panel patterns
- Use established state management from STORY-2.4
- Implement consistent styling with application theme
- Ensure accessibility compliance from STORY-2.5

---

## Story Points Breakdown

- **Main Settings Panel**: 1 point
- **Provider Configuration Tabs**: 0.5 points
- **Test Connection Feature**: 0.5 points
- **Export/Import Functionality**: 0.5 points
- **Usage Statistics**: 0.5 points
- **Security Features**: 0.5 points
- **Testing & Integration**: 0.5 points
- **Total**: 3 points

---

## Implementation Notes

This story provides the configuration backbone for the AI diagram generation feature by:

1. **Centralized Management**: One place to manage all AI providers and settings
2. **Security Focus**: Clear warnings and options for secure API key handling
3. **User Control**: Test connections, usage tracking, and export/import capabilities
4. **Integration Ready**: Settings feed directly into AI dialog and provider selection
5. **Transparency**: Usage statistics and cost awareness for informed decisions

The implementation leverages existing settings infrastructure while adding comprehensive AI-specific configuration capabilities, making the multi-provider AI system both powerful and user-friendly.

---

## File Structure

```
playground/components/Settings/
├── AISettingsPanel.tsx           # Main settings panel
├── AIProviderTab.tsx             # Per-provider settings tab
├── AIUsageStats.tsx              # Usage statistics display
├── AITestConnection.tsx          # Test connection button & logic
├── AIExportImport.tsx            # Export/import functionality
└── styles/
    └── AISettingsPanel.scss
```

The settings panel completes the AI diagram generation feature by providing users with comprehensive control over their AI provider configuration, security preferences, and usage monitoring - all while maintaining the application's existing design patterns and user experience standards.