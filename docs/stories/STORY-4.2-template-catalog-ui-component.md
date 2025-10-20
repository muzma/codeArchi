# STORY-4.2: Template Catalog UI Component - Detailed Story Card

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.2
**Priority**: High
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** playground user,
**I want** a browsable template catalog with search and filtering,
**so that** I can quickly find and insert relevant diagram templates.

---

## Business Value

- **User Productivity**: Templates save time vs. creating from scratch
- **Inspiration**: Browsing templates sparks ideas for users
- **Onboarding**: Beginners learn Mermaid syntax from examples
- **Professional Quality**: High-quality templates elevate user output

---

## Story Context

### Existing System Integration:

- **Integrates with**: STORY-2.1 InsertMenu framework and STORY-4.1 template data structure
- **Technology**: React 18.2.0, TypeScript, STORY-4.1 template loading system
- **Follows pattern**: Existing modal/dialog patterns from STORY-3.4
- **Touch points**:
  - `playground/components/InsertMenu/` directory structure (from STORY-2.1)
  - STORY-4.1 template loading and validation system
  - Existing modal component patterns
  - Current responsive design system
  - STORY-2.5 accessibility patterns

### Current System Context:

- InsertMenu framework established in STORY-2.1 provides entry point
- Template data structure from STORY-4.1 provides content and loading system
- Modal patterns from STORY-3.4 provide UI foundation
- Responsive design patterns established in STORY-2.1
- Accessibility standards from STORY-2.5 available for implementation

---

## Acceptance Criteria

### AC1: DiagramCatalog Component Structure
- [ ] Create `playground/components/InsertMenu/DiagramCatalog.tsx` component
- [ ] Component opened from Insert Menu → "Diagram Catalog"
- [ ] Modal/panel layout (full-screen on mobile, 80% viewport on desktop)
- [ ] Three main sections:
  - **Header**: Title, search bar, filter controls, close button
  - **Sidebar** (desktop only): Category tabs, difficulty filter
  - **Main area**: Template grid with cards
- [ ] Responsive breakpoints:
  - Desktop (1920px+): 3-4 columns, sidebar visible
  - Tablet (768px-1919px): 2-3 columns, collapsible sidebar
  - Mobile (< 768px): 1 column, drawer-style sidebar

### AC2: Category Tabs with Counts
- [ ] Category tabs display:
  - "All" (default, shows all templates)
  - "Architecture" (shows count, e.g., "Architecture (24)")
  - "Data Models" (shows count)
  - "Sequence" (shows count)
  - "Flowchart" (shows count)
  - "GitGraph" (shows count)
  - "Other" (shows count)
- [ ] Active tab highlighted (border or background color)
- [ ] Click tab filters templates to that category
- [ ] Tab counts update dynamically based on search results
- [ ] Keyboard navigation: Arrow keys move between tabs, Enter activates

### AC3: Search Bar with Debounced Input
- [ ] Search bar in header:
  - Placeholder: "Search templates..."
  - Search icon inside input field
  - Clear button (X) appears when text entered
- [ ] Search triggers on:
  - Input change (debounced 300ms)
  - Enter key press (immediate, no debounce)
- [ ] Search matches:
  - Template title (case-insensitive)
  - Template description
  - Template tags
- [ ] Search results highlight matched terms (optional enhancement)
- [ ] Empty search shows all templates
- [ ] No results state: "No templates found for '[query]'. Try different keywords."

### AC4: Template Card Design
- [ ] Template card displays:
  - **Preview Image**: SVG/PNG thumbnail (150px × 100px)
  - **Title**: Template title (truncated if > 50 chars)
  - **Difficulty Badge**: Beginner/Intermediate/Advanced with color coding:
    - Beginner: Green
    - Intermediate: Yellow
    - Advanced: Red
  - **Category Badge**: Small badge showing category
  - **Description**: First 100 characters (truncated with "...")
  - **Tags**: Up to 3 tags displayed as small pills
- [ ] Hover state:
  - Slight shadow increase
  - "View Details" button appears
  - Border highlight
- [ ] Click card opens detail view (modal or expanded card)
- [ ] Card aspect ratio consistent (prevents layout shift)

### AC5: Template Detail View
- [ ] Click card opens detail modal with:
  - **Large Preview**: Full-size diagram preview (400px × 300px)
  - **Title & Metadata**:
    - Template title
    - Category, difficulty, author (if available)
  - **Full Description**: Complete description text
  - **All Tags**: All tags displayed
  - **Mermaid Code Preview**: Code snippet (syntax-highlighted, read-only)
  - **Customization Variables**: If template has variables, show form inputs
  - **Actions**: "Insert Template" and "Close" buttons
- [ ] Modal can be closed with Escape key or clicking outside
- [ ] Detail view responsive (mobile adjusts layout)

### AC6: Filtering System
- [ ] Filter controls in sidebar (desktop) or header (mobile):
  - **Difficulty**: Multi-select checkboxes (Beginner, Intermediate, Advanced)
  - **Tags**: Popular tags as clickable pills, "Show More" for less common
  - **Reset Filters**: Button to clear all filters
- [ ] Filters combine with search query (AND logic)
- [ ] Filter state reflected in URL (for bookmarking/sharing)
- [ ] Active filters show as removable pills above results
- [ ] Filter count shows "X templates selected"

### AC7: Loading States and Error Handling
- [ ] Initial loading state:
  - Skeleton cards while templates load
  - Loading spinner in header
  - "Loading templates..." message
- [ ] Search loading state:
  - Search input shows loading indicator
  - Results fade during search
- [ ] Error states:
  - Network error: "Failed to load templates. Please refresh."
  - No templates: "No templates available. Check back later!"
  - Search error: "Search failed. Please try again."
- [ ] Retry buttons for error states

### AC8: Template Insertion Workflow
- [ ] "Insert Template" button triggers:
  - Confirmation if canvas has content: "Replace current diagram?"
  - Template customization (if variables exist)
  - Mermaid code insertion into canvas
  - Close catalog modal
  - Focus returns to canvas
- [ ] Template variables processing:
  - Show form inputs for each variable
  - Use default values from template
  - Validate required variables before insertion
  - Preview updates as user modifies variables
- [ ] Success feedback: Toast message "Template inserted successfully!"

### AC9: Performance Optimization
- [ ] Virtual scrolling for template grid (if > 50 templates)
- [ ] Lazy loading of preview images
- [ ] Debounced search input (300ms)
- [ ] Image optimization and WebP format support
- [ ] Cache search results for repeated queries
- [ ] Component memoization to prevent unnecessary re-renders

### AC10: Accessibility Compliance
- [ ] Full keyboard navigation:
  - Tab through all interactive elements
  - Arrow keys for category navigation
  - Enter/Space to activate buttons
  - Escape to close modals
- [ ] Screen reader support:
  - ARIA labels for all interactive elements
  - Live regions for search results count
  - Semantic HTML structure
  - Alternative text for preview images
- [ ] High contrast mode support
- [ ] Focus management:
  - Focus trapped in modals
  - Focus returns to trigger element after close
  - Visible focus indicators

### AC11: Integration Requirements
- [ ] Integrates with STORY-2.1 InsertMenu framework
- [ ] Uses STORY-4.1 template loading system
- [ ] Follows existing modal patterns from STORY-3.4
- [ ] Maintains existing Mermaid rendering functionality
- [ ] Compatible with current responsive design system

### AC12: Quality Requirements
- [ ] Component follows established React/TypeScript patterns
- [ ] Performance meets requirements (< 100ms initial load)
- [ ] Error handling covers all failure scenarios
- [ ] Accessibility meets WCAG 2.1 Level AA standards
- [ ] Code is thoroughly tested and documented

---

## Technical Notes

- **Integration Approach**: Extend STORY-2.1 InsertMenu with template catalog functionality
- **Existing Pattern Reference**: Follow modal patterns from STORY-3.4, responsive design from STORY-2.1
- **Key Constraints**: Must handle 70+ templates efficiently while maintaining performance

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC10)
- [ ] Integration requirements verified (AC11)
- [ ] Quality requirements met (AC12)
- [ ] Template catalog accessible from InsertMenu
- [ ] Search and filtering work seamlessly
- [ ] Template insertion workflow complete
- [ ] Performance benchmarks met
- [ ] Accessibility compliance verified

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Performance issues with large template sets
- **Mitigation**: Virtual scrolling, lazy loading, and caching strategies
- **Rollback**: Remove catalog from InsertMenu, existing functionality preserved

### Compatibility Verification:

- [ ] No breaking changes to existing InsertMenu functionality
- [ ] Existing modal and responsive patterns preserved
- [ ] STORY-4.1 template system integration maintained
- [ ] Accessibility patterns follow established standards

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in development session (~5-7 hours)
- [ ] Integration approach builds on existing UI components
- [ ] Performance strategies support template growth
- [ ] Accessibility requirements are achievable

### Clarity Check:

- [ ] Component requirements are clearly specified
- [ ] UI/UX design is well-defined
- [ ] Integration points with existing system are clear
- [ ] Success criteria are measurable and testable

---

## Integration Verification

### IV1: InsertMenu Integration
**Verification Steps**:
- [ ] Click "Diagram Catalog" in InsertMenu (STORY-2.1)
- [ ] Verify catalog modal opens correctly
- [ ] Test catalog closes and returns focus to InsertMenu
- [ ] Validate catalog styling matches existing InsertMenu components
- [ ] Test responsive behavior matches InsertMenu patterns

**Test**: Manual integration test with STORY-2.1 InsertMenu

---

### IV2: Template Loading Integration
**Verification Steps**:
- [ ] Verify templates load using STORY-4.1 system
- [ ] Test error handling when templates fail to load
- [ ] Validate template data displays correctly in UI
- [ ] Test template search uses STORY-4.1 search functionality
- [ ] Verify template insertion uses existing Mermaid rendering

**Test**: Integration test with STORY-4.1 template system

---

### IV3: Responsive Design Integration
**Verification Steps**:
- [ ] Test desktop layout (3-4 columns, sidebar visible)
- [ ] Test tablet layout (2-3 columns, collapsible sidebar)
- [ ] Test mobile layout (1 column, drawer sidebar)
- [ ] Verify responsive breakpoints match existing patterns
- [ ] Test orientation changes and layout adaptation

**Test**: Responsive testing across device sizes

---

### IV4: Accessibility Integration
**Verification Steps**:
- [ ] Test keyboard navigation through entire catalog
- [ ] Verify screen reader announces all relevant information
- [ ] Test ARIA labels and roles match STORY-2.5 patterns
- [ ] Validate focus management in modals
- [ ] Test high contrast mode compatibility

**Test**: Accessibility testing with screen readers and keyboard

---

## Technical Implementation

### File Structure
```
playground/components/InsertMenu/
├── DiagramCatalog.tsx            # Main catalog component
├── DiagramCatalogSidebar.tsx     # Category and filter sidebar
├── TemplateCard.tsx              # Individual template card
├── TemplateDetail.tsx            # Template detail modal
├── TemplateGrid.tsx              # Template grid container
├── SearchBar.tsx                 # Search input component
├── FilterControls.tsx            # Filter controls
├── LoadingStates.tsx             # Loading and error components
└── styles/
    ├── DiagramCatalog.scss
    ├── TemplateCard.scss
    └── TemplateDetail.scss
```

### Dependencies
- React 18.2.0 (existing)
- STORY-4.1 template loading system
- STORY-2.1 InsertMenu framework
- Existing Mermaid rendering system
- STORY-2.5 accessibility patterns
- STORY-3.4 modal patterns

### Component Architecture

```typescript
// DiagramCatalog.tsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { TemplateLoader } from '../../data/utils/templateLoader';
import type { Template, TemplateCategory } from '../../types/template';
import { DiagramCatalogSidebar } from './DiagramCatalogSidebar';
import { TemplateGrid } from './TemplateGrid';
import { SearchBar } from './SearchBar';
import { TemplateDetail } from './TemplateDetail';

interface DiagramCatalogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertTemplate: (mermaidCode: string, variables?: Record<string, any>) => void;
  hasExistingContent: boolean;
}

export const DiagramCatalog: React.FC<DiagramCatalogProps> = ({
  isOpen,
  onClose,
  onInsertTemplate,
  hasExistingContent
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<{
    difficulty: string[];
    tags: string[];
  }>({ difficulty: [], tags: [] });

  const templateLoader = useMemo(() => new TemplateLoader(), []);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoading(true);
        const loadedTemplates = await templateLoader.loadAllTemplates();
        setTemplates(loadedTemplates);
        setError(null);
      } catch (err) {
        setError('Failed to load templates');
        console.error('Template loading error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && templates.length === 0) {
      loadTemplates();
    }
  }, [isOpen, templates.length, templateLoader]);

  const filteredTemplates = useMemo(() => {
    let filtered = templates;

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Difficulty filter
    if (selectedFilters.difficulty.length > 0) {
      filtered = filtered.filter(t => selectedFilters.difficulty.includes(t.difficulty));
    }

    // Tags filter
    if (selectedFilters.tags.length > 0) {
      filtered = filtered.filter(t =>
        selectedFilters.tags.some(tag => t.tags.includes(tag))
      );
    }

    return filtered;
  }, [templates, selectedCategory, searchQuery, selectedFilters]);

  const handleInsertTemplate = useCallback((template: Template, variables?: Record<string, any>) => {
    if (hasExistingContent) {
      if (!confirm('Replace current diagram with this template?')) {
        return;
      }
    }

    onInsertTemplate(template.mermaidCode, variables);
    onClose();
  }, [hasExistingContent, onInsertTemplate, onClose]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="large">
      <div className="diagram-catalog">
        <header className="catalog-header">
          <h2>Diagram Templates</h2>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search templates..."
          />
          <button className="close-button" onClick={onClose}>
            <CloseIcon />
          </button>
        </header>

        <div className="catalog-content">
          <DiagramCatalogSidebar
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedFilters={selectedFilters}
            onFiltersChange={setSelectedFilters}
            templates={templates}
          />

          <main className="catalog-main">
            {loading ? (
              <LoadingState />
            ) : error ? (
              <ErrorState message={error} onRetry={() => window.location.reload()} />
            ) : (
              <TemplateGrid
                templates={filteredTemplates}
                onTemplateSelect={setSelectedTemplate}
                onInsertTemplate={handleInsertTemplate}
              />
            )}
          </main>
        </div>

        {selectedTemplate && (
          <TemplateDetail
            template={selectedTemplate}
            onClose={() => setSelectedTemplate(null)}
            onInsert={handleInsertTemplate}
          />
        )}
      </div>
    </Modal>
  );
};
```

---

## Test Cases

### Test Case 1: Complete Template Discovery Workflow
**Environment**: End-to-end browser test

**Steps**:
1. Open InsertMenu and click "Diagram Catalog"
2. Browse different categories
3. Search for "microservices"
4. Apply difficulty filter (Intermediate)
5. Click on a template card
6. View template details
7. Insert template into canvas

**Expected Output**:
- Catalog opens smoothly from InsertMenu
- Categories filter correctly
- Search returns relevant results
- Filters combine properly
- Template detail view shows complete information
- Template inserts successfully into canvas

---

### Test Case 2: Search and Filtering Performance
**Environment**: Performance testing with 70+ templates

**Steps**:
1. Load catalog with full template set
2. Measure initial load time
3. Test search response time with various queries
4. Test filter combinations
5. Test rapid search input changes
6. Verify virtual scrolling performance

**Expected Output**:
- Initial load < 500ms
- Search responses < 200ms
- Filter combinations < 100ms
- No UI jank during rapid input
- Smooth scrolling with large template sets

---

### Test Case 3: Responsive Design Testing
**Environment**: Multiple device sizes and orientations

**Steps**:
1. Test desktop layout (1920px+ width)
2. Test tablet layout (768px-1919px)
3. Test mobile layout (< 768px)
4. Test orientation changes
5. Test sidebar behavior on different sizes
6. Verify template grid adapts correctly

**Expected Output**:
- Desktop shows 3-4 columns with persistent sidebar
- Tablet shows 2-3 columns with collapsible sidebar
- Mobile shows 1 column with drawer sidebar
- Layout transitions are smooth
- No horizontal scrolling or layout overflow

---

### Test Case 4: Accessibility Testing
**Environment**: Screen reader and keyboard navigation

**Steps**:
1. Navigate entire catalog using only keyboard
2. Test with screen reader (NVDA/JAWS)
3. Verify ARIA labels and announcements
4. Test high contrast mode
5. Validate focus management
6. Test form controls and custom interactions

**Expected Output**:
- Full keyboard navigation works
- Screen reader announces all relevant information
- ARIA attributes are correct and complete
- High contrast mode displays properly
- Focus is managed correctly in modals

---

### Test Case 5: Error Handling and Edge Cases
**Environment**: Controlled error scenarios

**Steps**:
1. Test network failure during template loading
2. Test with malformed template data
3. Test missing preview images
4. Test empty search results
5. Test rapid component mounting/unmounting
6. Test memory usage with extended use

**Expected Output**:
- Network errors show user-friendly messages
- Malformed data handled gracefully
- Missing images show placeholders
- Empty results provide helpful guidance
- Component cleanup prevents memory leaks

---

## Dependencies

**Blocked By**: STORY-4.1 (Template Data Structure), STORY-2.1 (InsertMenu)

**Blocks**:
- STORY-4.3 (Template Content) - needs UI for displaying templates
- STORY-4.4 (Icon Library) - may integrate with template catalog
- STORY-4.5 (Asset Optimization) - needs catalog for optimization

**External Dependencies**:
- React 18.2.0 (existing)
- STORY-4.1 template loading system
- Existing modal and UI component libraries

---

## Reference Documentation

- **PRD**: docs/prd.md (Template catalog requirements)
- **Architecture Doc**: docs/architecture.md (UI component patterns)
- **Epic**: docs/epics/epic-4-template-catalog.md
- **InsertMenu**: STORY-2.1 implementation patterns
- **Template System**: STORY-4.1 data structure and loading
- **Accessibility Guidelines**: STORY-2.5 patterns

---

## Notes for Developers

### 1. Performance Optimization
- Implement virtual scrolling for large template sets
- Use React.memo for template cards to prevent unnecessary re-renders
- Lazy load preview images and implement intersection observer
- Debounce search input and cache search results

### 2. User Experience Design
- Provide clear loading states and error messages
- Implement smooth transitions and micro-interactions
- Use progressive disclosure for advanced features
- Maintain consistent spacing and visual hierarchy

### 3. Accessibility Implementation
- Follow STORY-2.5 accessibility patterns
- Use semantic HTML and ARIA attributes correctly
- Implement proper focus management and keyboard navigation
- Test with actual screen readers and keyboard-only users

### 4. State Management Strategy
- Use React state for local component state
- Implement URL state sync for bookmarkable views
- Cache search results and filter combinations
- Handle component cleanup properly

### 5. Integration Best Practices
- Follow existing component patterns from STORY-2.1 and STORY-3.4
- Use established styling system and design tokens
- Implement proper error boundaries and error handling
- Ensure consistent responsive behavior with existing components

---

## Story Points Breakdown

- **Main Catalog Component**: 1.5 points
- **Template Grid and Cards**: 1.5 points
- **Search and Filtering**: 0.5 points
- **Template Detail View**: 0.5 points
- **Responsive Design**: 0.5 points
- **Accessibility Implementation**: 0.5 points
- **Testing and Integration**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story creates the user-facing interface for the template catalog system, providing:

1. **Intuitive Discovery**: Easy browsing and searching of template library
2. **Responsive Design**: Optimized experience across all device sizes
3. **Performance**: Efficient handling of 70+ templates with virtual scrolling
4. **Accessibility**: Full WCAG compliance for inclusive user experience
5. **Integration**: Seamless integration with existing InsertMenu and canvas systems

The template catalog will serve as the primary interface for users to discover, customize, and insert high-quality diagram templates, significantly enhancing the playground's user experience and productivity.