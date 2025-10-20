# STORY-3.3: Additional AI Provider Implementations (Claude, Deepseek, GLM) - Detailed Story Card

**Epic**: Epic 3 - AI Diagram Generation
**Story ID**: STORY-3.3
**Priority**: High
**Effort**: 8 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 3
**Type**: Brownfield Enhancement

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

## Story Context

### Existing System Integration:

- **Integrates with**: AI Provider Abstraction Layer (STORY-3.1) and OpenAI Provider (STORY-3.2)
- **Technology**: TypeScript, multiple AI APIs (Anthropic, Deepseek, Zhipu GLM)
- **Follows pattern**: BaseAIProvider abstract class implementation established in STORY-3.2
- **Touch points**:
  - `playground/services/ai/IAIProvider.ts` interface
  - `playground/services/ai/BaseAIProvider.ts` abstract class
  - `playground/services/ai/providerFactory.ts` factory (needs updates)
  - `playground/services/ai/types.ts` (needs type extensions)
  - Existing error handling patterns from `playground/services/ai/errors.ts`

### Current System Context:

- AI abstraction layer and BaseAIProvider are established from STORY-3.1
- OpenAI provider implementation from STORY-3.2 provides the reference pattern
- Factory pattern is extensible and ready for new providers
- Error types and response structures are already defined
- Testing patterns are established from OpenAI provider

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

### AC8: Testing Coverage
- [ ] Unit tests for each provider class
- [ ] Mock API responses for testing error scenarios
- [ ] Integration tests for factory creation
- [ ] Response parsing tests with various formats
- [ ] Rate limiting tests for each provider

### AC9: Integration Requirements
- [ ] All providers register properly with factory
- [ ] Existing BaseAIProvider functionality continues to work
- [ ] OpenAI provider continues to work unchanged
- [ ] No breaking changes to AI abstraction layer

### AC10: Quality Requirements
- [ ] All providers have consistent JSDoc documentation
- [ ] Error handling is consistent across all providers
- [ ] Code follows patterns established in STORY-3.2
- [ ] Performance meets requirements (< 10s response time)

---

## Technical Notes

- **Integration Approach**: Follow OpenAI provider pattern established in STORY-3.2
- **Existing Pattern Reference**: Use same BaseAIProvider extension pattern
- **Key Constraints**: Must handle different API formats and response structures consistently

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC7)
- [ ] Testing coverage complete (AC8)
- [ ] Integration requirements verified (AC9)
- [ ] Quality requirements met (AC10)
- [ ] All providers are registered and accessible via factory
- [ ] Error handling is consistent across all providers
- [ ] Documentation is complete with examples for each provider

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Multiple API integrations could introduce inconsistencies
- **Mitigation**: Strict adherence to BaseAIProvider pattern, comprehensive testing
- **Rollback**: Individual providers can be removed without affecting others

### Compatibility Verification:

- [ ] No breaking changes to existing providers (OpenAI)
- [ ] Factory pattern remains extensible for future providers
- [ ] BaseAIProvider functionality preserved
- [ ] Error handling integration maintains existing patterns

---

## Validation Checklist

### Scope Validation:

- [ ] Story can be completed in development session (~6-8 hours)
- [ ] Integration approach follows established patterns
- [ ] All API documentation is available and clear
- [ ] Testing strategy covers all providers and scenarios

### Clarity Check:

- [ ] Provider-specific requirements are clearly differentiated
- [ ] API integration points are well-documented
- [ ] Error handling scenarios are comprehensive
- [ ] Success criteria are measurable and testable

---

## Integration Verification

### IV1: Multi-Provider Factory Integration
**Verification Steps**:
- [ ] Test factory creates Claude, Deepseek, and GLM providers correctly
- [ ] Verify all providers implement IAIProvider interface
- [ ] Test provider switching during runtime
- [ ] Validate type safety across all provider types
- [ ] Test error handling consistency across providers

**Test**: Unit tests with factory pattern verification

---

### IV2: Cross-Provider Consistency
**Verification Steps**:
- [ ] Generate identical diagram prompt with all 4 providers
- [ ] Verify all responses follow same AIResponse structure
- [ ] Test diagram type detection works consistently
- [ ] Validate error types are consistent across providers
- [ ] Compare response quality and format consistency

**Test**: Integration tests with same prompt across all providers

---

### IV3: API-Specific Integration Testing
**Verification Steps**:
- [ ] **Claude**: Test Messages API integration, response parsing, error handling
- [ ] **Deepseek**: Test OpenAI-compatible interface, rate limiting, credential validation
- [ ] **GLM**: Test Chinese language support, API endpoint, response format
- [ ] Verify all providers handle timeouts and retries correctly
- [ ] Test custom endpoint configurations for enterprise deployments

**Test**: Individual provider integration tests with real API keys

---

### IV4: Error Handling Consistency
**Verification Steps**:
- [ ] Trigger equivalent error types across all providers
- [ ] Verify error mapping produces consistent error classes
- [ ] Test error message clarity and actionability
- [ ] Validate error metadata completeness
- [ ] Test error recovery scenarios

**Test**: Mock API with synchronized error scenarios

---

### IV5: Performance and Resource Management
**Verification Steps**:
- [ ] Test concurrent requests across multiple providers
- [ ] Verify memory usage stays within acceptable limits
- [ ] Test provider switching performance
- [ ] Validate cleanup of resources (timeouts, aborted requests)
- [ ] Test rate limiting across multiple providers

**Test**: Performance benchmarks with multiple providers

---

## Technical Implementation

### File Structure
```
playground/services/ai/providers/
├── OpenAIProvider.ts             # From STORY-3.2
├── ClaudeProvider.ts             # Claude Anthropic implementation
├── DeepseekProvider.ts           # Deepseek API implementation
├── GLMProvider.ts                # GLM (Zhipu AI) implementation
├── __tests__/
│   ├── ClaudeProvider.test.ts
│   ├── DeepseekProvider.test.ts
│   ├── GLMProvider.test.ts
│   ├── cross-provider.test.ts    # Consistency tests
│   └── mocks/
│       ├── claude-responses.ts
│       ├── deepseek-responses.ts
│       └── glm-responses.ts
└── utils/
    ├── providerPrompts.ts        # System prompts for each provider
    └── responseParsers.ts        # Shared parsing utilities
```

### Dependencies
- Anthropic Claude API (Messages API v1)
- Deepseek API (OpenAI-compatible)
- GLM (Zhipu AI) API v4
- STORY-3.1 abstraction layer (BaseAIProvider, interfaces)
- STORY-3.2 OpenAI provider (as reference implementation)
- No new npm dependencies required

### Component Architecture

```typescript
// ClaudeProvider.ts
export class ClaudeProvider extends BaseAIProvider {
  protected getProviderName(): string { return 'claude'; }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'x-api-key': this.config.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    };
  }

  protected async callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown> {
    // Claude Messages API implementation
    const requestBody = {
      model: options.model || 'claude-3-5-sonnet-20241022',
      max_tokens: options.maxTokens ?? 2000,
      messages: [
        { role: 'user', content: prompt }
      ],
      system: options.systemPrompt || CLAUDE_SYSTEM_PROMPT,
    };
    // ... API call implementation
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    // Parse Claude's content array format
    const data = response as any;
    const content = data.content?.[0]?.text || '';
    // Extract Mermaid code and create AIResponse
  }
}

// DeepseekProvider.ts (OpenAI-compatible)
export class DeepseekProvider extends BaseAIProvider {
  protected getProviderName(): string { return 'deepseek'; }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  protected async callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown> {
    // Similar to OpenAI but with Deepseek endpoint
    const baseURL = this.config.baseURL || 'https://api.deepseek.com/v1';
    // ... OpenAI-compatible request format
  }

  // Inherits response parsing from BaseAIProvider (same format as OpenAI)
}

// GLMProvider.ts (Zhipu AI)
export class GLMProvider extends BaseAIProvider {
  protected getProviderName(): string { return 'glm'; }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  protected async callProviderAPI(prompt: string, options: GenerationOptions): Promise<unknown> {
    // GLM API implementation
    const baseURL = this.config.baseURL || 'https://open.bigmodel.cn/api/paas/v4';
    // ... GLM-specific request format
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    // Parse GLM response format (similar to OpenAI but with differences)
  }
}

// Updated providerFactory.ts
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

---

## Test Cases

### Test Case 1: Multi-Provider Consistency
**Environment**: Integration test with all 4 providers

**Steps**:
1. Configure all 4 providers with valid API keys
2. Send identical prompt: "Create a user authentication flowchart"
3. Compare response structures across all providers
4. Validate all responses contain valid Mermaid code
5. Verify diagram type detection consistency

**Expected Output**:
- All providers return valid AIResponse objects
- All contain Mermaid code blocks
- Diagram types detected correctly
- Response formats are consistent

---

### Test Case 2: Claude-Specific Features
**Environment**: Integration test with Claude API

**Steps**:
1. Test Claude 3.5 Sonnet with complex diagrams
2. Test Claude 3 Opus for quality comparison
3. Test Claude 3 Haiku for speed/cost efficiency
4. Verify Claude-specific system prompt format
5. Test Messages API specific error handling

**Expected Output**:
- All Claude models generate valid diagrams
- Quality differences between models are apparent
- Messages API integration works correctly
- Claude-specific error mapping functions properly

---

### Test Case 3: Deepseek Compatibility Testing
**Environment**: Integration test with Deepseek API

**Steps**:
1. Test Deepseek-chat model with various diagram types
2. Test Deepseek-coder for technical diagrams
3. Verify OpenAI-compatible request format works
4. Test rate limiting specific to Deepseek quotas
5. Validate response parsing matches OpenAI format

**Expected Output**:
- Deepseek models generate quality diagrams
- OpenAI compatibility layer works seamlessly
- Rate limiting respects Deepseek's quotas (100 req/min)
- Response parsing handles format correctly

---

### Test Case 4: GLM Localization and Language Support
**Environment**: Integration test with GLM API

**Steps**:
1. Test English diagram generation
2. Test Chinese diagram generation with Chinese prompts
3. Verify Chinese node labels in generated diagrams
4. Test GLM-4 vs GLM-4-flash performance
5. Validate Chinese error messages and system prompts

**Expected Output**:
- Both English and Chinese diagrams generated correctly
- Chinese labels appear properly in Mermaid code
- GLM-4 provides higher quality, GLM-4-flash faster
- Localization works as expected

---

### Test Case 5: Cross-Provider Error Consistency
**Environment**: Mock API with synchronized errors

**Steps**:
1. Trigger invalid credentials error for all providers
2. Trigger rate limit errors for all providers
3. Trigger timeout errors for all providers
4. Compare error types and messages
5. Test error recovery scenarios

**Expected Output**:
- All providers throw consistent error types
- Error messages are provider-appropriate but clear
- Error metadata includes provider context
- Recovery mechanisms work consistently

---

### Test Case 6: Provider Switching and State Management
**Environment**: Unit test with provider factory

**Steps**:
1. Create OpenAI provider, generate diagram
2. Switch to Claude provider, generate different diagram
3. Switch to Deepseek, then GLM
4. Verify no state contamination between providers
5. Test concurrent provider usage

**Expected Output**:
- Provider switching works seamlessly
- No state leakage between providers
- Each provider maintains independent state
- Concurrent usage doesn't cause conflicts

---

## Dependencies

**Blocked By**: STORY-3.1 (AI Provider Abstraction Layer), STORY-3.2 (OpenAI Provider)

**Blocks**:
- STORY-3.4 (AI Dialog) - requires multiple provider options
- STORY-3.5 (AI Settings) - needs all provider configurations

**External Dependencies**:
- Anthropic Claude API (requires API key for testing)
- Deepseek API (requires API key for testing)
- GLM (Zhipu AI) API (requires API key for testing)
- No new npm dependencies

---

## Reference Documentation

- **PRD**: docs/prd.md (Multi-provider AI requirements)
- **Architecture Doc**: docs/architecture.md (Service layer patterns)
- **Epic**: docs/epics/epic-3-ai-diagram-generation.md
- **Claude API Documentation**: https://docs.anthropic.com/claude/reference/messages
- **Deepseek API Documentation**: https://platform.deepseek.com/api-docs/
- **GLM API Documentation**: https://open.bigmodel.cn/dev/api
- **OpenAI Provider**: STORY-3.2 (reference implementation)

---

## Notes for Developers

### 1. Provider-Specific Considerations
- **Claude**: Messages API uses different request/response format than OpenAI
- **Deepseek**: OpenAI-compatible but may have subtle differences in response structure
- **GLM**: Supports Chinese natively, may have different rate limits and quotas
- All providers require careful handling of their specific API documentation

### 2. Consistency Strategies
- Use BaseAIProvider for all common functionality
- Implement consistent error mapping across providers
- Standardize response parsing to produce identical AIResponse objects
- Use provider-specific system prompts optimized for each model

### 3. Testing Strategy
- Create mock responses for each provider to avoid API costs during development
- Test edge cases for each provider's unique API behaviors
- Implement cross-provider consistency tests
- Validate rate limiting behavior specific to each provider

### 4. Performance Considerations
- Implement lazy loading for provider instances
- Cache provider-specific configuration where appropriate
- Handle concurrent requests across multiple providers efficiently
- Monitor memory usage with multiple active providers

### 5. Localization and Internationalization
- GLM provider should handle Chinese text correctly
- System prompts should be optimized for each provider's language capabilities
- Error messages should be clear regardless of provider language
- Consider user language preferences when selecting default providers

---

## Story Points Breakdown

- **Claude Provider Implementation**: 2.5 points
- **Deepseek Provider Implementation**: 2 points
- **GLM Provider Implementation**: 2 points
- **Cross-Provider Integration & Testing**: 1 point
- **Documentation & Examples**: 0.5 points
- **Integration Verification**: 0.5 points
- **Total**: 8 points

---

## Implementation Notes

This story delivers comprehensive multi-provider support by:

1. **Pattern Consistency**: All providers follow the OpenAI provider pattern from STORY-3.2
2. **API Diversity**: Handles different request/response formats while maintaining consistent interface
3. **Localization**: GLM provider supports Chinese users natively
4. **Cost Options**: Users can choose providers based on pricing and performance
5. **Extensibility**: Factory pattern makes adding future providers straightforward

The implementation establishes the application as a leading multi-provider AI diagram generation tool, offering users unmatched flexibility in AI provider choice while maintaining consistent quality and reliability across all options.