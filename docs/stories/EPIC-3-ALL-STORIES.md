# Epic 3: AI Diagram Generation - All Story Cards

**Epic**: Epic 3 - AI Diagram Generation
**Total Story Points**: 26
**Sprint**: Sprint 3 (Weeks 9-12)
**Stories**: 5

---

## Table of Contents

- [STORY-3.1: AI Provider Abstraction Layer](#story-31-ai-provider-abstraction-layer) (5 pts)
- [STORY-3.2: OpenAI Provider Implementation](#story-32-openai-provider-implementation) (5 pts)
- [STORY-3.3: Additional AI Provider Implementations](#story-33-additional-ai-provider-implementations) (8 pts)
- [STORY-3.4: AI Diagram Dialog and User Experience](#story-34-ai-diagram-dialog-and-user-experience) (5 pts)
- [STORY-3.5: AI Settings and Credential Management](#story-35-ai-settings-and-credential-management) (3 pts)

---

# STORY-3.1: AI Provider Abstraction Layer

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.1
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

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
  diagramType?: 'flowchart' | 'sequence' | 'architecture' | 'er' | 'gitgraph' | 'auto';
  model?: string; // Provider-specific model name
  temperature?: number; // 0.0-1.0
  maxTokens?: number;
  systemPrompt?: string; // Override default system prompt
}

export interface AIResponse {
  mermaidCode: string;
  detectedDiagramType: string;
  model: string;
  tokensUsed: number;
  provider: AIProviderType;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface RateLimitInfo {
  requestsPerMinute: number;
  requestsRemaining?: number;
  resetTime?: Date;
}

export interface ModelInfo {
  name: string;
  maxTokens: number;
  costPer1kTokens?: number;
}

export interface ProviderConfig {
  apiKey: string;
  model?: string;
  baseURL?: string; // For custom endpoints
  timeout?: number;
}
```

---

## Integration Verification

### IV1: Interface Compatibility with Future Providers
**Verification Steps**:
- [ ] Mock implementation of hypothetical new provider (e.g., "Gemini")
- [ ] Verify all interface methods can be implemented without changes
- [ ] Test factory function accepts new provider type
- [ ] Confirm no breaking changes to existing code

**Test**: Create `MockGeminiProvider.ts` implementing `IAIProvider`

---

### IV2: Error Handling Consistency
**Verification Steps**:
- [ ] Throw each error type from base class
- [ ] Verify errors are caught correctly in try/catch blocks
- [ ] Check error messages are user-friendly
- [ ] Test error serialization for logging

**Test**: Unit tests for all 6 error types with edge cases

---

### IV3: Performance (Retry Logic Efficiency)
**Verification Steps**:
- [ ] Simulate API failures (network timeout, rate limit)
- [ ] Measure total retry time (should be < 8s for 3 retries)
- [ ] Verify exponential backoff timing (1s, 2s, 4s)
- [ ] Check circuit breaker doesn't retry on permanent errors (401, 403)

**Test**: Mock API with controlled failure responses

---

## Technical Implementation

### File Structure
```
playground/services/ai/
├── IAIProvider.ts              # Interface definition
├── BaseAIProvider.ts           # Abstract base class
├── errors.ts                   # Custom error classes
├── types.ts                    # TypeScript type definitions
├── providerFactory.ts          # Provider factory function
└── __tests__/
    ├── BaseAIProvider.test.ts
    ├── errors.test.ts
    └── providerFactory.test.ts
```

### Dependencies
- TypeScript 5.2.2 (existing)
- No new external dependencies for this story
- Uses native `fetch` API for HTTP requests

### BaseAIProvider Implementation Example

```typescript
// BaseAIProvider.ts
import type { IAIProvider, GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo, ProviderConfig } from './types';
import { AIProviderError, TimeoutError, RateLimitError } from './errors';

export abstract class BaseAIProvider implements IAIProvider {
  protected config: ProviderConfig;
  protected requestCount: number = 0;
  protected lastRequestTime: Date | null = null;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  async generateDiagram(prompt: string, options: GenerationOptions = {}): Promise<AIResponse> {
    const maxRetries = 3;
    const retryDelays = [1000, 2000, 4000]; // Exponential backoff

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Check rate limits before making request
        await this.checkRateLimit();

        // Call provider-specific API implementation
        const response = await this.callProviderAPI(prompt, options);

        // Parse provider-specific response
        const parsed = await this.parseProviderResponse(response);

        this.requestCount++;
        this.lastRequestTime = new Date();

        return parsed;

      } catch (error) {
        // Don't retry on permanent errors
        if (error instanceof InvalidCredentialsError || error instanceof ContentPolicyError) {
          throw error;
        }

        // Retry on rate limits and timeouts
        if (attempt < maxRetries && (error instanceof RateLimitError || error instanceof TimeoutError)) {
          await this.delay(retryDelays[attempt]);
          continue;
        }

        throw error;
      }
    }

    throw new AIProviderError('Max retries exceeded', this.getProviderName());
  }

  abstract validateCredentials(apiKey: string): Promise<ValidationResult>;
  abstract getRateLimits(): RateLimitInfo;
  abstract getModelInfo(): ModelInfo;

  protected abstract callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown>;
  protected abstract parseProviderResponse(response: unknown): Promise<AIResponse>;
  protected abstract getProviderName(): string;
  protected abstract getProviderSpecificHeaders(): Record<string, string>;

  protected async checkRateLimit(): Promise<void> {
    const limits = this.getRateLimits();

    if (limits.requestsRemaining !== undefined && limits.requestsRemaining <= 0) {
      const resetTime = limits.resetTime || new Date(Date.now() + 60000);
      throw new RateLimitError(
        `Rate limit exceeded. Resets at ${resetTime.toISOString()}`,
        this.getProviderName(),
        resetTime
      );
    }
  }

  protected delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected sanitizeForLogging(data: unknown): unknown {
    // Remove sensitive data like API keys
    if (typeof data === 'object' && data !== null) {
      const sanitized = { ...data as Record<string, unknown> };
      if ('apiKey' in sanitized) {
        sanitized.apiKey = '***REDACTED***';
      }
      if ('Authorization' in sanitized) {
        sanitized.Authorization = '***REDACTED***';
      }
      return sanitized;
    }
    return data;
  }
}
```

### Error Classes Implementation

```typescript
// errors.ts
export class AIProviderError extends Error {
  constructor(
    message: string,
    public provider: string,
    public statusCode?: number,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}

export class RateLimitError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    public retryAfter: Date
  ) {
    super(message, provider, 429);
    this.name = 'RateLimitError';
  }
}

export class InvalidCredentialsError extends AIProviderError {
  constructor(message: string, provider: string) {
    super(message, provider, 401);
    this.name = 'InvalidCredentialsError';
  }
}

export class TimeoutError extends AIProviderError {
  constructor(message: string, provider: string, public timeoutMs: number) {
    super(message, provider, 408);
    this.name = 'TimeoutError';
  }
}

export class InvalidResponseError extends AIProviderError {
  constructor(message: string, provider: string, public responseData?: unknown) {
    super(message, provider, 500);
    this.name = 'InvalidResponseError';
  }
}

export class ContentPolicyError extends AIProviderError {
  constructor(message: string, provider: string) {
    super(message, provider, 400);
    this.name = 'ContentPolicyError';
  }
}
```

---

## Test Cases

### Test Case 1: Factory Creates Correct Provider
**Environment**: Unit test

**Steps**:
1. Call `createProvider('openai', { apiKey: 'test' })`
2. Verify returned instance implements `IAIProvider`
3. Call `createProvider('invalid', { apiKey: 'test' })`
4. Verify throws error

**Expected Output**:
- Valid provider types return provider instances
- Invalid types throw: `Unsupported provider type: invalid`

---

### Test Case 2: Retry Logic with Exponential Backoff
**Environment**: Unit test with mocked API

**Steps**:
1. Mock API to fail twice, succeed on third attempt
2. Call `generateDiagram()` on provider
3. Measure time between retries

**Expected Output**:
- First retry after ~1s
- Second retry after ~2s
- Third attempt succeeds
- Total time ~3s

---

### Test Case 3: Error Type Handling
**Environment**: Unit test

**Steps**:
1. Throw `InvalidCredentialsError` from provider
2. Verify no retries occur
3. Throw `RateLimitError` from provider
4. Verify retries occur

**Expected Output**:
- Permanent errors (401, 403) don't retry
- Transient errors (429, 408) retry up to 3 times

---

### Test Case 4: Interface Implementation Completeness
**Environment**: TypeScript compilation

**Steps**:
1. Create `TestProvider extends BaseAIProvider`
2. Implement all abstract methods
3. Compile TypeScript

**Expected Output**:
- TypeScript compiles without errors
- All interface methods implemented
- No type mismatches

---

### Test Case 5: Logging Sanitization
**Environment**: Unit test

**Steps**:
1. Create provider with API key `secret-key-123`
2. Trigger error logging
3. Inspect logged data

**Expected Output**:
- API key replaced with `***REDACTED***`
- Other data preserved
- No sensitive data in logs

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC5)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written and passing (85%+ coverage for abstraction layer)
- [ ] Test suite includes:
  - Interface compliance tests
  - Error handling tests
  - Retry logic tests
  - Factory function tests
- [ ] TypeScript compiles with no errors in strict mode
- [ ] JSDoc comments on all public methods
- [ ] Architecture documentation updated with AI module
- [ ] No regression in existing functionality

---

## Dependencies

**Blocked By**:
- STORY-2.4 (UI State Management) - for storing AI provider preferences

**Blocks**:
- STORY-3.2 (OpenAI Provider) - needs this abstraction
- STORY-3.3 (Additional Providers) - needs this abstraction
- STORY-3.4 (AI Dialog UX) - needs provider interface

**External Dependencies**: None (uses native TypeScript/JavaScript)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR16-FR20)
- **Architecture**: docs/architecture.md (Section 5.3)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md

---

## Story Points Breakdown

- **Interface Design**: 1 point
- **Base Class Implementation**: 2 points
- **Error Handling & Retry Logic**: 1 point
- **Factory & Type Definitions**: 0.5 points
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-3.2: OpenAI Provider Implementation

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.2
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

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

---

## Integration Verification

### IV1: Works with BaseAIProvider Retry Logic
**Verification Steps**:
- [ ] Simulate transient OpenAI API failure (503)
- [ ] Verify `BaseAIProvider` retry logic kicks in
- [ ] Confirm request succeeds on retry
- [ ] Check exponential backoff timing

**Test**: Mock OpenAI API with 503 → 503 → 200 sequence

---

### IV2: Handles OpenAI Content Policy Violations
**Verification Steps**:
- [ ] Send prompt that triggers OpenAI content policy
- [ ] Verify `ContentPolicyError` thrown (not retried)
- [ ] Check error message is user-actionable
- [ ] Confirm no retry attempts

**Test**: Prompt with prohibited content

---

### IV3: Response Parsing Handles Edge Cases
**Verification Steps**:
- [ ] Test with response containing multiple code blocks
- [ ] Test with response missing code block wrapper
- [ ] Test with malformed Mermaid syntax (should still return)
- [ ] Test with empty response

**Expected Behavior**:
- Extracts first mermaid code block
- Returns raw content if no code block found
- Does not validate Mermaid syntax (parser's job)
- Throws `InvalidResponseError` on empty response

---

## Technical Implementation

### File Structure
```
playground/services/ai/providers/
├── OpenAIProvider.ts
└── __tests__/
    └── OpenAIProvider.test.ts
```

### Dependencies
- TypeScript 5.2.2 (existing)
- Native `fetch` API (browser built-in)
- No new npm dependencies

### OpenAIProvider Implementation

```typescript
// OpenAIProvider.ts
import { BaseAIProvider } from '../BaseAIProvider';
import type { GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo, ProviderConfig } from '../types';
import { InvalidCredentialsError, RateLimitError, ContentPolicyError, InvalidResponseError, TimeoutError, AIProviderError } from '../errors';

const OPENAI_API_BASE = 'https://api.openai.com/v1';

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

export class OpenAIProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;

  constructor(config: ProviderConfig) {
    super(config);
    this.rateLimitRpm = (config as any).rateLimitRpm || 10; // Default for free tier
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
    const model = options.model || this.config.model || 'gpt-4-turbo';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens ?? 2000;
    const systemPrompt = options.systemPrompt || SYSTEM_PROMPT;

    // Add diagram type hint if specified
    const userPrompt = options.diagramType && options.diagramType !== 'auto'
      ? `${prompt}\n\n(Generate a ${options.diagramType} diagram)`
      : prompt;

    const requestBody = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
      max_tokens: maxTokens,
    };

    const baseURL = this.config.baseURL || OPENAI_API_BASE;
    const timeout = this.config.timeout || 30000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: this.getProviderSpecificHeaders(),
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        await this.handleErrorResponse(response);
      }

      return await response.json();

    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new TimeoutError(
          `OpenAI API request timed out after ${timeout}ms`,
          'openai',
          timeout
        );
      }

      throw error;
    }
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    const data = response as any;

    if (!data.choices || data.choices.length === 0) {
      throw new InvalidResponseError(
        'OpenAI response missing choices',
        'openai',
        data
      );
    }

    const content = data.choices[0].message?.content;
    if (!content || typeof content !== 'string') {
      throw new InvalidResponseError(
        'OpenAI response missing message content',
        'openai',
        data
      );
    }

    // Extract Mermaid code block
    const codeBlockMatch = content.match(/```(?:mermaid)?\s*\n([\s\S]*?)\n```/);
    const mermaidCode = codeBlockMatch
      ? codeBlockMatch[1].trim()
      : content.trim();

    if (!mermaidCode) {
      throw new InvalidResponseError(
        'OpenAI response contains no Mermaid code',
        'openai',
        data
      );
    }

    // Detect diagram type from first line
    const firstLine = mermaidCode.split('\n')[0].toLowerCase();
    let detectedType = 'unknown';

    if (firstLine.includes('flowchart') || firstLine.includes('graph')) {
      detectedType = 'flowchart';
    } else if (firstLine.includes('sequencediagram')) {
      detectedType = 'sequence';
    } else if (firstLine.includes('classdiagram')) {
      detectedType = 'class';
    } else if (firstLine.includes('erdiagram')) {
      detectedType = 'er';
    } else if (firstLine.includes('gitgraph')) {
      detectedType = 'gitgraph';
    } else if (firstLine.includes('architecture')) {
      detectedType = 'architecture';
    } else if (firstLine.includes('zenuml')) {
      detectedType = 'zenuml';
    } else if (firstLine.includes('packet')) {
      detectedType = 'packet';
    }

    return {
      mermaidCode,
      detectedDiagramType: detectedType,
      model: data.model || 'unknown',
      tokensUsed: data.usage?.total_tokens || 0,
      provider: 'openai',
    };
  }

  private async handleErrorResponse(response: Response): Promise<never> {
    const status = response.status;
    let errorData: any;

    try {
      errorData = await response.json();
    } catch {
      errorData = { error: { message: response.statusText } };
    }

    const errorMessage = errorData.error?.message || 'Unknown error';

    switch (status) {
      case 401:
        throw new InvalidCredentialsError(
          `Invalid OpenAI API key: ${errorMessage}`,
          'openai'
        );

      case 429:
        const retryAfter = response.headers.get('retry-after');
        const retryDate = retryAfter
          ? new Date(Date.now() + parseInt(retryAfter) * 1000)
          : new Date(Date.now() + 60000);

        throw new RateLimitError(
          `OpenAI rate limit exceeded: ${errorMessage}`,
          'openai',
          retryDate
        );

      case 400:
        if (errorData.error?.code === 'content_policy_violation') {
          throw new ContentPolicyError(
            `Content policy violation: ${errorMessage}`,
            'openai'
          );
        }
        throw new AIProviderError(errorMessage, 'openai', status);

      default:
        throw new AIProviderError(
          `OpenAI API error (${status}): ${errorMessage}`,
          'openai',
          status
        );
    }
  }

  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    const baseURL = this.config.baseURL || OPENAI_API_BASE;

    try {
      const response = await fetch(`${baseURL}/models`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      if (response.ok) {
        return { valid: true };
      }

      const errorData = await response.json().catch(() => ({}));
      return {
        valid: false,
        error: errorData.error?.message || 'Invalid API key',
      };

    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Validation failed',
      };
    }
  }

  getRateLimits(): RateLimitInfo {
    // Clean old timestamps (older than 1 minute)
    const oneMinuteAgo = Date.now() - 60000;
    this.requestTimestamps = this.requestTimestamps.filter(ts => ts > oneMinuteAgo);

    const remaining = Math.max(0, this.rateLimitRpm - this.requestTimestamps.length);
    const resetTime = this.requestTimestamps.length > 0
      ? new Date(this.requestTimestamps[0] + 60000)
      : new Date();

    return {
      requestsPerMinute: this.rateLimitRpm,
      requestsRemaining: remaining,
      resetTime,
    };
  }

  getModelInfo(): ModelInfo {
    const model = this.config.model || 'gpt-4-turbo';

    const modelData: Record<string, ModelInfo> = {
      'gpt-4': {
        name: 'GPT-4',
        maxTokens: 8192,
        costPer1kTokens: 0.03,
      },
      'gpt-4-turbo': {
        name: 'GPT-4 Turbo',
        maxTokens: 128000,
        costPer1kTokens: 0.01,
      },
      'gpt-3.5-turbo': {
        name: 'GPT-3.5 Turbo',
        maxTokens: 16384,
        costPer1kTokens: 0.0015,
      },
    };

    return modelData[model] || {
      name: model,
      maxTokens: 4096,
    };
  }

  protected async checkRateLimit(): Promise<void> {
    const limits = this.getRateLimits();

    if (limits.requestsRemaining === 0) {
      throw new RateLimitError(
        `Client-side rate limit reached (${this.rateLimitRpm} requests/minute)`,
        'openai',
        limits.resetTime!
      );
    }

    // Record this request timestamp
    this.requestTimestamps.push(Date.now());
  }
}
```

---

## Test Cases

### Test Case 1: Successful Diagram Generation (GPT-4)
**Environment**: Integration test with OpenAI API (requires API key)

**Steps**:
1. Create `OpenAIProvider` with valid API key and `model: 'gpt-4-turbo'`
2. Call `generateDiagram('Create a flowchart showing user login process')`
3. Verify response structure

**Expected Output**:
```typescript
{
  mermaidCode: "flowchart TD\n    Start[User Opens App] --> Login[Enter Credentials]\n    ...",
  detectedDiagramType: "flowchart",
  model: "gpt-4-turbo",
  tokensUsed: 150,
  provider: "openai"
}
```

---

### Test Case 2: Invalid API Key Handling
**Environment**: Unit test with mocked API

**Steps**:
1. Mock OpenAI API to return 401 Unauthorized
2. Call `generateDiagram('test prompt')`
3. Catch error

**Expected Output**:
- Throws `InvalidCredentialsError`
- Error message: "Invalid OpenAI API key: ..."
- No retry attempts (permanent error)

---

### Test Case 3: Rate Limit Handling
**Environment**: Unit test

**Steps**:
1. Configure provider with `rateLimitRpm: 3`
2. Call `generateDiagram()` 3 times successfully
3. Call 4th time

**Expected Output**:
- First 3 calls succeed
- 4th call throws `RateLimitError` before making API request
- Error includes `resetTime`

---

### Test Case 4: Response Without Code Block
**Environment**: Unit test with mocked response

**Steps**:
1. Mock OpenAI response with raw Mermaid code (no ` ``` ` wrapper)
2. Call `generateDiagram()`

**Expected Output**:
- Successfully extracts Mermaid code
- Returns `AIResponse` with `mermaidCode` set to raw content
- No error thrown

---

### Test Case 5: Credential Validation
**Environment**: Integration test with OpenAI API

**Steps**:
1. Call `validateCredentials('invalid-key')`
2. Call `validateCredentials(validKey)`

**Expected Output**:
- Invalid key: `{ valid: false, error: 'Invalid API key' }`
- Valid key: `{ valid: true }`
- Completes in < 3s

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written and passing (90%+ coverage)
- [ ] Integration tests with real OpenAI API passing (gated on API key availability)
- [ ] Test suite includes:
  - Successful generation tests
  - Error handling tests (all status codes)
  - Rate limiting tests
  - Response parsing edge cases
- [ ] Documentation includes:
  - JSDoc comments on all public methods
  - README with API key setup instructions
  - Cost estimation guidance
- [ ] No regression in existing functionality
- [ ] OpenAI API costs documented (< $0.10 per test run)

---

## Dependencies

**Blocked By**:
- STORY-3.1 (AI Provider Abstraction Layer) - must extend `BaseAIProvider`

**Blocks**:
- STORY-3.4 (AI Dialog UX) - needs working AI provider

**External Dependencies**:
- OpenAI API access (requires API key)
- OpenAI rate limits: 3 req/min (free), 60 req/min (paid tier 1)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR16)
- **Architecture**: docs/architecture.md (Section 5.3.2)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **OpenAI API Docs**: https://platform.openai.com/docs/api-reference/chat

---

## Notes for Developers

### OpenAI API Best Practices
1. **API Key Security**: Never commit API keys to version control
2. **Cost Management**: Monitor token usage, set max_tokens limits
3. **Model Selection**:
   - Use `gpt-3.5-turbo` for development/testing (cheaper, faster)
   - Use `gpt-4-turbo` for production (better quality)
4. **Error Handling**: Always handle rate limits gracefully
5. **Response Parsing**: Assume varied response formats (code block optional)

### Testing Strategy
- **Unit tests**: Mock all API calls
- **Integration tests**: Use real API with small test prompts
- **Cost control**: Run integration tests only in CI on main branch
- **Environment variables**: Store API key in `.env.test` (gitignored)

---

## Story Points Breakdown

- **OpenAI API Integration**: 2 points
- **Response Parsing Logic**: 1 point
- **Error Handling**: 1 point
- **Rate Limiting**: 0.5 points
- **Testing & Documentation**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-3.3: Additional AI Provider Implementations (Claude, Deepseek, GLM)

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.3
**Priority**: High
**Effort**: 8 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

---

## User Story

**As a** playground user preferring alternative AI providers,
**I want** to generate diagrams using Claude, Deepseek, or GLM,
**so that** I have flexibility in AI provider choice based on cost, performance, or regional availability.

---

## Business Value

- **Vendor Diversity**: Avoid OpenAI lock-in, provide user choice
- **Cost Optimization**: Deepseek/GLM cheaper than OpenAI in some regions
- **Regional Access**: GLM popular in China, Claude in enterprise
- **Quality Options**: Claude 3.5 Sonnet rivals GPT-4 for code generation
- **Competitive Differentiation**: Multi-provider support rare in diagram tools

---

## Acceptance Criteria

### AC1: Claude Provider Implementation
- [ ] Create `playground/services/ai/providers/ClaudeProvider.ts` extending `BaseAIProvider`
- [ ] Supports Anthropic Claude API (Messages API)
- [ ] Supports models:
  - `claude-3-5-sonnet-20241022` (latest, recommended)
  - `claude-3-opus-20240229`
  - `claude-3-haiku-20240307`
- [ ] API endpoint: `https://api.anthropic.com/v1/messages`
- [ ] Implements all required methods from `IAIProvider`
- [ ] Handles Anthropic-specific headers:
  - `x-api-key: ${apiKey}`
  - `anthropic-version: 2023-06-01`
  - `content-type: application/json`

### AC2: Deepseek Provider Implementation
- [ ] Create `playground/services/ai/providers/DeepseekProvider.ts` extending `BaseAIProvider`
- [ ] Supports Deepseek API (OpenAI-compatible interface)
- [ ] Supports models:
  - `deepseek-chat` (default)
  - `deepseek-coder`
- [ ] API endpoint: `https://api.deepseek.com/v1/chat/completions`
- [ ] Uses OpenAI-compatible request format
- [ ] Handles Deepseek-specific rate limits (100 req/min free tier)

### AC3: GLM Provider Implementation (Zhipu AI)
- [ ] Create `playground/services/ai/providers/GLMProvider.ts` extending `BaseAIProvider`
- [ ] Supports GLM (Zhipu AI) API
- [ ] Supports models:
  - `glm-4` (latest)
  - `glm-4-flash` (faster, cheaper)
  - `glm-3-turbo`
- [ ] API endpoint: `https://open.bigmodel.cn/api/paas/v4/chat/completions`
- [ ] Handles authentication with API key
- [ ] Handles Chinese language prompts natively

### AC4: Provider-Specific System Prompts
- [ ] Claude system prompt optimized for Claude's format:

```typescript
const CLAUDE_SYSTEM_PROMPT = `You are an expert diagram designer. Create valid Mermaid diagrams from user descriptions.

Guidelines:
- Output ONLY Mermaid code in a markdown code block
- Ensure syntax is compatible with Mermaid 10.9.4
- Use clear, descriptive labels
- Add brief comments for clarity

Supported types: flowchart, sequenceDiagram, erDiagram, classDiagram, gitGraph, architecture, zenuml, packet

Format:
\`\`\`mermaid
[diagram code]
\`\`\``;
```

- [ ] Deepseek uses same prompt as OpenAI (compatible)
- [ ] GLM system prompt supports Chinese/English:

```typescript
const GLM_SYSTEM_PROMPT = `你是一个专业的图表设计师。根据用户描述创建有效的Mermaid图表。

规则:
- 仅输出Mermaid代码块，无需解释
- 确保语法兼容Mermaid 10.9.4
- 使用清晰的节点标签
- 支持中文和英文标签

支持类型: flowchart, sequenceDiagram, erDiagram, classDiagram, gitGraph, architecture, zenuml, packet

输出格式:
\`\`\`mermaid
[图表代码]
\`\`\``;
```

### AC5: Response Parsing for Each Provider
- [ ] **Claude**: Parse Messages API response:

```typescript
{
  content: [
    {
      type: 'text',
      text: '```mermaid\n...\n```'
    }
  ],
  usage: {
    input_tokens: number,
    output_tokens: number
  }
}
```

- [ ] **Deepseek**: Parse OpenAI-compatible response (same as STORY-3.2)
- [ ] **GLM**: Parse GLM response:

```typescript
{
  choices: [
    {
      message: {
        role: 'assistant',
        content: string
      }
    }
  ],
  usage: {
    total_tokens: number
  }
}
```

- [ ] All providers extract Mermaid code block consistently
- [ ] All providers detect diagram type from first line

### AC6: Error Handling for Each Provider
- [ ] **Claude** error mapping:
  - `401` → `InvalidCredentialsError`
  - `429` → `RateLimitError`
  - `400` with `error.type: 'invalid_request_error'` → `AIProviderError`
  - `529` overloaded → `AIProviderError` (retry eligible)
- [ ] **Deepseek** error mapping (similar to OpenAI):
  - `401` → `InvalidCredentialsError`
  - `429` → `RateLimitError`
  - `400` → `AIProviderError`
- [ ] **GLM** error mapping:
  - `401` → `InvalidCredentialsError`
  - `429` → `RateLimitError`
  - `1001` error code → API quota exceeded
- [ ] All providers include user-friendly error messages

### AC7: Provider Factory Integration
- [ ] Update `providerFactory.ts` to support new providers:

```typescript
export function createProvider(
  providerType: AIProviderType,
  config: ProviderConfig
): IAIProvider {
  switch (providerType) {
    case 'openai':
      return new OpenAIProvider(config);
    case 'claude':
      return new ClaudeProvider(config);
    case 'deepseek':
      return new DeepseekProvider(config);
    case 'glm':
      return new GLMProvider(config);
    default:
      throw new Error(`Unsupported provider: ${providerType}`);
  }
}
```

- [ ] Type system updated: `type AIProviderType = 'openai' | 'claude' | 'deepseek' | 'glm'`

---

## Integration Verification

### IV1: All Providers Generate Valid Diagrams
**Verification Steps**:
- [ ] Create provider instance for each (Claude, Deepseek, GLM)
- [ ] Call `generateDiagram('Create a simple flowchart showing data processing pipeline')`
- [ ] Verify all return `AIResponse` with valid Mermaid code
- [ ] Verify all responses parse correctly (diagram type detected)

**Test**: Integration test with real API keys for all 3 providers

---

### IV2: Error Handling Consistency Across Providers
**Verification Steps**:
- [ ] Trigger same error types (invalid key, rate limit) for all providers
- [ ] Verify all throw same error class types
- [ ] Check error messages are user-friendly
- [ ] Confirm retry logic works identically

**Test**: Mock APIs with controlled error responses

---

### IV3: Performance Comparison
**Verification Steps**:
- [ ] Generate same diagram with all 4 providers (OpenAI, Claude, Deepseek, GLM)
- [ ] Measure response time
- [ ] Compare diagram quality (subjective)
- [ ] Compare token usage and cost

**Benchmark Target**:
- All providers < 10s response time
- All providers produce syntactically valid Mermaid

---

## Technical Implementation

### File Structure
```
playground/services/ai/providers/
├── OpenAIProvider.ts (from STORY-3.2)
├── ClaudeProvider.ts (new)
├── DeepseekProvider.ts (new)
├── GLMProvider.ts (new)
└── __tests__/
    ├── ClaudeProvider.test.ts
    ├── DeepseekProvider.test.ts
    └── GLMProvider.test.ts
```

### Dependencies
- TypeScript 5.2.2 (existing)
- Native `fetch` API (browser built-in)
- No new npm dependencies

### ClaudeProvider Implementation (Key Methods)

```typescript
// ClaudeProvider.ts
import { BaseAIProvider } from '../BaseAIProvider';
import type { GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo } from '../types';
import { InvalidCredentialsError, RateLimitError, InvalidResponseError, AIProviderError } from '../errors';

const CLAUDE_API_BASE = 'https://api.anthropic.com/v1';
const ANTHROPIC_VERSION = '2023-06-01';

export class ClaudeProvider extends BaseAIProvider {
  protected getProviderName(): string {
    return 'claude';
  }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'x-api-key': this.config.apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
      'content-type': 'application/json',
    };
  }

  protected async callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown> {
    const model = options.model || this.config.model || 'claude-3-5-sonnet-20241022';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens ?? 2000;
    const systemPrompt = options.systemPrompt || this.getSystemPrompt();

    const userPrompt = options.diagramType && options.diagramType !== 'auto'
      ? `${prompt}\n\n(Create a ${options.diagramType} diagram)`
      : prompt;

    const requestBody = {
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [
        { role: 'user', content: userPrompt }
      ],
    };

    const baseURL = this.config.baseURL || CLAUDE_API_BASE;
    const timeout = this.config.timeout || 30000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(`${baseURL}/messages`, {
        method: 'POST',
        headers: this.getProviderSpecificHeaders(),
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        await this.handleErrorResponse(response);
      }

      return await response.json();

    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new TimeoutError(
          `Claude API request timed out after ${timeout}ms`,
          'claude',
          timeout
        );
      }

      throw error;
    }
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    const data = response as any;

    if (!data.content || !Array.isArray(data.content) || data.content.length === 0) {
      throw new InvalidResponseError(
        'Claude response missing content',
        'claude',
        data
      );
    }

    const textContent = data.content.find((c: any) => c.type === 'text');
    if (!textContent || !textContent.text) {
      throw new InvalidResponseError(
        'Claude response missing text content',
        'claude',
        data
      );
    }

    const content = textContent.text;

    // Extract Mermaid code block (same logic as OpenAI)
    const codeBlockMatch = content.match(/```(?:mermaid)?\s*\n([\s\S]*?)\n```/);
    const mermaidCode = codeBlockMatch
      ? codeBlockMatch[1].trim()
      : content.trim();

    if (!mermaidCode) {
      throw new InvalidResponseError(
        'Claude response contains no Mermaid code',
        'claude',
        data
      );
    }

    // Detect diagram type (same logic as OpenAI)
    const detectedType = this.detectDiagramType(mermaidCode);

    return {
      mermaidCode,
      detectedDiagramType: detectedType,
      model: data.model || 'unknown',
      tokensUsed: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
      provider: 'claude',
    };
  }

  private getSystemPrompt(): string {
    return `You are an expert diagram designer. Create valid Mermaid diagrams from user descriptions.

Guidelines:
- Output ONLY Mermaid code in a markdown code block
- Ensure syntax is compatible with Mermaid 10.9.4
- Use clear, descriptive labels
- Add brief comments for clarity

Supported types: flowchart, sequenceDiagram, erDiagram, classDiagram, gitGraph, architecture, zenuml, packet

Format:
\`\`\`mermaid
[diagram code]
\`\`\``;
  }

  private detectDiagramType(mermaidCode: string): string {
    const firstLine = mermaidCode.split('\n')[0].toLowerCase();

    if (firstLine.includes('flowchart') || firstLine.includes('graph')) return 'flowchart';
    if (firstLine.includes('sequencediagram')) return 'sequence';
    if (firstLine.includes('classdiagram')) return 'class';
    if (firstLine.includes('erdiagram')) return 'er';
    if (firstLine.includes('gitgraph')) return 'gitgraph';
    if (firstLine.includes('architecture')) return 'architecture';
    if (firstLine.includes('zenuml')) return 'zenuml';
    if (firstLine.includes('packet')) return 'packet';

    return 'unknown';
  }

  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    // Claude doesn't have a simple validation endpoint
    // Use a minimal messages request as validation
    try {
      const response = await fetch(`${CLAUDE_API_BASE}/messages`, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': ANTHROPIC_VERSION,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307', // Cheapest model
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
      });

      if (response.ok) {
        return { valid: true };
      }

      const errorData = await response.json().catch(() => ({}));
      return {
        valid: false,
        error: errorData.error?.message || 'Invalid API key',
      };

    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Validation failed',
      };
    }
  }

  getRateLimits(): RateLimitInfo {
    // Claude rate limits vary by tier
    // Free tier: 5 requests/minute
    // Tier 1: 50 requests/minute
    return {
      requestsPerMinute: 50, // Assume Tier 1
      requestsRemaining: undefined, // Unknown without API header
      resetTime: undefined,
    };
  }

  getModelInfo(): ModelInfo {
    const model = this.config.model || 'claude-3-5-sonnet-20241022';

    const modelData: Record<string, ModelInfo> = {
      'claude-3-5-sonnet-20241022': {
        name: 'Claude 3.5 Sonnet',
        maxTokens: 200000,
        costPer1kTokens: 0.003,
      },
      'claude-3-opus-20240229': {
        name: 'Claude 3 Opus',
        maxTokens: 200000,
        costPer1kTokens: 0.015,
      },
      'claude-3-haiku-20240307': {
        name: 'Claude 3 Haiku',
        maxTokens: 200000,
        costPer1kTokens: 0.00025,
      },
    };

    return modelData[model] || {
      name: model,
      maxTokens: 200000,
    };
  }

  private async handleErrorResponse(response: Response): Promise<never> {
    const status = response.status;
    let errorData: any;

    try {
      errorData = await response.json();
    } catch {
      errorData = { error: { message: response.statusText } };
    }

    const errorMessage = errorData.error?.message || 'Unknown error';

    switch (status) {
      case 401:
        throw new InvalidCredentialsError(
          `Invalid Claude API key: ${errorMessage}`,
          'claude'
        );

      case 429:
        const retryAfter = response.headers.get('retry-after');
        const retryDate = retryAfter
          ? new Date(Date.now() + parseInt(retryAfter) * 1000)
          : new Date(Date.now() + 60000);

        throw new RateLimitError(
          `Claude rate limit exceeded: ${errorMessage}`,
          'claude',
          retryDate
        );

      case 529:
        // Overloaded - retry eligible
        throw new AIProviderError(
          `Claude API overloaded: ${errorMessage}`,
          'claude',
          status
        );

      default:
        throw new AIProviderError(
          `Claude API error (${status}): ${errorMessage}`,
          'claude',
          status
        );
    }
  }
}
```

### DeepseekProvider Implementation (Simplified - OpenAI Compatible)

```typescript
// DeepseekProvider.ts
import { OpenAIProvider } from './OpenAIProvider';
import type { ProviderConfig } from '../types';

const DEEPSEEK_API_BASE = 'https://api.deepseek.com/v1';

export class DeepseekProvider extends OpenAIProvider {
  constructor(config: ProviderConfig) {
    super({
      ...config,
      baseURL: config.baseURL || DEEPSEEK_API_BASE,
      model: config.model || 'deepseek-chat',
    });
  }

  protected getProviderName(): string {
    return 'deepseek';
  }

  getRateLimitInfo(): RateLimitInfo {
    return {
      requestsPerMinute: 100, // Deepseek free tier
    };
  }

  getModelInfo(): ModelInfo {
    const model = this.config.model || 'deepseek-chat';

    return {
      name: model === 'deepseek-coder' ? 'Deepseek Coder' : 'Deepseek Chat',
      maxTokens: 4096,
      costPer1kTokens: 0.0001, // Very cheap
    };
  }
}
```

### GLMProvider Implementation (Key Differences)

```typescript
// GLMProvider.ts
import { BaseAIProvider } from '../BaseAIProvider';
// ... similar structure to OpenAIProvider

const GLM_API_BASE = 'https://open.bigmodel.cn/api/paas/v4';

const GLM_SYSTEM_PROMPT = `你是一个专业的图表设计师。根据用户描述创建有效的Mermaid图表。

规则:
- 仅输出Mermaid代码块，无需解释
- 确保语法兼容Mermaid 10.9.4
- 使用清晰的节点标签
- 支持中文和英文标签

支持类型: flowchart, sequenceDiagram, erDiagram, classDiagram, gitGraph, architecture, zenuml, packet

输出格式:
\`\`\`mermaid
[图表代码]
\`\`\``;

export class GLMProvider extends BaseAIProvider {
  protected getProviderName(): string {
    return 'glm';
  }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  // Implementation similar to OpenAIProvider but with GLM-specific:
  // - API endpoint
  // - System prompt (Chinese + English)
  // - Error code handling (GLM uses numeric error codes)
}
```

---

## Test Cases

### Test Case 1: All Providers Generate Same Diagram Type
**Environment**: Integration test with all provider API keys

**Steps**:
1. Prompt: "Create a simple flowchart with 3 steps: Start, Process, End"
2. Call `generateDiagram()` on each provider (OpenAI, Claude, Deepseek, GLM)
3. Verify all return `detectedDiagramType: 'flowchart'`
4. Verify all Mermaid code contains `flowchart` directive

**Expected Output**:
- All 4 providers return valid flowcharts
- Syntax varies but all parse correctly

---

### Test Case 2: Claude-Specific Response Parsing
**Environment**: Unit test with mocked Claude response

**Steps**:
1. Mock Claude Messages API response with `content: [{ type: 'text', text: '...' }]`
2. Call `generateDiagram()`
3. Verify code extraction

**Expected Output**:
- Successfully extracts Mermaid code from Claude's nested structure
- Token count = input_tokens + output_tokens

---

### Test Case 3: GLM Chinese Prompt Handling
**Environment**: Integration test with GLM API

**Steps**:
1. Prompt (Chinese): "创建一个简单的流程图，显示用户登录过程"
2. Call `generateDiagram()` on GLMProvider
3. Verify response

**Expected Output**:
- Returns valid Mermaid code
- Node labels may be in Chinese (valid Mermaid syntax)
- Diagram renders correctly

---

### Test Case 4: Deepseek OpenAI Compatibility
**Environment**: Unit test

**Steps**:
1. Verify `DeepseekProvider extends OpenAIProvider`
2. Verify only overrides `getProviderName()`, `baseURL`, default model
3. Test error handling matches OpenAI

**Expected Output**:
- Deepseek reuses 90% of OpenAI logic
- Only customizations are endpoint and default model

---

### Test Case 5: Provider Factory with All Providers
**Environment**: Unit test

**Steps**:
1. Call `createProvider('claude', config)`
2. Verify returns `ClaudeProvider` instance
3. Repeat for 'deepseek', 'glm'
4. Verify all implement `IAIProvider`

**Expected Output**:
- Factory correctly instantiates each provider type
- All providers have same interface

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written and passing (85%+ coverage per provider)
- [ ] Integration tests with real APIs passing (all 3 providers)
- [ ] Performance benchmarking complete (all providers < 10s)
- [ ] Documentation includes:
  - Setup instructions for each provider's API key
  - Cost comparison table
  - Model recommendation guide
- [ ] Provider factory updated and tested
- [ ] No regression in existing OpenAI provider

---

## Dependencies

**Blocked By**:
- STORY-3.1 (AI Provider Abstraction Layer) - need `BaseAIProvider`
- STORY-3.2 (OpenAI Provider) - Deepseek extends `OpenAIProvider`

**Blocks**:
- STORY-3.4 (AI Dialog UX) - needs all providers available

**External Dependencies**:
- Claude API access (requires Anthropic API key)
- Deepseek API access (requires Deepseek account)
- GLM API access (requires Zhipu AI account, may need Chinese phone number)

---

## Reference Documentation

- **PRD**: docs/prd.md (FR17-FR19)
- **Architecture**: docs/architecture.md (Section 5.3.2)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **Claude API Docs**: https://docs.anthropic.com/claude/reference/messages_post
- **Deepseek API Docs**: https://platform.deepseek.com/api-docs/
- **GLM API Docs**: https://open.bigmodel.cn/dev/api

---

## Notes for Developers

### Provider Comparison

| Provider | Cost (per 1K tokens) | Speed | Quality | Region |
|----------|----------------------|-------|---------|--------|
| OpenAI GPT-4 | $0.03 | Medium | Excellent | Global |
| Claude 3.5 | $0.003 | Fast | Excellent | Global |
| Deepseek | $0.0001 | Very Fast | Good | Global |
| GLM-4 | ¥0.01 (~$0.0014) | Fast | Good | China-focused |

### Testing Strategy
- **Unit tests**: Mock all API calls for each provider
- **Integration tests**: Test with real APIs (use small prompts)
- **Cost control**: Run full integration suite only on main branch
- **Environment variables**: Store API keys in `.env.test.local` (gitignored)

### API Key Acquisition
- **Claude**: https://console.anthropic.com/ (credit card required)
- **Deepseek**: https://platform.deepseek.com/ (free tier available)
- **GLM**: https://open.bigmodel.cn/ (Chinese phone number required)

---

## Story Points Breakdown

- **Claude Provider**: 2.5 points
- **Deepseek Provider**: 1.5 points (simpler, extends OpenAI)
- **GLM Provider**: 2.5 points (Chinese support, different API)
- **Provider Factory Updates**: 0.5 points
- **Testing & Documentation**: 1 point
- **Total**: 8 points

---

**Created**: 2025-10-20
**Estimated Hours**: 32-40 hours

---
---

# STORY-3.4: AI Diagram Dialog and User Experience

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.4
**Priority**: Critical
**Effort**: 5 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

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

---

## Integration Verification

### IV1: Works with All AI Providers
**Verification Steps**:
- [ ] Generate diagram with OpenAI provider
- [ ] Switch to Claude, generate different diagram
- [ ] Switch to Deepseek, generate diagram
- [ ] Switch to GLM, generate diagram
- [ ] Verify all work identically from UX perspective

**Test**: Integration test with all 4 providers

---

### IV2: State Persists Correctly
**Verification Steps**:
- [ ] Enter API key, check "Save for session"
- [ ] Close dialog
- [ ] Reopen dialog
- [ ] Verify API key still populated (not sent to backend)
- [ ] Refresh page
- [ ] Verify API key cleared (session storage)

**Test**: Manual testing with browser DevTools Application tab

---

### IV3: Error Handling User Experience
**Verification Steps**:
- [ ] Trigger invalid API key error
- [ ] Verify error message is user-friendly (not raw JSON)
- [ ] Verify "Check your API key" suggestion shown
- [ ] Trigger rate limit error
- [ ] Verify retry suggestion with time estimate
- [ ] Trigger timeout error
- [ ] Verify option to increase timeout in settings

**Test**: Mock API with controlled error responses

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
└── styles/
    └── AIDialogForm.scss
```

### Dependencies
- React 18.2.0 (existing)
- Mermaid 10.9.4 (existing) - for preview rendering
- Zustand (from STORY-2.4) - for state management
- AI providers (from STORY-3.1, 3.2, 3.3)

### AIDialogForm Component Implementation

```typescript
// AIDialogForm.tsx
import { useState, useCallback, useEffect } from 'react';
import { createProvider } from '../../services/ai/providerFactory';
import type { AIProviderType, GenerationOptions, AIResponse } from '../../services/ai/types';
import { AIProviderError } from '../../services/ai/errors';
import { AIPromptInput } from './AIPromptInput';
import { AIProviderSelector } from './AIProviderSelector';
import { AIPreviewPane } from './AIPreviewPane';
import { AILoadingState } from './AILoadingState';
import './styles/AIDialogForm.scss';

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
  hasExistingContent,
}) => {
  const [prompt, setPrompt] = useState('');
  const [diagramType, setDiagramType] = useState<GenerationOptions['diagramType']>('auto');
  const [providerType, setProviderType] = useState<AIProviderType>('openai');
  const [apiKey, setApiKey] = useState('');
  const [saveApiKey, setSaveApiKey] = useState(true);
  const [model, setModel] = useState<string | undefined>(undefined);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2000);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState('');
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const [generatedResponse, setGeneratedResponse] = useState<AIResponse | null>(null);
  const [editedCode, setEditedCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load saved API key from sessionStorage
  useEffect(() => {
    const savedKey = sessionStorage.getItem(`ai_api_key_${providerType}`);
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, [providerType]);

  // Save API key to sessionStorage if requested
  useEffect(() => {
    if (saveApiKey && apiKey) {
      sessionStorage.setItem(`ai_api_key_${providerType}`, apiKey);
    } else {
      sessionStorage.removeItem(`ai_api_key_${providerType}`);
    }
  }, [apiKey, saveApiKey, providerType]);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    if (!apiKey.trim()) {
      setError('Please enter your API key');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedResponse(null);
    setGenerationStatus('Generating with ' + providerType + '...');

    const controller = new AbortController();
    setAbortController(controller);

    try {
      const provider = createProvider(providerType, {
        apiKey,
        model,
        timeout: 30000,
      });

      const options: GenerationOptions = {
        diagramType,
        temperature,
        maxTokens,
      };

      setGenerationStatus('Waiting for response...');
      const response = await provider.generateDiagram(prompt, options);

      setGenerationStatus('Rendering preview...');
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX

      setGeneratedResponse(response);
      setEditedCode(response.mermaidCode);
      setError(null);

    } catch (err) {
      if (err instanceof AIProviderError) {
        setError(getErrorMessage(err));
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      }
    } finally {
      setIsGenerating(false);
      setGenerationStatus('');
      setAbortController(null);
    }
  }, [prompt, diagramType, providerType, apiKey, model, temperature, maxTokens]);

  const handleAbort = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setIsGenerating(false);
      setGenerationStatus('');
      setError('Generation cancelled');
    }
  }, [abortController]);

  const handleInsert = useCallback(() => {
    if (!editedCode) return;

    if (hasExistingContent) {
      const confirmed = confirm('Your current diagram will be replaced. Continue?');
      if (!confirmed) return;
    }

    onInsert(editedCode);
    onClose();
  }, [editedCode, hasExistingContent, onInsert, onClose]);

  const getErrorMessage = (err: AIProviderError): string => {
    if (err.name === 'InvalidCredentialsError') {
      return `Invalid API key for ${err.provider}. Please check your API key and try again.`;
    }
    if (err.name === 'RateLimitError') {
      return `Rate limit exceeded for ${err.provider}. Please wait a moment and try again.`;
    }
    if (err.name === 'TimeoutError') {
      return `Request timed out. Try again or increase timeout in settings.`;
    }
    if (err.name === 'ContentPolicyError') {
      return `Your prompt was flagged by ${err.provider}'s content policy. Please rephrase and try again.`;
    }
    return err.message;
  };

  if (!isOpen) return null;

  return (
    <div className="ai-dialog-overlay" onClick={onClose}>
      <div className="ai-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="ai-dialog__header">
          <h2>Generate Diagram with AI</h2>
          <button className="ai-dialog__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="ai-dialog__body">
          {!generatedResponse ? (
            <>
              <AIPromptInput
                value={prompt}
                onChange={setPrompt}
                disabled={isGenerating}
              />

              <div className="ai-dialog__settings">
                <div className="ai-dialog__setting">
                  <label htmlFor="diagram-type">Diagram Type</label>
                  <select
                    id="diagram-type"
                    value={diagramType}
                    onChange={(e) => setDiagramType(e.target.value as GenerationOptions['diagramType'])}
                    disabled={isGenerating}
                  >
                    <option value="auto">Auto-detect</option>
                    <option value="flowchart">Flowchart</option>
                    <option value="sequence">Sequence</option>
                    <option value="er">ER Diagram</option>
                    <option value="class">Class Diagram</option>
                    <option value="architecture">Architecture</option>
                    <option value="gitgraph">Git Graph</option>
                    <option value="zenuml">ZenUML</option>
                    <option value="packet">Packet</option>
                  </select>
                </div>

                <AIProviderSelector
                  providerType={providerType}
                  onProviderChange={setProviderType}
                  apiKey={apiKey}
                  onApiKeyChange={setApiKey}
                  saveApiKey={saveApiKey}
                  onSaveApiKeyChange={setSaveApiKey}
                  model={model}
                  onModelChange={setModel}
                  disabled={isGenerating}
                />
              </div>

              {error && (
                <div className="ai-dialog__error" role="alert">
                  {error}
                </div>
              )}

              {isGenerating && (
                <AILoadingState
                  status={generationStatus}
                  onAbort={handleAbort}
                />
              )}
            </>
          ) : (
            <AIPreviewPane
              response={generatedResponse}
              editedCode={editedCode}
              onCodeChange={setEditedCode}
              onCodeError={setCodeError}
            />
          )}
        </div>

        <div className="ai-dialog__footer">
          {!generatedResponse ? (
            <>
              <button
                className="ai-dialog__button ai-dialog__button--secondary"
                onClick={onClose}
                disabled={isGenerating}
              >
                Cancel
              </button>
              <button
                className="ai-dialog__button ai-dialog__button--primary"
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim() || !apiKey.trim()}
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </button>
            </>
          ) : (
            <>
              <button
                className="ai-dialog__button ai-dialog__button--secondary"
                onClick={() => {
                  setGeneratedResponse(null);
                  setEditedCode('');
                }}
              >
                Regenerate
              </button>
              <button
                className="ai-dialog__button ai-dialog__button--primary"
                onClick={handleInsert}
                disabled={!!codeError || !editedCode.trim()}
              >
                Insert into Canvas
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
```

### AIPreviewPane Component

```typescript
// AIPreviewPane.tsx
import { useState, useEffect } from 'react';
import mermaid from 'mermaid';
import type { AIResponse } from '../../services/ai/types';

interface AIPreviewPaneProps {
  response: AIResponse;
  editedCode: string;
  onCodeChange: (code: string) => void;
  onCodeError: (error: string | null) => void;
}

export const AIPreviewPane: React.FC<AIPreviewPaneProps> = ({
  response,
  editedCode,
  onCodeChange,
  onCodeError,
}) => {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setIsValidating(true);
      try {
        const { svg } = await mermaid.render('preview-diagram', editedCode);
        setPreviewHtml(svg);
        onCodeError(null);
      } catch (error) {
        onCodeError(error instanceof Error ? error.message : 'Invalid Mermaid syntax');
      } finally {
        setIsValidating(false);
      }
    }, 500); // Debounce 500ms

    return () => clearTimeout(timer);
  }, [editedCode, onCodeError]);

  return (
    <div className="ai-preview-pane">
      <div className="ai-preview-pane__header">
        <span className="ai-preview-pane__badge">
          {response.detectedDiagramType}
        </span>
        <span className="ai-preview-pane__stats">
          {response.tokensUsed} tokens • {response.model}
        </span>
      </div>

      <div className="ai-preview-pane__preview">
        {isValidating ? (
          <div className="ai-preview-pane__loading">Rendering...</div>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
        )}
      </div>

      <div className="ai-preview-pane__editor">
        <textarea
          value={editedCode}
          onChange={(e) => onCodeChange(e.target.value)}
          className="ai-preview-pane__code"
          spellCheck={false}
        />
      </div>
    </div>
  );
};
```

---

## Test Cases

### Test Case 1: Full Generation Flow (Happy Path)
**Environment**: Playground with OpenAI API key

**Steps**:
1. Click "Insert" → "AI Diagram"
2. Enter prompt: "Create a flowchart showing order processing"
3. Select provider: OpenAI, enter API key
4. Click "Generate"
5. Wait for preview
6. Edit code in preview (change label)
7. Click "Insert into Canvas"

**Expected Output**:
- Loading state shows "Generating with openai..."
- Preview displays flowchart within 5-10s
- Code editor shows generated Mermaid
- Edited changes reflect in preview
- Diagram inserts into canvas
- Dialog closes
- Toast: "Diagram inserted!"

---

### Test Case 2: Error Handling (Invalid API Key)
**Environment**: Playground with invalid API key

**Steps**:
1. Open AI Dialog
2. Enter prompt: "Test"
3. Enter invalid API key
4. Click "Generate"

**Expected Output**:
- Error message: "Invalid API key for openai. Please check your API key and try again."
- "Try Again" button visible
- Prompt and settings unchanged
- No preview shown

---

### Test Case 3: Session Storage Persistence
**Environment**: Playground

**Steps**:
1. Open AI Dialog
2. Enter API key `test-key-123`
3. Check "Save for session"
4. Close dialog
5. Reopen dialog
6. Check API key field

**Expected Output**:
- API key field shows `••••••••••••••` (masked)
- "Save for session" checked
- Refresh page → API key cleared

---

### Test Case 4: Replace Existing Content Confirmation
**Environment**: Playground with existing Mermaid code

**Steps**:
1. Editor has content: `flowchart TD\n  A --> B`
2. Open AI Dialog
3. Generate new diagram
4. Click "Insert into Canvas"

**Expected Output**:
- Confirmation dialog: "Your current diagram will be replaced. Continue?"
- Cancel → no change
- Replace → new diagram inserted

---

### Test Case 5: Live Preview Updates
**Environment**: Playground

**Steps**:
1. Generate diagram successfully
2. In code editor, change `Start[Begin]` to `Start[Initialize]`
3. Wait 500ms

**Expected Output**:
- Preview updates to show "Initialize"
- No full regeneration (local render only)
- Green checkmark if syntax valid

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC6)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written for all components (80%+ coverage)
- [ ] Integration test with all 4 AI providers
- [ ] UX testing completed:
  - Tested on desktop (1920px)
  - Tested on tablet (768px)
  - Tested with keyboard navigation
- [ ] Error states tested:
  - Invalid API key
  - Rate limit
  - Timeout
  - Invalid syntax
- [ ] Performance verified:
  - Preview debounce works (no lag)
  - Dialog opens < 200ms
- [ ] Accessibility:
  - All form inputs have labels
  - Error messages announced by screen reader
  - Modal traps focus
- [ ] Documentation updated:
  - Component API documented
  - Prompt writing tips added to help

---

## Dependencies

**Blocked By**:
- STORY-3.1 (AI Provider Abstraction) - need provider interface
- STORY-3.2 (OpenAI Provider) - need at least one working provider
- STORY-2.1 (Insert Menu) - dialog launched from Insert menu
- STORY-2.4 (State Management) - for API key persistence

**Blocks**: None (final UX story for Epic 3)

**External Dependencies**:
- Mermaid 10.9.4 (existing) - for preview rendering
- At least one AI provider API key for testing

---

## Reference Documentation

- **PRD**: docs/prd.md (FR20, FR28)
- **Architecture**: docs/architecture.md (Section 5.3.3)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **Insert Menu**: docs/stories/STORY-2.1-insert-menu-core.md

---

## Notes for Developers

### UX Best Practices
1. **Loading States**: Always show progress, never silent loading
2. **Error Messages**: User-friendly, actionable, specific
3. **Preview Debouncing**: 500ms prevents excessive renders
4. **API Key Masking**: Security best practice (show/hide toggle)
5. **Confirmation Dialogs**: Prevent accidental data loss

### Performance Considerations
- Debounce preview updates (500ms)
- Use AbortController for cancellable requests
- Lazy load Mermaid rendering
- Don't re-render entire dialog on code changes (React.memo)

### Security Notes
- API keys stored in sessionStorage (not localStorage)
- Warn users about API key security
- Never send API keys to backend (client-side only)
- Clear API keys on logout/session end

---

## Story Points Breakdown

- **Dialog Component & Layout**: 1.5 points
- **Generation Flow & Loading States**: 1 point
- **Preview Pane with Live Rendering**: 1 point
- **Code Editor & Validation**: 1 point
- **Error Handling & UX Polish**: 0.5 points
- **Total**: 5 points

---

**Created**: 2025-10-20
**Estimated Hours**: 20-25 hours

---
---

# STORY-3.5: AI Settings and Credential Management

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.5
**Priority**: High
**Effort**: 3 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3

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

---

## Integration Verification

### IV1: Settings Apply to AI Dialog
**Verification Steps**:
- [ ] Set default provider to "Claude" in AI Settings
- [ ] Set default model to "claude-3-haiku"
- [ ] Save API key in settings
- [ ] Open AI Dialog
- [ ] Verify Claude pre-selected
- [ ] Verify claude-3-haiku pre-selected
- [ ] Verify API key field pre-filled (masked)

**Test**: Manual testing workflow

---

### IV2: Test Connection Works for All Providers
**Verification Steps**:
- [ ] Enter valid API key for OpenAI
- [ ] Click "Test Connection"
- [ ] Verify success message
- [ ] Enter invalid API key
- [ ] Click "Test Connection"
- [ ] Verify error message
- [ ] Repeat for Claude, Deepseek, GLM

**Test**: Integration test with real/mock API keys

---

### IV3: Export/Import Preserves Settings
**Verification Steps**:
- [ ] Configure all 4 providers with custom settings
- [ ] Export settings to JSON
- [ ] Inspect JSON file (verify structure, no API keys)
- [ ] Clear all settings
- [ ] Import previously exported JSON
- [ ] Verify all settings restored (except API keys)

**Test**: Functional test with file system interaction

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
└── styles/
    └── AISettingsPanel.scss
```

### Dependencies
- React 18.2.0 (existing)
- Zustand (from STORY-2.4) - for state management
- AI providers (from STORY-3.1-3.3) - for test connection

### AISettingsPanel Component Implementation

```typescript
// AISettingsPanel.tsx
import { useState, useEffect } from 'react';
import type { AIProviderType } from '../../services/ai/types';
import { AIProviderTab } from './AIProviderTab';
import { AIExportImport } from './AIExportImport';
import './styles/AISettingsPanel.scss';

interface AISettings {
  [provider: string]: {
    apiKey?: string;
    saveKey: boolean;
    model?: string;
    temperature: number;
    maxTokens: number;
    customEndpoint?: string;
  };
}

export const AISettingsPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AIProviderType | 'general'>('general');
  const [settings, setSettings] = useState<AISettings>({});
  const [defaultProvider, setDefaultProvider] = useState<AIProviderType>('openai');
  const [defaultDiagramType, setDefaultDiagramType] = useState('auto');
  const [timeout, setTimeout] = useState(30);

  // Load settings from localStorage on mount
  useEffect(() => {
    const loadSettings = () => {
      const providers: AIProviderType[] = ['openai', 'claude', 'deepseek', 'glm'];
      const loaded: AISettings = {};

      providers.forEach(provider => {
        const stored = localStorage.getItem(`ai_settings_${provider}`);
        if (stored) {
          try {
            loaded[provider] = JSON.parse(stored);
          } catch {
            console.error(`Failed to parse settings for ${provider}`);
          }
        } else {
          // Default settings
          loaded[provider] = {
            saveKey: false,
            temperature: 0.7,
            maxTokens: 2000,
          };
        }
      });

      setSettings(loaded);
      setDefaultProvider((localStorage.getItem('ai_default_provider') as AIProviderType) || 'openai');
      setDefaultDiagramType(localStorage.getItem('ai_default_diagram_type') || 'auto');
      setTimeout(parseInt(localStorage.getItem('ai_timeout') || '30'));
    };

    loadSettings();
  }, []);

  // Save settings to localStorage on change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      Object.entries(settings).forEach(([provider, config]) => {
        localStorage.setItem(`ai_settings_${provider}`, JSON.stringify(config));
      });

      localStorage.setItem('ai_default_provider', defaultProvider);
      localStorage.setItem('ai_default_diagram_type', defaultDiagramType);
      localStorage.setItem('ai_timeout', timeout.toString());
    }, 500);

    return () => clearTimeout(timer);
  }, [settings, defaultProvider, defaultDiagramType, timeout]);

  const updateProviderSettings = (provider: AIProviderType, updates: Partial<AISettings[string]>) => {
    setSettings(prev => ({
      ...prev,
      [provider]: {
        ...prev[provider],
        ...updates,
      },
    }));
  };

  const clearAllCredentials = () => {
    if (!confirm('This will delete all saved API keys. Continue?')) return;

    const providers: AIProviderType[] = ['openai', 'claude', 'deepseek', 'glm'];
    providers.forEach(provider => {
      sessionStorage.removeItem(`ai_api_key_${provider}`);
      updateProviderSettings(provider, { apiKey: undefined });
    });

    alert('All credentials cleared');
  };

  const handleExport = () => {
    const exportData = {
      defaultProvider,
      defaultDiagramType,
      timeout,
      providers: Object.fromEntries(
        Object.entries(settings).map(([provider, config]) => [
          provider,
          {
            model: config.model,
            temperature: config.temperature,
            maxTokens: config.maxTokens,
            customEndpoint: config.customEndpoint,
            // Exclude API keys
          },
        ])
      ),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-settings-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);

        if (!confirm('This will overwrite your current settings. Continue?')) return;

        setDefaultProvider(imported.defaultProvider || 'openai');
        setDefaultDiagramType(imported.defaultDiagramType || 'auto');
        setTimeout(imported.timeout || 30);

        Object.entries(imported.providers || {}).forEach(([provider, config]: [string, any]) => {
          updateProviderSettings(provider as AIProviderType, config);
        });

        alert('Settings imported successfully');
      } catch (error) {
        alert('Failed to import settings: Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="ai-settings-panel">
      <div className="ai-settings-panel__warning">
        ⚠️ <strong>Security Notice:</strong> API keys are stored in your browser's local storage.
        Only use this feature on trusted devices.{' '}
        <a href="#" target="_blank">API Key Best Practices</a>
      </div>

      <div className="ai-settings-panel__tabs">
        <button
          className={activeTab === 'general' ? 'active' : ''}
          onClick={() => setActiveTab('general')}
        >
          General
        </button>
        <button
          className={activeTab === 'openai' ? 'active' : ''}
          onClick={() => setActiveTab('openai')}
        >
          OpenAI
        </button>
        <button
          className={activeTab === 'claude' ? 'active' : ''}
          onClick={() => setActiveTab('claude')}
        >
          Claude
        </button>
        <button
          className={activeTab === 'deepseek' ? 'active' : ''}
          onClick={() => setActiveTab('deepseek')}
        >
          Deepseek
        </button>
        <button
          className={activeTab === 'glm' ? 'active' : ''}
          onClick={() => setActiveTab('glm')}
        >
          GLM
        </button>
      </div>

      <div className="ai-settings-panel__content">
        {activeTab === 'general' ? (
          <div className="ai-settings-panel__general">
            <div className="ai-settings-panel__field">
              <label htmlFor="default-provider">Default Provider</label>
              <select
                id="default-provider"
                value={defaultProvider}
                onChange={(e) => setDefaultProvider(e.target.value as AIProviderType)}
              >
                <option value="openai">OpenAI</option>
                <option value="claude">Claude</option>
                <option value="deepseek">Deepseek</option>
                <option value="glm">GLM</option>
              </select>
            </div>

            <div className="ai-settings-panel__field">
              <label htmlFor="default-diagram-type">Default Diagram Type</label>
              <select
                id="default-diagram-type"
                value={defaultDiagramType}
                onChange={(e) => setDefaultDiagramType(e.target.value)}
              >
                <option value="auto">Auto-detect</option>
                <option value="flowchart">Flowchart</option>
                <option value="sequence">Sequence</option>
                <option value="er">ER Diagram</option>
                {/* ... other types */}
              </select>
            </div>

            <div className="ai-settings-panel__field">
              <label htmlFor="timeout">Timeout (seconds)</label>
              <input
                id="timeout"
                type="number"
                value={timeout}
                onChange={(e) => setTimeout(parseInt(e.target.value))}
                min={10}
                max={120}
              />
            </div>

            <AIExportImport onExport={handleExport} onImport={handleImport} />

            <button
              className="ai-settings-panel__button ai-settings-panel__button--danger"
              onClick={clearAllCredentials}
            >
              Clear All Credentials
            </button>
          </div>
        ) : (
          <AIProviderTab
            provider={activeTab as AIProviderType}
            settings={settings[activeTab as AIProviderType] || {}}
            onUpdate={(updates) => updateProviderSettings(activeTab as AIProviderType, updates)}
          />
        )}
      </div>
    </div>
  );
};
```

### AIProviderTab Component

```typescript
// AIProviderTab.tsx
import { useState } from 'react';
import { createProvider } from '../../services/ai/providerFactory';
import type { AIProviderType } from '../../services/ai/types';
import { AITestConnection } from './AITestConnection';
import { AIUsageStats } from './AIUsageStats';

interface AIProviderTabProps {
  provider: AIProviderType;
  settings: {
    apiKey?: string;
    saveKey: boolean;
    model?: string;
    temperature: number;
    maxTokens: number;
    customEndpoint?: string;
  };
  onUpdate: (updates: Partial<AIProviderTabProps['settings']>) => void;
}

export const AIProviderTab: React.FC<AIProviderTabProps> = ({
  provider,
  settings,
  onUpdate,
}) => {
  const [showApiKey, setShowApiKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const modelOptions = getModelOptions(provider);

  return (
    <div className="ai-provider-tab">
      <div className="ai-provider-tab__section">
        <h3>API Key</h3>
        <div className="ai-provider-tab__api-key">
          <input
            type={showApiKey ? 'text' : 'password'}
            value={settings.apiKey || ''}
            onChange={(e) => onUpdate({ apiKey: e.target.value })}
            placeholder={`Enter your ${provider} API key`}
          />
          <button onClick={() => setShowApiKey(!showApiKey)}>
            {showApiKey ? 'Hide' : 'Show'}
          </button>
        </div>

        <label>
          <input
            type="checkbox"
            checked={settings.saveKey}
            onChange={(e) => onUpdate({ saveKey: e.target.checked })}
          />
          Save for session
          <span className="ai-provider-tab__help">
            Session-only: Cleared when you close this browser tab
          </span>
        </label>

        <AITestConnection
          provider={provider}
          apiKey={settings.apiKey || ''}
        />
      </div>

      <div className="ai-provider-tab__section">
        <h3>Model Selection</h3>
        <select
          value={settings.model || modelOptions[0].value}
          onChange={(e) => onUpdate({ model: e.target.value })}
        >
          {modelOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="ai-provider-tab__model-info">
          {getModelInfo(provider, settings.model || modelOptions[0].value)}
        </p>
      </div>

      <div className="ai-provider-tab__section">
        <button onClick={() => setShowAdvanced(!showAdvanced)}>
          {showAdvanced ? '▼' : '▶'} Advanced Settings
        </button>

        {showAdvanced && (
          <div className="ai-provider-tab__advanced">
            <div className="ai-provider-tab__field">
              <label htmlFor={`${provider}-temp`}>
                Temperature: {settings.temperature}
              </label>
              <input
                id={`${provider}-temp`}
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={settings.temperature}
                onChange={(e) => onUpdate({ temperature: parseFloat(e.target.value) })}
              />
            </div>

            <div className="ai-provider-tab__field">
              <label htmlFor={`${provider}-tokens`}>Max Tokens</label>
              <input
                id={`${provider}-tokens`}
                type="number"
                value={settings.maxTokens}
                onChange={(e) => onUpdate({ maxTokens: parseInt(e.target.value) })}
                min={100}
                max={4000}
              />
            </div>

            <div className="ai-provider-tab__field">
              <label htmlFor={`${provider}-endpoint`}>Custom Endpoint (optional)</label>
              <input
                id={`${provider}-endpoint`}
                type="url"
                value={settings.customEndpoint || ''}
                onChange={(e) => onUpdate({ customEndpoint: e.target.value })}
                placeholder={`https://api.${provider}.com/v1`}
              />
            </div>
          </div>
        )}
      </div>

      <AIUsageStats provider={provider} />
    </div>
  );
};

function getModelOptions(provider: AIProviderType) {
  const models = {
    openai: [
      { value: 'gpt-4-turbo', label: 'GPT-4 Turbo (Recommended)' },
      { value: 'gpt-4', label: 'GPT-4' },
      { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (Faster)' },
    ],
    claude: [
      { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet (Recommended)' },
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus (Best Quality)' },
      { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku (Fastest)' },
    ],
    deepseek: [
      { value: 'deepseek-chat', label: 'Deepseek Chat' },
      { value: 'deepseek-coder', label: 'Deepseek Coder' },
    ],
    glm: [
      { value: 'glm-4', label: 'GLM-4' },
      { value: 'glm-4-flash', label: 'GLM-4 Flash (Faster)' },
      { value: 'glm-3-turbo', label: 'GLM-3 Turbo' },
    ],
  };

  return models[provider];
}

function getModelInfo(provider: AIProviderType, model: string): string {
  // Return max tokens and cost info
  // Implementation similar to getModelInfo() in providers
  return 'Max tokens: 128K • Cost: $0.01 per 1K tokens';
}
```

---

## Test Cases

### Test Case 1: Save and Load Settings
**Environment**: Playground

**Steps**:
1. Open AI Settings
2. Enter API key for OpenAI, check "Save for session"
3. Set model to "gpt-3.5-turbo"
4. Close settings
5. Refresh page
6. Reopen AI Settings

**Expected Output**:
- API key field shows masked value
- Model "gpt-3.5-turbo" selected
- Settings persist across refresh

---

### Test Case 2: Test Connection Success/Failure
**Environment**: Playground with API keys

**Steps**:
1. Enter valid OpenAI API key
2. Click "Test Connection"
3. Verify success message
4. Change API key to invalid value
5. Click "Test Connection"

**Expected Output**:
- Valid key: "✓ Connected successfully to OpenAI"
- Invalid key: "Invalid API key for OpenAI. Please check..."

---

### Test Case 3: Export/Import Settings
**Environment**: Playground

**Steps**:
1. Configure all providers with custom models/temps
2. Click "Export Settings"
3. Save JSON file
4. Clear all settings
5. Click "Import Settings", select saved file
6. Verify settings restored

**Expected Output**:
- Exported JSON does not contain API keys
- Imported settings match exported (except API keys)

---

### Test Case 4: Usage Stats Tracking
**Environment**: Playground with AI Dialog

**Steps**:
1. Generate 3 diagrams with OpenAI
2. Open AI Settings → OpenAI tab
3. Check usage stats
4. Click "Reset Stats"

**Expected Output**:
- Shows "Requests: 3"
- Shows "Tokens used: ~500" (varies)
- Shows "Estimated cost: $0.015"
- Reset clears stats

---

### Test Case 5: Clear All Credentials
**Environment**: Playground

**Steps**:
1. Save API keys for all 4 providers
2. Click "Clear All Credentials"
3. Confirm dialog
4. Check all provider tabs

**Expected Output**:
- Confirmation dialog appears
- All API key fields cleared
- Other settings (model, temp) unchanged

---

## Definition of Done

- [ ] All acceptance criteria met (AC1-AC7)
- [ ] All integration verification checks passed (IV1-IV3)
- [ ] Code reviewed and approved
- [ ] Unit tests written (75%+ coverage)
- [ ] Functional tests for export/import
- [ ] Security audit completed:
  - localStorage usage validated
  - No API keys in exported files
  - Warnings prominently displayed
- [ ] UX tested on desktop and tablet
- [ ] Accessibility tested:
  - Keyboard navigation works
  - Screen reader announces state changes
- [ ] Performance verified:
  - Settings save debounced (no lag)
  - Test connection completes < 5s
- [ ] Documentation updated:
  - Settings panel usage guide
  - Security best practices doc

---

## Dependencies

**Blocked By**:
- STORY-3.1-3.3 (AI Providers) - need all providers for test connection
- STORY-2.4 (State Management) - for settings persistence pattern

**Blocks**: None (final story for Epic 3)

**External Dependencies**:
- AI provider APIs for test connection feature

---

## Reference Documentation

- **PRD**: docs/prd.md (FR20, NFR7)
- **Architecture**: docs/architecture.md (Section 5.3.4)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md

---

## Notes for Developers

### Security Best Practices
1. **Never send API keys to backend** (client-side only in MVP)
2. **Warn users** about localStorage security risks
3. **Exclude API keys** from exported settings
4. **Session storage vs localStorage**: Session = more secure, localStorage = convenience

### localStorage Schema
```json
{
  "ai_settings_openai": {
    "apiKey": "sk-...",
    "saveKey": true,
    "model": "gpt-4-turbo",
    "temperature": 0.7,
    "maxTokens": 2000,
    "customEndpoint": null
  },
  "ai_default_provider": "openai",
  "ai_default_diagram_type": "auto",
  "ai_timeout": 30
}
```

### Testing Strategy
- **Unit tests**: Settings state management, export/import logic
- **Integration tests**: Test connection with real/mock APIs
- **Manual tests**: localStorage persistence, browser compatibility

---

## Story Points Breakdown

- **Settings Panel Component**: 1 point
- **Per-Provider Tabs**: 0.5 points
- **Test Connection Feature**: 0.5 points
- **Export/Import**: 0.5 points
- **Usage Stats Tracking**: 0.25 points
- **Testing & Documentation**: 0.25 points
- **Total**: 3 points

---

**Created**: 2025-10-20
**Estimated Hours**: 12-15 hours

---

**End of Epic 3 Story Cards**
