# STORY-2.4: UI State Management and Persistence

**Epic**: Epic 2 - Insert Menu & UI Framework
**Story ID**: STORY-2.4
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 2

---

## User Story

**As a** playground user,
**I want** my Insert menu preferences and recent selections to persist across sessions,
**so that** my workflow is efficient on repeat visits.

---

## Business Value

- **User Experience**: Remembering preferences reduces friction and improves user satisfaction
- **Productivity**: Fast access to recently used templates saves time and effort
- **Personalization**: Each user's playground adapts to their individual usage patterns
- **Retention**: Personalized experiences increase user engagement and return visits

---

## Acceptance Criteria

### AC1: State Management Implementation
- [ ] Choose and implement state management solution:
  - **Option A**: Zustand (recommended, 1KB, simple API)
  - **Option B**: React Context (no dependency, more boilerplate)
- [ ] Create `InsertMenuContext.tsx` or `useInsertMenuStore.ts`
- [ ] Define comprehensive state schema:
  ```typescript
  interface InsertMenuState {
    // UI State
    isOpen: boolean;
    activeSubmenu: 'ai' | 'code' | 'catalog' | 'shape' | 'icon' | null;

    // User Preferences
    preferences: {
      lastUsedSubmenu: string;
      aiProvider: 'openai' | 'claude' | 'deepseek' | 'glm';
      defaultTemplate: string;
      autoSaveEnabled: boolean;
    };

    // Recent Items (FIFO queue, max 10)
    recentTemplates: Array<{
      id: string;
      name: string;
      type: string;
      timestamp: number;
    }>;

    // Usage Analytics (local only)
    usageStats: {
      totalInsertions: number;
      templateCounts: Record<string, number>;
      lastUsed: number;
    };
  }
  ```
- [ ] State management follows React 18.2 best practices
- [ ] Store is type-safe with TypeScript interfaces

### AC2: localStorage Integration and Data Persistence
- [ ] Implement localStorage wrapper with error handling
- [ ] Storage key: `mermaid-to-excalidraw:insertMenu`
- [ ] Automatic state persistence on state changes
- [ ] State loading on playground initialization
- [ ] Data structure format:
  ```json
  {
    "version": "1.0.0",
    "preferences": {
      "lastUsedSubmenu": "code",
      "aiProvider": "openai",
      "defaultTemplate": "flowchart-basic",
      "autoSaveEnabled": true
    },
    "recentTemplates": [
      {
        "id": "flowchart-basic",
        "name": "Basic Flowchart",
        "type": "flowchart",
        "timestamp": 1697829123000
      }
    ],
    "usageStats": {
      "totalInsertions": 15,
      "templateCounts": {
        "flowchart-basic": 8,
        "arch-microservices": 4,
        "seq-oauth": 3
      },
      "lastUsed": 1697829123000
    }
  }
  ```

### AC3: Recent Templates Tracking System
- [ ] Track last 10 inserted templates with metadata
- [ ] Store template ID, display name, type, and timestamp
- [ ] Implement FIFO queue logic:
  - Add new template to beginning of array
  - Remove oldest template when array exceeds 10 items
  - Prevent duplicate entries (move existing to front)
- [ ] Recent items available for "Recent" submenu (future story)
- [ ] Template usage counts increment automatically
- [ ] Track usage frequency for analytics

### AC4: Session vs. Persistent State Management
- [ ] **Session State** (sessionStorage):
  - Menu open/closed state during browser session
  - Temporary filter states (search, category selection)
  - Cleared automatically when browser tab closes
- [ ] **Persistent State** (localStorage):
  - User preferences and settings
  - Recent templates list
  - Usage statistics and analytics
  - Survives browser restarts and page refreshes
- [ ] **Memory State** (React state):
  - UI interaction states (hover, focus)
  - Temporary modal/dialog states
  - Animation states
- [ ] Clear separation between state types with appropriate storage

### AC5: Error Handling and Graceful Fallbacks
- [ ] localStorage availability detection:
  ```typescript
  function isLocalStorageAvailable(): boolean {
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
  ```
- [ ] Quota exceeded error handling:
  - Detect localStorage quota limits (typically 5-10MB)
  - Clear old data when approaching limit
  - Show user-friendly warning when storage is full
- [ ] Private browsing mode detection:
  - Fall back to in-memory state when localStorage unavailable
  - Show subtle notification: "Preferences won't persist in private browsing"
  - Maintain full functionality during current session
- [ ] Data corruption recovery:
  - Validate stored data structure on load
  - Reset to defaults if data is corrupted
  - Log errors for debugging without breaking user experience

### AC6: State Synchronization and Performance
- [ ] Debounced state persistence (300ms delay)
- [ ] Batch multiple state changes into single storage write
- [ ] Prevent unnecessary re-renders with proper state selectors
- [ ] State changes propagate efficiently to all components
- [ ] Performance targets:
  - State read: < 1ms
  - State write: < 5ms
  - Component re-render: < 2ms

---

## Integration Verification

### IV1: Existing Playground State Compatibility
**Verification Steps**:
- [ ] Insert menu state doesn't interfere with existing Excalidraw scene storage
- [ ] No localStorage key conflicts with existing playground data
- [ ] Insert menu state updates don't trigger Excalidraw re-renders
- [ ] Memory usage remains within acceptable limits (< 50MB for state)

**Test**: Monitor browser memory and localStorage usage during extensive testing

---

### IV2: Cross-Tab State Synchronization
**Verification Steps**:
- [ ] State changes in one tab reflect in other tabs
- [ ] Storage events properly handled for real-time sync
- [ ] No race conditions or data corruption during concurrent usage
- [ ] Tab isolation maintained for session-specific state

**Test**: Open multiple playground tabs, test state changes across tabs

---

### IV3: Performance Impact Assessment
**Verification Steps**:
- [ ] State management adds < 10ms to page load time
- [ ] State persistence operations don't block UI thread
- [ ] Component re-renders minimized and optimized
- [ ] localStorage usage remains under 1MB

**Test**: Use Chrome DevTools Performance tab to measure impact

---

## Technical Implementation

### File Structure
```
playground/state/
├── InsertMenuContext.tsx           # React Context (if using Context)
├── useInsertMenuStore.ts           # Zustand store (if using Zustand)
├── types.ts                        # State type definitions
├── storage.ts                      # localStorage wrapper
├── migrations.ts                   # Data migration utilities
├── utils.ts                        # State utilities and helpers
└── selectors.ts                    # Optimized state selectors

playground/hooks/
├── useInsertMenuState.ts           # Custom hook for state access
├── useRecentTemplates.ts           # Hook for recent templates
├── usePersistedPreferences.ts      # Hook for preferences
└── useStateWithStorage.ts          # Generic storage hook
```

### Zustand Implementation (Recommended)

```typescript
// useInsertMenuStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { InsertMenuState, InsertMenuPreferences } from './types';

const STORAGE_KEY = 'mermaid-to-excalidraw:insertMenu';
const STORAGE_VERSION = '1.0.0';

interface InsertMenuStore extends InsertMenuState {
  // Actions
  setOpen: (isOpen: boolean) => void;
  setActiveSubmenu: (submenu: string | null) => void;
  updatePreferences: (preferences: Partial<InsertMenuPreferences>) => void;
  addRecentTemplate: (template: RecentTemplate) => void;
  incrementTemplateUsage: (templateId: string) => void;
  clearRecentTemplates: () => void;
  resetState: () => void;

  // Analytics
  recordInsertion: (templateId: string, templateName: string, templateType: string) => void;
  getUsageStats: () => UsageStats;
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

      setActiveSubmenu: (submenu: string | null) =>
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
          // Keep only essential state, reset everything else
          state.recentTemplates = [];
          state.usageStats = {
            totalInsertions: 0,
            templateCounts: {},
            lastUsed: 0,
          };
          state.preferences = {
            lastUsedSubmenu: 'code',
            aiProvider: 'openai',
            defaultTemplate: 'flowchart-basic',
            autoSaveEnabled: true,
          };
        }),

      getUsageStats: () => get().usageStats,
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
          console.log('InsertMenu state rehydrated');
        }
      },
      migrate: (persistedState: any, version: number) => {
        // Handle future data migrations
        if (version < 1) {
          // Migration from version 0.x to 1.x
          console.log('Migrating InsertMenu state from version', version);
        }
        return persistedState as InsertMenuState;
      },
    }
  )
);
```

### Storage Utilities

```typescript
// storage.ts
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

  subscribe(listener: (key: string, value: any) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// Singleton instance
export const storageManager = StorageManager.getInstance();
```

### Custom Hooks

```typescript
// hooks/useInsertMenuState.ts
import { useCallback, useEffect } from 'react';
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

// hooks/useRecentTemplates.ts
export const useRecentTemplates = () => {
  const { recentTemplates, addRecentTemplate, clearRecentTemplates } = useInsertMenuStore();

  return {
    recentTemplates,
    addRecentTemplate,
    clearRecentTemplates,
    hasRecentTemplates: recentTemplates.length > 0,
  };
};

// hooks/usePersistedPreferences.ts
export const usePersistedPreferences = () => {
  const { preferences, updatePreferences } = useInsertMenuStore();

  const updatePreference = useCallback(<K extends keyof typeof preferences>(
    key: K,
    value: typeof preferences[K]
  ) => {
    updatePreferences({ [key]: value });
  }, [updatePreferences]);

  return {
    preferences,
    updatePreference,
    updatePreferences,
  };
};
```

### Type Definitions

```typescript
// types.ts
export interface InsertMenuState {
  isOpen: boolean;
  activeSubmenu: SubmenuType | null;
  preferences: InsertMenuPreferences;
  recentTemplates: RecentTemplate[];
  usageStats: UsageStats;
}

export type SubmenuType = 'ai' | 'code' | 'catalog' | 'shape' | 'icon';

export interface InsertMenuPreferences {
  lastUsedSubmenu: string;
  aiProvider: 'openai' | 'claude' | 'deepseek' | 'glm';
  defaultTemplate: string;
  autoSaveEnabled: boolean;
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

---

## SCSS Styling (for UI components that display state)

```scss
// State-dependent UI styles
.recent-templates {
  &__empty {
    text-align: center;
    padding: 20px;
    color: var(--color-text-secondary);
    font-style: italic;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    border-radius: 4px;
    cursor: pointer;
    transition: background 200ms ease-out;

    &:hover {
      background: var(--color-hover);
    }

    &-info {
      flex: 1;
    }

    &-name {
      font-size: 14px;
      font-weight: 500;
      color: var(--color-text-primary);
    }

    &-meta {
      font-size: 12px;
      color: var(--color-text-secondary);
    }

    &-remove {
      padding: 4px;
      background: none;
      border: none;
      color: var(--color-text-secondary);
      cursor: pointer;
      border-radius: 2px;

      &:hover {
        background: var(--color-danger);
        color: white;
      }
    }
  }
}

.usage-stats {
  &__summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }

  &__metric {
    text-align: center;
    padding: 12px;
    background: var(--color-background);
    border-radius: 6px;
    border: 1px solid var(--color-border);

    &-value {
      font-size: 24px;
      font-weight: 600;
      color: var(--color-primary);
    }

    &-label {
      font-size: 12px;
      color: var(--color-text-secondary);
      margin-top: 4px;
    }
  }

  &__templates {
    margin-top: 16px;

    &-title {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    &-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    &-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 8px;
      font-size: 12px;

      &-name {
        color: var(--color-text-primary);
      }

      &-count {
        color: var(--color-text-secondary);
        font-weight: 500;
      }
    }
  }
}

.storage-warning {
  background: #FFF3CD;
  border: 1px solid #FFEAA7;
  color: #856404;
  padding: 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 16px;

  &__title {
    font-weight: 600;
    margin-bottom: 4px;
  }

  &__message {
    margin: 0;
  }
}
```

---

## Test Cases

### Test Case 1: State Persistence Across Sessions
**Environment**: Desktop browser

**Steps**:
1. Open Insert Menu → Diagram as Code
2. Create a Flowchart template
3. Close browser tab completely
4. Reopen playground in new tab
5. Check recent templates and preferences

**Expected Output**:
- Recent templates list contains the Flowchart template
- Last used submenu shows "code"
- Usage stats show 1 total insertion
- All preferences preserved from previous session

---

### Test Case 2: Recent Templates FIFO Behavior
**Environment**: Desktop browser

**Steps**:
1. Create 12 different templates (more than the 10 limit)
2. Check the recent templates list after each insertion
3. Verify the oldest template is removed

**Expected Output**:
- After 10 insertions: All 10 templates in recent list
- After 11th insertion: Oldest template removed, newest added
- After 12th insertion: Second oldest removed, newest added
- List always contains exactly 10 most recent templates

---

### Test Case 3: Safari Private Mode Fallback
**Environment**: Safari browser in Private mode

**Steps**:
1. Open Safari in Private browsing mode
2. Open playground
3. Create some templates and change preferences
4. Refresh the page

**Expected Output**:
- Warning toast: "Preferences won't persist in private browsing"
- All functionality works during the session
- State lost on page refresh (expected in private mode)
- No JavaScript errors related to localStorage

---

### Test Case 4: Cross-Tab State Synchronization
**Environment**: Multiple browser tabs

**Steps**:
1. Open playground in Tab A
2. Open playground in Tab B
3. Create template in Tab A
4. Check recent templates in Tab B
5. Change preferences in Tab B
6. Check preferences in Tab A

**Expected Output**:
- Template created in Tab A appears in Tab B's recent templates
- Preference changes in Tab B reflect in Tab A
- Both tabs maintain synchronized state
- No race conditions or data corruption

---

### Test Case 5: Storage Quota Management
**Environment**: Browser with limited localStorage

**Steps**:
1. Fill localStorage with large amount of data
2. Try to save more insert menu state
3. Monitor for quota exceeded errors
4. Test cleanup behavior

**Expected Output**:
- Graceful handling of quota exceeded errors
- Old data cleared to make room for new data
- User-friendly notification if storage is full
- State management continues to function

---

### Test Case 6: Performance Impact Measurement
**Environment**: Chrome DevTools Performance tab

**Steps**:
1. Open Chrome DevTools Performance tab
2. Start recording
3. Perform 50 rapid state changes (open/close menu, switch tabs, create templates)
4. Stop recording and analyze results

**Expected Output**:
- State read operations: < 1ms average
- State write operations: < 5ms average
- Component re-renders: < 2ms average
- No noticeable UI lag or jank
- Memory usage remains stable

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved by maintainer
- [ ] Unit tests written for:
  - State management store/Context
  - Storage utilities and error handling
  - Recent templates FIFO logic
  - Preference persistence
  - Usage stats tracking
- [ ] Integration tests cover:
  - Cross-tab synchronization
  - Storage quota management
  - Private mode fallbacks
  - Data migration scenarios
- [ ] Performance benchmarks met:
  - State operations within specified time limits
  - Memory usage within acceptable limits
  - No UI blocking during persistence operations
- [ ] Error handling tested:
  - localStorage unavailable
  - Storage quota exceeded
  - Data corruption scenarios
  - Network interruptions
- [ ] Documentation updated:
  - State management architecture
  - API documentation for store/Context
  - Migration guide for future updates
- [ ] No regression in existing functionality
- [ ] Browser compatibility verified (Chrome, Firefox, Safari, Edge)

---

## Dependencies

**Blocked By**:
- STORY-2.1 (Insert Menu Core Component) - provides the UI that needs state management

**Enhances**:
- STORY-2.2 (Diagram as Code) - tracks recent templates
- STORY-2.3 (Shape Library) - tracks recent shape usage
- STORY-3.5 (AI Features) - stores AI provider preferences
- STORY-4.2 (Template Catalog) - tracks template usage

**External Dependencies**:
- React 18.2.0 (existing)
- Zustand (optional, recommended) - 1KB state management library
- localStorage browser API
- sessionStorage browser API

---

## Reference Documentation

- **Architecture**: docs/architecture.md (Section 5.1.1, 5.2) - State management patterns
- **PRD**: docs/prd.md (FR22, FR23) - Persistence requirements
- **Epic**: docs/epics/epic-2-insert-menu-ui.md - Epic 2 context
- **Zustand Documentation**: https://github.com/pmndrs/zustand
- **Web Storage API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API

---

## Notes for Developers

### 1. State Management Strategy
- Zustand recommended for simplicity and performance
- Context API as fallback if avoiding dependencies
- Keep state structure flat for optimal performance
- Use proper TypeScript typing for type safety

### 2. Data Persistence Best Practices
- Debounce writes to prevent excessive storage operations
- Use JSON serialization for complex data structures
- Include version numbers for future data migrations
- Validate data on load to prevent corruption

### 3. Error Recovery Strategies
- Graceful degradation when storage unavailable
- Automatic cleanup of corrupted data
- User notifications for storage issues
- Fallback to in-memory state when needed

### 4. Performance Optimization
- Minimize state updates to prevent excessive re-renders
- Use selectors for efficient state subscriptions
- Batch multiple state changes together
- Avoid storing large objects in state

### 5. Privacy and Security
- No sensitive data stored in localStorage
- Usage analytics kept local-only
- Clear data export/import capabilities
- Respect private browsing modes

### 6. Future Extensibility
- Design schema to accommodate new features
- Plan for data migration strategies
- Consider user preferences export/import
- Design for analytics without privacy concerns

---

## Story Points Breakdown

- **State Management Setup**: 1 point (Zustand store + types)
- **localStorage Integration**: 0.5 points (wrapper + error handling)
- **Recent Templates Logic**: 0.5 points (FIFO queue + tracking)
- **Preferences Management**: 0.5 points (CRUD operations)
- **Usage Analytics**: 0.5 points (statistics tracking)
- **Error Handling & Fallbacks**: 0.5 points (private mode, quota)
- **Testing & Documentation**: 0.5 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Last Updated**: 2025-10-20
**Estimated Hours**: 12-15 hours (3-4 days for single developer)