# STORY-3.2: OpenAI Provider Implementation - Detailed Story Card

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.2
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

---

## User Story

**As a** playground user with an OpenAI API key,
**I want** to generate Mermaid diagrams using GPT-4 or GPT-3.5-turbo,
**so that** I can create diagrams from natural language descriptions.

---

## Business Value

- **Market Leader**: OpenAI is most widely recognized AI provider
- **Model Variety**: Support for GPT-4 (quality) and GPT-3.5 (speed/cost)
- **Proven Capability**: GPT-4 excellent at structured code generation
- **User Adoption**: Many users already have OpenAI API keys

---

## Story Context

### Existing System Integration:

- **Integrates with**: AI Provider Abstraction Layer (STORY-3.1)
- **Technology**: TypeScript, OpenAI API v1, HTTP client (fetch)
- **Follows pattern**: BaseAIProvider abstract class implementation
- **Touch points**:
  - `playground/services/ai/IAIProvider.ts` interface
  - `playground/services/ai/BaseAIProvider.ts` abstract class
  - `playground/services/ai/providerFactory.ts` factory
  - Existing error handling patterns from `playground/services/ai/errors.ts`

### Current System Context:

- AI abstraction layer from STORY-3.1 provides the foundation
- BaseAIProvider handles common functionality (retries, timeouts, logging)
- Provider factory manages provider creation and registration
- Error types and response structures are already defined
- Application has existing HTTP client patterns and configuration management

---

## Acceptance Criteria

### AC1: OpenAIProvider Class Implementation
- [ ] Create `playground/services/ai/providers/OpenAIProvider.ts` extending `BaseAIProvider`
- [ ] Implements all abstract methods from `BaseAIProvider`
- [ ] Supports models: `gpt-4`, `gpt-4-turbo`, `gpt-3.5-turbo`
- [ ] Uses OpenAI Chat Completions API (v1)
- [ ] Configurable base URL (default: `https://api.openai.com/v1`)
- [ ] TypeScript strict mode compliance

### AC2: System Prompt for Diagram Generation
- [ ] Default system prompt optimized for Mermaid generation:

```typescript
const SYSTEM_PROMPT = `You are an expert at creating Mermaid diagrams. Generate valid Mermaid syntax based on user descriptions.

Rules:
1. Output ONLY the Mermaid code block, no explanations
2. Start with the diagram type directive (flowchart, sequenceDiagram, erDiagram, etc.)
3. Use clear, concise node labels
4. Ensure syntax is valid for Mermaid 10.9.4
5. For flowcharts, use meaningful node IDs
6. Add comments for complex logic

Supported diagram types:
- flowchart (or graph)
- sequenceDiagram
- classDiagram
- erDiagram
- gitGraph
- architecture
- zenuml
- packet

Return format:
\`\`\`mermaid
[your diagram code here]
\`\`\``;
```

- [ ] System prompt can be overridden via `GenerationOptions.systemPrompt`
- [ ] Prompt includes diagram type hint if `options.diagramType` specified

### AC3: OpenAI API Request Formatting
- [ ] Constructs proper OpenAI Chat Completions request:

```typescript
{
  model: 'gpt-4' | 'gpt-4-turbo' | 'gpt-3.5-turbo',
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt }
  ],
  temperature: 0.7, // Configurable via options
  max_tokens: 2000, // Configurable via options
  response_format: { type: 'text' } // Not JSON mode
}
```

- [ ] HTTP headers include:
  - `Authorization: Bearer ${apiKey}`
  - `Content-Type: application/json`
- [ ] Timeout set to 30s (configurable)

### AC4: Response Parsing and Validation
- [ ] Parses OpenAI response structure:
  - Extracts `choices[0].message.content`
  - Handles case where no choices returned
- [ ] Extracts Mermaid code from markdown code block:
  - Matches ` ```mermaid\n...\n``` `
  - Handles cases without code block wrapper
  - Strips leading/trailing whitespace
- [ ] Detects diagram type from first line (e.g., `flowchart TD`, `sequenceDiagram`)
- [ ] Returns `AIResponse` with:
  - `mermaidCode`: extracted code
  - `detectedDiagramType`: parsed from first line
  - `model`: model used
  - `tokensUsed`: from `usage.total_tokens`
  - `provider`: 'openai'
- [ ] Throws `InvalidResponseError` if code block not found

### AC5: Error Handling for OpenAI-Specific Errors
- [ ] Maps OpenAI HTTP status codes to custom errors:
  - `401 Unauthorized` → `InvalidCredentialsError` (invalid API key)
  - `429 Too Many Requests` → `RateLimitError` (with `retry-after` header)
  - `400 Bad Request` with content policy → `ContentPolicyError`
  - `500 Internal Server Error` → `AIProviderError` (retry eligible)
  - Network timeout → `TimeoutError`
- [ ] Parses OpenAI error response JSON:

```typescript
{
  error: {
    message: string;
    type: string;
    code: string | null;
  }
}
```

- [ ] Includes user-friendly error messages

### AC6: Client-Side Rate Limiting
- [ ] Implements client-side rate limiting:
  - Track requests per minute (default: 10 req/min for free tier)
  - Configurable via `ProviderConfig.rateLimitRpm`
  - Uses sliding window algorithm
- [ ] `getRateLimits()` returns accurate remaining requests
- [ ] Throws `RateLimitError` if client-side limit exceeded (before API call)

### AC7: Credential Validation
- [ ] `validateCredentials()` makes test API call:
  - Endpoint: `GET /v1/models`
  - Checks for `200 OK` response
  - Returns `{ valid: true }` on success
  - Returns `{ valid: false, error: '...' }` on failure
- [ ] Does not count against rate limit (separate quota)
- [ ] Completes in < 3s

### AC8: Integration Requirements
- [ ] Provider registers properly with factory from STORY-3.1
- [ ] Existing BaseAIProvider functionality continues to work
- [ ] Integration with existing error handling maintains current behavior
- [ ] No breaking changes to AI abstraction layer

### AC9: Quality Requirements
- [ ] All methods have comprehensive JSDoc documentation
- [ ] Error handling covers all edge cases
- [ ] Code is thoroughly tested with unit tests
- [ ] Follows existing TypeScript coding standards

---

## Technical Notes

- **Integration Approach**: Extend BaseAIProvider and implement provider-specific logic
- **Existing Pattern Reference**: Follow same pattern as other providers will use in STORY-3.3
- **Key Constraints**: Must handle OpenAI rate limits, API quotas, and response format reliably

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC7)
- [ ] Integration requirements verified (AC8)
- [ ] Quality requirements met (AC9)
- [ ] Provider is registered in factory and accessible
- [ ] All error cases are properly handled and tested
- [ ] Documentation is complete and examples provided
- [ ] Performance meets requirements (< 30s response time)

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: OpenAI API changes or rate limits affecting functionality
- **Mitigation**: Robust error handling, client-side rate limiting, configurable timeouts
- **Rollback**: Remove provider registration, OpenAIProvider class can be safely deleted

### Compatibility Verification:

- [ ] No breaking changes to AI abstraction layer
- [ ] Existing BaseAIProvider functionality preserved
- [ ] Factory pattern remains extensible for other providers
- [ ] Error handling integration maintains existing patterns

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in one development session (~4-6 hours)
- [ ] Integration approach is straightforward and follows established patterns
- [ ] All dependencies are available (OpenAI API, existing abstractions)
- [ ] No architectural changes required

### Clarity Check:

- [ ] Story requirements are unambiguous and testable
- [ ] API integration points are clearly specified
- [ ] Error handling scenarios are comprehensive
- [ ] Success criteria are measurable

---

## Integration Verification

### IV1: BaseAIProvider Integration
**Verification Steps**:
- [ ] Verify OpenAIProvider extends BaseAIProvider correctly
- [ ] Test abstract method implementations work as expected
- [ ] Confirm common functionality (retry, timeout, logging) is inherited
- [ ] Test provider factory creates OpenAI instances
- [ ] Validate type safety across all method signatures

**Test**: Unit tests with Jest, inheritance verification

---

### IV2: OpenAI API Integration
**Verification Steps**:
- [ ] Test credential validation with real OpenAI API key
- [ ] Generate diagrams with various prompts and diagram types
- [ ] Test rate limiting with high-frequency requests
- [ ] Verify timeout handling with artificial delays
- [ ] Test error scenarios (invalid key, rate limit, content policy)

**Test**: Integration tests with OpenAI sandbox environment

---

### IV3: Response Parsing and Validation
**Verification Steps**:
- [ ] Test Mermaid code extraction from various response formats
- [ ] Verify diagram type detection works correctly
- [ ] Test handling of malformed or missing code blocks
- [ ] Validate token usage tracking accuracy
- [ ] Test response metadata extraction

**Test**: Mock API responses with edge cases

---

### IV4: Error Mapping and User Experience
**Verification Steps**:
- [ ] Trigger each OpenAI-specific error scenario
- [ ] Verify error mapping to custom error types
- [ ] Test error message clarity and actionability
- [ ] Confirm error handling doesn't crash application
- [ ] Test error recovery and retry behavior

**Test**: Mock API with controlled error responses

---

## Technical Implementation

### File Structure
```
playground/services/ai/providers/
├── OpenAIProvider.ts             # Main OpenAI implementation
└── __tests__/
    ├── OpenAIProvider.test.ts    # Unit tests
    ├── OpenAIProvider.integration.test.ts  # API integration tests
    └── mocks/
        ├── openai-responses.ts   # Mock API responses
        └── openai-errors.ts      # Mock error scenarios
```

### Dependencies
- OpenAI API (v1) - external HTTP API
- Native fetch API (browser built-in)
- STORY-3.1 abstraction layer (BaseAIProvider, interfaces)
- STORY-3.1 error types (AIProviderError, etc.)
- No new npm dependencies required

### Component Architecture

```typescript
// OpenAIProvider.ts
import { BaseAIProvider } from '../BaseAIProvider';
import type { GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo } from '../types';
import { InvalidCredentialsError, RateLimitError, InvalidResponseError, AIProviderError, ContentPolicyError, TimeoutError } from '../errors';

const OPENAI_API_BASE = 'https://api.openai.com/v1';
const SYSTEM_PROMPT = `You are an expert at creating Mermaid diagrams...`;

export class OpenAIProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;

  constructor(config: ProviderConfig) {
    super(config);
    this.rateLimitRpm = (config as any).rateLimitRpm || 10;
  }

  protected getProviderName(): string {
    return 'openai';
  }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  protected async callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown> {
    // OpenAI API request implementation
    // Rate limiting, timeout, error handling
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    // Response parsing and Mermaid extraction
    // Diagram type detection and validation
  }

  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    // Credential validation via /v1/models endpoint
  }

  getRateLimits(): RateLimitInfo {
    // Client-side rate limit information
  }

  getModelInfo(): ModelInfo {
    // Model capability and pricing information
  }
}
```

---

## Test Cases

### Test Case 1: Basic Diagram Generation
**Environment**: Integration test with OpenAI sandbox

**Steps**:
1. Configure OpenAI provider with valid API key
2. Request flowchart: "Create a simple user login flow"
3. Verify response contains valid Mermaid code
4. Test diagram type detection (should be 'flowchart')
5. Verify token usage tracking

**Expected Output**:
- Valid Mermaid flowchart code
- Correct diagram type detected
- Token count > 0 and reasonable
- No errors thrown

---

### Test Case 2: Error Handling Scenarios
**Environment**: Mock API with controlled errors

**Steps**:
1. Test invalid API key (401 error)
2. Test rate limit exceeded (429 error)
3. Test content policy violation (400 error)
4. Test network timeout
5. Test malformed API response

**Expected Output**:
- InvalidCredentialsError thrown for 401
- RateLimitError thrown for 429 with retry-after info
- ContentPolicyError thrown for content violations
- TimeoutError thrown for network issues
- InvalidResponseError thrown for malformed responses

---

### Test Case 3: Client-Side Rate Limiting
**Environment**: Unit test with simulated requests

**Steps**:
1. Configure rate limit to 3 requests per minute
2. Make 3 rapid requests
3. Attempt 4th request
4. Wait for rate limit window to reset
5. Make 5th request

**Expected Output**:
- First 3 requests succeed
- 4th request throws RateLimitError
- 5th request succeeds after window reset

---

### Test Case 4: System Prompt and Options
**Environment**: Integration test with various options

**Steps**:
1. Test with custom system prompt
2. Test with temperature = 0 (deterministic)
3. Test with temperature = 1 (creative)
4. Test with different max_tokens limits
5. Test with diagram type hints

**Expected Output**:
- Custom prompts affect output appropriately
- Temperature parameter influences response variability
- Token limits are respected
- Diagram type hints improve output relevance

---

### Test Case 5: Response Parsing Edge Cases
**Environment**: Mock API responses

**Steps**:
1. Test response with multiple code blocks
2. Test response without code block wrapper
3. Test response with syntax errors in Mermaid
4. Test empty response
5. Test response with extra text before/after code block

**Expected Output**:
- Extracts first valid code block found
- Handles missing wrapper gracefully
- Returns code even with minor syntax issues
- Throws appropriate errors for unusable responses

---

## Dependencies

**Blocked By**: STORY-3.1 (AI Provider Abstraction Layer)

**Blocks**:
- STORY-3.3 (Additional AI Providers) - uses as reference implementation
- STORY-3.4 (AI Dialog) - requires functional AI provider
- STORY-3.5 (AI Settings) - needs provider for credential testing

**External Dependencies**:
- OpenAI API v1 (requires valid API key for testing)
- No new npm dependencies

---

## Reference Documentation

- **PRD**: docs/prd.md (AI diagram generation requirements)
- **Architecture Doc**: docs/architecture.md (Service layer patterns)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **OpenAI API Documentation**: https://platform.openai.com/docs/api-reference
- **BaseAIProvider**: STORY-3.1 implementation
- **Error Types**: STORY-3.1 error definitions

---

## Notes for Developers

### 1. API Key Security
- Never log or expose API keys in any format
- Use sanitized logging that removes sensitive data
- Implement proper key validation without storing keys unnecessarily
- Follow OpenAI's security best practices

### 2. Rate Limiting Strategy
- Implement client-side rate limiting as first line of defense
- Respect OpenAI's rate limit headers in responses
- Use exponential backoff for retry logic
- Track rate limit state across multiple requests

### 3. Error Handling Best Practices
- Map OpenAI error codes to meaningful user messages
- Include actionable advice in error messages (e.g., "Check your API key")
- Preserve original error information for debugging
- Handle partial responses gracefully

### 4. Response Parsing Strategy
- Be flexible with response formats (with/without markdown wrappers)
- Prioritize extracting valid Mermaid code over strict format validation
- Implement robust diagram type detection
- Handle edge cases without crashing the application

### 5. Testing Considerations
- Use mock responses for unit testing to avoid API costs
- Create integration tests with sandbox environment
- Test all error scenarios with mock API responses
- Validate rate limiting behavior with timing tests

---

## Story Points Breakdown

- **Provider Class Implementation**: 2 points
- **API Integration & Request Handling**: 1 point
- **Response Parsing & Validation**: 0.5 points
- **Error Handling & Rate Limiting**: 1 point
- **Testing & Documentation**: 0.5 points
- **Integration Verification**: 0.5 points
- **Total**: 5 points

---

## Implementation Notes

This story provides the first concrete AI provider implementation that demonstrates:

1. **Pattern Establishment**: Creates the blueprint for other providers (Claude, Deepseek, GLM)
2. **Robust Integration**: Shows how to properly extend BaseAIProvider
3. **Error Handling**: Comprehensive mapping of provider-specific errors to standard types
4. **Rate Limiting**: Client-side protection against API quota issues
5. **Validation**: Secure credential testing without consuming quota

The OpenAI provider will serve as the reference implementation for subsequent AI providers in STORY-3.3 and will be immediately usable by end users through the UI components built in STORY-3.4.