# STORY-3.4: AI Diagram Dialog and User Experience - Detailed Story Card

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.4
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** playground user,
**I want** an intuitive AI Diagram dialog with preview capability,
**so that** I can generate and refine diagrams using natural language before inserting them.

---

## Business Value

- **User Onboarding**: Simplifies diagram creation for non-technical users
- **Quality Control**: Preview before insertion prevents errors
- **Flexibility**: Edit generated code before committing to canvas
- **User Trust**: Transparent generation process builds confidence

---

## Story Context

### Existing System Integration:

- **Integrates with**: AI Provider implementations from STORY-3.1, 3.2, 3.3
- **Technology**: React 18.2.0, TypeScript, Mermaid.js 10.9.4, Zustand state management
- **Follows pattern**: Existing InsertMenu component structure from STORY-2.1
- **Touch points**:
  - `playground/components/InsertMenu/` directory structure
  - Existing modal/dialog patterns in the application
  - Mermaid.js rendering integration (existing)
  - State management from STORY-2.4 (UI persistence)
  - Existing styling system and SCSS patterns

### Current System Context:

- InsertMenu system is established from STORY-2.1 through 2.5
- Mermaid rendering infrastructure is already integrated
- State management patterns are in place from STORY-2.4
- Existing dialog/modal components provide UI patterns
- AI provider abstraction layer is ready from STORY-3.1-3.3

---

## Acceptance Criteria

### AC1: AIDialogForm Component Implementation
- [ ] Create `playground/components/InsertMenu/AIDialogForm.tsx` modal component
- [ ] Modal structure includes:
  - Header: "Generate Diagram with AI" title + close button
  - Prompt section: Multi-line text area (4-6 rows)
  - Diagram type dropdown: Auto (default), Flowchart, Sequence, ER, Class, Architecture, GitGraph, ZenUML, Packet
  - AI provider dropdown: OpenAI (default), Claude, Deepseek, GLM
  - API key input: Masked text field with show/hide toggle, "Save for session" checkbox
  - Advanced settings (collapsible): Model selection, temperature slider (0-1), max tokens input
  - Action buttons: "Generate" (primary), "Cancel" (secondary)
- [ ] Modal is responsive (desktop 600px width, tablet 90% width)
- [ ] Modal uses existing playground styling patterns

### AC2: Generation Flow with Loading States
- [ ] Click "Generate" triggers diagram generation
- [ ] Loading state shows:
  - Spinner/progress indicator
  - Status text: "Generating with [Provider]..." → "Parsing response..." → "Rendering preview..."
  - Estimated time (5-10 seconds)
  - Cancel button to abort request
- [ ] During generation:
  - Disable prompt editing
  - Disable provider/model changes
  - Show abort button
- [ ] After generation success:
  - Display preview pane with rendered diagram
  - Show generated Mermaid code in editable text area
  - Enable "Insert into Canvas" button
  - Enable "Regenerate" button
- [ ] After generation failure:
  - Display error message in alert box
  - Show actionable remediation (e.g., "Check API key", "Try different model")
  - Enable "Try Again" button
  - Keep prompt and settings unchanged

### AC3: Preview Pane with Live Rendering
- [ ] Preview pane displays generated diagram using Mermaid.js
- [ ] Preview pane includes:
  - Diagram visualization (SVG rendered by Mermaid)
  - Mermaid code editor (syntax-highlighted, editable)
  - Token count and estimated cost display
  - Diagram type badge (detected type)
- [ ] User can edit Mermaid code in preview
- [ ] Preview updates in real-time as code is edited (debounced 500ms)
- [ ] If code has syntax errors, show error message but don't crash
- [ ] Preview pane size: 400px height (desktop), 300px (tablet)

### AC4: Code Editing Before Insertion
- [ ] Generated Mermaid code is fully editable in text area
- [ ] Syntax highlighting for Mermaid code (basic: keywords, strings, comments)
- [ ] Line numbers displayed
- [ ] Undo/Redo support (Ctrl+Z, Ctrl+Y)
- [ ] Validation feedback:
  - Green checkmark if valid Mermaid syntax
  - Red X with error message if invalid
  - Validation runs on edit (debounced 500ms)
- [ ] "Insert into Canvas" button disabled if syntax invalid
- [ ] User can discard changes and regenerate

### AC5: Insertion Confirmation and Conflict Handling
- [ ] If code editor already has content, show confirmation dialog:
  - "Your current diagram will be replaced. Continue?"
  - "Cancel" keeps existing content
  - "Replace" inserts new diagram
- [ ] Successful insertion:
  - Closes AI dialog
  - Shows toast: "Diagram inserted! Converting to Excalidraw..."
  - Triggers conversion workflow (existing `parseMermaid()`)
  - Focuses canvas
- [ ] Insertion error handling:
  - If conversion fails, show error modal
  - Offer to copy Mermaid code to clipboard
  - Keep dialog open for retry

### AC6: Help and Documentation Links
- [ ] "How to write good prompts" help link in header
- [ ] Tooltip on prompt field with examples:
  - "Create a flowchart showing user authentication flow"
  - "Generate an ER diagram for a blog database with posts, users, and comments"
  - "Sequence diagram for API request handling"
- [ ] Link to each AI provider's pricing page
- [ ] Link to Mermaid documentation (opens in new tab)
- [ ] "Example prompts" dropdown with 5-7 template prompts

### AC7: Integration Requirements
- [ ] AI dialog integrates seamlessly with existing InsertMenu from STORY-2.1
- [ ] All AI providers from STORY-3.1-3.3 work identically in the UI
- [ ] State management integrates with STORY-2.4 persistence patterns
- [ ] Existing Mermaid rendering continues to work unchanged
- [ ] Modal/ dialog patterns match existing application design

### AC8: Quality Requirements
- [ ] Components follow existing React/TypeScript patterns
- [ ] Accessibility features from STORY-2.5 are maintained
- [ ] Performance meets requirements (< 10s generation time)
- [ ] Responsive design works on all supported devices
- [ ] Error handling is comprehensive and user-friendly

---

## Technical Notes

- **Integration Approach**: Extend existing InsertMenu system with AI functionality
- **Existing Pattern Reference**: Follow dialog patterns from existing modals, use established state management
- **Key Constraints**: Must maintain existing InsertMenu functionality while adding AI features

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC6)
- [ ] Integration requirements verified (AC7)
- [ ] Quality requirements met (AC8)
- [ ] AI dialog is accessible from InsertMenu
- [ ] All AI providers work consistently in the UI
- [ ] Error handling covers all failure scenarios
- [ ] Performance meets user expectations
- [ ] Documentation and help links are functional

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: AI generation could be slow or fail, affecting user experience
- **Mitigation**: Comprehensive loading states, error handling, and user feedback
- **Rollback**: Remove AI dialog from InsertMenu, existing functionality preserved

### Compatibility Verification:

- [ ] No breaking changes to existing InsertMenu functionality
- [ ] Existing Mermaid rendering and conversion workflows preserved
- [ ] State management patterns remain consistent
- [ ] Modal/dialog patterns follow established design system

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in development session (~4-6 hours)
- [ ] Integration approach builds on existing components and patterns
- [ ] All dependencies are available (React, Mermaid.js, AI providers)
- [ ] UI/UX design follows established application patterns

### Clarity Check:

- [ ] Component requirements are clearly specified
- [ ] Integration points with existing system are well-defined
- [ ] Error handling scenarios are comprehensive
- [ ] Success criteria are measurable and testable

---

## Integration Verification

### IV1: InsertMenu Integration
**Verification Steps**:
- [ ] Click AI Diagram option in STORY-2.1 InsertMenu
- [ ] Verify AIDialogForm opens as modal
- [ ] Test dialog closes and returns focus to InsertMenu
- [ ] Validate keyboard navigation works with InsertMenu patterns
- [ ] Confirm dialog styling matches existing InsertMenu components

**Test**: Manual integration test with STORY-2.1 InsertMenu

---

### IV2: Multi-Provider Integration
**Verification Steps**:
- [ ] Switch between OpenAI, Claude, Deepseek, GLM providers
- [ ] Test each provider generates diagrams correctly
- [ ] Verify provider-specific error handling works
- [ ] Test provider switching during active session
- [ ] Validate all providers use same UI workflow

**Test**: Integration tests with all STORY-3.1-3.3 providers

---

### IV3: Mermaid Rendering Integration
**Verification Steps**:
- [ ] Preview pane renders generated diagrams correctly
- [ ] Test live editing updates preview in real-time
- [ ] Verify syntax errors don't crash preview
- [ ] Test diagram type detection works
- [ ] Validate existing Mermaid integration remains functional

**Test**: Integration test with existing Mermaid.js system

---

### IV4: State Management Integration
**Verification Steps**:
- [ ] Test dialog state persistence during session
- [ ] Verify API keys stored securely (session vs persistent)
- [ ] Test state doesn't conflict with STORY-2.4 state management
- [ ] Validate provider preferences persist correctly
- [ ] Test cleanup when dialog closes

**Test**: State management integration with existing systems

---

## Technical Implementation

### File Structure
```
playground/components/InsertMenu/
├── AIDialogForm.tsx               # Main dialog component
├── AIPromptInput.tsx              # Prompt text area with examples
├── AIProviderSelector.tsx         # Provider/model dropdown
├── AIPreviewPane.tsx              # Preview with live Mermaid rendering
├── AICodeEditor.tsx               # Editable Mermaid code area
├── AILoadingState.tsx             # Loading spinner and progress
├── AIHelpComponents.tsx           # Help links and examples
└── styles/
    ├── AIDialogForm.scss
    ├── AIPreviewPane.scss
    └── AICodeEditor.scss
```

### Dependencies
- React 18.2.0 (existing)
- Mermaid.js 10.9.4 (existing) - for preview rendering
- STORY-3.1-3.3 AI providers - for diagram generation
- STORY-2.1 InsertMenu - for integration
- STORY-2.4 State management - for preferences
- STORY-2.5 Accessibility patterns - for keyboard navigation

### Component Architecture

```typescript
// AIDialogForm.tsx
import { useState, useCallback } from 'react';
import { createProvider } from '../../services/ai/providerFactory';
import type { AIProviderType, GenerationOptions, AIResponse } from '../../services/ai/types';
import { AIPromptInput } from './AIPromptInput';
import { AIProviderSelector } from './AIProviderSelector';
import { AIPreviewPane } from './AIPreviewPane';
import { AILoadingState } from './AILoadingState';

interface AIDialogFormProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (mermaidCode: string) => void;
  hasExistingContent: boolean;
}

export const AIDialogForm: React.FC<AIDialogFormProps> = ({
  isOpen,
  onClose,
  onInsert,
  hasExistingContent
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<AIProviderType>('openai');
  const [apiKey, setApiKey] = useState('');
  const [diagramType, setDiagramType] = useState('auto');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    // AI generation implementation
  }, [prompt, selectedProvider, apiKey, diagramType]);

  const handleInsert = useCallback(() => {
    onInsert(generatedCode);
    onClose();
  }, [generatedCode, onInsert, onClose]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="ai-dialog-form">
        <h2>Generate Diagram with AI</h2>

        {error && <Alert type="error" message={error} />}

        <AIPromptInput
          value={prompt}
          onChange={setPrompt}
          disabled={isGenerating}
        />

        <AIProviderSelector
          selectedProvider={selectedProvider}
          onProviderChange={setSelectedProvider}
          apiKey={apiKey}
          onApiKeyChange={setApiKey}
          diagramType={diagramType}
          onDiagramTypeChange={setDiagramType}
          disabled={isGenerating}
        />

        {isGenerating ? (
          <AILoadingState provider={selectedProvider} />
        ) : generatedCode ? (
          <AIPreviewPane
            mermaidCode={generatedCode}
            onCodeChange={setGeneratedCode}
            onInsert={handleInsert}
          />
        ) : (
          <Button onClick={handleGenerate} disabled={!prompt.trim()}>
            Generate
          </Button>
        )}
      </div>
    </Modal>
  );
};
```

---

## Test Cases

### Test Case 1: Complete Workflow Integration
**Environment**: End-to-end test with real providers

**Steps**:
1. Open InsertMenu (STORY-2.1)
2. Click "AI Diagram" option
3. Enter prompt: "Create a user registration flowchart"
4. Select OpenAI provider, enter API key
5. Click Generate
6. Wait for completion
7. Edit generated code if needed
8. Click Insert into Canvas

**Expected Output**:
- AI dialog opens smoothly
- Diagram generates successfully
- Preview displays correctly
- Code editing works
- Diagram inserts into canvas

---

### Test Case 2: Multi-Provider Switching
**Environment**: Integration test with multiple providers

**Steps**:
1. Open AI dialog
2. Generate diagram with OpenAI
3. Switch to Claude provider
4. Generate different diagram
5. Switch to Deepseek
6. Generate third diagram
7. Compare quality and formats

**Expected Output**:
- Provider switching works seamlessly
- All providers generate valid diagrams
- UI remains consistent across providers
- Quality differences are apparent

---

### Test Case 3: Error Handling and Recovery
**Environment**: Mock API with controlled errors

**Steps**:
1. Test invalid API key error
2. Test rate limit error
3. Test timeout error
4. Test malformed response error
5. Test network connectivity issues

**Expected Output**:
- Clear, actionable error messages displayed
- Recovery options provided (retry, check API key, etc.)
- Dialog remains functional after errors
- User can retry or change settings

---

### Test Case 4: Real-time Code Editing
**Environment**: UI interaction test

**Steps**:
1. Generate diagram successfully
2. Edit Mermaid code in preview pane
3. Verify preview updates in real-time
4. Introduce syntax error
5. Verify error message appears
6. Fix syntax error
7. Verify preview restores

**Expected Output**:
- Live preview updates work smoothly
- Syntax validation provides helpful feedback
- Error handling doesn't crash preview
- User can successfully edit and fix code

---

### Test Case 5: Accessibility and Keyboard Navigation
**Environment**: Accessibility testing with screen reader

**Steps**:
1. Navigate dialog using only keyboard
2. Test Tab order through all form elements
3. Test screen reader announcements
4. Test ARIA labels and roles
5. Test high contrast mode

**Expected Output**:
- Full keyboard navigation works
- Screen reader announces all important changes
- ARIA attributes are correct
- High contrast mode displays properly

---

## Dependencies

**Blocked By**: STORY-3.1, STORY-3.2, STORY-3.3 (AI Providers), STORY-2.1 (InsertMenu)

**Blocks**:
- STORY-3.5 (AI Settings) - provider configuration integration

**External Dependencies**:
- React 18.2.0 (existing)
- Mermaid.js 10.9.4 (existing)
- No new npm dependencies

---

## Reference Documentation

- **PRD**: docs/prd.md (AI diagram generation requirements)
- **Architecture Doc**: docs/architecture.md (UI component patterns)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **InsertMenu**: STORY-2.1 implementation patterns
- **AI Providers**: STORY-3.1-3.3 interfaces and implementations
- **State Management**: STORY-2.4 patterns
- **Accessibility**: STORY-2.5 guidelines

---

## Notes for Developers

### 1. Performance Considerations
- Implement debounced preview updates (500ms delay)
- Use React.memo for expensive preview renders
- Lazy load Mermaid rendering components
- Optimize API request cancellation

### 2. Error Handling Strategy
- Provide specific, actionable error messages
- Include recovery suggestions for each error type
- Maintain dialog state during errors
- Allow retry without losing user input

### 3. User Experience Design
- Show realistic time estimates for generation
- Provide progress feedback during long operations
- Enable easy provider switching without losing work
- Support common workflows with keyboard shortcuts

### 4. Security Considerations
- Never store API keys in localStorage by default
- Provide clear options for session vs persistent storage
- Sanitize error messages to avoid exposing sensitive data
- Implement proper input validation and sanitization

### 5. Integration Best Practices
- Follow existing InsertMenu component patterns
- Use established state management from STORY-2.4
- Implement accessibility patterns from STORY-2.5
- Maintain visual consistency with existing UI

---

## Story Points Breakdown

- **Main Dialog Component**: 1.5 points
- **Preview and Code Editing**: 1.5 points
- **Provider Selection Integration**: 0.5 points
- **Loading States and Error Handling**: 0.5 points
- **Accessibility and Responsive Design**: 0.5 points
- **Testing and Integration**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story creates the user-facing interface for AI diagram generation by:

1. **Seamless Integration**: AI dialog integrates naturally with existing InsertMenu system
2. **Provider Agnostic**: UI works identically with all AI providers from STORY-3.1-3.3
3. **User Control**: Preview and editing capabilities give users full control over generated content
4. **Error Resilience**: Comprehensive error handling and user feedback for all failure scenarios
5. **Performance Awareness**: Loading states and progress indicators keep users informed

The implementation leverages existing infrastructure (InsertMenu, Mermaid rendering, state management) while adding powerful AI capabilities that enhance the user experience without disrupting existing workflows.

---

## File Structure

```
playground/components/InsertMenu/
├── AIDialogForm.tsx               # Main dialog component
├── AIPromptInput.tsx              # Prompt text area with examples
├── AIProviderSelector.tsx         # Provider/model dropdown
├── AIPreviewPane.tsx              # Preview with live Mermaid rendering
├── AICodeEditor.tsx               # Editable Mermaid code area
├── AILoadingState.tsx             # Loading spinner and progress
└── styles/
    └── AIDialogForm.scss
```

The dialog will be the primary user interface for the AI diagram generation feature, making AI capabilities accessible to all users while maintaining the application's existing design patterns and user experience standards.