# STORY-3.4 Developer Setup Guide: AI Diagram Dialog and User Experience

## Overview

This guide provides comprehensive instructions for implementing the AI Diagram dialog and user experience. This creates the user-facing interface for AI diagram generation, building on the AI providers from STORY-3.1-3.3 and integrating with the InsertMenu system from STORY-2.1.

**Prerequisites**:
- STORY-3.1, 3.2, 3.3 (AI Providers) must be completed
- STORY-2.1 (InsertMenu) must be completed

---

## 1. Environment Setup

### 1.1 Project Structure
```bash
# Navigate to InsertMenu directory
cd playground/components/InsertMenu

# Create AI dialog components
touch AIDialogForm.tsx
touch AIPromptInput.tsx
touch AIProviderSelector.tsx
touch AIPreviewPane.tsx
touch AICodeEditor.tsx
touch AILoadingState.tsx
touch AIHelpComponents.tsx

# Create styles directory
mkdir -p styles
touch styles/AIDialogForm.scss
touch styles/AIPreviewPane.scss
touch styles/AICodeEditor.scss
```

### 1.2 Dependencies
No new dependencies required - uses existing:
- React 18.2.0 (existing)
- Mermaid.js 10.9.4 (existing)
- AI providers from STORY-3.1-3.3
- InsertMenu patterns from STORY-2.1
- State management from STORY-2.4

---

## 2. Component Implementation

### 2.1 Main AI Dialog Form
Create `playground/components/InsertMenu/AIDialogForm.tsx`:

```typescript
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { createProvider, getAvailableProviders } from '../../services/ai/providerFactory';
import type { AIProviderType, GenerationOptions, AIResponse } from '../../services/ai/types';
import {
  InvalidCredentialsError,
  RateLimitError,
  ContentPolicyError,
  TimeoutError,
  AIProviderError
} from '../../services/ai/errors';

import { AIPromptInput } from './AIPromptInput';
import { AIProviderSelector } from './AIProviderSelector';
import { AIPreviewPane } from './AIPreviewPane';
import { AILoadingState } from './AILoadingState';
import { AIHelpComponents } from './AIHelpComponents';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

import './styles/AIDialogForm.scss';

export interface AIDialogFormProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (mermaidCode: string) => void;
  hasExistingContent: boolean;
}

interface GenerationState {
  status: 'idle' | 'generating' | 'parsing' | 'rendering' | 'completed' | 'error';
  progress: number;
  message: string;
  error?: string;
}

export const AIDialogForm: React.FC<AIDialogFormProps> = ({
  isOpen,
  onClose,
  onInsert,
  hasExistingContent
}) => {
  // Basic form state
  const [prompt, setPrompt] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<AIProviderType>('openai');
  const [apiKey, setApiKey] = useState('');
  const [saveApiKey, setSaveApiKey] = useState(false);
  const [diagramType, setDiagramType] = useState('auto');
  const [model, setModel] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2000);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Generation state
  const [generationState, setGenerationState] = useState<GenerationState>({
    status: 'idle',
    progress: 0,
    message: ''
  });
  const [generatedCode, setGeneratedCode] = useState('');
  const [apiResponse, setApiResponse] = useState<AIResponse | null>(null);

  // Refs for cancellation
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load saved settings on mount
  useEffect(() => {
    if (isOpen) {
      loadSavedSettings();
    }
  }, [isOpen]);

  const loadSavedSettings = () => {
    // Load from session storage or preferences (STORY-2.4)
    const savedProvider = sessionStorage.getItem('ai-provider');
    const savedApiKey = sessionStorage.getItem('ai-api-key');
    const savedModel = sessionStorage.getItem('ai-model');

    if (savedProvider) setSelectedProvider(savedProvider as AIProviderType);
    if (savedApiKey) setApiKey(savedApiKey);
    if (savedModel) setModel(savedModel);
  };

  const saveSettings = () => {
    if (saveApiKey) {
      sessionStorage.setItem('ai-api-key', apiKey);
    }
    sessionStorage.setItem('ai-provider', selectedProvider);
    sessionStorage.setItem('ai-model', model);
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !apiKey.trim()) {
      setGenerationState({
        status: 'error',
        progress: 0,
        message: 'Please enter a prompt and API key'
      });
      return;
    }

    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setGenerationState({
      status: 'generating',
      progress: 0,
      message: `Generating diagram with ${selectedProvider}...`
    });

    try {
      const provider = createProvider(selectedProvider, {
        apiKey,
        model: model || undefined,
        temperature,
        maxTokens,
        timeout: 30000
      });

      // Validate credentials first
      setGenerationState({
        status: 'generating',
        progress: 25,
        message: 'Validating API credentials...'
      });

      const validation = await provider.validateCredentials(apiKey);
      if (!validation.valid) {
        throw new InvalidCredentialsError(validation.error || 'Invalid API key');
      }

      // Generate diagram
      setGenerationState({
        status: 'generating',
        progress: 50,
        message: 'Generating diagram content...'
      });

      const options: GenerationOptions = {
        diagramType: diagramType === 'auto' ? undefined : diagramType,
        temperature,
        maxTokens
      };

      const response = await provider.generateDiagram(prompt, options);

      setGenerationState({
        status: 'parsing',
        progress: 75,
        message: 'Parsing AI response...'
      });

      setApiResponse(response);
      setGeneratedCode(response.mermaidCode);

      setGenerationState({
        status: 'rendering',
        progress: 90,
        message: 'Rendering preview...'
      });

      // Small delay to show rendering state
      await new Promise(resolve => setTimeout(resolve, 500));

      setGenerationState({
        status: 'completed',
        progress: 100,
        message: `Diagram generated successfully! (${response.tokensUsed} tokens used)`
      });

      saveSettings();

    } catch (error) {
      let errorMessage = 'An unexpected error occurred';

      if (error instanceof InvalidCredentialsError) {
        errorMessage = 'Invalid API key. Please check your credentials.';
      } else if (error instanceof RateLimitError) {
        errorMessage = `Rate limit exceeded. Please try again later. ${error.message}`;
      } else if (error instanceof ContentPolicyError) {
        errorMessage = 'Content policy violation. Please rephrase your request.';
      } else if (error instanceof TimeoutError) {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error instanceof AIProviderError) {
        errorMessage = `AI provider error: ${error.message}`;
      } else if (error.name === 'AbortError') {
        errorMessage = 'Generation was cancelled';
        return;
      }

      setGenerationState({
        status: 'error',
        progress: 0,
        message: '',
        error: errorMessage
      });
    }
  }, [prompt, selectedProvider, apiKey, model, temperature, maxTokens, diagramType, saveApiKey]);

  const handleCancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setGenerationState({
      status: 'idle',
      progress: 0,
      message: ''
    });
  }, []);

  const handleInsert = useCallback(() => {
    if (!generatedCode.trim()) return;

    if (hasExistingContent) {
      if (window.confirm('Your current diagram will be replaced. Continue?')) {
        onInsert(generatedCode);
        onClose();
      }
    } else {
      onInsert(generatedCode);
      onClose();
    }
  }, [generatedCode, hasExistingContent, onInsert, onClose]);

  const handleRegenerate = useCallback(() => {
    setGeneratedCode('');
    setApiResponse(null);
    setGenerationState({
      status: 'idle',
      progress: 0,
      message: ''
    });
  }, []);

  const resetDialog = useCallback(() => {
    setPrompt('');
    setGeneratedCode('');
    setApiResponse(null);
    setGenerationState({
      status: 'idle',
      progress: 0,
      message: ''
    });
    setError(null);
  }, []);

  const handleClose = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    onClose();
  }, [onClose]);

  const isGenerating = generationState.status === 'generating' ||
                     generationState.status === 'parsing' ||
                     generationState.status === 'rendering';

  const canGenerate = prompt.trim() && apiKey.trim() && !isGenerating;
  const canInsert = generatedCode.trim() && generationState.status === 'completed';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="ai-dialog-form"
      size="large"
    >
      <div className="ai-dialog-form__content">
        {/* Header */}
        <div className="ai-dialog-form__header">
          <h2>Generate Diagram with AI</h2>
          <div className="ai-dialog-form__header-actions">
            <AIHelpComponents />
            <button
              className="ai-dialog-form__close"
              onClick={handleClose}
              aria-label="Close dialog"
            >
              ×
            </button>
          </div>
        </div>

        {/* Error Display */}
        {generationState.error && (
          <Alert
            type="error"
            message={generationState.error}
            closable
            onClose={() => setGenerationState(prev => ({ ...prev, error: undefined }))}
          />
        )}

        {/* Main Content */}
        <div className="ai-dialog-form__body">
          {generationState.status === 'idle' || generationState.status === 'error' ? (
            <>
              {/* Prompt Input */}
              <AIPromptInput
                value={prompt}
                onChange={setPrompt}
                disabled={isGenerating}
              />

              {/* Provider Selection */}
              <AIProviderSelector
                selectedProvider={selectedProvider}
                onProviderChange={setSelectedProvider}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                saveApiKey={saveApiKey}
                onSaveApiKeyChange={setSaveApiKey}
                diagramType={diagramType}
                onDiagramTypeChange={setDiagramType}
                model={model}
                onModelChange={setModel}
                temperature={temperature}
                onTemperatureChange={setTemperature}
                maxTokens={maxTokens}
                onMaxTokensChange={setMaxTokens}
                showAdvanced={showAdvanced}
                onShowAdvancedChange={setShowAdvanced}
                disabled={isGenerating}
              />

              {/* Generate Button */}
              <div className="ai-dialog-form__actions">
                <Button
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  variant="primary"
                  size="large"
                >
                  Generate Diagram
                </Button>
                <Button
                  onClick={handleClose}
                  variant="secondary"
                >
                  Cancel
                </Button>
              </div>
            </>
          ) : isGenerating ? (
            <AILoadingState
              provider={selectedProvider}
              state={generationState}
              onCancel={handleCancelGeneration}
            />
          ) : (
            <AIPreviewPane
              mermaidCode={generatedCode}
              apiResponse={apiResponse}
              onCodeChange={setGeneratedCode}
              onInsert={handleInsert}
              onRegenerate={handleRegenerate}
              onNewDiagram={resetDialog}
            />
          )}
        </div>
      </div>
    </Modal>
  );
};
```

### 2.2 Prompt Input Component
Create `playground/components/InsertMenu/AIPromptInput.tsx`:

```typescript
import React, { useState } from 'react';
import { AIHelpComponents } from './AIHelpComponents';

interface AIPromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const EXAMPLE_PROMPTS = [
  "Create a flowchart showing user authentication flow",
  "Generate an ER diagram for a blog database with posts, users, and comments",
  "Sequence diagram for API request handling",
  "Architecture diagram for microservices application",
  "Git graph showing feature branch workflow",
  "Network packet flow for HTTP request",
  "Class diagram for an e-commerce system"
];

export const AIPromptInput: React.FC<AIPromptInputProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [showExamples, setShowExamples] = useState(false);

  const handleExampleSelect = (example: string) => {
    onChange(example);
    setShowExamples(false);
  };

  return (
    <div className="ai-prompt-input">
      <div className="ai-prompt-input__header">
        <label htmlFor="ai-prompt">
          Describe your diagram:
        </label>
        <div className="ai-prompt-input__actions">
          <button
            type="button"
            className="ai-prompt-input__examples-toggle"
            onClick={() => setShowExamples(!showExamples)}
          >
            💡 Examples
          </button>
        </div>
      </div>

      <textarea
        id="ai-prompt"
        className="ai-prompt-input__textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="E.g., Create a flowchart showing user registration and login process..."
        rows={5}
        aria-describedby="prompt-help"
      />

      <div className="ai-prompt-input__footer">
        <small id="prompt-help" className="ai-prompt-input__help">
          Be specific about diagram type, entities, and relationships for best results.
        </small>
        <div className="ai-prompt-input__char-count">
          {value.length} / 1000 characters
        </div>
      </div>

      {/* Examples Dropdown */}
      {showExamples && (
        <div className="ai-prompt-input__examples">
          <div className="ai-prompt-input__examples-header">
            <h4>Example Prompts</h4>
            <button
              type="button"
              className="ai-prompt-input__examples-close"
              onClick={() => setShowExamples(false)}
            >
              ×
            </button>
          </div>
          <div className="ai-prompt-input__examples-list">
            {EXAMPLE_PROMPTS.map((example, index) => (
              <button
                key={index}
                type="button"
                className="ai-prompt-input__example-item"
                onClick={() => handleExampleSelect(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

### 2.3 Provider Selector Component
Create `playground/components/InsertMenu/AIProviderSelector.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { getAvailableProviders } from '../../services/ai/providerFactory';
import type { AIProviderType } from '../../services/ai/types';

interface AIProviderSelectorProps {
  selectedProvider: AIProviderType;
  onProviderChange: (provider: AIProviderType) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  saveApiKey: boolean;
  onSaveApiKeyChange: (save: boolean) => void;
  diagramType: string;
  onDiagramTypeChange: (type: string) => void;
  model: string;
  onModelChange: (model: string) => void;
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  maxTokens: number;
  onMaxTokensChange: (tokens: number) => void;
  showAdvanced: boolean;
  onShowAdvancedChange: (show: boolean) => void;
  disabled?: boolean;
}

const DIAGRAM_TYPES = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'flowchart', label: 'Flowchart' },
  { value: 'sequenceDiagram', label: 'Sequence Diagram' },
  { value: 'erDiagram', label: 'ER Diagram' },
  { value: 'classDiagram', label: 'Class Diagram' },
  { value: 'architecture', label: 'Architecture Diagram' },
  { value: 'gitGraph', label: 'Git Graph' },
  { value: 'zenuml', label: 'ZenUML' },
  { value: 'packet', label: 'Packet Diagram' }
];

export const AIProviderSelector: React.FC<AIProviderSelectorProps> = ({
  selectedProvider,
  onProviderChange,
  apiKey,
  onApiKeyChange,
  saveApiKey,
  onSaveApiKeyChange,
  diagramType,
  onDiagramTypeChange,
  model,
  onModelChange,
  temperature,
  onTemperatureChange,
  maxTokens,
  onMaxTokensChange,
  showAdvanced,
  onShowAdvancedChange,
  disabled = false
}) => {
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    setAvailableProviders(getAvailableProviders());
  }, []);

  const selectedProviderInfo = availableProviders.find(p => p.type === selectedProvider);
  const availableModels = selectedProviderInfo?.models || [];

  return (
    <div className="ai-provider-selector">
      {/* Basic Settings */}
      <div className="ai-provider-selector__basic">
        <div className="ai-provider-selector__row">
          <div className="ai-provider-selector__field">
            <label htmlFor="ai-provider">AI Provider:</label>
            <select
              id="ai-provider"
              value={selectedProvider}
              onChange={(e) => onProviderChange(e.target.value as AIProviderType)}
              disabled={disabled}
              className="ai-provider-selector__select"
            >
              {availableProviders.map(provider => (
                <option key={provider.type} value={provider.type}>
                  {provider.name} - {provider.description}
                </option>
              ))}
            </select>
          </div>

          <div className="ai-provider-selector__field">
            <label htmlFor="diagram-type">Diagram Type:</label>
            <select
              id="diagram-type"
              value={diagramType}
              onChange={(e) => onDiagramTypeChange(e.target.value)}
              disabled={disabled}
              className="ai-provider-selector__select"
            >
              {DIAGRAM_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* API Key Input */}
        <div className="ai-provider-selector__field ai-provider-selector__api-key">
          <label htmlFor="api-key">API Key:</label>
          <div className="ai-provider-selector__api-input-wrapper">
            <input
              id="api-key"
              type={showApiKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              disabled={disabled}
              placeholder={`Enter your ${selectedProviderInfo?.name} API key`}
              className="ai-provider-selector__api-input"
            />
            <button
              type="button"
              className="ai-provider-selector__api-toggle"
              onClick={() => setShowApiKey(!showApiKey)}
              disabled={disabled}
            >
              {showApiKey ? '👁️' : '🙈'}
            </button>
          </div>

          <div className="ai-provider-selector__api-options">
            <label className="ai-provider-selector__checkbox-label">
              <input
                type="checkbox"
                checked={saveApiKey}
                onChange={(e) => onSaveApiKeyChange(e.target.checked)}
                disabled={disabled}
              />
              Save for this session
            </label>

            {selectedProviderInfo?.website && (
              <a
                href={selectedProviderInfo.website}
                target="_blank"
                rel="noopener noreferrer"
                className="ai-provider-selector__provider-link"
              >
                Get API key →
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="ai-provider-selector__advanced">
        <button
          type="button"
          className="ai-provider-selector__advanced-toggle"
          onClick={() => onShowAdvancedChange(!showAdvanced)}
          disabled={disabled}
        >
          {showAdvanced ? '▼' : '▶'} Advanced Settings
        </button>

        {showAdvanced && (
          <div className="ai-provider-selector__advanced-content">
            {availableModels.length > 0 && (
              <div className="ai-provider-selector__field">
                <label htmlFor="model">Model:</label>
                <select
                  id="model"
                  value={model}
                  onChange={(e) => onModelChange(e.target.value)}
                  disabled={disabled}
                  className="ai-provider-selector__select"
                >
                  <option value="">Default model</option>
                  {availableModels.map(modelName => (
                    <option key={modelName} value={modelName}>
                      {modelName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="ai-provider-selector__row">
              <div className="ai-provider-selector__field">
                <label htmlFor="temperature">
                  Temperature: {temperature.toFixed(1)}
                </label>
                <input
                  id="temperature"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
                  disabled={disabled}
                  className="ai-provider-selector__slider"
                />
                <div className="ai-provider-selector__slider-labels">
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>

              <div className="ai-provider-selector__field">
                <label htmlFor="max-tokens">Max Tokens:</label>
                <input
                  id="max-tokens"
                  type="number"
                  min="100"
                  max="4000"
                  step="100"
                  value={maxTokens}
                  onChange={(e) => onMaxTokensChange(parseInt(e.target.value) || 2000)}
                  disabled={disabled}
                  className="ai-provider-selector__number-input"
                />
              </div>
            </div>

            <div className="ai-provider-selector__info">
              <small>
                💡 Higher temperature = more creative but less predictable results.
                Max tokens limit the response length.
              </small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
```

### 2.4 Preview Pane Component
Create `playground/components/InsertMenu/AIPreviewPane.tsx`:

```typescript
import React, { useState, useEffect, useRef, useCallback } from 'react';
import mermaid from 'mermaid';
import type { AIResponse } from '../../services/ai/types';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

interface AIPreviewPaneProps {
  mermaidCode: string;
  apiResponse?: AIResponse | null;
  onCodeChange: (code: string) => void;
  onInsert: () => void;
  onRegenerate: () => void;
  onNewDiagram: () => void;
}

export const AIPreviewPane: React.FC<AIPreviewPaneProps> = ({
  mermaidCode,
  apiResponse,
  onCodeChange,
  onInsert,
  onRegenerate,
  onNewDiagram
}) => {
  const [isValid, setIsValid] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [svgContent, setSvgContent] = useState('');
  const previewRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'monospace',
      fontSize: 14
    });
  }, []);

  // Validate and render Mermaid code
  const validateAndRender = useCallback(async (code: string) => {
    if (!code.trim()) {
      setIsValid(false);
      setValidationError('Empty diagram code');
      setSvgContent('');
      return;
    }

    try {
      // Validate syntax
      await mermaid.parse(code);
      setIsValid(true);
      setValidationError('');

      // Generate SVG
      const { svg } = await mermaid.render('preview-diagram', code);
      setSvgContent(svg);
    } catch (error) {
      setIsValid(false);
      setValidationError(error instanceof Error ? error.message : 'Invalid Mermaid syntax');
      setSvgContent('');
    }
  }, []);

  // Debounced validation and rendering
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      validateAndRender(mermaidCode);
    }, 500);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [mermaidCode, validateAndRender]);

  const handleCodeChange = useCallback((newCode: string) => {
    onCodeChange(newCode);
  }, [onCodeChange]);

  const handleUndo = useCallback(() => {
    // Basic undo/redo would require state management
    // For now, just regenerate
    onRegenerate();
  }, [onRegenerate]);

  return (
    <div className="ai-preview-pane">
      <div className="ai-preview-pane__header">
        <h3>Preview & Edit</h3>
        <div className="ai-preview-pane__meta">
          {apiResponse && (
            <div className="ai-preview-pane__tokens">
              Tokens: {apiResponse.tokensUsed}
              {apiResponse.provider && ` • ${apiResponse.provider}`}
              {apiResponse.model && ` • ${apiResponse.model}`}
            </div>
          )}
        </div>
      </div>

      {/* Preview Area */}
      <div className="ai-preview-pane__preview">
        <div className="ai-preview-pane__preview-header">
          <h4>Diagram Preview</h4>
          {apiResponse?.detectedDiagramType && (
            <span className="ai-preview-pane__diagram-type">
              {apiResponse.detectedDiagramType}
            </span>
          )}
        </div>

        <div
          ref={previewRef}
          className="ai-preview-pane__diagram-container"
        >
          {isValid && svgContent ? (
            <div
              className="ai-preview-pane__diagram"
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          ) : (
            <div className="ai-preview-pane__placeholder">
              {validationError ? (
                <Alert type="error" message={validationError} />
              ) : (
                <div className="ai-preview-pane__empty">
                  {mermaidCode ? 'Generating preview...' : 'No diagram to preview'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Code Editor */}
      <div className="ai-preview-pane__editor">
        <div className="ai-preview-pane__editor-header">
          <h4>Mermaid Code</h4>
          <div className="ai-preview-pane__editor-status">
            {isValid ? (
              <span className="ai-preview-pane__status-valid">
                ✅ Valid syntax
              </span>
            ) : (
              <span className="ai-preview-pane__status-invalid">
                ❌ {validationError || 'Invalid syntax'}
              </span>
            )}
          </div>
        </div>

        <div className="ai-preview-pane__code-container">
          <textarea
            value={mermaidCode}
            onChange={(e) => handleCodeChange(e.target.value)}
            className="ai-preview-pane__code-editor"
            placeholder="Enter Mermaid diagram code here..."
            spellCheck={false}
            aria-label="Mermaid code editor"
          />

          {/* Line numbers (simplified) */}
          <div className="ai-preview-pane__line-numbers">
            {mermaidCode.split('\n').map((_, index) => (
              <div key={index} className="ai-preview-pane__line-number">
                {index + 1}
              </div>
            ))}
          </div>
        </div>

        <div className="ai-preview-pane__editor-help">
          <small>
            💡 Edit the code above to customize your diagram.
            Use Ctrl+Z for undo (basic support).
          </small>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="ai-preview-pane__actions">
        <div className="ai-preview-pane__primary-actions">
          <Button
            onClick={onInsert}
            disabled={!isValid || !mermaidCode.trim()}
            variant="primary"
            size="large"
          >
            Insert into Canvas
          </Button>
        </div>

        <div className="ai-preview-pane__secondary-actions">
          <Button
            onClick={onRegenerate}
            variant="secondary"
          >
            🔄 Regenerate
          </Button>
          <Button
            onClick={onNewDiagram}
            variant="secondary"
          >
            ➕ New Diagram
          </Button>
        </div>
      </div>
    </div>
  );
};
```

### 2.5 Loading State Component
Create `playground/components/InsertMenu/AILoadingState.tsx`:

```typescript
import React from 'react';
import type { AIProviderType } from '../../services/ai/types';
import { Button } from '../common/Button';

interface AILoadingStateProps {
  provider: AIProviderType;
  state: {
    status: 'generating' | 'parsing' | 'rendering';
    progress: number;
    message: string;
  };
  onCancel: () => void;
}

const PROVIDER_NAMES: Record<AIProviderType, string> = {
  openai: 'OpenAI',
  claude: 'Claude',
  deepseek: 'Deepseek',
  glm: 'GLM'
};

const ESTIMATED_TIMES: Record<AIProviderType, number> = {
  openai: 8,
  claude: 10,
  deepseek: 6,
  glm: 7
};

export const AILoadingState: React.FC<AILoadingStateProps> = ({
  provider,
  state,
  onCancel
}) => {
  const providerName = PROVIDER_NAMES[provider];
  const estimatedTime = ESTIMATED_TIMES[provider];

  const getProgressIcon = () => {
    switch (state.status) {
      case 'generating':
        return '🤖';
      case 'parsing':
        return '📝';
      case 'rendering':
        return '🎨';
      default:
        return '⏳';
    }
  };

  return (
    <div className="ai-loading-state">
      <div className="ai-loading-state__content">
        <div className="ai-loading-state__icon">
          {getProgressIcon()}
        </div>

        <div className="ai-loading-state__text">
          <h3>{state.message}</h3>
          <p>
            Working with {providerName}...
            {state.status === 'generating' && (
              <span className="ai-loading-state__estimate">
                {' '}(~{estimatedTime} seconds)
              </span>
            )}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="ai-loading-state__progress">
          <div
            className="ai-loading-state__progress-bar"
            style={{ width: `${state.progress}%` }}
            role="progressbar"
            aria-valuenow={state.progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>

        {/* Cancel Button */}
        <div className="ai-loading-state__actions">
          <Button
            onClick={onCancel}
            variant="secondary"
            size="small"
          >
            Cancel
          </Button>
        </div>

        {/* Tips */}
        <div className="ai-loading-state__tips">
          <h4>💡 Tips:</h4>
          <ul>
            <li>AI generation usually takes 5-15 seconds</li>
            <li>Complex diagrams may take longer</li>
            <li>You can cancel anytime and try again</li>
            <li>Clear, specific prompts work best</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
```

### 2.6 Help Components
Create `playground/components/InsertMenu/AIHelpComponents.tsx`:

```typescript
import React, { useState } from 'react';

export const AIHelpComponents: React.FC = () => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="ai-help-components">
      <button
        className="ai-help-components__help-button"
        onClick={() => setShowHelp(!showHelp)}
        aria-label="Help"
      >
        ❓
      </button>

      {showHelp && (
        <div className="ai-help-components__dropdown">
          <div className="ai-help-components__dropdown-header">
            <h4>Help & Resources</h4>
            <button
              className="ai-help-components__close"
              onClick={() => setShowHelp(false)}
            >
              ×
            </button>
          </div>

          <div className="ai-help-components__links">
            <div className="ai-help-components__section">
              <h5>📝 Writing Prompts</h5>
              <ul>
                <li>Be specific about diagram type</li>
                <li>Include key entities and relationships</li>
                <li>Specify flow direction for flowcharts</li>
                <li>Mention styling preferences</li>
              </ul>
            </div>

            <div className="ai-help-components__section">
              <h5>🔗 External Resources</h5>
              <ul>
                <li>
                  <a href="https://mermaid.js.org" target="_blank" rel="noopener noreferrer">
                    Mermaid Documentation
                  </a>
                </li>
                <li>
                  <a href="https://platform.openai.com" target="_blank" rel="noopener noreferrer">
                    OpenAI API
                  </a>
                </li>
                <li>
                  <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer">
                    Claude API
                  </a>
                </li>
                <li>
                  <a href="https://platform.deepseek.com" target="_blank" rel="noopener noreferrer">
                    Deepseek API
                  </a>
                </li>
              </ul>
            </div>

            <div className="ai-help-components__section">
              <h5>💡 Pro Tips</h5>
              <ul>
                <li>Use "Auto-detect" for diagram type if unsure</li>
                <li>Lower temperature (0.1-0.3) for consistent results</li>
                <li>Higher temperature (0.7-1.0) for creative diagrams</li>
                <li>Edit generated code before inserting for customization</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## 3. Styling

### 3.1 Main Dialog Styles
Create `playground/components/InsertMenu/styles/AIDialogForm.scss`:

```scss
.ai-dialog-form {
  max-width: 900px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;

  &__content {
    padding: 24px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #2d3748;
    }

    &-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  &__close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;

    &:hover {
      background-color: #f7fafc;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  &__actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 24px;
  }
}

// Responsive
@media (max-width: 768px) {
  .ai-dialog-form {
    max-width: 95vw;

    &__content {
      padding: 16px;
    }

    &__header {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    &__actions {
      flex-direction: column;
      width: 100%;

      button {
        width: 100%;
      }
    }
  }
}
```

### 3.2 Preview Pane Styles
Create `playground/components/InsertMenu/styles/AIPreviewPane.scss`:

```scss
.ai-preview-pane {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }
  }

  &__meta {
    font-size: 14px;
    color: #718096;
  }

  &__tokens {
    padding: 4px 8px;
    background-color: #f7fafc;
    border-radius: 4px;
    font-family: monospace;
  }

  &__preview,
  &__editor {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
  }

  &__preview-header,
  &__editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background-color: #f8fafc;
    border-bottom: 1px solid #e2e8f0;

    h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #4a5568;
    }
  }

  &__diagram-type {
    padding: 2px 8px;
    background-color: #4299e1;
    color: white;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
  }

  &__diagram-container {
    min-height: 300px;
    padding: 20px;
    background-color: white;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__diagram {
    max-width: 100%;
    max-height: 400px;
  }

  &__placeholder {
    text-align: center;
    color: #a0aec0;
  }

  &__empty {
    padding: 40px;
    font-style: italic;
  }

  &__status-valid,
  &__status-invalid {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 500;
  }

  &__status-valid {
    color: #38a169;
  }

  &__status-invalid {
    color: #e53e3e;
  }

  &__code-container {
    position: relative;
    display: flex;
    background-color: #1a202c;
  }

  &__code-editor {
    flex: 1;
    min-height: 250px;
    padding: 16px;
    background: transparent;
    border: none;
    color: #e2e8f0;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 13px;
    line-height: 1.5;
    resize: vertical;

    &::placeholder {
      color: #718096;
    }

    &:focus {
      outline: none;
    }
  }

  &__line-numbers {
    padding: 16px 8px;
    background-color: #2d3748;
    color: #718096;
    font-family: monospace;
    font-size: 13px;
    line-height: 1.5;
    text-align: right;
    user-select: none;
    border-right: 1px solid #4a5568;
  }

  &__line-number {
    height: 20px;
  }

  &__editor-help {
    padding: 12px 16px;
    background-color: #f8fafc;
    border-top: 1px solid #e2e8f0;
  }

  &__actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  &__primary-actions {
    display: flex;
    gap: 12px;
  }

  &__secondary-actions {
    display: flex;
    gap: 8px;
  }
}

// Responsive
@media (max-width: 768px) {
  .ai-preview-pane {
    &__actions {
      flex-direction: column;
      align-items: stretch;
    }

    &__primary-actions,
    &__secondary-actions {
      justify-content: center;
    }

    &__diagram-container {
      min-height: 200px;
      padding: 12px;
    }
  }
}
```

---

## 4. Integration with InsertMenu

### 4.1 Update InsertMenu Component
Update the existing InsertMenu from STORY-2.1 to include AI option:

```typescript
// In InsertMenu.tsx, add AI option
const menuItems = [
  // ... existing items
  {
    id: 'ai-diagram',
    label: 'AI Diagram',
    icon: '🤖',
    description: 'Generate diagram with AI',
    action: () => setShowAIDialog(true)
  }
];

// Add state for AI dialog
const [showAIDialog, setShowAIDialog] = useState(false);

// Add AI dialog component
<AIDialogForm
  isOpen={showAIDialog}
  onClose={() => setShowAIDialog(false)}
  onInsert={handleAIDiagramInsert}
  hasExistingContent={hasExistingContent}
/>
```

### 4.2 State Management Integration
Integrate with existing state management from STORY-2.4:

```typescript
// Store AI preferences
const aiStore = useStore((state) => state.aiPreferences);

// Load/save preferences
useEffect(() => {
  if (aiStore) {
    setSelectedProvider(aiStore.preferredProvider || 'openai');
    setModel(aiStore.preferredModel || '');
    setTemperature(aiStore.preferredTemperature || 0.7);
  }
}, [aiStore]);

const saveSettings = () => {
  if (aiStore) {
    aiStore.updatePreferences({
      preferredProvider: selectedProvider,
      preferredModel: model,
      preferredTemperature: temperature
    });
  }

  // Session storage for API key
  if (saveApiKey) {
    sessionStorage.setItem('ai-api-key', apiKey);
  }
};
```

---

## 5. Testing Strategy

### 5.1 Component Tests
Create tests for each component:

```typescript
// __tests__/AIDialogForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AIDialogForm } from '../AIDialogForm';

describe('AIDialogForm', () => {
  it('should render form correctly', () => {
    render(
      <AIDialogForm
        isOpen={true}
        onClose={jest.fn()}
        onInsert={jest.fn()}
        hasExistingContent={false}
      />
    );

    expect(screen.getByText('Generate Diagram with AI')).toBeInTheDocument();
    expect(screen.getByLabelText('Describe your diagram:')).toBeInTheDocument();
    expect(screen.getByLabelText('AI Provider:')).toBeInTheDocument();
  });

  it('should handle provider switching', () => {
    const onProviderChange = jest.fn();
    render(/* component with onProviderChange prop */);

    // Test provider switching logic
  });

  // More tests...
});
```

### 5.2 Integration Tests
Test the complete workflow:

```typescript
describe('AI Dialog Integration', () => {
  it('should complete full workflow', async () => {
    // 1. Open dialog
    // 2. Enter prompt
    // 3. Select provider
    // 4. Generate diagram
    // 5. Edit code
    // 6. Insert into canvas
  });
});
```

---

## 6. Accessibility Features

### 6.1 Keyboard Navigation
- Full Tab navigation through all form elements
- Enter key to generate diagram
- Escape key to close dialog
- Arrow keys for dropdown navigation

### 6.2 Screen Reader Support
- Proper ARIA labels and roles
- Live regions for loading states
- Status announcements for validation
- Descriptive button labels

### 6.3 Visual Accessibility
- High contrast mode support
- Focus indicators
- Sufficient color contrast
- Resizable text areas

---

## 7. Performance Optimizations

### 7.1 Debounced Operations
- Preview rendering: 500ms debounce
- Code validation: 300ms debounce
- Auto-save settings: 1000ms debounce

### 7.2 Memoization
```typescript
const memoizedPreview = useMemo(() => (
  <AIPreviewPane {...previewProps} />
), [mermaidCode, isValid]);

const memoizedLoadingState = useMemo(() => (
  <AILoadingState {...loadingProps} />
), [provider, generationState]);
```

### 7.3 Lazy Loading
```typescript
// Lazy load heavy components
const AIPreviewPane = lazy(() => import('./AIPreviewPane'));

// Use in component with Suspense
<Suspense fallback={<div>Loading preview...</div>}>
  <AIPreviewPane {...props} />
</Suspense>
```

---

## 8. Error Handling Strategy

### 8.1 Error Boundaries
```typescript
class AIDialogErrorBoundary extends React.Component {
  // Handle component-level errors
  // Show fallback UI
  // Log errors for debugging
}
```

### 8.2 Graceful Degradation
- Show helpful error messages
- Provide recovery options
- Maintain dialog state during errors
- Allow retry without losing work

---

## 9. Validation Checklist

### UI Components:
- [ ] AIDialogForm renders correctly
- [ ] AIPromptInput with examples works
- [ ] AIProviderSelector shows all providers
- [ ] AIPreviewPane renders diagrams
- [ ] AILoadingState shows progress
- [ ] Help components provide useful information

### Integration:
- [ ] Dialog opens from InsertMenu
- [ ] All providers work identically
- [ ] State management integration works
- [ ] Mermaid rendering integration works
- [ ] Error handling covers all scenarios

### User Experience:
- [ ] Loading states are informative
- [ ] Error messages are actionable
- [ ] Preview updates in real-time
- [ ] Code editing works smoothly
- [ ] Insertion flow works correctly

### Accessibility:
- [ ] Full keyboard navigation
- [ ] Screen reader support
- [ ] ARIA labels and roles
- [ ] High contrast mode support
- [ ] Focus management

### Performance:
- [ ] Debounced operations work
- [ ] Memory usage is reasonable
- [ ] Loading times are acceptable
- [ ] No memory leaks
- [ ] Smooth animations

---

This comprehensive setup guide creates a user-friendly AI diagram generation interface that seamlessly integrates with the existing InsertMenu system while providing powerful AI capabilities across multiple providers. The implementation focuses on user experience, performance, and accessibility while maintaining consistency with the existing application design.