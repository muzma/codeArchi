# STORY-4.1: Template Data Structure and Storage - Detailed Story Card

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** developer managing templates,
**I want** a well-defined JSON schema and storage system,
**so that** templates are structured consistently and easy to maintain.

---

## Business Value

- **Maintainability**: Consistent structure simplifies adding new templates
- **Quality Control**: JSON schema validation prevents malformed templates
- **Scalability**: Supports growing to 100+ templates without technical debt
- **Developer Experience**: Clear schema enables community contributions

---

## Story Context

### Existing System Integration:

- **Integrates with**: Current playground data structures and existing Mermaid rendering system
- **Technology**: TypeScript, JSON Schema, existing file system organization
- **Follows pattern**: Existing data management patterns in playground/data/
- **Touch points**:
  - `playground/data/` directory structure (existing)
  - Current Mermaid rendering infrastructure
  - Existing build system and asset management
  - Current TypeScript type definitions

### Current System Context:

- Playground already has basic data organization in playground/data/
- Mermaid rendering system is established and functional
- Build system handles static assets and data files
- TypeScript integration provides type safety
- File system structure supports modular organization

---

## Acceptance Criteria

### AC1: Template JSON Schema Definition
- [ ] Create JSON schema `playground/data/schemas/template.schema.json` with structure:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Mermaid Template",
  "type": "object",
  "required": ["id", "title", "category", "description", "tags", "mermaidCode", "difficulty"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$",
      "description": "Unique template identifier (kebab-case)"
    },
    "title": {
      "type": "string",
      "minLength": 5,
      "maxLength": 60,
      "description": "Human-readable template title"
    },
    "category": {
      "type": "string",
      "enum": ["architecture", "data-model", "sequence", "flowchart", "gitgraph", "other"],
      "description": "Primary category for browsing"
    },
    "description": {
      "type": "string",
      "minLength": 20,
      "maxLength": 200,
      "description": "Brief description of what the template represents"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "minItems": 2,
      "maxItems": 8,
      "description": "Searchable keywords (e.g., 'microservices', 'aws', 'authentication')"
    },
    "mermaidCode": {
      "type": "string",
      "minLength": 50,
      "description": "Valid Mermaid diagram code"
    },
    "previewImage": {
      "type": "string",
      "pattern": "^[a-z0-9-]+\\.(svg|png)$",
      "description": "Filename of preview image in /public/templates/"
    },
    "difficulty": {
      "type": "string",
      "enum": ["beginner", "intermediate", "advanced"],
      "description": "Complexity level for users"
    },
    "estimatedTime": {
      "type": "number",
      "minimum": 1,
      "maximum": 60,
      "description": "Estimated time to customize template (minutes)"
    },
    "author": {
      "type": "string",
      "maxLength": 50,
      "description": "Template author or contributor"
    },
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$",
      "description": "Template version (semantic versioning)"
    },
    "lastUpdated": {
      "type": "string",
      "format": "date-time",
      "description": "Last modification timestamp"
    },
    "dependencies": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Required Mermaid plugins or features"
    },
    "customization": {
      "type": "object",
      "properties": {
        "variables": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["name", "type", "description"],
            "properties": {
              "name": { "type": "string" },
              "type": { "enum": ["string", "number", "boolean", "array"] },
              "description": { "type": "string" },
              "defaultValue": {},
              "required": { "type": "boolean" }
            }
          }
        },
        "instructions": {
          "type": "string",
          "maxLength": 500,
          "description": "Step-by-step customization guide"
        }
      }
    }
  }
}
```

- [ ] Schema validates all required fields with proper constraints
- [ ] Supports template metadata (author, version, lastUpdated)
- [ ] Includes customization guidance structure
- [ ] Validates Mermaid code format requirements

### AC2: TypeScript Type Definitions
- [ ] Create `playground/types/template.ts` with TypeScript interfaces:

```typescript
export interface TemplateVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  description: string;
  defaultValue?: any;
  required?: boolean;
}

export interface TemplateCustomization {
  variables: TemplateVariable[];
  instructions: string;
}

export interface Template {
  id: string;
  title: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  mermaidCode: string;
  previewImage?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number;
  author?: string;
  version: string;
  lastUpdated: string;
  dependencies?: string[];
  customization?: TemplateCustomization;
}

export type TemplateCategory = 'architecture' | 'data-model' | 'sequence' | 'flowchart' | 'gitgraph' | 'other';

export interface TemplateIndex {
  templates: Template[];
  categories: Record<TemplateCategory, { count: number; description: string }>;
  tags: Record<string, count: number>;
  lastUpdated: string;
  version: string;
}
```

- [ ] Types strictly match JSON schema definitions
- [ ] Include comprehensive JSDoc documentation
- [ ] Support generic template operations (search, filter, sort)

### AC3: Template Storage Structure
- [ ] Create organized file structure:

```
playground/data/
├── schemas/
│   ├── template.schema.json      # JSON schema validation
│   └── template-index.schema.json
├── templates/
│   ├── index.json                # Master template index
│   ├── architecture/
│   │   ├── microservices.json
│   │   ├── aws-lambda.json
│   │   └── kubernetes-cluster.json
│   ├── data-model/
│   │   ├── blog-database.json
│   │   ├── e-commerce-schema.json
│   │   └── user-management.json
│   ├── sequence/
│   │   ├── oauth-flow.json
│   │   ├── api-request.json
│   │   └── payment-process.json
│   ├── flowchart/
│   │   ├── decision-tree.json
│   │   ├── business-process.json
│   │   └── user-journey.json
│   ├── gitgraph/
│   │   ├── git-workflow.json
│   │   ├── feature-branch.json
│   │   └── release-process.json
│   └── other/
│       ├── network-topology.json
│       └── system-integration.json
├── utils/
│   ├── templateValidator.ts       # Schema validation
│   ├── templateLoader.ts         # Dynamic loading
│   └── templateSearch.ts         # Search functionality
└── types/
    └── template.ts               # TypeScript definitions
```

- [ ] Individual template files organized by category
- [ ] Master index file for quick loading and searching
- [ ] Utility functions for validation, loading, and searching

### AC4: Template Index Generation
- [ ] Create `playground/data/templates/index.json` with:

```json
{
  "templates": [
    {
      "id": "microservices",
      "title": "Microservices Architecture",
      "category": "architecture",
      "description": "Basic microservices pattern with API gateway",
      "tags": ["microservices", "api-gateway", "services", "scalability"],
      "difficulty": "intermediate",
      "estimatedTime": 15,
      "previewImage": "microservices.svg",
      "author": "Template Team",
      "version": "1.0.0",
      "lastUpdated": "2025-10-20T10:00:00Z"
    }
  ],
  "categories": {
    "architecture": {
      "count": 15,
      "description": "System architecture and infrastructure patterns"
    },
    "data-model": {
      "count": 12,
      "description": "Database schemas and data relationships"
    },
    "sequence": {
      "count": 10,
      "description": "Process flows and sequence diagrams"
    },
    "flowchart": {
      "count": 18,
      "description": "Decision trees and process flows"
    },
    "gitgraph": {
      "count": 8,
      "description": "Git workflows and version control"
    },
    "other": {
      "count": 7,
      "description": "Specialized and miscellaneous diagrams"
    }
  },
  "tags": {
    "microservices": 5,
    "api": 8,
    "database": 12,
    "authentication": 6,
    "aws": 4,
    "kubernetes": 3
  },
  "lastUpdated": "2025-10-20T10:00:00Z",
  "version": "1.0.0",
  "totalTemplates": 70
}
```

- [ ] Index includes metadata for fast browsing and searching
- [ ] Category and tag counts for filtering
- [ ] Version tracking and update timestamps

### AC5: Template Validation System
- [ ] Create `playground/data/utils/templateValidator.ts`:

```typescript
import Ajv from 'ajv';
import templateSchema from '../schemas/template.schema.json';
import type { Template } from '../../types/template';

const ajv = new Ajv();

export class TemplateValidator {
  private templateValidator = ajv.compile(templateSchema);

  validateTemplate(template: unknown): { isValid: boolean; errors?: string[] } {
    const isValid = this.templateValidator(template);

    if (!isValid) {
      const errors = this.templateValidator.errors?.map(err =>
        `${err.instancePath || 'root'}: ${err.message}`
      );
      return { isValid: false, errors };
    }

    // Additional custom validations
    const templateObj = template as Template;

    // Validate Mermaid code syntax
    if (!this.validateMermaidSyntax(templateObj.mermaidCode)) {
      return { isValid: false, errors: ['Invalid Mermaid syntax'] };
    }

    // Validate preview image exists
    if (templateObj.previewImage && !this.previewImageExists(templateObj.previewImage)) {
      return { isValid: false, errors: ['Preview image not found'] };
    }

    return { isValid: true };
  }

  private validateMermaidSyntax(code: string): boolean {
    // Basic Mermaid syntax validation
    const mermaidKeywords = ['graph', 'flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram', 'gitGraph'];
    return mermaidKeywords.some(keyword => code.includes(keyword));
  }

  private previewImageExists(filename: string): boolean {
    // Check if preview image exists in public/templates/
    // Implementation depends on build system
    return true; // Placeholder
  }

  validateTemplateIndex(index: unknown): { isValid: boolean; errors?: string[] } {
    // Validate template index structure
    return { isValid: true }; // Implementation
  }
}
```

- [ ] JSON Schema validation using Ajv library
- [ ] Custom Mermaid syntax validation
- [ ] Preview image existence checking
- [ ] Detailed error reporting for debugging

### AC6: Template Loading System
- [ ] Create `playground/data/utils/templateLoader.ts`:

```typescript
import type { Template, TemplateIndex, TemplateCategory } from '../../types/template';
import { TemplateValidator } from './templateValidator';

export class TemplateLoader {
  private templateIndex: TemplateIndex | null = null;
  private templateCache = new Map<string, Template>();
  private validator = new TemplateValidator();

  async loadTemplateIndex(): Promise<TemplateIndex> {
    if (this.templateIndex) {
      return this.templateIndex;
    }

    try {
      const response = await fetch('/data/templates/index.json');
      const indexData = await response.json();

      const validation = this.validator.validateTemplateIndex(indexData);
      if (!validation.isValid) {
        throw new Error(`Invalid template index: ${validation.errors?.join(', ')}`);
      }

      this.templateIndex = indexData;
      return indexData;
    } catch (error) {
      throw new Error(`Failed to load template index: ${error}`);
    }
  }

  async loadTemplate(id: string): Promise<Template> {
    // Check cache first
    if (this.templateCache.has(id)) {
      return this.templateCache.get(id)!;
    }

    try {
      const response = await fetch(`/data/templates/${this.getTemplatePath(id)}`);
      const templateData = await response.json();

      const validation = this.validator.validateTemplate(templateData);
      if (!validation.isValid) {
        throw new Error(`Invalid template ${id}: ${validation.errors?.join(', ')}`);
      }

      this.templateCache.set(id, templateData);
      return templateData;
    } catch (error) {
      throw new Error(`Failed to load template ${id}: ${error}`);
    }
  }

  async loadTemplatesByCategory(category: TemplateCategory): Promise<Template[]> {
    const index = await this.loadTemplateIndex();
    const categoryTemplateIds = index.templates
      .filter(t => t.category === category)
      .map(t => t.id);

    return Promise.all(categoryTemplateIds.map(id => this.loadTemplate(id)));
  }

  private getTemplatePath(id: string): string {
    // Determine file path based on template structure
    return `${id}.json`; // Implementation depends on organization
  }

  clearCache(): void {
    this.templateCache.clear();
    this.templateIndex = null;
  }
}
```

- [ ] Efficient loading with caching system
- [ ] Lazy loading of individual templates
- [ ] Category-based bulk loading
- [ ] Error handling and validation integration

### AC7: Integration Requirements
- [ ] Template system integrates with existing Mermaid rendering
- [ ] File structure follows existing playground organization
- [ ] Build system processes template files during compilation
- [ ] TypeScript types integrate with existing type system

### AC8: Quality Requirements
- [ ] All template files pass JSON schema validation
- [ ] Template loading system handles errors gracefully
- [ ] Performance meets requirements (< 100ms to load index)
- [ ] Documentation is comprehensive for developers

---

## Technical Notes

- **Integration Approach**: Extend existing data management patterns with template-specific structure
- **Existing Pattern Reference**: Follow current data organization in playground/data/
- **Key Constraints**: Must support future template expansion and maintain backward compatibility

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC6)
- [ ] Integration requirements verified (AC7)
- [ ] Quality requirements met (AC8)
- [ ] JSON schema validates all template files
- [ ] Template loading system is performant and reliable
- [ ] TypeScript types provide full type safety
- [ ] Documentation enables easy template contributions

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Template schema changes could break existing templates
- **Mitigation**: Versioned schema support and migration strategies
- **Rollback**: Previous template structure can be restored from version control

### Compatibility Verification:

- [ ] No breaking changes to existing Mermaid rendering
- [ ] File structure additions don't conflict with existing organization
- [ ] TypeScript types integrate cleanly with existing type system
- [ ] Build system changes are additive only

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in development session (~4-6 hours)
- [ ] Integration approach builds on existing data patterns
- [ ] Schema design supports future template growth
- [ ] Loading system is scalable for 100+ templates

### Clarity Check:

- [ ] Schema requirements are clearly specified
- [ ] File organization is logical and maintainable
- [ ] Loading and validation requirements are comprehensive
- [ ] Success criteria are measurable and testable

---

## Integration Verification

### IV1: JSON Schema Validation
**Verification Steps**:
- [ ] Create valid template file and validate against schema
- [ ] Create invalid template file and verify error detection
- [ ] Test schema validates all required and optional fields
- [ ] Verify custom validation rules (Mermaid syntax, preview images)
- [ ] Test schema validation performance with large template sets

**Test**: Automated schema validation tests with sample templates

---

### IV2: Template Loading Performance
**Verification Steps**:
- [ ] Measure template index loading time
- [ ] Test individual template loading speed
- [ ] Verify caching effectiveness
- [ ] Test concurrent template loading
- [ ] Validate memory usage with template cache

**Test**: Performance benchmarks with template loading scenarios

---

### IV3: TypeScript Type Safety
**Verification Steps**:
- [ ] Compile TypeScript with template types
- [ ] Test type validation with template data
- [ ] Verify generic template operations work correctly
- [ ] Test type inference for template variables
- [ ] Validate type safety across template operations

**Test**: TypeScript compilation and type checking tests

---

### IV4: File System Integration
**Verification Steps**:
- [ ] Verify template files load correctly from file system
- [ ] Test template loading in different environments (dev/prod)
- [ ] Validate build system processes template files
- [ ] Test template updates without application restart
- [ ] Verify file organization supports template additions

**Test**: File system and build integration tests

---

## Technical Implementation

### File Structure
```
playground/data/
├── schemas/
│   ├── template.schema.json      # JSON schema definition
│   └── template-index.schema.json
├── templates/
│   ├── index.json                # Master template index
│   ├── architecture/             # Architecture templates
│   ├── data-model/               # Data model templates
│   ├── sequence/                 # Sequence diagram templates
│   ├── flowchart/                # Flowchart templates
│   ├── gitgraph/                 # Git workflow templates
│   └── other/                    # Miscellaneous templates
├── utils/
│   ├── templateValidator.ts       # Schema validation
│   ├── templateLoader.ts         # Dynamic loading
│   └── templateSearch.ts         # Search functionality
└── types/
    └── template.ts               # TypeScript definitions
```

### Dependencies
- Ajv (Another JSON Schema Validator) - for JSON schema validation
- TypeScript 5.2.2 (existing)
- Existing build system (webpack/vite)
- Current file system organization

### Component Architecture

```typescript
// Template management system
export class TemplateManager {
  private loader = new TemplateLoader();
  private validator = new TemplateValidator();
  private search = new TemplateSearch();

  async getTemplate(id: string): Promise<Template> {
    return this.loader.loadTemplate(id);
  }

  async searchTemplates(query: string): Promise<Template[]> {
    const index = await this.loader.loadTemplateIndex();
    return this.search.search(query, index);
  }

  async getTemplatesByCategory(category: TemplateCategory): Promise<Template[]> {
    return this.loader.loadTemplatesByCategory(category);
  }

  validateTemplate(template: unknown): { isValid: boolean; errors?: string[] } {
    return this.validator.validateTemplate(template);
  }
}
```

---

## Test Cases

### Test Case 1: Schema Validation
**Environment**: Node.js test environment

**Steps**:
1. Create valid template according to schema
2. Run template validation
3. Create invalid template (missing required field)
4. Run validation and verify error detection
5. Test various constraint violations

**Expected Output**:
- Valid templates pass validation
- Invalid templates return detailed error messages
- All schema constraints are properly enforced

---

### Test Case 2: Template Loading
**Environment**: Browser environment

**Steps**:
1. Load template index
2. Load individual template by ID
3. Load templates by category
4. Test caching behavior
5. Verify error handling for missing templates

**Expected Output**:
- Index loads quickly (< 100ms)
- Individual templates load successfully
- Caching improves performance on subsequent loads
- Missing templates handled gracefully

---

### Test Case 3: Type Safety
**Environment**: TypeScript compilation

**Steps**:
1. Use Template interface in code
2. Create template objects with proper types
3. Test type validation at compile time
4. Verify generic operations maintain type safety
5. Test template variable typing

**Expected Output**:
- TypeScript compilation succeeds with valid types
- Type errors caught for invalid template structures
- Template variables maintain proper typing

---

## Dependencies

**Blocked By**: None (foundational story for Epic 4)

**Blocks**:
- STORY-4.2 (Template Catalog UI) - needs template loading system
- STORY-4.3 (Template Content) - depends on schema and structure
- STORY-4.5 (Asset Optimization) - needs template file structure

**External Dependencies**:
- Ajv library for JSON schema validation
- TypeScript 5.2.2 (existing)
- Existing build system

---

## Reference Documentation

- **PRD**: docs/prd.md (Template catalog requirements)
- **Architecture Doc**: docs/architecture.md (Data management patterns)
- **Epic**: docs/epics/epic-4-template-catalog.md
- **JSON Schema Spec**: https://json-schema.org/
- **Ajv Documentation**: https://ajv.js.org/
- **TypeScript Documentation**: https://www.typescriptlang.org/docs/

---

## Notes for Developers

### 1. Schema Design Principles
- Use strict validation to ensure template quality
- Include versioning support for future schema changes
- Balance validation strictness with flexibility
- Provide clear error messages for schema violations

### 2. Template Organization
- Use category-based organization for browsing
- Implement consistent naming conventions
- Support template dependencies and relationships
- Plan for scalability as template count grows

### 3. Performance Considerations
- Implement efficient caching strategies
- Lazy load templates to reduce initial load time
- Optimize search and filtering performance
- Monitor memory usage with large template sets

### 4. Validation Strategy
- Combine schema validation with custom business rules
- Validate Mermaid syntax for template reliability
- Check preview image availability
- Provide actionable error messages

### 5. Future Extensibility
- Design schema to support future template features
- Plan for template versioning and migration
- Support template dependencies and requirements
- Enable community contribution workflows

---

## Story Points Breakdown

- **JSON Schema Design**: 1 point
- **TypeScript Type Definitions**: 0.5 points
- **File Structure Organization**: 0.5 points
- **Template Index System**: 0.5 points
- **Validation System**: 1 point
- **Loading System**: 1 point
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story establishes the foundational data structure and storage system for the template catalog, providing:

1. **Structured Schema**: Comprehensive JSON schema for template validation
2. **Type Safety**: Full TypeScript integration for developer experience
3. **Scalable Storage**: Organized file system supporting 100+ templates
4. **Performance**: Efficient loading and caching mechanisms
5. **Quality Control**: Robust validation ensuring template reliability

The template system will serve as the backbone for STORY-4.2 through STORY-4.5, enabling a comprehensive and maintainable template catalog for the playground.