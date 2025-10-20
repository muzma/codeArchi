# Developer Setup Guide - Story 2.4 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 2.4: UI State Management and Persistence**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7, 2.1, 2.2, and 2.3 - all core functionality and Insert Menu components must be implemented

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd codeArchi

# Install dependencies
yarn install

# Add Zustand for state management (recommended)
yarn add zustand

# Start development playground
yarn start
```

### 2. Verify Setup

Open http://localhost:5173 in your browser to verify the playground is running with all Insert Menu components functional.

## Project Structure

```
playground/
├── components/
│   ├── InsertMenu/           # From Stories 2.1-2.3 (existing)
│   ├── DiagramAsCodeMenu/    # From Story 2.2 (existing)
│   └── ShapeLibrary/          # From Story 2.3 (existing)
├── state/                    # ← NEW: State management layer
│   ├── useInsertMenuStore.ts  # Zustand store (to be created)
│   ├── types.ts              # State type definitions (to be created)
│   ├── storage.ts            # localStorage wrapper (to be created)
│   ├── migrations.ts         # Data migration utilities (to be created)
│   └── utils.ts              # State utilities (to be created)
├── hooks/                    # ← NEW: Custom React hooks
│   ├── useInsertMenuState.ts # State access hook (to be created)
│   ├── useRecentTemplates.ts # Recent templates hook (to be created)
│   ├── usePersistedPreferences.ts # Preferences hook (to be created)
│   └── useStateWithStorage.ts # Generic storage hook (to be created)
└── components/ExcalidrawApp.tsx # Existing: Main playground app
```

## Development Workflow

### 1. Understanding Story 2.4 Scope

Story 2.4 implements **comprehensive state management and persistence** for the Insert Menu system:
- **State Management**: Zustand store (recommended) or React Context for managing Insert Menu state
- **Data Persistence**: localStorage integration for user preferences and recent items
- **Recent Templates**: FIFO queue tracking last 10 inserted templates with metadata
- **Usage Analytics**: Local-only usage statistics and template frequency tracking
- **Error Handling**: Graceful fallbacks for storage limitations and private browsing

**Key Focus Areas:**
- Type-safe state management with comprehensive TypeScript interfaces
- Robust localStorage integration with error handling
- Cross-tab state synchronization
- Performance optimization (<1ms state reads, <5ms writes)
- Privacy-compliant analytics (local-only, no external data)

### 2. State Management Technology Choice

**Recommended**: Zustand
- **Size**: 1KB (minimal impact on bundle size)
- **Performance**: Optimized for frequent updates
- **Simplicity**: Clean, intuitive API
- **Persistence**: Built-in middleware support

**Alternative**: React Context
- **No Dependencies**: Uses React's built-in Context API
- **Control**: Complete control over implementation
- **Learning Curve**: More boilerplate required

### 3. Setting up Development Environment

```bash
# Install dependencies (run from project root)
yarn install

# Add Zustand if not already installed
yarn add zustand

# Start development server with hot reload
yarn start

# Run linting
yarn test:code

# Format code
yarn prettier --write .
```

### 4. Development Tools Configuration

**Recommended VS Code Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- React Extension Pack
- Auto Rename Tag
- GitLens
- Zustand (for store debugging)

## Story 2.4 Implementation Tasks

### Phase 1: State Management Setup

#### 1.1 TypeScript Types

Create `playground/state/types.ts`:

```typescript
export type SubmenuType = 'ai' | 'code' | 'catalog' | 'shape' | 'icon';

export interface InsertMenuState {
  // UI State (non-persistent)
  isOpen: boolean;
  activeSubmenu: SubmenuType | null;

  // User Preferences (persistent)
  preferences: InsertMenuPreferences;

  // Recent Templates (persistent, max 10)
  recentTemplates: RecentTemplate[];

  // Usage Analytics (persistent, local-only)
  usageStats: UsageStats;
}

export interface InsertMenuPreferences {
  lastUsedSubmenu: string;
  aiProvider: 'openai' | 'claude' | 'deepseek' | 'glm';
  defaultTemplate: string;
  autoSaveEnabled: boolean;
  // Add more preferences as needed
}

export interface RecentTemplate {
  id: string;
  name: string;
  type: string;
  timestamp: number;
}

export interface UsageStats {
  totalInsertions: number;
  templateCounts: Record<string, number>;
  lastUsed: number;
}

export interface StorageState {
  version: string;
  preferences: InsertMenuPreferences;
  recentTemplates: RecentTemplate[];
  usageStats: UsageStats;
}
```

#### 1.2 Zustand Store Implementation

Create `playground/state/useInsertMenuStore.ts`:

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { InsertMenuState, InsertMenuPreferences, RecentTemplate, SubmenuType } from './types';

const STORAGE_KEY = 'mermaid-to-excalidraw:insertMenu';
const STORAGE_VERSION = '1.0.0';

interface InsertMenuStore extends InsertMenuState {
  // Actions
  setOpen: (isOpen: boolean) => void;
  setActiveSubmenu: (submenu: SubmenuType | null) => void;
  updatePreferences: (preferences: Partial<InsertMenuPreferences>) => void;
  addRecentTemplate: (template: RecentTemplate) => void;
  recordInsertion: (templateId: string, templateName: string, templateType: string) => void;
  incrementTemplateUsage: (templateId: string) => void;
  clearRecentTemplates: () => void;
  resetState: () => void;
}

export const useInsertMenuStore = create<InsertMenuStore>()(
  persist(
    immer((set, get) => ({
      // Initial State
      isOpen: false,
      activeSubmenu: null,

      preferences: {
        lastUsedSubmenu: 'code',
        aiProvider: 'openai',
        defaultTemplate: 'flowchart-basic',
        autoSaveEnabled: true,
      },

      recentTemplates: [],

      usageStats: {
        totalInsertions: 0,
        templateCounts: {},
        lastUsed: 0,
      },

      // Actions
      setOpen: (isOpen: boolean) =>
        set((state) => {
          state.isOpen = isOpen;
        }),

      setActiveSubmenu: (submenu: SubmenuType | null) =>
        set((state) => {
          state.activeSubmenu = submenu;
          if (submenu) {
            state.preferences.lastUsedSubmenu = submenu;
          }
        }),

      updatePreferences: (newPreferences: Partial<InsertMenuPreferences>) =>
        set((state) => {
          Object.assign(state.preferences, newPreferences);
        }),

      addRecentTemplate: (template: RecentTemplate) =>
        set((state) => {
          // Remove existing entry if present
          state.recentTemplates = state.recentTemplates.filter(
            (t) => t.id !== template.id
          );

          // Add to beginning
          state.recentTemplates.unshift({
            ...template,
            timestamp: Date.now(),
          });

          // Keep only last 10
          if (state.recentTemplates.length > 10) {
            state.recentTemplates = state.recentTemplates.slice(0, 10);
          }
        }),

      recordInsertion: (templateId: string, templateName: string, templateType: string) =>
        set((state) => {
          // Update usage stats
          state.usageStats.totalInsertions += 1;
          state.usageStats.templateCounts[templateId] =
            (state.usageStats.templateCounts[templateId] || 0) + 1;
          state.usageStats.lastUsed = Date.now();

          // Add to recent templates
          const template: RecentTemplate = {
            id: templateId,
            name: templateName,
            type: templateType,
            timestamp: Date.now(),
          };

          get().addRecentTemplate(template);
        }),

      incrementTemplateUsage: (templateId: string) =>
        set((state) => {
          state.usageStats.templateCounts[templateId] =
            (state.usageStats.templateCounts[templateId] || 0) + 1;
        }),

      clearRecentTemplates: () =>
        set((state) => {
          state.recentTemplates = [];
        }),

      resetState: () =>
        set((state) => {
          // Keep preferences, reset analytics
          state.recentTemplates = [];
          state.usageStats = {
            totalInsertions: 0,
            templateCounts: {},
            lastUsed: 0,
          };
        }),
    })),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        preferences: state.preferences,
        recentTemplates: state.recentTemplates,
        usageStats: state.usageStats,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          console.log('InsertMenu state rehydrated from localStorage');
        }
      },
      migrate: (persistedState: any, version: number) => {
        // Handle future data migrations
        if (version < 1) {
          // Migration from version 0.x to 1.x
          console.log('Migrating InsertMenu state from version', version);
          // Add migration logic here if needed
        }
        return persistedState as InsertMenuState;
      },
    }
  )
);
```

### Phase 2: Storage Utilities

#### 2.1 Storage Manager

Create `playground/state/storage.ts`:

```typescript
export class StorageManager {
  private static instance: StorageManager;
  private isAvailable: boolean = false;
  private listeners: Set<(key: string, value: any) => void> = new Set();

  private constructor() {
    this.isAvailable = this.checkAvailability();
    this.setupStorageListener();
  }

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  private checkAvailability(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      console.warn('localStorage not available:', error);
      return false;
    }
  }

  private setupStorageListener(): void {
    if (typeof window !== 'undefined' && this.isAvailable) {
      window.addEventListener('storage', (event) => {
        if (event.key?.startsWith('mermaid-to-excalidraw:')) {
          try {
            const value = event.newValue ? JSON.parse(event.newValue) : null;
            this.listeners.forEach(listener => listener(event.key!, value));
          } catch (error) {
            console.error('Error parsing storage event:', error);
          }
        }
      });
    }
  }

  async setItem(key: string, value: any): Promise<boolean> {
    if (!this.isAvailable) return false;

    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error('Error setting localStorage item:', error);

      // Handle quota exceeded error
      if (error.name === 'QuotaExceededError') {
        this.handleQuotaExceeded();
      }

      return false;
    }
  }

  async getItem<T>(key: string, defaultValue?: T): Promise<T | null> {
    if (!this.isAvailable) return defaultValue || null;

    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch (error) {
      console.error('Error getting localStorage item:', error);
      return defaultValue || null;
    }
  }

  async removeItem(key: string): Promise<boolean> {
    if (!this.isAvailable) return false;

    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing localStorage item:', error);
      return false;
    }
  }

  getStorageSize(): number {
    if (!this.isAvailable) return 0;

    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  }

  private handleQuotaExceeded(): void {
    console.warn('localStorage quota exceeded, cleaning old data');

    try {
      // Get all mermaid-to-excalidraw keys
      const keys = Object.keys(localStorage).filter(key =>
        key.startsWith('mermaid-to-excalidraw:')
      );

      // Sort keys by timestamp or remove old items
      // For now, just clear and let user know
      keys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.error('Error removing item during cleanup:', error);
        }
      });

      // Show user notification if possible
      if (typeof window !== 'undefined' && window.alert) {
        alert('Storage quota exceeded. Some preferences have been reset.');
      }
    } catch (error) {
      console.error('Error during quota cleanup:', error);
    }
  }

  subscribe(listener: (key: string, value: any) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// Singleton instance
export const storageManager = StorageManager.getInstance();
```

#### 2.2 State Utils

Create `playground/state/utils.ts`:

```typescript
import { storageManager } from './storage';

export const isLocalStorageAvailable = (): boolean => {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

export const createStorageKey = (...parts: string[]): string => {
  return parts.join(':');
};

export const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
};

export const getRelativeTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

export const sanitizeTemplateData = (data: any): boolean => {
  // Basic validation for template data structure
  try {
    if (!data || typeof data !== 'object') return false;
    if ('recentTemplates' in data && !Array.isArray(data.recentTemplates)) return false;
    if ('usageStats' in data && typeof data.usageStats !== 'object') return false;
    return true;
  } catch {
    return false;
  }
};
```

### Phase 3: Custom React Hooks

#### 3.1 State Access Hook

Create `playground/hooks/useInsertMenuState.ts`:

```typescript
import { useCallback } from 'react';
import { useInsertMenuStore } from '../state/useInsertMenuStore';

export const useInsertMenuState = () => {
  const store = useInsertMenuStore();

  const recordTemplateInsertion = useCallback((
    templateId: string,
    templateName: string,
    templateType: string
  ) => {
    store.recordInsertion(templateId, templateName, templateType);
  }, [store]);

  const updatePreferences = useCallback((preferences: any) => {
    store.updatePreferences(preferences);
  }, [store]);

  const clearRecentTemplates = useCallback(() => {
    store.clearRecentTemplates();
  }, [store]);

  return {
    // State
    isOpen: store.isOpen,
    activeSubmenu: store.activeSubmenu,
    preferences: store.preferences,
    recentTemplates: store.recentTemplates,
    usageStats: store.usageStats,

    // Actions
    setOpen: store.setOpen,
    setActiveSubmenu: store.setActiveSubmenu,
    updatePreferences,
    recordTemplateInsertion,
    clearRecentTemplates,
    resetState: store.resetState,
  };
};
```

#### 3.2 Recent Templates Hook

Create `playground/hooks/useRecentTemplates.ts`:

```typescript
import { useCallback } from 'react';
import { useInsertMenuStore } from '../state/useInsertMenuStore';

export const useRecentTemplates = () => {
  const { recentTemplates, clearRecentTemplates } = useInsertMenuStore();

  const hasRecentTemplates = recentTemplates.length > 0;

  const addRecentTemplate = useCallback((template: {
    id: string;
    name: string;
    type: string;
  }) => {
    const recentTemplate = {
      id: template.id,
      name: template.name,
      type: template.type,
      timestamp: Date.now(),
    };
    // Store will handle the actual insertion with FIFO logic
  }, []);

  const removeRecentTemplate = useCallback((id: string) => {
    // This would need to be added to the store
    // For now, clear all and re-add others
  }, []);

  return {
    recentTemplates,
    addRecentTemplate,
    removeRecentTemplate,
    clearRecentTemplates,
    hasRecentTemplates,
  };
};
```

#### 3.3 Persisted Preferences Hook

Create `playground/hooks/usePersistedPreferences.ts`:

```typescript
import { useCallback } from 'react';
import { useInsertMenuStore } from '../state/useInsertMenuStore';
import type { InsertMenuPreferences } from '../state/types';

export const usePersistedPreferences = () => {
  const { preferences, updatePreferences } = useInsertMenuStore();

  const updatePreference = useCallback(<K extends keyof typeof preferences>(
    key: K,
    value: typeof preferences[K]
  ) => {
    updatePreferences({ [key]: value });
  }, [updatePreferences]);

  const resetPreferences = useCallback(() => {
    const defaults: InsertMenuPreferences = {
      lastUsedSubmenu: 'code',
      aiProvider: 'openai',
      defaultTemplate: 'flowchart-basic',
      autoSaveEnabled: true,
    };
    updatePreferences(defaults);
  }, [updatePreferences]);

  return {
    preferences,
    updatePreference,
    updatePreferences,
    resetPreferences,
  };
};
```

### Phase 4: Integration with Existing Components

#### 4.1 Update Diagram As Code Menu

Modify `playground/components/DiagramAsCodeMenu/DiagramAsCodeMenu.tsx` from Story 2.2:

```typescript
import React from 'react';
import { useInsertMenuState } from '../../hooks/useInsertMenuState';
import type { DiagramAsCodeMenuProps } from './types';

export const DiagramAsCodeMenu: React.FC<DiagramAsCodeMenuProps> = ({
  existingCode,
  onTemplateInsert: originalOnTemplateInsert
}) => {
  const { recordTemplateInsertion } = useInsertMenuState();

  const handleTemplateInsert = (content: string) => {
    // Call original handler
    originalOnTemplateInsert(content);

    // Track template usage
    const templateInfo = parseTemplateInfo(content);
    if (templateInfo) {
      recordTemplateInsertion(templateInfo.id, templateInfo.name, templateInfo.type);
    }
  };

  // Helper function to extract template info from content
  const parseTemplateInfo = (content: string) => {
    // Parse template name from comments
    const match = content.match(/%% (.+?) - (.+?)\n/);
    if (match) {
      return {
        id: match[1].toLowerCase().replace(/\s+/g, '-'),
        name: match[1].trim(),
        type: match[2].trim().toLowerCase(),
      };
    }
    return null;
  };

  return (
    <div className="diagram-as-code-menu">
      {/* Existing component content */}
      {/* Replace the original onTemplateInsert with handleTemplateInsert */}
    </div>
  );
};
```

#### 4.2 Update Main App Integration

Modify `playground/components/ExcalidrawApp.tsx`:

```typescript
import React, { useEffect } from 'react';
import { useInsertMenuState } from './hooks/useInsertMenuState';
import { InsertMenu } from './InsertMenu/InsertMenu';
import { DiagramAsCodeMenu } from './DiagramAsCodeMenu/DiagramAsCodeMenu';
import { ShapeLibrary } from './ShapeLibrary/ShapeLibrary';

export const ExcalidrawApp: React.FC = () => {
  const [mermaidCode, setMermaidCode] = useState('');
  const {
    activeSubmenu,
    isOpen,
    setActiveSubmenu,
    setOpen,
    preferences,
  } = useInsertMenuState();

  // Open last used submenu when menu opens
  useEffect(() => {
    if (isOpen && !activeSubmenu && preferences.lastUsedSubmenu) {
      setActiveSubmenu(preferences.lastUsedSubmenu as any);
    }
  }, [isOpen, activeSubmenu, preferences.lastUsedSubmenu, setActiveSubmenu]);

  const handleTemplateInsert = (content: string) => {
    setMermaidCode(content);
    setOpen(false); // Close menu after template insertion
  };

  return (
    <div className="excalidraw-app">
      <InsertMenu
        isOpen={isOpen}
        activeSubmenu={activeSubmenu}
        onSubmenuSelect={setActiveSubmenu}
        onMenuToggle={setOpen}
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

      {/* Other components */}
    </div>
  );
};
```

### Phase 5: Error Handling and Fallbacks

#### 5.1 Private Browsing Detection

Create a hook to detect private browsing mode:

```typescript
// hooks/usePrivateBrowsingWarning.ts
import { useState, useEffect } from 'react';
import { isLocalStorageAvailable } from '../state/utils';

export const usePrivateBrowsingWarning = () => {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    if (!isLocalStorageAvailable()) {
      setShowWarning(true);

      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setShowWarning(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, []);

  if (showWarning) {
    return (
      <div className="storage-warning">
        <div className="storage-warning__title">
          Preferences won't persist
        </div>
        <p className="storage-warning__message">
          You're using private browsing mode. Your preferences will only be saved during this session.
        </p>
      </div>
    );
  }

  return null;
};
```

#### 5.2 Storage Health Check

Create a utility to check storage health:

```typescript
// state/healthCheck.ts
import { storageManager } from './storage';

export const checkStorageHealth = () => {
  const health = {
    available: false,
    size: 0,
    warnings: [] as string[],
    errors: [] as string[],
  };

  try {
    health.available = storageManager.isAvailable;
    health.size = storageManager.getStorageSize();

    // Check storage size (warning if > 1MB, error if > 5MB)
    if (health.size > 1024 * 1024) { // 1MB
      health.warnings.push(`Storage usage: ${Math.round(health.size / 1024)}KB`);
    }
    if (health.size > 5 * 1024 * 1024) { // 5MB
      health.errors.push(`Storage usage critical: ${Math.round(health.size / (1024 * 1024))}MB`);
    }
  } catch (error) {
    health.errors.push('Storage check failed: ' + error.message);
  }

  return health;
};
```

## Testing Strategy

### 1. State Management Tests

Create `playground/state/__tests__/useInsertMenuStore.test.ts`:

```typescript
import { act, renderHook } from '@testing-library/react';
import { useInsertMenuStore } from '../useInsertMenuStore';

describe('useInsertMenuStore', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test('initializes with default state', () => {
    const { result } = renderHook(() => useInsertMenuStore());

    expect(result.current.isOpen).toBe(false);
    expect(result.current.activeSubmenu).toBe(null);
    expect(result.current.recentTemplates).toEqual([]);
    expect(result.current.preferences.lastUsedSubmenu).toBe('code');
  });

  test('records template insertion', () => {
    const { result } = renderHook(() => useInsertMenuStore());

    act(() => {
      result.current.recordInsertion('flowchart-basic', 'Basic Flowchart', 'flowchart');
    });

    expect(result.current.recentTemplates).toHaveLength(1);
    expect(result.current.recentTemplates[0].id).toBe('flowchart-basic');
    expect(result.current.usageStats.totalInsertions).toBe(1);
  });

  test('maintains FIFO queue for recent templates', () => {
    const { result } = renderHook(() => useInsertMenuStore());

    // Add 12 templates (more than limit of 10)
    for (let i = 0; i < 12; i++) {
      act(() => {
        result.current.recordInsertion(`template-${i}`, `Template ${i}`, 'test');
      });
    }

    expect(result.current.recentTemplates).toHaveLength(10);
    // Should have the 10 most recent (templates 11-2, since template 0 was pushed out)
    expect(result.current.recentTemplates[0].id).toBe('template-11');
    expect(result.current.recentTemplates[9].id).toBe('template-2');
  });
});
```

### 2. Storage Tests

Create `playground/state/__tests__/storage.test.ts`:

```typescript
import { storageManager } from '../storage';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn((index) => 'key' + index),
  __proto__: Object.create(Storage.prototype),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true,
});

describe('StorageManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('sets and retrieves items correctly', async () => {
    const testData = { test: 'value' };

    const setResult = await storageManager.setItem('test-key', testData);
    expect(setResult).toBe(true);
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'test-key',
      JSON.stringify(testData)
    );

    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(testData));
    const getResult = await storageManager.getItem('test-key');
    expect(getResult).toEqual(testData);
  });

  test('handles localStorage errors gracefully', async () => {
    mockLocalStorage.setItem.mockImplementation(() => {
      throw new Error('Storage error');
    });

    const result = await storageManager.setItem('test-key', 'value');
    expect(result).toBe(false);
  });

  test('detects quota exceeded errors', async () => {
    const error = new Error('QuotaExceededError');
    error.name = 'QuotaExceededError';
    mockLocalStorage.setItem.mockImplementation(() => {
      throw error;
    });

    // Spy on console.warn
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    const result = await storageManager.setItem('test-key', 'value');

    expect(result).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith('localStorage quota exceeded, cleaning old data');

    consoleSpy.mockRestore();
  });
});
```

### 3. Integration Tests

Create `playground/__tests__/state-integration.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ExcalidrawApp } from '../ExcalidrawApp';

describe('State Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('preferences persist across page reloads', async () => {
    const { unmount } = render(<ExcalidrawApp />);

    // Open menu and change preferences
    fireEvent.click(screen.getByRole('button', { name: /insert/i }));
    fireEvent.click(screen.getByText('Diagram as Code'));
    fireEvent.click(screen.getByText('Basic Flowchart'));

    // Wait for state to be saved
    await waitFor(() => {
      expect(localStorage.getItem('mermaid-to-excalidraw:insertMenu')).toBeTruthy();
    });

    // Unmount component (simulating page reload)
    unmount();

    // Re-render component
    render(<ExcalidrawApp />);

    // Preferences should be restored
    expect(screen.getByText('Basic Flowchart')).toBeInTheDocument();
  });

  test('recent templates track usage', async () => {
    render(<ExcalidrawApp />);

    // Create multiple templates
    const menuButton = screen.getByRole('button', { name: /insert/i });
    fireEvent.click(menuButton);
    fireEvent.click(screen.getByText('Diagram as Code'));

    // Create first template
    fireEvent.click(screen.getAllByText('Create')[0]);

    // Create second template
    fireEvent.click(screen.getAllByText('Create')[1]);

    // Wait for async state updates
    await waitFor(() => {
      const storedData = JSON.parse(localStorage.getItem('mermaid-to-excalidraw:insertMenu')!);
      expect(storedData.recentTemplates).toHaveLength(2);
    });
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

### 2. State Management Best Practices

- Keep state flat and normalized for optimal performance
- Use selectors to prevent unnecessary re-renders
- Batch multiple state changes together when possible
- Persist only essential data to localStorage
- Validate data on load to prevent corruption

### 3. Storage Security

- Never store sensitive information (passwords, tokens) in localStorage
- Validate data integrity on load
- Implement proper error handling for storage operations
- Respect private browsing mode and user privacy

### 4. Performance Optimization

- Use debounced writes to prevent excessive storage operations
- Implement efficient selectors with Zustand's subscription API
- Minimize serialized data size
- Use shallow comparisons where possible

## Debugging Tips

### 1. Store State Inspection

```typescript
// Add logging to track state changes
const useInsertMenuStore = create<InsertMenuStore>()(
  devtools(
    persist(
      // ... existing store
    ),
    {
      name: 'insert-menu-store',
    }
  )
);
```

### 2. Storage Debugging

```typescript
// Add storage health checks to console
const storageHealth = checkStorageHealth();
console.log('Storage health:', storageHealth);
```

### 3. Common Issues

- **State Not Persisting**: Check localStorage availability and quota
- **Data Corruption**: Validate data structure on rehydration
- **Cross-tab Issues**: Ensure storage event listeners are properly set up
- **Performance Problems**: Use browser DevTools to profile state operations

## Next Steps

1. **Study state management patterns**: Understand Zustand best practices
2. **Create development branch**: `git checkout -b feature/state-management-persistence`
3. **Implement Zustand store**: Set up type-safe state management
4. **Add storage utilities**: Create robust localStorage integration
5. **Implement custom hooks**: Build reusable state access patterns
6. **Add error handling**: Implement graceful fallbacks and warnings
7. **Integrate with components**: Update existing Insert Menu components
8. **Write comprehensive tests**: Unit tests, integration tests, error scenarios
9. **Performance optimization**: Benchmark and optimize state operations
10. **Add documentation**: Document state architecture and usage

## Resources

- **Zustand Documentation**: https://github.com/pmndrs/zustand
- **React State Management**: https://react.dev/learn/state-management
- **Web Storage API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- **localStorage Best Practices**: Security and performance considerations

## Support

For questions during development:
- Reference Zustand documentation for store configuration
- Use browser DevTools to inspect localStorage contents
- Test state changes across browser tabs
- Monitor performance with React DevTools Profiler
- Check quota limitations in different browsers

---

**Remember**: Story 2.4 provides the foundation for a personalized user experience. Focus on creating a robust, type-safe state management system that enhances user productivity while respecting privacy and performance constraints. The persistence layer should be invisible to users but provide seamless continuity across sessions.