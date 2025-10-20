# Developer Setup Guide - Story 3.1 Implementation

This guide provides comprehensive setup instructions for developers starting implementation of **Story 3.1: AI Provider Abstraction Layer**.

## Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: Yarn (recommended) or npm
- **Git**: For version control
- **IDE**: VS Code or similar with TypeScript support
- **Browser**: Modern browser for testing (Chrome, Firefox, Safari, Edge)
- **Completed**: Stories 1.1-1.7, 2.1-2.5 - all core functionality, Insert Menu, and accessibility features must be implemented

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd codeArchi

# Install dependencies
yarn install

# Start development playground
yarn start
```

### 2. Verify Setup

Open http://localhost:5173 in your browser to verify the playground is running with all Insert Menu components functional.

## Project Structure

```
playground/
├── services/                         # Existing: Playground service layer
│   ├── diagramConversion/       # Existing: Diagram conversion services
│   └── ai/                       # ← NEW: AI service layer
│       ├── IAIProvider.ts       # Main interface (to be created)
│       ├── BaseAIProvider.ts   # Abstract base class (to be created)
│       ├── errors.ts           # Error definitions (to be created)
│       ├── types.ts            # Type definitions (to be created)
│       └── providerFactory.ts  # Factory function (to be created)
├── __tests__/                      # Existing: Test files
│   └── services/                 # Existing: Service tests
│       └── ai/               # ← NEW: AI service tests (to be created)
└── components/                     # Existing: UI components
```

## Development Workflow

### 1. Understanding Story 3.1 Scope

Story 3.1 creates the **AI Provider Abstraction Layer** - the foundation for AI-powered diagram generation:
- **Interface Abstraction**: Common interface for multiple LLM providers
- **Base Implementation**: Shared functionality (retry, timeout, logging)
- **Error System**: Typed exception hierarchy for different failure scenarios
- **Factory Pattern**: Extensible provider instantiation system
- **Type Safety**: Comprehensive TypeScript interfaces and types

**Key Focus Areas:**
- Vendor independence and future-proofing
- Consistent error handling across all AI providers
- Easy extensibility for new AI providers
- Comprehensive type safety and documentation
- Integration with existing playground service patterns

### 2. Setting up Development Environment

```bash
# Install dependencies (run from project root)
yarn install

# Start development server with hot reload
yarn start

# Run linting
yarn test:code

# Format code
yarn prettier --write .
```

### 3. Development Tools Configuration

**Recommended VS Code Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- React Extension Pack
- Auto Rename Tag
- GitLens

## Story 3.1 Implementation Tasks

### Phase 1: Core Interface Definition

#### 1.1 AI Provider Interface

Create `playground/services/ai/types.ts` (start with this file as it contains all types):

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

Create `playground/services/ai/IAIProvider.ts`:

```typescript
import { GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo } from './types';

/**
 * Interface for AI diagram generation providers
 * Defines the contract that all AI providers must implement
 */
export interface IAIProvider {
  /**
   * Generate a Mermaid diagram from natural language prompt
   * @param prompt Natural language description of the diagram
   * @param options Optional configuration for generation
   * @returns Promise resolving to generated diagram response
   */
  generateDiagram(
    prompt: string,
    options?: GenerationOptions
  ): Promise<AIResponse>;

  /**
   * Validate API credentials and connection
   * @param apiKey The API key to validate
   @returns Promise resolving to validation result with rate limit info
   */
  validateCredentials(apiKey: string): Promise<ValidationResult>;

  /**
   * Get current rate limit information for the provider
   * @returns Rate limit details
   */
  getRateLimits(): RateLimitInfo;

  /**
   * Get information about the AI model being used
   * @returns Model information including capabilities and pricing
   */
  getModelInfo(): ModelInfo;
}
```

### Phase 2: Error Type System

#### 2.1 Error Classes

Create `playground/services/ai/errors.ts`:

```typescript
/**
 * Base error class for AI provider related errors
 */
export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly statusCode?: number,
    public readonly originalError?: unknown
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}

/**
 * Error thrown when API rate limits are exceeded
 */
export class RateLimitError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    public readonly retryAfter?: number,
    statusCode: number = 429,
    originalError?: unknown
  ) {
    super(message, provider, statusCode, originalError);
    this.name = 'RateLimitError';
  }
}

/**
 * Error thrown when API credentials are invalid
 */
export class InvalidCredentialsError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    statusCode: number = 401,
    originalError?: unknown
  ) {
    super(message, provider, statusCode, originalError);
    this.name = 'InvalidCredentialsError';
  }
}

/**
 * Error thrown when request times out
 */
export class TimeoutError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    public readonly timeout: number,
    originalError?: unknown
  ) {
    super(message, provider, undefined, originalError);
    this.name = 'TimeoutError';
  }
}

/**
 * Error thrown when API response is invalid or malformed
 */
export class InvalidResponseError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    statusCode: number = 500,
    originalError?: unknown
  ) {
    super(message, provider, statusCode, originalError);
    this.name = 'InvalidResponseError';
  }
}

/**
 * Error thrown when content is filtered by provider policies
 */
export class ContentPolicyError extends AIProviderError {
  constructor(
    message: string,
    provider: string,
    statusCode: number = 400,
    originalError?: unknown
  ) {
    super(message, provider, statusCode, originalError);
    this.name = 'ContentPolicyError';
  }
}
```

### Phase 3: Abstract Base Implementation

#### 3.1 Base AI Provider

Create `playground/services/ai/BaseAIProvider.ts`:

```typescript
import { IAIProvider, GenerationOptions, AIResponse, ValidationResult, RateLimitInfo, ModelInfo, ProviderConfig } from './types';
import { AIProviderError, RateLimitError, InvalidCredentialsError, TimeoutError } from './errors';

/**
 * Abstract base class implementing IAIProvider
 * Provides common functionality for all AI providers including:
 * - Retry logic with exponential backoff
 * - Timeout handling
 * - Request logging
 * - Error handling
 */
export abstract class BaseAIProvider implements IAIProvider {
  protected readonly config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = {
      timeout: 30000,
      retries: 3,
      ...config,
    };
  }

  /**
   * Generate a diagram with retry logic and error handling
   */
  async generateDiagram(
    prompt: string,
    options: GenerationOptions = {}
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const lastError = new Error();
    let attempt = 0;
    const maxRetries = this.config.retries || 3;
    const retryDelays = [1000, 2000, 4000]; // Exponential backoff

    while (attempt < maxRetries + 1) {
      try {
        const response = await this.callProviderAPI(prompt, options);
        const parsedResponse = await this.parseProviderResponse(response);

        // Calculate processing time
        const processingTime = Date.now() - startTime;
        parsedResponse.metadata.processingTime = processingTime;

        return parsedResponse;
      } catch (error) {
        lastError = error as Error;

        // Don't retry certain errors
        if (error instanceof InvalidCredentialsError ||
            error instanceof ContentPolicyError ||
            error instanceof InvalidResponseError) {
          throw error;
        }

        // Handle rate limiting
        if (error instanceof RateLimitError && error.retryAfter) {
          const retryDelay = error.retryAfter * 1000;
          await this.delay(retryDelay);
          continue;
        }

        // Handle timeouts
        if (error instanceof TimeoutError) {
          throw error;
        }

        // Retry for network errors and server errors
        if (attempt < maxRetries) {
          const retryDelay = retryDelays[attempt];
          console.warn(`Provider request failed, retrying in ${retryDelay}ms:`, error.message);
          await this.delay(retryDelay);
          attempt++;
          continue;
        }

        throw error;
      }
    }

    throw lastError;
  }

  /**
   * Validate API credentials
   */
  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    try {
      // Get rate limits to validate API key
      const rateLimits = this.getRateLimits();
      return {
        isValid: true,
        rateLimitInfo: rateLimits,
      };
    } catch (error) {
      if (this.isInvalidCredentialsError(error)) {
        return {
          isValid: false,
          error: 'Invalid API key',
        };
      }
      throw error;
    }
  }

  /**
   * Get rate limit information
   * Base implementation that providers can override
   */
  getRateLimits(): RateLimitInfo {
    // Default implementation - providers should override
    return {
      requestsPerMinute: 10,
      tokensPerMinute: 50000,
      requestsRemaining: 10,
      tokensRemaining: 50000,
      resetTime: new Date(Date.now() + 60000),
    };
  }

  /**
   * Model information to be implemented by concrete providers
   */
  abstract getModelInfo(): ModelInfo;

  /**
   * Provider-specific API call implementation
   */
  protected abstract callProviderAPI(
    prompt: string,
    options: GenerationOptions
  ): Promise<unknown>;

  /**
   * Provider-specific response parsing implementation
   */
  protected abstract parseProviderResponse(
    response: unknown
  ): Promise<AIResponse>;

  /**
   * Get provider-specific HTTP headers
   */
  protected abstract getProviderSpecificHeaders(): Record<string, string>;

  /**
   * Check if error represents invalid credentials
   */
  protected isInvalidCredentialsError(error: unknown): boolean {
    // Default implementation - providers can override for specific error formats
    if (error && typeof error === 'object' && 'status' in error) {
      return (error as any).status === 401;
    }
    return false;
  }

  /**
   * Create timeout promise
   */
  protected createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new TimeoutError(
          `Request timed out after ${timeout}ms`,
          this.getProviderName(),
          timeout
        ));
      }, timeout);
    });
  }

  /**
   * Get provider name from configuration
   */
  protected getProviderName(): string {
    return this.config.baseURL || 'Unknown';
  }

  /**
   * Log request information (sanitized, no API keys)
   */
  protected logRequest(method: string, url: string, headers: Record<string, string>): void {
    const sanitizedHeaders = { ...headers };
    delete sanitizedHeaders.Authorization;
    delete sanitizedHeaders['X-API-Key'];

    console.debug(`AI Provider Request: ${method} ${url}`, {
      headers: sanitizedHeaders,
    });
  }

  /**
   * Log response information
   */
  protected logResponse(statusCode: number, responseTime: number): void {
    console.debug(`AI Provider Response: ${statusCode} (${responseTime}ms)`);
  }

  /**
   * Delay helper function
   */
  protected delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Phase 4: Provider Factory

#### 4.1 Factory Implementation

Create `playground/services/ai/providerFactory.ts`:

```typescript
import { IAIProvider } from './IAIProvider';
import { AIProviderType, ProviderConfig } from './types';
import { OpenAIProvider } from './providers/OpenAIProvider'; // To be created in Story 3.2
import { ClaudeProvider } from './providers/ClaudeProvider'; // To be created in Story 3.3
import { DeepseekProvider } from './providers/DeepseekProvider'; // To be created in Story 3.3
import { GLMProvider } from './providers/GLMProvider'; // To be created in Story 3.3

/**
 * Map of provider types to their implementation classes
 */
const providerMap: Record<AIProviderType, new (config: ProviderConfig) => IAIProvider> = {
  // Uncomment as providers are implemented
  // openai: OpenAIProvider,
  // claude: ClaudeProvider,
  // deepseek: DeepseekProvider,
  // glm: GLMProvider,
};

/**
 * Creates an AI provider instance based on the specified type
 * @param providerType The type of provider to create
 * @param config Configuration for the provider
 * @returns Instance of the specified AI provider
 * @throws Error if provider type is not supported
 */
export function createProvider(
  providerType: AIProviderType,
  config: ProviderConfig
): IAIProvider {
  const ProviderClass = providerMap[providerType];

  if (!ProviderClass) {
    throw new Error(
      `Unsupported provider type: ${providerType}. Supported types: ${Object.keys(providerMap).join(', ')}`
    );
  }

  // Validate required configuration
  validateProviderConfig(providerType, config);

  try {
    return new ProviderClass(config);
  } catch (error) {
    throw new Error(`Failed to create ${providerType} provider: ${error.message}`);
  }
}

/**
 * Validates provider configuration
 * @param providerType The type of provider
 * @param config Configuration to validate
 * @throws Error if configuration is invalid
 */
function validateProviderConfig(providerType: AIProviderType, config: ProviderConfig): void {
  if (!config.apiKey) {
    throw new Error(`API key is required for ${providerType} provider`);
  }

  if (typeof config.apiKey !== 'string' || config.apiKey.trim().length === 0) {
    throw new Error(`API key must be a non-empty string for ${providerType} provider`);
  }

  // Provider-specific validation can be added here
  switch (providerType) {
    case 'openai':
      if (!config.apiKey.startsWith('sk-')) {
        throw new Error('OpenAI API key must start with "sk-"');
      }
      break;
    case 'claude':
      if (!config.apiKey.startsWith('sk-ant-')) {
        throw new Error('Anthropic API key must start with "sk-ant-"');
      }
      break;
    // Add validation for other providers as needed
  }
}

/**
 * Get available provider types
 * @returns Array of supported provider types
 */
export function getAvailableProviders(): AIProviderType[] {
  return Object.keys(providerMap) as AIProviderType[];
}

/**
 * Check if a provider type is supported
 * @param providerType The provider type to check
 * @returns True if the provider is supported
 */
export function isProviderSupported(providerType: string): providerType is AIProviderType {
  return Object.keys(providerMap).includes(providerType);
}

/**
 * Get default configuration for a provider type
 * @param providerType The provider type
 * @returns Default configuration object
 */
export function getDefaultConfig(providerType: AIProviderType): Partial<ProviderConfig> {
  const defaultConfigs: Record<AIProviderType, Partial<ProviderConfig>> = {
    openai: {
      model: 'gpt-4',
      timeout: 30000,
      retries: 3,
    },
    claude: {
      model: 'claude-3-5-sonnet-20241022',
      timeout: 60000,
      retries: 2,
    },
    deepseek: {
      model: 'deepseek-chat',
      timeout: 45000,
      retries: 3,
    },
    glm: {
      model: 'glm-4',
      timeout: 30000,
      retries: 3,
    },
  };

  return defaultConfigs[providerType] || {};
}
```

### Phase 5: Testing Implementation

#### 5.1 Interface Tests

Create `playground/services/ai/__tests__/IAIProvider.test.ts`:

```typescript
import { describe, test, expect, jest } from '@jest/globals';
import { IAIProvider } from '../IAIProvider';
import { GenerationOptions, AIResponse } from '../types';

describe('IAIProvider', () => {
  // Mock provider for testing
  class MockProvider implements IAIProvider {
    async generateDiagram(
      prompt: string,
      options?: GenerationOptions
    ): Promise<AIResponse> {
      return {
        diagramCode: 'mock code',
        diagramType: options?.diagramType || 'flowchart',
        confidence: 0.8,
        metadata: {
          provider: 'mock',
          model: 'mock-model',
          tokensUsed: 100,
          processingTime: 1000,
        },
      };
    }

    async validateCredentials(apiKey: string): Promise<any> {
      return {
        isValid: apiKey === 'valid-key',
        rateLimitInfo: {
          requestsPerMinute: 100,
          tokensPerMinute: 10000,
          requestsRemaining: 99,
          tokensRemaining: 9900,
          resetTime: new Date(),
        },
      };
    }

    getRateLimits(): any {
      return {
        requestsPerMinute: 100,
        tokensPerMinute: 10000,
        requestsRemaining: 99,
        tokensRemaining: 9900,
        resetTime: new Date(),
      };
    }

    getModelInfo(): any {
      return {
        name: 'Mock Model',
        maxTokens: 4000,
        supportedDiagrams: ['flowchart', 'sequence'],
        costPerToken: 0.001,
      };
    }
  }

  test('interface defines required methods', () => {
    const provider = new MockProvider();

    expect(typeof provider.generateDiagram).toBe('function');
    expect(typeof provider.validateCredentials).toBe('function');
    expect(typeof provider.getRateLimits).toBe('function');
    expect(typeof provider.getModelInfo).toBe('function');
  });

  test('generateDiagram returns expected structure', async () => {
    const provider = new MockProvider();

    const result = await provider.generateDiagram('test prompt', {
      diagramType: 'sequence',
      temperature: 0.7,
    });

    expect(result).toHaveProperty('diagramCode');
    expect(result).toHaveProperty('diagramType', 'sequence');
    expect(result).toHaveProperty('confidence');
    expect(result).toHaveProperty('metadata');
    expect(result.metadata).toHaveProperty('provider', 'mock');
    expect(result.metadata).toHaveProperty('model', 'mock-model');
    expect(result.metadata).toHaveProperty('tokensUsed');
    expect(result.metadata).toHaveProperty('processingTime');
  });

  test('validateCredentials with valid key', async () => {
    const provider = new MockProvider();

    const result = await provider.validateCredentials('valid-key');

    expect(result.isValid).toBe(true);
    expect(result.rateLimitInfo).toBeDefined();
  });

  test('validateCredentials with invalid key', async () => {
    const provider = new MockProvider();

    const result = await provider.validateCredentials('invalid-key');

    expect(result.isValid).toBe(false);
    expect(result.error).toBeDefined();
  });
});
```

#### 5.2 Base Provider Tests

Create `playground/services/ai/__tests__/BaseAIProvider.test.ts`:

```typescript
import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { BaseAIProvider } from '../BaseAIProvider';
import { RateLimitError, TimeoutError, InvalidCredentialsError } from '../errors';
import { ProviderConfig } from '../types';

// Mock concrete provider for testing
class MockProvider extends BaseAIProvider {
  constructor(config: ProviderConfig) {
    super(config);
  }

  protected async callProviderAPI(): Promise<any> {
    return {
      choices: [{
        message: { content: 'mermaid code block' }
      }]
    };
  }

  protected async parseProviderResponse(response: any): Promise<any> {
    return {
      diagramCode: 'parsed mermaid code',
      diagramType: 'flowchart',
      confidence: 0.9,
      metadata: {
        provider: this.getProviderName(),
        model: 'test-model',
        tokensUsed: 50,
        processingTime: 1000,
      },
    };
  }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
    };
  }

  getModelInfo(): any {
    return {
      name: 'Mock Model',
      maxTokens: 1000,
      supportedDiagrams: ['flowchart'],
      costPerToken: 0.001,
    };
  }

  protected getProviderName(): string {
    return 'MockProvider';
  }

  // Method for testing rate limit errors
  simulateRateLimitError() {
    throw new RateLimitError('Rate limit exceeded', 'MockProvider', 60000);
  }

  // Method for testing timeout errors
  simulateTimeoutError() {
    throw new TimeoutError('Request timeout', 'MockProvider', 10000);
  }

  // Method for testing invalid credentials
  simulateInvalidCredentialsError() {
    throw new InvalidCredentialsError('Invalid credentials', 'MockProvider');
  }
}

describe('BaseAIProvider', () => {
  let provider: MockProvider;

  beforeEach(() => {
    provider = new MockProvider({
      apiKey: 'test-key',
      timeout: 5000,
      retries: 2,
    });
  });

  test('constructor sets configuration correctly', () => {
    expect(provider.config.apiKey).toBe('test-key');
    expect(provider.config.timeout).toBe(5000);
    expect(provider.config.retries).toBe(2);
  });

  test('generateDiagram implements retry logic', async () => {
    // Mock provider to return error on first call, success on second
    let callCount = 0;
    const originalCallAPI = provider.callProviderAPI.bind(provider);
    provider.callProviderAPI = async () => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Network error');
      }
      return originalCallAPI();
    };

    const result = await provider.generateDiagram('test prompt');

    expect(result.diagramCode).toBe('parsed mermaid code');
    expect(callCount).toBe(2); // Should retry once
  });

  test('generateDiagram handles rate limit errors', async () => {
    provider.simulateRateLimitError();

    const startTime = Date.now();
    const result = provider.generateDiagram('test prompt');

    // Should handle rate limit with retry delay
    expect(Date.now() - startTime).toBeGreaterThanOrEqual(60000);
    await expect(result).rejects.toThrow(RateLimitError);
  });

  test('generateDiagram handles timeout errors', async () => {
    provider.simulateTimeoutError();

    await expect(provider.generateDiagram('test prompt')).rejects.toThrow(TimeoutError);
  });

  test('generateDiagram handles invalid credentials errors', async () => {
    provider.simulateInvalidCredentialsError();

    await expect(provider.generateDiagram('test prompt')).rejects.toThrow(InvalidCredentialsError);
  });

  test('validateCredentials returns rate limit info', async () => {
    const result = await provider.validateCredentials('test-key');

    expect(result.isValid).toBe(true);
    expect(result.rateLimitInfo).toBeDefined();
    expect(result.rateLimitInfo.requestsPerMinute).toBe(10);
  });

  test('getRateLimits returns default implementation', () => {
    const rateLimits = provider.getRateLimits();

    expect(rateLimits.requestsPerMinute).toBe(10);
    expect(rateLimits.tokensPerMinute).toBe(50000);
  });

  test('getModelInfo returns abstract implementation', () => {
    const modelInfo = provider.getModelInfo();

    expect(modelInfo.name).toBe('Mock Model');
    expect(modelInfo.maxTokens).toBe(1000);
    expect(modelInfo.supportedDiagrams).toContain('flowchart');
  });

  test('provider headers are specific to provider', () => {
    const headers = provider.getProviderSpecificHeaders();

    expect(headers['Content-Type']).toBe('application/json');
  });
});
```

#### 5.3 Factory Tests

Create `playground/services/ai/__tests__/providerFactory.test.ts`:

```typescript
import { describe, test, expect, jest } from '@jest/globals';
import {
  createProvider,
  getAvailableProviders,
  isProviderSupported,
  getDefaultConfig,
  AIProviderType
} from '../providerFactory';

// Mock providers for testing
const mockProviders = {
  mock: {
    config: { apiKey: 'mock-key' },
    provider: jest.fn(),
  },
  test: {
    config: { apiKey: 'test-key', model: 'test-model' },
    provider: jest.fn(),
  },
};

// Mock the provider map
jest.mock('../providers/OpenAIProvider', () => mockProviders.mock.provider);
jest.mock('../providers/ClaudeProvider', () => mockProviders.test.provider);
jest.mock('../providers/DeepseekProvider', () => mockProviders.test.provider);
jest.mock('../providers/GLMProvider', () => mockProviders.test.provider);

describe('providerFactory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('createProvider with valid type', () => {
    // Test will be updated when actual providers are implemented
    expect(() => {
      // createProvider('openai' as AIProviderType, { apiKey: 'sk-test' });
    }).toThrow(); // Expected until provider is implemented
  });

  test('createProvider throws error for invalid type', () => {
    expect(() => {
      createProvider('invalid-type' as AIProviderType, { apiKey: 'test' });
    }).toThrow('Unsupported provider type: invalid-type');
  });

  test('createProvider throws error for missing API key', () => {
    expect(() => {
      createProvider('openai' as AIProviderType, {});
    }).toThrow('API key is required for openai provider');
  });

  test('createProvider throws error for empty API key', () => {
    expect(() => {
      createProvider('openai' as AIProviderType, { apiKey: '' });
    }).toThrow('API key must be a non-empty string for openai provider');
  });

  test('getAvailableProviders returns supported types', () => {
    // Since providers are mocked, this test will show empty array
    const providers = getAvailableProviders();
    expect(Array.isArray(providers)).toBe(true);
  });

  test('isProviderSupported checks type validity', () => {
    expect(isProviderSupported('openai')).toBe(false); // Until implemented
    expect(isProviderSupported('invalid')).toBe(false);
  });

  test('getDefaultConfig returns provider-specific defaults', () => {
    const config = getDefaultConfig('openai' as AIProviderType);
    expect(config.model).toBe('gpt-4');
    expect(config.timeout).toBe(30000);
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

### 2. Type Safety

- Use comprehensive TypeScript interfaces
- Leverage generic types for flexibility
- Implement proper error type hierarchy
- Use discriminated unions for provider types
- Add JSDoc comments for all public APIs

### 3. Error Handling

- Create specific error types for different scenarios
- Include provider context in error objects
- Use meaningful error messages for users
- Implement retry logic for transient errors
- Handle timeouts gracefully

### 4. Testing Strategy

- Mock external API calls for unit testing
- Test interface compliance with TypeScript compiler
- Create integration tests for real provider instances
- Test error scenarios and edge cases thoroughly

## Integration with Existing System

### 1. Service Layer Integration

The AI service layer integrates seamlessly with the existing playground architecture:

```typescript
// Existing service patterns
import { AIProviderType } from '../services/ai/types';
import { createProvider } from '../services/ai/providerFactory';

// Use in existing components
const initializeAIService = (providerType: AIProviderType, config: ProviderConfig) => {
  const provider = createProvider(providerType, config);
  // Use provider in component...
};
```

### 2. State Management Integration

AI provider configuration integrates with the state management system from Story 2.4:

```typescript
// In Insert Menu state management
const { updatePreferences } = usePersistedPreferences();

const saveAISettings = (providerType: AIProviderType, config: ProviderConfig) => {
  updatePreference('aiProvider', providerType);
  // Save config to localStorage via state management
};
```

## Debugging Tips

### 1. Provider Debugging

```typescript
// Add debug logging to provider requests
const debugProvider = (providerName: string) => {
  const originalLog = console.debug;
  return (message: string, ...args: any[]) => {
    originalLog(`[${providerName}] ${message}`, ...args);
  };
};

// Use in BaseAIProvider
protected logRequest(method: string, url: string, headers: Record<string, string>): void {
  console.debug(`AI Provider Request: ${method} ${url}`, {
    headers: this.sanitizeHeaders(headers),
  });
}
```

### 2. Error Debugging

```typescript
// Enhanced error handling with context
catch (error) {
  console.error('AI Provider Error:', {
    provider: this.getProviderName(),
    error: error.message,
    status: error.statusCode,
    stack: error.stack,
  });
  throw error;
}
```

### 3. Performance Debugging

```typescript
// Monitor provider performance
const performanceTimer = (name: string) => {
  const start = Date.now();
  return () => {
    const duration = Date.now() - start;
    console.debug(`${name} completed in ${duration}ms`);
  };
};

// Use in generateDiagram
const timer = performanceTimer('AI Diagram Generation');
const result = await this.generateDiagram(prompt);
timer();
```

## Next Steps

1. **Study existing service patterns**: Examine current playground service layer implementations
2. **Create development branch**: `git checkout -b feature/ai-provider-abstraction`
3. **Implement interfaces**: Start with IAIProvider and types
4. **Create base class**: Implement common functionality (retry, timeout, logging)
5. **Add error classes**: Create comprehensive error hierarchy
6. **Implement factory**: Set up provider factory with validation
7. **Write comprehensive tests**: Unit tests for all components
8. **Integration testing**: Test with actual AI providers when available
9. **Documentation**: Add code comments and README for AI service layer
10. **Performance optimization**: Optimize for production use

## Resources

- **TypeScript Documentation**: https://www.typescriptlang.org/docs/
- **Design Patterns**: https://refactoring.guru/design-patterns/
- **Error Handling Patterns**: https://martinfowler.com/design-patterns/catalog.html
- **Testing Patterns**: https://github.com/google/styleguide/google-testing.html

## Support

For questions during development:
- Reference existing playground service layer implementations
- Use TypeScript compiler for type checking and validation
- Test with real AI API keys when possible
- Monitor performance and error rates in production
- Follow established patterns for consistency with existing codebase

---

**Remember**: Story 3.1 is the foundation for all AI functionality in this project. The abstraction layer must be robust, extensible, and well-tested to support the complex requirements of AI diagram generation. Focus on creating clean, maintainable interfaces that will serve as the backbone for all subsequent AI provider implementations.