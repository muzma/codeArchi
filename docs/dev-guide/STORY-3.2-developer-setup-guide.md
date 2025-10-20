# STORY-3.2 Developer Setup Guide: OpenAI Provider Implementation

## Overview

This guide provides comprehensive instructions for implementing the OpenAI Provider for AI diagram generation. This is the first concrete AI provider implementation that extends the AI abstraction layer created in STORY-3.1.

**Prerequisites**: STORY-3.1 (AI Provider Abstraction Layer) must be completed first.

---

## 1. Environment Setup

### 1.1 Project Structure
```bash
# Navigate to playground directory
cd playground/services/ai/providers

# Create OpenAI provider directory structure
mkdir -p OpenAIProvider/__tests__/mocks
```

### 1.2 Dependencies
No additional npm dependencies required - uses:
- Native fetch API (browser built-in)
- STORY-3.1 abstraction layer
- OpenAI API v1 (external HTTP API)

### 1.3 OpenAI API Setup
1. Create OpenAI account at https://platform.openai.com
2. Generate API key in dashboard
3. Note rate limits for your account tier:
   - Free tier: ~10 requests/minute
   - Paid tier: ~3500 requests/minute

---

## 2. Implementation Steps

### 2.1 Core Provider Class
Create `playground/services/ai/providers/OpenAIProvider.ts`:

```typescript
import { BaseAIProvider } from '../BaseAIProvider';
import type {
  GenerationOptions,
  AIResponse,
  ValidationResult,
  RateLimitInfo,
  ModelInfo
} from '../types';
import {
  InvalidCredentialsError,
  RateLimitError,
  InvalidResponseError,
  AIProviderError,
  ContentPolicyError,
  TimeoutError
} from '../errors';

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

export interface OpenAIConfig {
  apiKey: string;
  model?: 'gpt-4' | 'gpt-4-turbo' | 'gpt-3.5-turbo';
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  rateLimitRpm?: number;
}

export class OpenAIProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(config: OpenAIConfig) {
    super(config);
    this.baseURL = config.baseURL || OPENAI_API_BASE;
    this.model = config.model || 'gpt-4';
    this.rateLimitRpm = config.rateLimitRpm || 10;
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

  protected async callProviderAPI(
    prompt: string,
    options: GenerationOptions
  ): Promise<unknown> {
    // Check client-side rate limiting
    this.checkRateLimit();

    const requestBody = {
      model: this.model,
      messages: [
        {
          role: 'system',
          content: options.systemPrompt || SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: this.formatUserPrompt(prompt, options)
        }
      ],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens || 2000,
      response_format: { type: 'text' }
    };

    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: this.getProviderSpecificHeaders(),
      body: JSON.stringify(requestBody),
    });

    await this.handleAPIErrors(response);

    const data = await response.json();
    this.trackRequest();
    return data;
  }

  protected async parseProviderResponse(response: unknown): Promise<AIResponse> {
    try {
      const openAIResponse = response as any;

      if (!openAIResponse.choices || !openAIResponse.choices[0]) {
        throw new InvalidResponseError('No choices returned from OpenAI API');
      }

      const content = openAIResponse.choices[0].message?.content;
      if (!content) {
        throw new InvalidResponseError('No content returned from OpenAI API');
      }

      // Extract Mermaid code from markdown code block
      const mermaidCode = this.extractMermaidCode(content);

      // Detect diagram type
      const detectedDiagramType = this.detectDiagramType(mermaidCode);

      return {
        mermaidCode,
        detectedDiagramType,
        model: this.model,
        tokensUsed: openAIResponse.usage?.total_tokens || 0,
        provider: 'openai',
        metadata: {
          promptTokens: openAIResponse.usage?.prompt_tokens || 0,
          completionTokens: openAIResponse.usage?.completion_tokens || 0,
          finishReason: openAIResponse.choices[0].finish_reason,
          requestId: openAIResponse.id,
        }
      };
    } catch (error) {
      if (error instanceof InvalidResponseError) {
        throw error;
      }
      throw new InvalidResponseError(`Failed to parse OpenAI response: ${error.message}`);
    }
  }

  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    try {
      const response = await fetch(`${this.baseURL}/models`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        return { valid: true };
      }

      if (response.status === 401) {
        return { valid: false, error: 'Invalid API key' };
      }

      const errorData = await response.json().catch(() => ({}));
      return {
        valid: false,
        error: errorData.error?.message || 'Credential validation failed'
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Network error during validation'
      };
    }
  }

  getRateLimits(): RateLimitInfo {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Filter timestamps to last minute
    this.requestTimestamps = this.requestTimestamps.filter(
      timestamp => timestamp > oneMinuteAgo
    );

    return {
      requestsPerMinute: this.rateLimitRpm,
      remainingRequests: Math.max(0, this.rateLimitRpm - this.requestTimestamps.length),
      resetTime: this.requestTimestamps.length > 0
        ? new Date(this.requestTimestamps[0] + 60000)
        : new Date(now + 60000)
    };
  }

  getModelInfo(): ModelInfo {
    const modelCapabilities = {
      'gpt-4': {
        maxTokens: 8192,
        supportsStreaming: false,
        costPer1kTokens: 0.03
      },
      'gpt-4-turbo': {
        maxTokens: 128000,
        supportsStreaming: false,
        costPer1kTokens: 0.01
      },
      'gpt-3.5-turbo': {
        maxTokens: 4096,
        supportsStreaming: false,
        costPer1kTokens: 0.002
      }
    };

    const capabilities = modelCapabilities[this.model] || modelCapabilities['gpt-4'];

    return {
      name: this.model,
      provider: 'openai',
      maxTokens: capabilities.maxTokens,
      supportedDiagrams: [
        'flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram',
        'gitGraph', 'architecture', 'zenuml', 'packet'
      ],
      costPerToken: capabilities.costPer1kTokens / 1000,
      capabilities: {
        supportsStreaming: capabilities.supportsStreaming,
        supportsSystemMessages: true,
        supportsTemperatureControl: true,
        supportsMaxTokens: true
      }
    };
  }

  // Private helper methods
  private checkRateLimit(): void {
    const rateLimitInfo = this.getRateLimits();
    if (rateLimitInfo.remainingRequests <= 0) {
      throw new RateLimitError(
        'Rate limit exceeded. Please try again later.',
        rateLimitInfo.resetTime,
        this.rateLimitRpm
      );
    }
  }

  private trackRequest(): void {
    this.requestTimestamps.push(Date.now());

    // Keep only timestamps from last 5 minutes
    const fiveMinutesAgo = Date.now() - 300000;
    this.requestTimestamps = this.requestTimestamps.filter(
      timestamp => timestamp > fiveMinutesAgo
    );
  }

  private formatUserPrompt(prompt: string, options: GenerationOptions): string {
    if (options.diagramType) {
      return `Create a ${options.diagramType} diagram: ${prompt}`;
    }
    return prompt;
  }

  private extractMermaidCode(content: string): string {
    // Try to extract from markdown code block first
    const codeBlockMatch = content.match(/```mermaid\n([\s\S]*?)\n```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    // Try without language specifier
    const genericCodeMatch = content.match(/```\n([\s\S]*?)\n```/);
    if (genericCodeMatch) {
      return genericCodeMatch[1].trim();
    }

    // Return content as-is if no code blocks found
    return content.trim();
  }

  private detectDiagramType(code: string): string {
    const lines = code.trim().split('\n');
    const firstLine = lines[0]?.toLowerCase().trim();

    // Direct diagram type detection
    const typeMap = {
      'flowchart': 'flowchart',
      'graph': 'flowchart',
      'sequencediagram': 'sequenceDiagram',
      'sequence': 'sequenceDiagram',
      'classdiagram': 'classDiagram',
      'class': 'classDiagram',
      'erdiagram': 'erDiagram',
      'erd': 'erDiagram',
      'gitgraph': 'gitGraph',
      'git': 'gitGraph',
      'architecture': 'architecture',
      'zenuml': 'zenuml',
      'packet': 'packet'
    };

    for (const [keyword, type] of Object.entries(typeMap)) {
      if (firstLine.startsWith(keyword)) {
        return type;
      }
    }

    // Default fallback
    return 'flowchart';
  }

  private async handleAPIErrors(response: Response): Promise<void> {
    const responseData = await response.json().catch(() => ({}));

    switch (response.status) {
      case 401:
        throw new InvalidCredentialsError(
          responseData.error?.message || 'Invalid OpenAI API key'
        );

      case 429:
        const retryAfter = response.headers.get('retry-after');
        const resetTime = retryAfter
          ? new Date(Date.now() + parseInt(retryAfter) * 1000)
          : new Date(Date.now() + 60000);

        throw new RateLimitError(
          responseData.error?.message || 'Rate limit exceeded',
          resetTime,
          this.rateLimitRpm
        );

      case 400:
        if (responseData.error?.code === 'content_policy') {
          throw new ContentPolicyError(
            responseData.error?.message || 'Content policy violation'
          );
        }
        throw new AIProviderError(
          responseData.error?.message || 'Bad request to OpenAI API'
        );

      default:
        if (response.status >= 500) {
          throw new AIProviderError(
            responseData.error?.message || 'OpenAI API server error'
          );
        }
        throw new AIProviderError(
          `OpenAI API error: ${response.status} ${response.statusText}`
        );
    }
  }
}
```

### 2.2 Provider Registration
Update `playground/services/ai/providerFactory.ts` to include OpenAI:

```typescript
import { OpenAIProvider } from './providers/OpenAIProvider';

// In createProvider method:
if (type === 'openai') {
  return new OpenAIProvider(config);
}

// In getAvailableProviders method:
return [
  {
    type: 'openai',
    name: 'OpenAI',
    description: 'GPT-4 and GPT-3.5 for diagram generation',
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    requiredConfig: ['apiKey'],
    optionalConfig: ['model', 'temperature', 'maxTokens', 'rateLimitRpm']
  },
  // ... other providers
];
```

---

## 3. Testing Strategy

### 3.1 Unit Tests
Create `playground/services/ai/providers/__tests__/OpenAIProvider.test.ts`:

```typescript
import { OpenAIProvider } from '../OpenAIProvider';
import {
  InvalidCredentialsError,
  RateLimitError,
  InvalidResponseError
} from '../../errors';

// Mock fetch
global.fetch = jest.fn();

describe('OpenAIProvider', () => {
  let provider: OpenAIProvider;
  const mockConfig = {
    apiKey: 'test-api-key',
    model: 'gpt-4' as const,
    rateLimitRpm: 3
  };

  beforeEach(() => {
    jest.clearAllMocks();
    provider = new OpenAIProvider(mockConfig);
  });

  describe('constructor', () => {
    it('should initialize with default values', () => {
      const provider = new OpenAIProvider({ apiKey: 'key' });
      expect(provider.getModelInfo().name).toBe('gpt-4');
      expect(provider.getRateLimits().requestsPerMinute).toBe(10);
    });
  });

  describe('generateDiagram', () => {
    const mockSuccessResponse = {
      choices: [{
        message: {
          content: '```mermaid\nflowchart TD\n    A[Start] --> B[End]\n```'
        }
      }],
      usage: {
        total_tokens: 150,
        prompt_tokens: 50,
        completion_tokens: 100
      },
      id: 'test-id'
    };

    it('should generate diagram successfully', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSuccessResponse
      });

      const result = await provider.generateDiagram('Create a simple flow');

      expect(result.mermaidCode).toContain('flowchart TD');
      expect(result.detectedDiagramType).toBe('flowchart');
      expect(result.provider).toBe('openai');
      expect(result.tokensUsed).toBe(150);
    });

    it('should handle rate limiting', async () => {
      // Mock successful responses
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => mockSuccessResponse
      });

      // Make requests up to limit
      await provider.generateDiagram('test 1');
      await provider.generateDiagram('test 2');
      await provider.generateDiagram('test 3');

      // 4th request should fail
      await expect(provider.generateDiagram('test 4')).rejects.toThrow(RateLimitError);
    });

    it('should handle API errors correctly', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        status: 401,
        json: async () => ({
          error: { message: 'Invalid API key' }
        })
      });

      await expect(provider.generateDiagram('test')).rejects.toThrow(InvalidCredentialsError);
    });
  });

  describe('validateCredentials', () => {
    it('should validate valid credentials', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

      const result = await provider.validateCredentials('valid-key');
      expect(result.valid).toBe(true);
    });

    it('should reject invalid credentials', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        status: 401,
        json: async () => ({})
      });

      const result = await provider.validateCredentials('invalid-key');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid API key');
    });
  });

  describe('mermaidCode extraction', () => {
    const provider = new OpenAIProvider({ apiKey: 'test' });

    it('should extract from mermaid code block', () => {
      const content = 'Here is the diagram:\n```mermaid\nflowchart TD\n    A --> B\n```';
      const code = (provider as any).extractMermaidCode(content);
      expect(code).toBe('flowchart TD\n    A --> B');
    });

    it('should handle content without code blocks', () => {
      const content = 'flowchart TD\n    A --> B';
      const code = (provider as any).extractMermaidCode(content);
      expect(code).toBe('flowchart TD\n    A --> B');
    });
  });

  describe('diagram type detection', () => {
    const provider = new OpenAIProvider({ apiKey: 'test' });

    it('should detect flowchart types', () => {
      expect((provider as any).detectDiagramType('flowchart TD')).toBe('flowchart');
      expect((provider as any).detectDiagramType('graph LR')).toBe('flowchart');
    });

    it('should detect sequence diagram', () => {
      expect((provider as any).detectDiagramType('sequenceDiagram')).toBe('sequenceDiagram');
    });

    it('should default to flowchart', () => {
      expect((provider as any).detectDiagramType('unknown diagram')).toBe('flowchart');
    });
  });
});
```

### 3.2 Mock Responses
Create `playground/services/ai/providers/__tests__/mocks/openai-responses.ts`:

```typescript
export const MOCK_OPENAI_RESPONSES = {
  successfulFlowchart: {
    choices: [{
      message: {
        content: '```mermaid\nflowchart TD\n    A[Start] --> B[Process]\n    B --> C[End]\n```'
      }
    }],
    usage: {
      total_tokens: 150,
      prompt_tokens: 50,
      completion_tokens: 100
    },
    id: 'chatcmpl-test-id'
  },

  successfulSequenceDiagram: {
    choices: [{
      message: {
        content: '```mermaid\nsequenceDiagram\n    Alice->>Bob: Hello\n    Bob->>Alice: Hi\n```'
      }
    }],
    usage: {
      total_tokens: 120,
      prompt_tokens: 40,
      completion_tokens: 80
    },
    id: 'chatcmpl-seq-id'
  },

  noChoicesResponse: {
    choices: []
  },

  emptyContentResponse: {
    choices: [{
      message: { content: null }
    }]
  }
};

export const MOCK_OPENAI_ERRORS = {
  invalidCredentials: {
    status: 401,
    json: async () => ({
      error: {
        message: 'Invalid API key',
        type: 'invalid_request_error',
        code: 'invalid_api_key'
      }
    })
  },

  rateLimit: {
    status: 429,
    headers: {
      get: jest.fn((header) => header === 'retry-after' ? '60' : null)
    },
    json: async () => ({
      error: {
        message: 'Rate limit exceeded',
        type: 'rate_limit_error'
      }
    })
  },

  contentPolicy: {
    status: 400,
    json: async () => ({
      error: {
        message: 'Content policy violation',
        type: 'content_policy',
        code: 'content_policy'
      }
    })
  },

  serverError: {
    status: 500,
    json: async () => ({
      error: {
        message: 'Internal server error',
        type: 'server_error'
      }
    })
  }
};
```

---

## 4. Usage Examples

### 4.1 Basic Usage
```typescript
import { OpenAIProvider } from './services/ai/providers/OpenAIProvider';

const provider = new OpenAIProvider({
  apiKey: 'your-openai-api-key',
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 2000,
  rateLimitRpm: 10
});

const result = await provider.generateDiagram(
  'Create a user authentication flowchart'
);

console.log(result.mermaidCode);
// -> flowchart TD
//     A[User] --> B[Login]
//     B --> C{Authenticated?}
//     C -->|Yes| D[Dashboard]
//     C -->|No| E[Error]
```

### 4.2 With Diagram Type Hint
```typescript
const result = await provider.generateDiagram(
  'User login process',
  { diagramType: 'sequenceDiagram' }
);

console.log(result.detectedDiagramType); // 'sequenceDiagram'
```

### 4.3 Credential Validation
```typescript
const validation = await provider.validateCredentials('api-key-here');

if (validation.valid) {
  console.log('API key is valid');
} else {
  console.error('Invalid API key:', validation.error);
}
```

### 4.4 Rate Limit Information
```typescript
const rateLimits = provider.getRateLimits();
console.log(`Remaining requests: ${rateLimits.remainingRequests}/${rateLimits.requestsPerMinute}`);
console.log(`Rate limit resets: ${rateLimits.resetTime}`);
```

---

## 5. Integration Testing

### 5.1 End-to-End Test
```typescript
// Test with real OpenAI API key (use environment variable)
const testApiKey = process.env.OPENAI_TEST_API_KEY;

if (testApiKey) {
  const provider = new OpenAIProvider({
    apiKey: testApiKey,
    model: 'gpt-3.5-turbo' // Use cheaper model for testing
  });

  try {
    const result = await provider.generateDiagram(
      'Simple flow: A -> B -> C',
      { maxTokens: 100 }
    );

    console.log('Generated diagram:', result.mermaidCode);
    console.log('Tokens used:', result.tokensUsed);

    // Validate it's valid Mermaid syntax
    expect(result.mermaidCode).toMatch(/^(flowchart|sequenceDiagram|erDiagram)/);
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}
```

### 5.2 Error Handling Test
```typescript
// Test with invalid API key
const provider = new OpenAIProvider({
  apiKey: 'invalid-key'
});

const result = await provider.validateCredentials('invalid-key');
expect(result.valid).toBe(false);

// Test rate limiting
const promises = Array(15).fill(null).map(() =>
  provider.generateDiagram('test').catch(err => err)
);

const errors = await Promise.all(promises);
const rateLimitErrors = errors.filter(err => err instanceof RateLimitError);
expect(rateLimitErrors.length).toBeGreaterThan(0);
```

---

## 6. Common Issues and Solutions

### 6.1 Rate Limiting
**Issue**: Hitting OpenAI rate limits
**Solution**:
- Implement client-side rate limiting (included)
- Use exponential backoff for retries (included in BaseAIProvider)
- Consider upgrading to paid tier for higher limits

### 6.2 API Key Security
**Issue**: Exposing API keys in client code
**Solution**:
- Never hardcode API keys in source code
- Use environment variables or secure storage
- Implement proper key validation in UI layer (STORY-3.5)

### 6.3 Response Format Variations
**Issue**: OpenAI responses in different formats
**Solution**:
- Flexible mermaid code extraction (included)
- Handle responses with/without markdown wrappers
- Robust diagram type detection

### 6.4 Content Policy Violations
**Issue**: Prompts trigger OpenAI content filters
**Solution**:
- Clear error messaging to users
- Suggest prompt rephrasing
- Implement content pre-validation in UI

---

## 7. Performance Considerations

### 7.1 Response Time
- Target: < 30 seconds for most diagram generation
- Average: 5-15 seconds depending on complexity
- Optimize prompts for faster responses

### 7.2 Token Usage
- Monitor token consumption via `result.tokensUsed`
- Set appropriate `maxTokens` limits
- Use GPT-3.5 for simple diagrams to reduce cost

### 7.3 Cost Management
- Track usage via `getModelInfo().costPerToken`
- Implement usage alerts in UI layer
- Provide cost estimates to users

---

## 8. Debugging Tips

### 8.1 Enable Debug Logging
```typescript
// Add to BaseAIProvider or locally
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  console.log('OpenAI API Request:', requestBody);
  console.log('OpenAI API Response:', responseData);
}
```

### 8.2 Monitor API Calls
```typescript
// Add request tracking
let requestCount = 0;
const originalCallAPI = provider.callProviderAPI.bind(provider);
provider.callProviderAPI = async (...args) => {
  console.log(`OpenAI API call #${++requestCount}`);
  return originalCallAPI(...args);
};
```

### 8.3 Test with Mock Responses
```typescript
// Use mock responses for development
global.fetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => MOCK_OPENAI_RESPONSES.successfulFlowchart
});
```

---

## 9. Next Steps

1. **Complete Implementation**: Finish the OpenAIProvider class
2. **Run Tests**: Execute unit and integration tests
3. **Register Provider**: Update provider factory
4. **UI Integration**: Prepare for STORY-3.4 dialog integration
5. **Documentation**: Update API documentation with OpenAI examples

This implementation serves as the reference pattern for additional AI providers in STORY-3.3 (Claude, Deepseek, GLM).

---

## 10. Validation Checklist

### Core Functionality:
- [ ] OpenAIProvider class extends BaseAIProvider
- [ ] All abstract methods implemented
- [ ] Supports GPT-4, GPT-4-turbo, GPT-3.5-turbo models
- [ ] Proper system prompt for diagram generation
- [ ] Mermaid code extraction from responses
- [ ] Diagram type detection

### Error Handling:
- [ ] Invalid API key handling (401 → InvalidCredentialsError)
- [ ] Rate limiting (429 → RateLimitError)
- [ ] Content policy violations (400 → ContentPolicyError)
- [ ] Server errors (5xx → AIProviderError)
- [ ] Network timeouts (TimeoutError)

### Integration:
- [ ] Provider registration in factory
- [ ] Credential validation via /models endpoint
- [ ] Client-side rate limiting
- [ ] Comprehensive unit test coverage
- [ ] Integration tests with real API

### Quality:
- [ ] TypeScript strict mode compliance
- [ ] JSDoc documentation for all methods
- [ ] No API key exposure in logs
- [ ] Proper error messages
- [ ] Performance requirements met (< 30s response)

---

This comprehensive setup guide provides everything needed to implement the OpenAI provider as the first concrete AI provider in the system. The implementation follows best practices and establishes the pattern for subsequent providers in STORY-3.3.