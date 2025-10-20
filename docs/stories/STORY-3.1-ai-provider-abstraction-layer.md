# STORY-3.1: AI Provider Abstraction Layer - Detailed Story Card

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** developer implementing AI features,
**I want** a common interface for multiple LLM providers,
**so that** I can easily add new AI providers without changing application code.

---

## Business Value

- **Vendor Independence**: Avoid lock-in to single AI provider
- **Future-Proofing**: Easy to add new providers as AI landscape evolves
- **Testing**: Simplified mocking and testing with standardized interface
- **Cost Optimization**: Users can choose based on pricing/performance needs

---

## Story Context

### Existing System Integration:

- **Integrates with**: Current playground architecture and TypeScript-based codebase
- **Technology**: TypeScript, existing service layer patterns in playground/services/
- **Follows pattern**: Existing service abstraction patterns used in the application
- **Touch points**:
  - playground/services/ directory structure
  - Existing TypeScript configuration and build system
  - Current error handling patterns
  - Application configuration management

### Current System Context:

- The application already has a playground structure with services
- Existing patterns for service layer abstractions are established
- TypeScript interfaces and abstract classes are used throughout
- Error handling follows established application patterns
- Build and development workflow is already configured

---

## Acceptance Criteria

### AC1: IAIProvider Interface Definition
- [ ] Create `playground/services/ai/IAIProvider.ts` interface with methods:
  - `generateDiagram(prompt: string, options: GenerationOptions): Promise<AIResponse>`
  - `validateCredentials(apiKey: string): Promise<ValidationResult>`
  - `getRateLimits(): RateLimitInfo`
  - `getModelInfo(): ModelInfo`
- [ ] TypeScript interface properly typed with JSDoc comments
- [ ] Interface supports all required diagram generation parameters
- [ ] Generic enough to support GPT, Claude, Deepseek, GLM

### AC2: BaseAIProvider Abstract Class
- [ ] Create `playground/services/ai/BaseAIProvider.ts` abstract class implementing `IAIProvider`
- [ ] Implements common functionality:
  - Error handling with typed exceptions
  - Retry logic with exponential backoff (3 retries, 1s/2s/4s delays)
  - Timeout handling (30s default, configurable)
  - Request logging (sanitized, no API keys)
  - Response parsing and validation
- [ ] Abstract methods for provider-specific logic:
  - `callProviderAPI()`
  - `parseProviderResponse()`
  - `getProviderSpecificHeaders()`
- [ ] All providers can extend this class

### AC3: Error Type Definitions
- [ ] Create `playground/services/ai/errors.ts` with custom error classes:
  - `AIProviderError` (base class)
  - `RateLimitError` extends `AIProviderError` (includes retry-after time)
  - `InvalidCredentialsError` extends `AIProviderError`
  - `TimeoutError` extends `AIProviderError`
  - `InvalidResponseError` extends `AIProviderError` (malformed JSON, missing code block)
  - `ContentPolicyError` extends `AIProviderError` (provider content filters)
- [ ] Each error includes: `provider: string`, `statusCode: number`, `originalError: unknown`
- [ ] Error messages are user-friendly and actionable

### AC4: Provider Factory Function
- [ ] Create `playground/services/ai/providerFactory.ts` with:
  - `createProvider(providerType: AIProviderType, config: ProviderConfig): IAIProvider`
  - Supports types: 'openai', 'claude', 'deepseek', 'glm'
  - Throws error for unsupported provider types
  - Validates required config fields per provider
- [ ] Factory is easily extensible for new providers
- [ ] Returns fully initialized provider instance

### AC5: Type Definitions and Data Models
- [ ] Create `playground/services/ai/types.ts` with:

```typescript
export type AIProviderType = 'openai' | 'claude' | 'deepseek' | 'glm';

export interface GenerationOptions {
  diagramType?: 'flowchart' | 'sequence' | 'class' | 'entity-relationship' | 'gitgraph' | 'zenuml' | 'packet';
  temperature?: number;
  maxTokens?: number;
  language?: string;
}

export interface AIResponse {
  diagramCode: string;
  diagramType: string;
  confidence: number;
  metadata: {
    provider: string;
    model: string;
    tokensUsed: number;
    processingTime: number;
  };
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  rateLimitInfo?: RateLimitInfo;
}

export interface RateLimitInfo {
  requestsPerMinute: number;
  tokensPerMinute: number;
  requestsRemaining: number;
  tokensRemaining: number;
  resetTime: Date;
}

export interface ModelInfo {
  name: string;
  maxTokens: number;
  supportedDiagrams: string[];
  costPerToken: number;
}

export interface ProviderConfig {
  apiKey: string;
  baseURL?: string;
  model?: string;
  timeout?: number;
  retries?: number;
}
```

### AC6: Integration Requirements
- [ ] Existing playground services continue to work unchanged
- [ ] New AI services follow existing service layer patterns
- [ ] Integration with existing configuration system maintains current behavior
- [ ] No breaking changes to existing playground functionality

### AC7: Quality Requirements
- [ ] All interfaces and classes have comprehensive JSDoc documentation
- [ ] Type safety is maintained throughout the implementation
- [ ] Error handling follows existing application patterns
- [ ] Code is testable and follows SOLID principles

---

## Technical Notes

- **Integration Approach**: Add new AI service directory alongside existing services, following established patterns
- **Existing Pattern Reference**: Follow current service layer architecture in playground/services/
- **Key Constraints**: Must maintain backward compatibility, cannot interfere with existing playground functionality

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC5)
- [ ] Integration requirements verified (AC6)
- [ ] Quality requirements met (AC7)
- [ ] Existing playground functionality regression tested
- [ ] Code follows existing patterns and TypeScript standards
- [ ] All types and interfaces are properly documented
- [ ] No breaking changes to existing APIs

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: New AI service layer could conflict with existing service initialization
- **Mitigation**: Use dependency injection pattern, keep AI services optional
- **Rollback**: Remove playground/services/ai/ directory, factory registration can be disabled

### Compatibility Verification:

- [ ] No breaking changes to existing playground APIs
- [ ] New service addition is additive only
- [ ] TypeScript compilation passes without errors
- [ ] Performance impact is negligible (services are lazy-loaded)

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in one development session (~4-6 hours)
- [ ] Integration approach is straightforward and follows existing patterns
- [ ] No design or architecture work required (patterns already established)
- [ ] Dependencies are minimal and well-understood

### Clarity Check:

- [ ] Story requirements are unambiguous and testable
- [ ] Integration points are clearly specified
- [ ] Success criteria are measurable
- [ ] Rollback approach is simple and safe

---

## Integration Verification

### IV1: TypeScript Compilation and Type Safety
**Verification Steps**:
- [ ] Compile entire playground codebase with new AI interfaces
- [ ] Verify no TypeScript errors in service layer
- [ ] Test interface implementation with mock provider
- [ ] Confirm factory creates instances correctly
- [ ] Validate error type inheritance and handling

**Test**: Run `tsc --noEmit` and verify clean compilation

---

### IV2: Provider Factory Extensibility
**Verification Steps**:
- [ ] Create mock provider extending BaseAIProvider
- [ ] Register provider in factory
- [ ] Test provider instantiation with valid config
- [ ] Test factory throws error for unsupported provider
- [ ] Verify abstract method enforcement

**Test**: Unit tests for factory pattern with mock providers

---

### IV3: Error Handling Consistency
**Verification Steps**:
- [ ] Trigger each custom error type in controlled environment
- [ ] Verify error inheritance hierarchy works correctly
- [ ] Test error message formatting and user-friendliness
- [ ] Confirm error objects contain required metadata
- [ ] Test error serialization for logging/debugging

**Test**: Error handling unit tests with mock failure scenarios

---

## Technical Implementation

### File Structure
```
playground/services/ai/
├── IAIProvider.ts               # Main interface definition
├── BaseAIProvider.ts            # Abstract base class
├── errors.ts                    # Custom error classes
├── types.ts                     # Type definitions and data models
├── providerFactory.ts           # Factory function
└── __tests__/
    ├── IAIProvider.test.ts
    ├── BaseAIProvider.test.ts
    ├── providerFactory.test.ts
    └── errors.test.ts
```

### Dependencies
- TypeScript 5.2.2 (existing)
- No new external dependencies required
- Uses existing playground service patterns
- Integrates with current build system (webpack/vite)

### Component Architecture

```typescript
// IAIProvider.ts - Core interface
export interface IAIProvider {
  generateDiagram(prompt: string, options: GenerationOptions): Promise<AIResponse>;
  validateCredentials(apiKey: string): Promise<ValidationResult>;
  getRateLimits(): RateLimitInfo;
  getModelInfo(): ModelInfo;
}

// BaseAIProvider.ts - Abstract implementation
export abstract class BaseAIProvider implements IAIProvider {
  constructor(protected config: ProviderConfig) {}

  // Common functionality (retry logic, timeout, logging)
  async generateDiagram(prompt: string, options: GenerationOptions): Promise<AIResponse> {
    // Template method pattern
  }

  // Abstract methods for provider-specific implementation
  protected abstract callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown>;
  protected abstract parseProviderResponse(response: unknown): Promise<AIResponse>;
  protected abstract getProviderSpecificHeaders(): Record<string, string>;
}

// providerFactory.ts - Factory pattern
export function createProvider(providerType: AIProviderType, config: ProviderConfig): IAIProvider {
  // Factory implementation
}
```

---

## Test Cases

### Test Case 1: Interface Compliance
**Environment**: Jest test environment

**Steps**:
1. Create mock provider implementing IAIProvider
2. Implement all required methods
3. Test TypeScript compilation
4. Verify method signatures match interface

**Expected Output**:
- Mock provider compiles without errors
- All methods return expected types
- Interface methods are properly implemented

---

### Test Case 2: BaseAIProvider Abstract Class
**Environment**: Unit test with Jest

**Steps**:
1. Create concrete provider extending BaseAIProvider
2. Implement abstract methods
3. Test common functionality (retry logic, timeout)
4. Verify error handling works correctly

**Expected Output**:
- Concrete provider extends base class successfully
- Common functionality works as expected
- Abstract method enforcement prevents incomplete implementations

---

### Test Case 3: Factory Pattern Implementation
**Environment**: Unit test with Jest

**Steps**:
1. Register multiple providers in factory
2. Create instances with different configurations
3. Test error handling for invalid provider types
4. Verify provider instances are properly configured

**Expected Output**:
- Factory creates correct provider instances
- Invalid provider types throw appropriate errors
- Configuration validation works correctly

---

### Test Case 4: Error Type System
**Environment**: Unit test with Jest

**Steps**:
1. Trigger each custom error type
2. Test error inheritance and instanceof checks
3. Verify error metadata is properly set
4. Test error message formatting

**Expected Output**:
- All error types inherit from AIProviderError
- Error metadata is accessible and correctly formatted
- Error messages are user-friendly and actionable

---

## Dependencies

**Blocked By**: None (foundational story for Epic 3)

**Blocks**:
- STORY-3.2 (OpenAI Provider) - needs abstraction layer
- STORY-3.3 (Additional Providers) - needs abstraction layer
- STORY-3.4 (AI Dialog) - needs provider factory
- STORY-3.5 (AI Settings) - needs provider types

**External Dependencies**:
- TypeScript 5.2.2 (existing)
- Existing playground service patterns

---

## Reference Documentation

- **PRD**: docs/prd.md (AI diagram generation requirements)
- **Architecture Doc**: docs/architecture.md (Service layer patterns)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **TypeScript Patterns**: Existing playground service implementations
- **Error Handling Patterns**: Current application error management

---

## Notes for Developers

### 1. Interface Design Principles
- Keep interfaces minimal but comprehensive
- Use generic types where appropriate for flexibility
- Document all methods with JSDoc for IDE support
- Consider future provider requirements in interface design

### 2. Abstract Class Implementation
- Use template method pattern for common workflows
- Implement retry logic with exponential backoff
- Add comprehensive logging (sanitized, no API keys)
- Handle timeouts gracefully with configurable values

### 3. Error Handling Strategy
- Create specific error types for different failure scenarios
- Include provider context in error objects
- Use error inheritance for consistent handling
- Provide user-friendly error messages with actionable advice

### 4. Factory Pattern Best Practices
- Validate configuration before creating provider instances
- Throw descriptive errors for unsupported provider types
- Make factory easily extensible for new providers
- Use TypeScript discriminated unions for type safety

### 5. Testing Strategy
- Mock external API calls for unit testing
- Test interface compliance with TypeScript compiler
- Create integration tests with real provider instances
- Test error scenarios and edge cases thoroughly

---

## Story Points Breakdown

- **Interface Design & Type Definitions**: 1 point
- **BaseAIProvider Implementation**: 1.5 points
- **Error Type System**: 1 point
- **Factory Pattern Implementation**: 0.5 points
- **Testing & Documentation**: 0.5 points
- **Integration Verification**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story creates the foundational abstraction layer that will be used by all subsequent AI provider implementations. The design prioritizes:

1. **Extensibility**: Easy to add new providers without changing core code
2. **Type Safety**: Full TypeScript support with comprehensive interfaces
3. **Error Handling**: Consistent, typed error management across providers
4. **Testing**: Mockable interfaces for unit testing
5. **Performance**: Lazy loading and efficient resource management

The abstraction layer will be used by STORY-3.2 through STORY-3.5 for specific provider implementations and UI integration.