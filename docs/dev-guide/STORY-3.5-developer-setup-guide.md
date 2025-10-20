# STORY-3.5 Developer Setup Guide: AI Settings and Credential Management

## Overview

This guide provides comprehensive instructions for implementing AI settings and credential management. This creates a centralized settings panel for managing multiple AI providers, API keys, preferences, and usage tracking, completing the AI diagram generation feature set.

**Prerequisites**:
- STORY-3.1, 3.2, 3.3 (AI Providers) must be completed
- STORY-3.4 (AI Dialog) must be completed
- STORY-2.4 (State Management) should be available for patterns

---

## 1. Environment Setup

### 1.1 Project Structure
```bash
# Navigate to Settings directory
cd playground/components/Settings

# Create AI settings components
touch AISettingsPanel.tsx
touch AIProviderTab.tsx
touch AIUsageStats.tsx
touch AITestConnection.tsx
touch AIExportImport.tsx
touch AISecurityWarning.tsx

# Create styles directory
mkdir -p styles
touch styles/AISettingsPanel.scss
touch styles/AIProviderTab.scss
```

### 1.2 Dependencies
No new dependencies required - uses existing:
- React 18.2.0 (existing)
- AI providers from STORY-3.1-3.3
- Settings patterns from existing application
- localStorage API (browser built-in)

---

## 2. Settings Data Structure

### 2.1 Settings Types
Create `playground/services/ai/settingsTypes.ts`:

```typescript
export interface AISettings {
  // General settings
  defaultProvider: AIProviderType;
  defaultDiagramType: string;
  timeout: number; // seconds

  // Per-provider settings
  providers: Record<AIProviderType, ProviderSettings>;

  // Usage statistics (session-only)
  usage: Record<AIProviderType, UsageStats>;
}

export interface ProviderSettings {
  apiKey?: string;
  saveApiKey: boolean; // true = persistent, false = session-only
  model?: string;
  temperature?: number;
  maxTokens?: number;
  customEndpoint?: string;
  useAsDefault?: boolean;
  lastValidated?: Date;
  isValid?: boolean;
}

export interface UsageStats {
  requests: number;
  tokensUsed: number;
  estimatedCost: number;
  lastReset: Date;
}

export interface AIProviderConfig {
  type: AIProviderType;
  name: string;
  models: string[];
  website: string;
  pricingInfo?: {
    [model: string]: {
      costPer1kTokens: number;
      maxTokens: number;
    };
  };
}
```

### 2.2 Settings Storage Keys
```typescript
export const SETTINGS_KEYS = {
  // Provider-specific settings
  OPENAI: 'ai_settings_openai',
  CLAUDE: 'ai_settings_claude',
  DEEPSEEK: 'ai_settings_deepseek',
  GLM: 'ai_settings_glm',

  // General settings
  DEFAULT_PROVIDER: 'ai_default_provider',
  DEFAULT_DIAGRAM_TYPE: 'ai_default_diagram_type',
  TIMEOUT: 'ai_timeout',

  // Session-only keys (not persisted)
  USAGE_PREFIX: 'ai_usage_'
} as const;
```

---

## 3. Component Implementation

### 3.1 Main Settings Panel
Create `playground/components/Settings/AISettingsPanel.tsx`:

```typescript
import React, { useState, useEffect, useCallback } from 'react';
import type { AIProviderType } from '../../services/ai/types';
import { getAvailableProviders } from '../../services/ai/providerFactory';
import { AISettingsManager } from '../../services/ai/settingsManager';
import { AIProviderTab } from './AIProviderTab';
import { AIGeneralTab } from './AIGeneralTab';
import { AISecurityWarning } from './AISecurityWarning';
import { AIExportImport } from './AIExportImport';

import './styles/AISettingsPanel.scss';

export const AISettingsPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AIProviderType | 'general'>('general');
  const [settings, setSettings] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const settingsManager = new AISettingsManager();
  const availableProviders = getAvailableProviders();

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const loadedSettings = await settingsManager.loadAllSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error('Failed to load AI settings:', error);
      setSaveMessage('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  }, [settingsManager]);

  const saveSettings = useCallback(async (newSettings: any) => {
    try {
      setIsSaving(true);
      await settingsManager.saveAllSettings(newSettings);
      setSettings(newSettings);
      setSaveMessage('Settings saved successfully');

      // Clear success message after 2 seconds
      setTimeout(() => setSaveMessage(''), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  }, [settingsManager]);

  const updateProviderSettings = useCallback((provider: AIProviderType, providerSettings: any) => {
    const newSettings = {
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: providerSettings
      }
    };
    saveSettings(newSettings);
  }, [settings, saveSettings]);

  const updateGeneralSettings = useCallback((generalSettings: any) => {
    const newSettings = {
      ...settings,
      ...generalSettings
    };
    saveSettings(newSettings);
  }, [settings, saveSettings]);

  const clearAllCredentials = useCallback(() => {
    if (confirm('This will delete all saved API keys. Continue?')) {
      const clearedSettings = { ...settings };

      // Clear all API keys
      Object.keys(clearedSettings.providers || {}).forEach(provider => {
        delete clearedSettings.providers[provider].apiKey;
        clearedSettings.providers[provider].saveApiKey = false;
      });

      saveSettings(clearedSettings);
      setSaveMessage('All credentials cleared');
    }
  }, [settings, saveSettings]);

  if (isLoading) {
    return (
      <div className="ai-settings-panel ai-settings-panel--loading">
        <div className="ai-settings-panel__loader">Loading AI settings...</div>
      </div>
    );
  }

  return (
    <div className="ai-settings-panel">
      <AISecurityWarning />

      {/* Save Status */}
      {saveMessage && (
        <div className={`ai-settings-panel__message ${saveMessage.includes('Failed') ? 'error' : 'success'}`}>
          {saveMessage}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="ai-settings-panel__tabs">
        <button
          className={`ai-settings-panel__tab ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          General
        </button>

        {availableProviders.map(provider => (
          <button
            key={provider.type}
            className={`ai-settings-panel__tab ${activeTab === provider.type ? 'active' : ''}`}
            onClick={() => setActiveTab(provider.type as AIProviderType)}
          >
            {provider.name}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="ai-settings-panel__content">
        {activeTab === 'general' ? (
          <AIGeneralTab
            settings={settings}
            availableProviders={availableProviders}
            onUpdate={updateGeneralSettings}
            onClearCredentials={clearAllCredentials}
          />
        ) : (
          <AIProviderTab
            providerType={activeTab}
            providerInfo={availableProviders.find(p => p.type === activeTab)}
            settings={settings.providers?.[activeTab] || {}}
            onUpdate={(providerSettings) => updateProviderSettings(activeTab, providerSettings)}
          />
        )}
      </div>

      {/* Export/Import */}
      <AIExportImport
        settings={settings}
        onImport={saveSettings}
      />

      {/* Saving Indicator */}
      {isSaving && (
        <div className="ai-settings-panel__saving">
          Saving settings...
        </div>
      )}
    </div>
  );
};
```

### 3.2 Settings Manager Service
Create `playground/services/ai/settingsManager.ts`:

```typescript
import type { AIProviderType } from './types';
import { SETTINGS_KEYS } from './settingsTypes';

export class AISettingsManager {
  private isLocalStorageAvailable(): boolean {
    try {
      const test = 'test';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  async loadAllSettings(): Promise<any> {
    const defaultSettings = {
      defaultProvider: 'openai',
      defaultDiagramType: 'auto',
      timeout: 30,
      providers: {}
    };

    if (!this.isLocalStorageAvailable()) {
      console.warn('localStorage not available, using default settings');
      return defaultSettings;
    }

    try {
      // Load general settings
      const defaultProvider = (localStorage.getItem(SETTINGS_KEYS.DEFAULT_PROVIDER) || 'openai') as AIProviderType;
      const defaultDiagramType = localStorage.getItem(SETTINGS_KEYS.DEFAULT_DIAGRAM_TYPE) || 'auto';
      const timeout = parseInt(localStorage.getItem(SETTINGS_KEYS.TIMEOUT) || '30');

      // Load provider settings
      const providers: any = {};
      const providerTypes: AIProviderType[] = ['openai', 'claude', 'deepseek', 'glm'];

      for (const providerType of providerTypes) {
        const settingsKey = this.getProviderSettingsKey(providerType);
        const savedSettings = localStorage.getItem(settingsKey);

        if (savedSettings) {
          try {
            providers[providerType] = JSON.parse(savedSettings);
          } catch (error) {
            console.error(`Failed to parse settings for ${providerType}:`, error);
            providers[providerType] = {};
          }
        } else {
          providers[providerType] = {};
        }
      }

      return {
        defaultProvider,
        defaultDiagramType,
        timeout,
        providers
      };
    } catch (error) {
      console.error('Failed to load settings:', error);
      return defaultSettings;
    }
  }

  async saveAllSettings(settings: any): Promise<void> {
    if (!this.isLocalStorageAvailable()) {
      throw new Error('localStorage not available');
    }

    try {
      // Save general settings
      localStorage.setItem(SETTINGS_KEYS.DEFAULT_PROVIDER, settings.defaultProvider || 'openai');
      localStorage.setItem(SETTINGS_KEYS.DEFAULT_DIAGRAM_TYPE, settings.defaultDiagramType || 'auto');
      localStorage.setItem(SETTINGS_KEYS.TIMEOUT, String(settings.timeout || 30));

      // Save provider settings
      if (settings.providers) {
        for (const [providerType, providerSettings] of Object.entries(settings.providers)) {
          const settingsKey = this.getProviderSettingsKey(providerType as AIProviderType);
          localStorage.setItem(settingsKey, JSON.stringify(providerSettings));
        }
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  async saveProviderSettings(providerType: AIProviderType, settings: any): Promise<void> {
    if (!this.isLocalStorageAvailable()) {
      throw new Error('localStorage not available');
    }

    try {
      const settingsKey = this.getProviderSettingsKey(providerType);
      localStorage.setItem(settingsKey, JSON.stringify(settings));
    } catch (error) {
      console.error(`Failed to save settings for ${providerType}:`, error);
      throw error;
    }
  }

  async loadProviderSettings(providerType: AIProviderType): Promise<any> {
    if (!this.isLocalStorageAvailable()) {
      return {};
    }

    try {
      const settingsKey = this.getProviderSettingsKey(providerType);
      const savedSettings = localStorage.getItem(settingsKey);

      return savedSettings ? JSON.parse(savedSettings) : {};
    } catch (error) {
      console.error(`Failed to load settings for ${providerType}:`, error);
      return {};
    }
  }

  clearProviderSettings(providerType: AIProviderType): void {
    if (!this.isLocalStorageAvailable()) {
      return;
    }

    try {
      const settingsKey = this.getProviderSettingsKey(providerType);
      localStorage.removeItem(settingsKey);
    } catch (error) {
      console.error(`Failed to clear settings for ${providerType}:`, error);
    }
  }

  clearAllProviderSettings(): void {
    if (!this.isLocalStorageAvailable()) {
      return;
    }

    try {
      const providerTypes: AIProviderType[] = ['openai', 'claude', 'deepseek', 'glm'];
      for (const providerType of providerTypes) {
        this.clearProviderSettings(providerType);
      }
    } catch (error) {
      console.error('Failed to clear all provider settings:', error);
    }
  }

  // Session storage for usage statistics (not persisted)
  saveUsageStats(providerType: AIProviderType, stats: any): void {
    try {
      const key = `${SETTINGS_KEYS.USAGE_PREFIX}${providerType}`;
      sessionStorage.setItem(key, JSON.stringify(stats));
    } catch (error) {
      console.error(`Failed to save usage stats for ${providerType}:`, error);
    }
  }

  loadUsageStats(providerType: AIProviderType): any {
    try {
      const key = `${SETTINGS_KEYS.USAGE_PREFIX}${providerType}`;
      const savedStats = sessionStorage.getItem(key);
      return savedStats ? JSON.parse(savedStats) : {
        requests: 0,
        tokensUsed: 0,
        estimatedCost: 0,
        lastReset: new Date()
      };
    } catch (error) {
      console.error(`Failed to load usage stats for ${providerType}:`, error);
      return {
        requests: 0,
        tokensUsed: 0,
        estimatedCost: 0,
        lastReset: new Date()
      };
    }
  }

  clearUsageStats(providerType: AIProviderType): void {
    try {
      const key = `${SETTINGS_KEYS.USAGE_PREFIX}${providerType}`;
      sessionStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to clear usage stats for ${providerType}:`, error);
    }
  }

  private getProviderSettingsKey(providerType: AIProviderType): string {
    switch (providerType) {
      case 'openai': return SETTINGS_KEYS.OPENAI;
      case 'claude': return SETTINGS_KEYS.CLAUDE;
      case 'deepseek': return SETTINGS_KEYS.DEEPSEEK;
      case 'glm': return SETTINGS_KEYS.GLM;
      default: throw new Error(`Unknown provider type: ${providerType}`);
    }
  }

  // Export settings (excluding API keys)
  exportSettings(settings: any): any {
    const exportData = {
      defaultProvider: settings.defaultProvider,
      defaultDiagramType: settings.defaultDiagramType,
      timeout: settings.timeout,
      providers: {}
    };

    // Export provider settings without API keys
    if (settings.providers) {
      for (const [providerType, providerSettings] of Object.entries(settings.providers)) {
        exportData.providers[providerType] = {
          model: (providerSettings as any).model,
          temperature: (providerSettings as any).temperature,
          maxTokens: (providerSettings as any).maxTokens,
          customEndpoint: (providerSettings as any).customEndpoint,
          useAsDefault: (providerSettings as any).useAsDefault
          // Note: apiKey is excluded for security
        };
      }
    }

    return exportData;
  }

  // Validate imported settings
  validateImportSettings(importData: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!importData || typeof importData !== 'object') {
      errors.push('Invalid file format');
      return { isValid: false, errors };
    }

    // Check required fields
    if (importData.defaultProvider && !['openai', 'claude', 'deepseek', 'glm'].includes(importData.defaultProvider)) {
      errors.push('Invalid default provider');
    }

    if (importData.timeout && (typeof importData.timeout !== 'number' || importData.timeout < 1 || importData.timeout > 300)) {
      errors.push('Invalid timeout value (must be 1-300 seconds)');
    }

    // Validate provider settings
    if (importData.providers) {
      for (const [providerType, providerSettings] of Object.entries(importData.providers)) {
        if (!['openai', 'claude', 'deepseek', 'glm'].includes(providerType)) {
          errors.push(`Unknown provider: ${providerType}`);
          continue;
        }

        if (providerSettings && typeof providerSettings === 'object') {
          if ((providerSettings as any).temperature !== undefined &&
              (typeof (providerSettings as any).temperature !== 'number' ||
               (providerSettings as any).temperature < 0 || (providerSettings as any).temperature > 1)) {
            errors.push(`Invalid temperature for ${providerType} (must be 0-1)`);
          }

          if ((providerSettings as any).maxTokens !== undefined &&
              (typeof (providerSettings as any).maxTokens !== 'number' ||
               (providerSettings as any).maxTokens < 100 || (providerSettings as any).maxTokens > 10000)) {
            errors.push(`Invalid maxTokens for ${providerType} (must be 100-10000)`);
          }
        }
      }
    }

    return { isValid: errors.length === 0, errors };
  }
}
```

### 3.3 Provider Tab Component
Create `playground/components/Settings/AIProviderTab.tsx`:

```typescript
import React, { useState, useCallback } from 'react';
import { createProvider } from '../../services/ai/providerFactory';
import { AISettingsManager } from '../../services/ai/settingsManager';
import { AITestConnection } from './AITestConnection';
import { AIUsageStats } from './AIUsageStats';
import type { AIProviderType } from '../../services/ai/types';

interface AIProviderTabProps {
  providerType: AIProviderType;
  providerInfo?: any;
  settings: any;
  onUpdate: (settings: any) => void;
}

export const AIProviderTab: React.FC<AIProviderTabProps> = ({
  providerType,
  providerInfo,
  settings,
  onUpdate
}) => {
  const [showApiKey, setShowApiKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const settingsManager = new AISettingsManager();

  const handleInputChange = useCallback((field: string, value: any) => {
    const newSettings = {
      ...settings,
      [field]: value
    };
    onUpdate(newSettings);
  }, [settings, onUpdate]);

  const handleTestConnection = useCallback(async () => {
    if (!settings.apiKey) {
      alert('Please enter an API key first');
      return;
    }

    setIsTesting(true);

    try {
      const provider = createProvider(providerType, {
        apiKey: settings.apiKey,
        model: settings.model,
        baseURL: settings.customEndpoint
      });

      const validation = await provider.validateCredentials(settings.apiKey);

      if (validation.valid) {
        // Update validation status
        handleInputChange('isValid', true);
        handleInputChange('lastValidated', new Date());
        alert('✓ Connection successful!');
      } else {
        handleInputChange('isValid', false);
        alert(`✗ Connection failed: ${validation.error}`);
      }
    } catch (error) {
      handleInputChange('isValid', false);
      alert(`✗ Connection failed: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  }, [providerType, settings.apiKey, settings.model, settings.customEndpoint, handleInputChange]);

  const getApiKeyDisplay = () => {
    if (!settings.apiKey) return '';
    if (showApiKey) return settings.apiKey;
    return '•'.repeat(Math.min(settings.apiKey.length, 12));
  };

  const getModelInfo = () => {
    if (!providerInfo?.models || !settings.model) return null;

    // This would need model info from provider
    return {
      maxTokens: '32000',
      costPer1kTokens: '0.01'
    };
  };

  return (
    <div className="ai-provider-tab">
      <div className="ai-provider-tab__header">
        <h3>{providerInfo?.name || providerType} Settings</h3>
        {providerInfo?.website && (
          <a
            href={providerInfo.website}
            target="_blank"
            rel="noopener noreferrer"
            className="ai-provider-tab__website-link"
          >
            Get API Key →
          </a>
        )}
      </div>

      {/* API Key Configuration */}
      <div className="ai-provider-tab__section">
        <h4>API Configuration</h4>

        <div className="ai-provider-tab__field">
          <label htmlFor={`api-key-${providerType}`}>API Key:</label>
          <div className="ai-provider-tab__api-input-wrapper">
            <input
              id={`api-key-${providerType}`}
              type={showApiKey ? 'text' : 'password'}
              value={getApiKeyDisplay()}
              onChange={(e) => {
                const actualValue = showApiKey ? e.target.value :
                  e.target.value.replace(/•/g, '').slice(0, settings.apiKey?.length || 0);
                handleInputChange('apiKey', actualValue);
              }}
              placeholder={`Enter your ${providerInfo?.name} API key`}
              className="ai-provider-tab__api-input"
            />
            <button
              type="button"
              className="ai-provider-tab__api-toggle"
              onClick={() => setShowApiKey(!showApiKey)}
            >
              {showApiKey ? '👁️' : '🙈'}
            </button>
          </div>

          <div className="ai-provider-tab__api-options">
            <label className="ai-provider-tab__checkbox-label">
              <input
                type="checkbox"
                checked={settings.saveApiKey || false}
                onChange={(e) => handleInputChange('saveApiKey', e.target.checked)}
              />
              Save API key (persists across browser sessions)
            </label>
            {!settings.saveApiKey && (
              <small className="ai-provider-tab__session-warning">
                ⚠️ Session-only: API key will be cleared when you close this browser tab
              </small>
            )}
          </div>
        </div>

        <div className="ai-provider-tab__field">
          <button
            type="button"
            className={`ai-provider-tab__test-button ${isTesting ? 'testing' : ''}`}
            onClick={handleTestConnection}
            disabled={!settings.apiKey || isTesting}
          >
            {isTesting ? 'Testing...' : '🔗 Test Connection'}
          </button>

          {settings.isValid !== undefined && (
            <span className={`ai-provider-tab__validation-status ${settings.isValid ? 'valid' : 'invalid'}`}>
              {settings.isValid ? '✓ Validated' : '✗ Invalid'}
            </span>
          )}
        </div>
      </div>

      {/* Model Configuration */}
      <div className="ai-provider-tab__section">
        <h4>Model Configuration</h4>

        <div className="ai-provider-tab__field">
          <label htmlFor={`model-${providerType}`}>Model:</label>
          <select
            id={`model-${providerType}`}
            value={settings.model || ''}
            onChange={(e) => handleInputChange('model', e.target.value)}
            className="ai-provider-tab__select"
          >
            <option value="">Default model</option>
            {providerInfo?.models?.map((model: string) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>

          {settings.model && getModelInfo() && (
            <div className="ai-provider-tab__model-info">
              <small>
                Max tokens: {getModelInfo().maxTokens} •
                Cost: ${getModelInfo().costPer1kTokens}/1K tokens
              </small>
            </div>
          )}
        </div>

        <div className="ai-provider-tab__field">
          <label className="ai-provider-tab__checkbox-label">
            <input
              type="checkbox"
              checked={settings.useAsDefault || false}
              onChange={(e) => handleInputChange('useAsDefault', e.target.checked)}
            />
            Use as default model
          </label>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="ai-provider-tab__section">
        <button
          type="button"
          className="ai-provider-tab__advanced-toggle"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? '▼' : '▶'} Advanced Settings
        </button>

        {showAdvanced && (
          <div className="ai-provider-tab__advanced-content">
            <div className="ai-provider-tab__field">
              <label htmlFor={`temperature-${providerType}`}>
                Temperature: {(settings.temperature || 0.7).toFixed(1)}
              </label>
              <input
                id={`temperature-${providerType}`}
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature || 0.7}
                onChange={(e) => handleInputChange('temperature', parseFloat(e.target.value))}
                className="ai-provider-tab__slider"
              />
              <div className="ai-provider-tab__slider-labels">
                <span>Precise</span>
                <span>Creative</span>
              </div>
            </div>

            <div className="ai-provider-tab__field">
              <label htmlFor={`max-tokens-${providerType}`}>Max Tokens:</label>
              <input
                id={`max-tokens-${providerType}`}
                type="number"
                min="100"
                max="8000"
                step="100"
                value={settings.maxTokens || 2000}
                onChange={(e) => handleInputChange('maxTokens', parseInt(e.target.value) || 2000)}
                className="ai-provider-tab__number-input"
              />
            </div>

            <div className="ai-provider-tab__field">
              <label htmlFor={`custom-endpoint-${providerType}`}>Custom Endpoint:</label>
              <input
                id={`custom-endpoint-${providerType}`}
                type="url"
                value={settings.customEndpoint || ''}
                onChange={(e) => handleInputChange('customEndpoint', e.target.value)}
                placeholder="https://api.example.com/v1 (optional)"
                className="ai-provider-tab__url-input"
              />
              <small>
                For enterprise deployments or custom API endpoints
              </small>
            </div>
          </div>
        )}
      </div>

      {/* Usage Statistics */}
      <AIUsageStats providerType={providerType} />

      {/* Security Warning */}
      <div className="ai-provider-tab__security-warning">
        <h4>🔒 Security Notice</h4>
        <p>
          API keys are stored in your browser's local storage. Only use this feature on trusted devices.
          Never share your API keys with others.
        </p>
      </div>
    </div>
  );
};
```

### 3.4 Usage Statistics Component
Create `playground/components/Settings/AIUsageStats.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { AISettingsManager } from '../../services/ai/settingsManager';
import type { AIProviderType } from '../../services/ai/types';

interface AIUsageStatsProps {
  providerType: AIProviderType;
}

export const AIUsageStats: React.FC<AIUsageStatsProps> = ({ providerType }) => {
  const [usageStats, setUsageStats] = useState({
    requests: 0,
    tokensUsed: 0,
    estimatedCost: 0,
    lastReset: new Date()
  });

  const settingsManager = new AISettingsManager();

  useEffect(() => {
    loadUsageStats();
  }, [providerType]);

  const loadUsageStats = () => {
    const stats = settingsManager.loadUsageStats(providerType);
    setUsageStats(stats);
  };

  const resetStats = () => {
    if (confirm('Reset usage statistics for this session?')) {
      settingsManager.clearUsageStats(providerType);
      loadUsageStats();
    }
  };

  const formatCost = (cost: number) => {
    if (cost < 0.01) {
      return '< $0.01';
    }
    return `$${cost.toFixed(4)}`;
  };

  const getProviderName = (type: AIProviderType) => {
    const names: Record<AIProviderType, string> = {
      openai: 'OpenAI',
      claude: 'Claude',
      deepseek: 'Deepseek',
      glm: 'GLM'
    };
    return names[type];
  };

  return (
    <div className="ai-usage-stats">
      <div className="ai-usage-stats__header">
        <h4>Usage Statistics (This Session)</h4>
        <button
          type="button"
          className="ai-usage-stats__reset-button"
          onClick={resetStats}
        >
          Reset Stats
        </button>
      </div>

      <div className="ai-usage-stats__grid">
        <div className="ai-usage-stats__stat">
          <div className="ai-usage-stats__value">{usageStats.requests}</div>
          <div className="ai-usage-stats__label">Requests</div>
        </div>

        <div className="ai-usage-stats__stat">
          <div className="ai-usage-stats__value">{usageStats.tokensUsed.toLocaleString()}</div>
          <div className="ai-usage-stats__label">Tokens Used</div>
        </div>

        <div className="ai-usage-stats__stat">
          <div className="ai-usage-stats__value">{formatCost(usageStats.estimatedCost)}</div>
          <div className="ai-usage-stats__label">Estimated Cost</div>
        </div>
      </div>

      <div className="ai-usage-stats__info">
        <small>
          Statistics for {getProviderName(providerType)} are tracked during this browser session only.
          They are reset when you refresh the page or close the browser tab.
        </small>
      </div>
    </div>
  );
};
```

### 3.5 Test Connection Component
Create `playground/components/Settings/AITestConnection.tsx`:

```typescript
import React, { useState } from 'react';
import { createProvider } from '../../services/ai/providerFactory';
import type { AIProviderType } from '../../services/ai/types';

interface AITestConnectionProps {
  providerType: AIProviderType;
  apiKey: string;
  model?: string;
  customEndpoint?: string;
  onTestResult: (success: boolean, message: string, accountInfo?: any) => void;
}

export const AITestConnection: React.FC<AITestConnectionProps> = ({
  providerType,
  apiKey,
  model,
  customEndpoint,
  onTestResult
}) => {
  const [isTesting, setIsTesting] = useState(false);

  const handleTest = async () => {
    if (!apiKey.trim()) {
      onTestResult(false, 'Please enter an API key first');
      return;
    }

    setIsTesting(true);

    try {
      const provider = createProvider(providerType, {
        apiKey,
        model: model || undefined,
        baseURL: customEndpoint || undefined
      });

      const validation = await provider.validateCredentials(apiKey);

      if (validation.valid) {
        // Get additional account info if available
        const modelInfo = provider.getModelInfo();
        const rateLimits = provider.getRateLimits();

        const accountInfo = {
          model: modelInfo.name,
          maxTokens: modelInfo.maxTokens,
          costPerToken: modelInfo.costPerToken,
          rateLimits: rateLimits
        };

        onTestResult(true, `✓ Connected successfully to ${providerType}!`, accountInfo);
      } else {
        onTestResult(false, `✗ Connection failed: ${validation.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      onTestResult(false, `✗ Connection failed: ${errorMessage}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <button
      type="button"
      className={`ai-test-connection ${isTesting ? 'testing' : ''}`}
      onClick={handleTest}
      disabled={!apiKey.trim() || isTesting}
    >
      {isTesting ? (
        <>
          <span className="ai-test-connection__spinner">⟳</span>
          Testing...
        </>
      ) : (
        <>
          🔗 Test Connection
        </>
      )}
    </button>
  );
};
```

### 3.6 Security Warning Component
Create `playground/components/Settings/AISecurityWarning.tsx`:

```typescript
import React from 'react';

export const AISecurityWarning: React.FC = () => {
  return (
    <div className="ai-security-warning">
      <div className="ai-security-warning__icon">⚠️</div>
      <div className="ai-security-warning__content">
        <h4>Security Notice</h4>
        <p>
          API keys are stored in your browser's local storage. Only use this feature on trusted devices.
          Never share your API keys with others.
        </p>
        <div className="ai-security-warning__actions">
          <a href="#" className="ai-security-warning__link">
            📖 API Key Best Practices →
          </a>
        </div>
      </div>
    </div>
  );
};
```

---

## 4. Export/Import Functionality

### 4.1 Export Import Component
Create `playground/components/Settings/AIExportImport.tsx`:

```typescript
import React, { useRef } from 'react';
import { AISettingsManager } from '../../services/ai/settingsManager';

interface AIExportImportProps {
  settings: any;
  onImport: (settings: any) => void;
}

export const AIExportImport: React.FC<AIExportImportProps> = ({
  settings,
  onImport
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const settingsManager = new AISettingsManager();

  const handleExport = () => {
    try {
      const exportData = settingsManager.exportSettings(settings);

      // Add metadata
      const exportWithMetadata = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        ...exportData
      };

      const blob = new Blob([JSON.stringify(exportWithMetadata, null, 2)], {
        type: 'application/json'
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-settings-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert('Settings exported successfully!\n\nNote: API keys are excluded for security reasons.');
    } catch (error) {
      alert('Failed to export settings: ' + error.message);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importData = JSON.parse(content);

        // Validate imported settings
        const validation = settingsManager.validateImportSettings(importData);

        if (!validation.isValid) {
          alert('Invalid settings file:\n\n' + validation.errors.join('\n'));
          return;
        }

        // Show preview and confirmation
        const confirmed = confirm(
          'Import the following settings?\n\n' +
          `Default Provider: ${importData.defaultProvider || 'OpenAI'}\n` +
          `Default Diagram Type: ${importData.defaultDiagramType || 'Auto'}\n` +
          `Timeout: ${importData.timeout || 30}s\n\n` +
          'Note: API keys are not included in imports for security reasons.\n\n' +
          'This will overwrite your current settings. Continue?'
        );

        if (confirmed) {
          onImport(importData);
          alert('Settings imported successfully!');
        }
      } catch (error) {
        alert('Failed to import settings: ' + error.message);
      }
    };

    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="ai-export-import">
      <div className="ai-export-import__actions">
        <button
          type="button"
          className="ai-export-import__export-button"
          onClick={handleExport}
        >
          📤 Export Settings
        </button>

        <div className="ai-export-import__import-wrapper">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="ai-export-import__file-input"
            id="ai-settings-import"
          />
          <label
            htmlFor="ai-settings-import"
            className="ai-export-import__import-button"
          >
            📥 Import Settings
          </label>
        </div>
      </div>

      <div className="ai-export-import__info">
        <small>
          Export saves your preferences (models, temperature, etc.) but excludes API keys for security.
          Import will overwrite your current settings.
        </small>
      </div>
    </div>
  );
};
```

---

## 5. Integration with AI Dialog

### 5.1 Update AI Dialog to Use Settings
Update the AI Dialog component from STORY-3.4 to integrate with settings:

```typescript
// In AIDialogForm.tsx, add settings integration
import { AISettingsManager } from '../../services/ai/settingsManager';

// Load settings on mount
useEffect(() => {
  const settingsManager = new AISettingsManager();
  const loadSettings = async () => {
    const allSettings = await settingsManager.loadAllSettings();

    // Apply default settings
    setSelectedProvider(allSettings.defaultProvider || 'openai');
    setDiagramType(allSettings.defaultDiagramType || 'auto');

    // Load provider-specific settings
    if (allSettings.providers?.[allSettings.defaultProvider]) {
      const providerSettings = allSettings.providers[allSettings.defaultProvider];
      setModel(providerSettings.model || '');
      setTemperature(providerSettings.temperature || 0.7);
      setMaxTokens(providerSettings.maxTokens || 2000);

      // Load API key (session-only or persistent)
      if (providerSettings.saveApiKey && providerSettings.apiKey) {
        setApiKey(providerSettings.apiKey);
        setSaveApiKey(true);
      } else {
        // Check session storage
        const sessionKey = sessionStorage.getItem('ai-api-key');
        if (sessionKey) {
          setApiKey(sessionKey);
        }
      }
    }
  };

  if (isOpen) {
    loadSettings();
  }
}, [isOpen]);

// Update usage statistics after successful generation
const updateUsageStats = useCallback((response: AIResponse) => {
  const settingsManager = new AISettingsManager();
  const currentStats = settingsManager.loadUsageStats(selectedProvider);

  const updatedStats = {
    ...currentStats,
    requests: currentStats.requests + 1,
    tokensUsed: currentStats.tokensUsed + response.tokensUsed,
    estimatedCost: currentStats.estimatedCost + (response.tokensUsed * 0.00001) // Example cost calculation
  };

  settingsManager.saveUsageStats(selectedProvider, updatedStats);
}, [selectedProvider]);
```

---

## 6. Styling

### 6.1 Main Settings Panel Styles
Create `playground/components/Settings/styles/AISettingsPanel.scss`:

```scss
.ai-settings-panel {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;

  &--loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
  }

  &__loader {
    font-size: 18px;
    color: #718096;
  }

  &__message {
    margin-bottom: 16px;
    padding: 12px 16px;
    border-radius: 6px;
    font-weight: 500;

    &.success {
      background-color: #f0fff4;
      color: #38a169;
      border: 1px solid #9ae6b4;
    }

    &.error {
      background-color: #fff5f5;
      color: #e53e3e;
      border: 1px solid #feb2b2;
    }
  }

  &__tabs {
    display: flex;
    border-bottom: 2px solid #e2e8f0;
    margin-bottom: 24px;
    gap: 4px;
  }

  &__tab {
    padding: 12px 20px;
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    font-size: 14px;
    font-weight: 500;
    color: #718096;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      color: #4a5568;
      background-color: #f7fafc;
    }

    &.active {
      color: #3182ce;
      border-bottom-color: #3182ce;
      background-color: #ebf8ff;
    }
  }

  &__content {
    min-height: 400px;
  }

  &__saving {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background-color: #3182ce;
    color: white;
    padding: 12px 20px;
    border-radius: 6px;
    font-size: 14px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    z-index: 1000;
  }
}
```

### 6.2 Provider Tab Styles
Create `playground/components/Settings/styles/AIProviderTab.scss`:

```scss
.ai-provider-tab {
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #2d3748;
    }
  }

  &__website-link {
    color: #3182ce;
    text-decoration: none;
    font-size: 14px;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }

  &__section {
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid #e2e8f0;

    &:last-child {
      border-bottom: none;
    }

    h4 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: #4a5568;
    }
  }

  &__field {
    margin-bottom: 20px;

    label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      color: #2d3748;
    }
  }

  &__api-input-wrapper {
    display: flex;
    gap: 8px;
  }

  &__api-input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-family: monospace;
    font-size: 14px;

    &:focus {
      outline: none;
      border-color: #3182ce;
      box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
    }
  }

  &__api-toggle {
    padding: 10px;
    background-color: #f7fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;

    &:hover {
      background-color: #edf2f7;
    }
  }

  &__api-options {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__checkbox-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    cursor: pointer;
  }

  &__session-warning {
    color: #d69e2e;
    font-size: 12px;
  }

  &__test-button {
    padding: 10px 16px;
    background-color: #3182ce;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover:not(:disabled) {
      background-color: #2c5282;
    }

    &:disabled {
      background-color: #cbd5e0;
      cursor: not-allowed;
    }

    &.testing {
      background-color: #805ad5;
    }
  }

  &__validation-status {
    margin-left: 12px;
    font-size: 14px;
    font-weight: 500;

    &.valid {
      color: #38a169;
    }

    &.invalid {
      color: #e53e3e;
    }
  }

  &__select,
  &__number-input,
  &__url-input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 14px;

    &:focus {
      outline: none;
      border-color: #3182ce;
      box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
    }
  }

  &__model-info {
    margin-top: 6px;
    color: #718096;
    font-size: 12px;
  }

  &__advanced-toggle {
    background: none;
    border: none;
    color: #3182ce;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    padding: 8px 0;
  }

  &__advanced-content {
    margin-top: 16px;
    padding: 16px;
    background-color: #f7fafc;
    border-radius: 6px;
    border-left: 4px solid #3182ce;
  }

  &__slider {
    width: 100%;
    margin: 8px 0;
  }

  &__slider-labels {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #718096;
  }

  &__security-warning {
    padding: 16px;
    background-color: #fffbeb;
    border: 1px solid #f6e05e;
    border-radius: 6px;
    margin-top: 24px;

    h4 {
      margin: 0 0 8px 0;
      color: #975a16;
      font-size: 14px;
    }

    p {
      margin: 0;
      color: #975a16;
      font-size: 13px;
      line-height: 1.5;
    }
  }
}
```

---

## 7. Testing Strategy

### 7.1 Component Tests
```typescript
// __tests__/AISettingsPanel.test.tsx
describe('AISettingsPanel', () => {
  it('should load and display settings', async () => {
    const mockSettings = {
      defaultProvider: 'openai',
      providers: {
        openai: { apiKey: 'test-key', model: 'gpt-4' }
      }
    };

    jest.spyOn(AISettingsManager.prototype, 'loadAllSettings')
      .mockResolvedValue(mockSettings);

    render(<AISettingsPanel />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('test-key')).toBeInTheDocument();
    });
  });
});
```

### 7.2 Integration Tests
Test integration with AI dialog:
```typescript
describe('Settings Integration', () => {
  it('should sync settings between AI dialog and settings panel', async () => {
    // Configure settings in panel
    // Open AI dialog
    // Verify settings are applied
  });
});
```

### 7.3 E2E Tests
Test complete user workflow:
```typescript
describe('Complete Settings Workflow', () => {
  it('should allow user to configure all providers', async () => {
    // Test each provider configuration
    // Test connection validation
    // Test export/import
    // Test usage tracking
  });
});
```

---

## 8. Validation Checklist

### Settings Management:
- [ ] Settings load correctly from localStorage
- [ ] Settings save automatically on change
- [ ] Settings persist across browser sessions
- [ ] Export/import functionality works
- [ ] API keys excluded from exports

### Provider Configuration:
- [ ] All 4 providers can be configured
- [ ] Test connection validates API keys
- [ ] Advanced settings work correctly
- [ ] Model selection and info display
- [ ] Custom endpoint configuration

### Security Features:
- [ ] Security warnings displayed prominently
- [ ] API keys stored securely
- [ ] Session vs persistent storage options
- [ ] Clear all credentials functionality

### Usage Tracking:
- [ ] Usage statistics update correctly
- [ ] Stats persist during session
- [ ] Stats clear on page refresh
- [ ] Cost calculations are accurate

### Integration:
- [ ] AI dialog reads settings correctly
- [ ] Settings updates apply immediately
- [ ] No conflicts with existing state management
- [ ] Export/import maintains compatibility

---

This comprehensive setup guide creates a robust AI settings and credential management system that provides users with complete control over their AI provider configuration while maintaining security best practices and seamless integration with the AI diagram generation workflow.