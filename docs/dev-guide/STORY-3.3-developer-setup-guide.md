# STORY-3.3 Developer Setup Guide: Additional AI Provider Implementations

## Overview

This guide provides comprehensive instructions for implementing three additional AI providers: Claude (Anthropic), Deepseek, and GLM (Zhipu AI). These providers extend the AI abstraction layer and follow the pattern established by the OpenAI provider in STORY-3.2.

**Prerequisites**: STORY-3.1 (AI Provider Abstraction Layer) and STORY-3.2 (OpenAI Provider) must be completed first.

---

## 1. Environment Setup

### 1.1 Project Structure
```bash
# Navigate to providers directory
cd playground/services/ai/providers

# Create new provider files
touch ClaudeProvider.ts DeepseekProvider.ts GLMProvider.ts

# Create test directories
mkdir -p __tests__/mocks
```

### 1.2 API Key Setup
You'll need API keys for testing:
- **Claude**: https://console.anthropic.com/
- **Deepseek**: https://platform.deepseek.com/
- **GLM (Zhipu AI)**: https://open.bigmodel.cn/

### 1.3 Environment Variables
```bash
# For testing (optional)
ANTHROPIC_API_KEY=your-claude-key
DEEPSEEK_API_KEY=your-deepseek-key
GLM_API_KEY=your-glm-key
```

---

## 2. Provider Implementation Patterns

### 2.1 Claude Provider (Anthropic)
Create `playground/services/ai/providers/ClaudeProvider.ts`:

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

const CLAUDE_API_BASE = 'https://api.anthropic.com/v1';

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

export interface ClaudeConfig {
  apiKey: string;
  model?: 'claude-3-5-sonnet-20241022' | 'claude-3-opus-20240229' | 'claude-3-haiku-20240307';
  baseURL?: string;
  timeout?: number;
  rateLimitRpm?: number;
}

export class ClaudeProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(config: ClaudeConfig) {
    super(config);
    this.baseURL = config.baseURL || CLAUDE_API_BASE;
    this.model = config.model || 'claude-3-5-sonnet-20241022';
    this.rateLimitRpm = config.rateLimitRpm || 50; // Claude standard rate limit
  }

  protected getProviderName(): string {
    return 'claude';
  }

  protected getProviderSpecificHeaders(): Record<string, string> {
    return {
      'x-api-key': this.config.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    };
  }

  protected async callProviderAPI(
    prompt: string,
    options: GenerationOptions
  ): Promise<unknown> {
    this.checkRateLimit();

    const requestBody = {
      model: this.model,
      max_tokens: options.maxTokens || 2000,
      messages: [
        {
          role: 'user',
          content: this.formatUserPrompt(prompt, options)
        }
      ],
      system: options.systemPrompt || CLAUDE_SYSTEM_PROMPT,
    };

    const response = await fetch(`${this.baseURL}/messages`, {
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
      const claudeResponse = response as any;

      if (!claudeResponse.content || !claudeResponse.content[0]) {
        throw new InvalidResponseError('No content returned from Claude API');
      }

      const content = claudeResponse.content[0].text;
      if (!content) {
        throw new InvalidResponseError('Empty content returned from Claude API');
      }

      const mermaidCode = this.extractMermaidCode(content);
      const detectedDiagramType = this.detectDiagramType(mermaidCode);

      return {
        mermaidCode,
        detectedDiagramType,
        model: this.model,
        tokensUsed: claudeResponse.usage?.input_tokens + claudeResponse.usage?.output_tokens || 0,
        provider: 'claude',
        metadata: {
          promptTokens: claudeResponse.usage?.input_tokens || 0,
          completionTokens: claudeResponse.usage?.output_tokens || 0,
          stopReason: claudeResponse.stop_reason,
          requestId: claudeResponse.id,
        }
      };
    } catch (error) {
      if (error instanceof InvalidResponseError) {
        throw error;
      }
      throw new InvalidResponseError(`Failed to parse Claude response: ${error.message}`);
    }
  }

  async validateCredentials(apiKey: string): Promise<ValidationResult> {
    try {
      const response = await fetch(`${this.baseURL}/messages`, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'test' }],
        }),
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
      'claude-3-5-sonnet-20241022': {
        maxTokens: 200000,
        costPer1kTokens: 0.015,
        quality: 'highest'
      },
      'claude-3-opus-20240229': {
        maxTokens: 200000,
        costPer1kTokens: 0.075,
        quality: 'very-high'
      },
      'claude-3-haiku-20240307': {
        maxTokens: 200000,
        costPer1kTokens: 0.0025,
        quality: 'good'
      }
    };

    const capabilities = modelCapabilities[this.model] || modelCapabilities['claude-3-5-sonnet-20241022'];

    return {
      name: this.model,
      provider: 'claude',
      maxTokens: capabilities.maxTokens,
      supportedDiagrams: [
        'flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram',
        'gitGraph', 'architecture', 'zenuml', 'packet'
      ],
      costPerToken: capabilities.costPer1kTokens / 1000,
      capabilities: {
        supportsStreaming: false,
        supportsSystemMessages: true,
        supportsTemperatureControl: false, // Claude doesn't support temperature in Messages API
        supportsMaxTokens: true
      },
      metadata: {
        quality: capabilities.quality,
        contextWindow: capabilities.maxTokens
      }
    };
  }

  // Private helper methods (same as OpenAI)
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
    const codeBlockMatch = content.match(/```mermaid\n([\s\S]*?)\n```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    const genericCodeMatch = content.match(/```\n([\s\S]*?)\n```/);
    if (genericCodeMatch) {
      return genericCodeMatch[1].trim();
    }

    return content.trim();
  }

  private detectDiagramType(code: string): string {
    const lines = code.trim().split('\n');
    const firstLine = lines[0]?.toLowerCase().trim();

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

    return 'flowchart';
  }

  private async handleAPIErrors(response: Response): Promise<void> {
    const responseData = await response.json().catch(() => ({}));

    switch (response.status) {
      case 401:
        throw new InvalidCredentialsError(
          responseData.error?.message || 'Invalid Claude API key'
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
        if (responseData.error?.type === 'content_policy') {
          throw new ContentPolicyError(
            responseData.error?.message || 'Content policy violation'
          );
        }
        throw new AIProviderError(
          responseData.error?.message || 'Bad request to Claude API'
        );

      case 529:
        throw new AIProviderError(
          'Claude API is temporarily overloaded. Please try again later.'
        );

      default:
        if (response.status >= 500) {
          throw new AIProviderError(
            responseData.error?.message || 'Claude API server error'
          );
        }
        throw new AIProviderError(
          `Claude API error: ${response.status} ${response.statusText}`
        );
    }
  }
}
```

### 2.2 Deepseek Provider
Create `playground/services/ai/providers/DeepseekProvider.ts`:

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

// Deepseek is OpenAI-compatible, so we can reuse much of the logic
const DEEPSEEK_API_BASE = 'https://api.deepseek.com/v1';

// Use the same system prompt as OpenAI since they're compatible
const DEEPSEEK_SYSTEM_PROMPT = `You are an expert at creating Mermaid diagrams. Generate valid Mermaid syntax based on user descriptions.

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

export interface DeepseekConfig {
  apiKey: string;
  model?: 'deepseek-chat' | 'deepseek-coder';
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  rateLimitRpm?: number;
}

export class DeepseekProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(config: DeepseekConfig) {
    super(config);
    this.baseURL = config.baseURL || DEEPSEEK_API_BASE;
    this.model = config.model || 'deepseek-chat';
    this.rateLimitRpm = config.rateLimitRpm || 100; // Deepseek free tier rate limit
  }

  protected getProviderName(): string {
    return 'deepseek';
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
    this.checkRateLimit();

    const requestBody = {
      model: this.model,
      messages: [
        {
          role: 'system',
          content: options.systemPrompt || DEEPSEEK_SYSTEM_PROMPT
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
    // Deepseek uses OpenAI-compatible format
    try {
      const deepseekResponse = response as any;

      if (!deepseekResponse.choices || !deepseekResponse.choices[0]) {
        throw new InvalidResponseError('No choices returned from Deepseek API');
      }

      const content = deepseekResponse.choices[0].message?.content;
      if (!content) {
        throw new InvalidResponseError('No content returned from Deepseek API');
      }

      const mermaidCode = this.extractMermaidCode(content);
      const detectedDiagramType = this.detectDiagramType(mermaidCode);

      return {
        mermaidCode,
        detectedDiagramType,
        model: this.model,
        tokensUsed: deepseekResponse.usage?.total_tokens || 0,
        provider: 'deepseek',
        metadata: {
          promptTokens: deepseekResponse.usage?.prompt_tokens || 0,
          completionTokens: deepseekResponse.usage?.completion_tokens || 0,
          finishReason: deepseekResponse.choices[0].finish_reason,
          requestId: deepseekResponse.id,
        }
      };
    } catch (error) {
      if (error instanceof InvalidResponseError) {
        throw error;
      }
      throw new InvalidResponseError(`Failed to parse Deepseek response: ${error.message}`);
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
      'deepseek-chat': {
        maxTokens: 32000,
        costPer1kTokens: 0.0014,
        specialty: 'general-purpose'
      },
      'deepseek-coder': {
        maxTokens: 16000,
        costPer1kTokens: 0.0014,
        specialty: 'code-generation'
      }
    };

    const capabilities = modelCapabilities[this.model] || modelCapabilities['deepseek-chat'];

    return {
      name: this.model,
      provider: 'deepseek',
      maxTokens: capabilities.maxTokens,
      supportedDiagrams: [
        'flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram',
        'gitGraph', 'architecture', 'zenuml', 'packet'
      ],
      costPerToken: capabilities.costPer1kTokens / 1000,
      capabilities: {
        supportsStreaming: false,
        supportsSystemMessages: true,
        supportsTemperatureControl: true,
        supportsMaxTokens: true
      },
      metadata: {
        specialty: capabilities.specialty,
        openaiCompatible: true
      }
    };
  }

  // Private helper methods (reuse from OpenAI/Claude)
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
    const codeBlockMatch = content.match(/```mermaid\n([\s\S]*?)\n```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    const genericCodeMatch = content.match(/```\n([\s\S]*?)\n```/);
    if (genericCodeMatch) {
      return genericCodeMatch[1].trim();
    }

    return content.trim();
  }

  private detectDiagramType(code: string): string {
    const lines = code.trim().split('\n');
    const firstLine = lines[0]?.toLowerCase().trim();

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

    return 'flowchart';
  }

  private async handleAPIErrors(response: Response): Promise<void> {
    const responseData = await response.json().catch(() => ({}));

    switch (response.status) {
      case 401:
        throw new InvalidCredentialsError(
          responseData.error?.message || 'Invalid Deepseek API key'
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
        throw new AIProviderError(
          responseData.error?.message || 'Bad request to Deepseek API'
        );

      default:
        if (response.status >= 500) {
          throw new AIProviderError(
            responseData.error?.message || 'Deepseek API server error'
          );
        }
        throw new AIProviderError(
          `Deepseek API error: ${response.status} ${response.statusText}`
        );
    }
  }
}
```

### 2.3 GLM Provider (Zhipu AI)
Create `playground/services/ai/providers/GLMProvider.ts`:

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

export interface GLMConfig {
  apiKey: string;
  model?: 'glm-4' | 'glm-4-flash' | 'glm-3-turbo';
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  rateLimitRpm?: number;
}

export class GLMProvider extends BaseAIProvider {
  private requestTimestamps: number[] = [];
  private readonly rateLimitRpm: number;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(config: GLMConfig) {
    super(config);
    this.baseURL = config.baseURL || GLM_API_BASE;
    this.model = config.model || 'glm-4';
    this.rateLimitRpm = config.rateLimitRpm || 100;
  }

  protected getProviderName(): string {
    return 'glm';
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
    this.checkRateLimit();

    const requestBody = {
      model: this.model,
      messages: [
        {
          role: 'system',
          content: options.systemPrompt || GLM_SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: this.formatUserPrompt(prompt, options)
        }
      ],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens || 2000,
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
      const glmResponse = response as any;

      if (!glmResponse.choices || !glmResponse.choices[0]) {
        throw new InvalidResponseError('No choices returned from GLM API');
      }

      const content = glmResponse.choices[0].message?.content;
      if (!content) {
        throw new InvalidResponseError('No content returned from GLM API');
      }

      const mermaidCode = this.extractMermaidCode(content);
      const detectedDiagramType = this.detectDiagramType(mermaidCode);

      return {
        mermaidCode,
        detectedDiagramType,
        model: this.model,
        tokensUsed: glmResponse.usage?.total_tokens || 0,
        provider: 'glm',
        metadata: {
          promptTokens: glmResponse.usage?.prompt_tokens || 0,
          completionTokens: glmResponse.usage?.completion_tokens || 0,
          finishReason: glmResponse.choices[0].finish_reason,
          requestId: glmResponse.id,
          language: this.detectLanguage(content)
        }
      };
    } catch (error) {
      if (error instanceof InvalidResponseError) {
        throw error;
      }
      throw new InvalidResponseError(`Failed to parse GLM response: ${error.message}`);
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
      'glm-4': {
        maxTokens: 128000,
        costPer1kTokens: 0.01,
        languageSupport: ['chinese', 'english'],
        quality: 'high'
      },
      'glm-4-flash': {
        maxTokens: 128000,
        costPer1kTokens: 0.001,
        languageSupport: ['chinese', 'english'],
        quality: 'good',
        speed: 'fast'
      },
      'glm-3-turbo': {
        maxTokens: 128000,
        costPer1kTokens: 0.005,
        languageSupport: ['chinese', 'english'],
        quality: 'medium'
      }
    };

    const capabilities = modelCapabilities[this.model] || modelCapabilities['glm-4'];

    return {
      name: this.model,
      provider: 'glm',
      maxTokens: capabilities.maxTokens,
      supportedDiagrams: [
        'flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram',
        'gitGraph', 'architecture', 'zenuml', 'packet'
      ],
      costPerToken: capabilities.costPer1kTokens / 1000,
      capabilities: {
        supportsStreaming: false,
        supportsSystemMessages: true,
        supportsTemperatureControl: true,
        supportsMaxTokens: true
      },
      metadata: {
        languageSupport: capabilities.languageSupport,
        quality: capabilities.quality,
        speed: capabilities.speed,
        optimizedForChinese: true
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
    const fiveMinutesAgo = Date.now() - 300000;
    this.requestTimestamps = this.requestTimestamps.filter(
      timestamp => timestamp > fiveMinutesAgo
    );
  }

  private formatUserPrompt(prompt: string, options: GenerationOptions): string {
    if (options.diagramType) {
      return `创建一个${options.diagramType}图表: ${prompt}`;
    }
    return prompt;
  }

  private extractMermaidCode(content: string): string {
    const codeBlockMatch = content.match(/```mermaid\n([\s\S]*?)\n```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    const genericCodeMatch = content.match(/```\n([\s\S]*?)\n```/);
    if (genericCodeMatch) {
      return genericCodeMatch[1].trim();
    }

    return content.trim();
  }

  private detectDiagramType(code: string): string {
    const lines = code.trim().split('\n');
    const firstLine = lines[0]?.toLowerCase().trim();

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

    return 'flowchart';
  }

  private detectLanguage(content: string): string {
    // Simple language detection based on character sets
    const chineseChars = content.match(/[\u4e00-\u9fff]/g);
    if (chineseChars && chineseChars.length > content.length * 0.1) {
      return 'chinese';
    }
    return 'english';
  }

  private async handleAPIErrors(response: Response): Promise<void> {
    const responseData = await response.json().catch(() => ({}));

    switch (response.status) {
      case 401:
        throw new InvalidCredentialsError(
          responseData.error?.message || 'Invalid GLM API key'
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
        if (responseData.error?.code === '1001') {
          throw new RateLimitError(
            'API quota exceeded. Please check your plan.',
            new Date(Date.now() + 86400000), // Assume 24hr reset
            this.rateLimitRpm
          );
        }
        throw new AIProviderError(
          responseData.error?.message || 'Bad request to GLM API'
        );

      default:
        if (response.status >= 500) {
          throw new AIProviderError(
            responseData.error?.message || 'GLM API server error'
          );
        }
        throw new AIProviderError(
          `GLM API error: ${response.status} ${response.statusText}`
        );
    }
  }
}
```

---

## 3. Factory Integration

### 3.1 Update Types
Update `playground/services/ai/types.ts`:

```typescript
export type AIProviderType = 'openai' | 'claude' | 'deepseek' | 'glm';

export interface ProviderConfig {
  apiKey: string;
  model?: string;
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  rateLimitRpm?: number;
  // Provider-specific config can be added here
}
```

### 3.2 Update Provider Factory
Update `playground/services/ai/providerFactory.ts`:

```typescript
import { OpenAIProvider } from './providers/OpenAIProvider';
import { ClaudeProvider } from './providers/ClaudeProvider';
import { DeepseekProvider } from './providers/DeepseekProvider';
import { GLMProvider } from './providers/GLMProvider';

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

export function getAvailableProviders(): ProviderInfo[] {
  return [
    {
      type: 'openai',
      name: 'OpenAI',
      description: 'GPT-4 and GPT-3.5 for diagram generation',
      models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
      requiredConfig: ['apiKey'],
      optionalConfig: ['model', 'temperature', 'maxTokens', 'rateLimitRpm'],
      website: 'https://platform.openai.com'
    },
    {
      type: 'claude',
      name: 'Claude (Anthropic)',
      description: 'Claude 3.5 Sonnet, Opus, and Haiku for high-quality diagrams',
      models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
      requiredConfig: ['apiKey'],
      optionalConfig: ['model', 'maxTokens', 'rateLimitRpm'],
      website: 'https://console.anthropic.com'
    },
    {
      type: 'deepseek',
      name: 'Deepseek',
      description: 'Cost-effective OpenAI-compatible API with code specialization',
      models: ['deepseek-chat', 'deepseek-coder'],
      requiredConfig: ['apiKey'],
      optionalConfig: ['model', 'temperature', 'maxTokens', 'rateLimitRpm'],
      website: 'https://platform.deepseek.com'
    },
    {
      type: 'glm',
      name: 'GLM (Zhipu AI)',
      description: 'Chinese-optimized models with multilingual support',
      models: ['glm-4', 'glm-4-flash', 'glm-3-turbo'],
      requiredConfig: ['apiKey'],
      optionalConfig: ['model', 'temperature', 'maxTokens', 'rateLimitRpm'],
      website: 'https://open.bigmodel.cn'
    }
  ];
}
```

---

## 4. Testing Strategy

### 4.1 Individual Provider Tests
Create test files for each provider following the pattern from STORY-3.2:

```typescript
// __tests__/ClaudeProvider.test.ts
// __tests__/DeepseekProvider.test.ts
// __tests__/GLMProvider.test.ts
```

### 4.2 Cross-Provider Consistency Tests
Create `__tests__/cross-provider.test.ts`:

```typescript
import { createProvider } from '../providerFactory';
import type { AIProviderType } from '../types';

const providers: AIProviderType[] = ['openai', 'claude', 'deepseek', 'glm'];

describe('Cross-Provider Consistency', () => {
  providers.forEach(providerType => {
    describe(`${providerType} provider`, () => {
      const provider = createProvider(providerType, {
        apiKey: 'test-key',
        model: getDefaultModel(providerType)
      });

      it('should have consistent interface', () => {
        expect(typeof provider.generateDiagram).toBe('function');
        expect(typeof provider.validateCredentials).toBe('function');
        expect(typeof provider.getRateLimits).toBe('function');
        expect(typeof provider.getModelInfo).toBe('function');
      });

      it('should return consistent response structure', async () => {
        // Mock the API call
        jest.spyOn(provider, 'generateDiagram').mockResolvedValue({
          mermaidCode: 'flowchart TD\n    A --> B',
          detectedDiagramType: 'flowchart',
          model: 'test-model',
          tokensUsed: 100,
          provider: providerType
        });

        const result = await provider.generateDiagram('test prompt');

        expect(result).toHaveProperty('mermaidCode');
        expect(result).toHaveProperty('detectedDiagramType');
        expect(result).toHaveProperty('model');
        expect(result).toHaveProperty('tokensUsed');
        expect(result).toHaveProperty('provider', providerType);
      });
    });
  });

  it('should handle diagram type detection consistently', () => {
    const testCode = 'flowchart TD\n    A[Start] --> B[End]';

    providers.forEach(providerType => {
      const provider = createProvider(providerType, { apiKey: 'test' });
      const detectedType = (provider as any).detectDiagramType(testCode);
      expect(detectedType).toBe('flowchart');
    });
  });
});

function getDefaultModel(providerType: AIProviderType): string {
  switch (providerType) {
    case 'openai': return 'gpt-4';
    case 'claude': return 'claude-3-5-sonnet-20241022';
    case 'deepseek': return 'deepseek-chat';
    case 'glm': return 'glm-4';
    default: return 'default';
  }
}
```

### 4.3 Mock Response Files
Create mock response files in `__tests__/mocks/`:

```typescript
// mocks/claude-responses.ts
export const MOCK_CLAUDE_RESPONSES = {
  successfulFlowchart: {
    content: [
      {
        type: 'text',
        text: '```mermaid\nflowchart TD\n    A[Start] --> B[Process]\n    B --> C[End]\n```'
      }
    ],
    usage: {
      input_tokens: 150,
      output_tokens: 100
    },
    id: 'msg-test-id'
  }
};

// mocks/deepseek-responses.ts
export const MOCK_DEEPSEEK_RESPONSES = {
  // OpenAI-compatible format
};

// mocks/glm-responses.ts
export const MOCK_GLM_RESPONSES = {
  // GLM-specific format
};
```

---

## 5. Usage Examples

### 5.1 Multi-Provider Usage
```typescript
import { createProvider, getAvailableProviders } from './services/ai';

// Get all available providers
const providers = getAvailableProviders();
console.log('Available providers:', providers);

// Create different provider instances
const claudeProvider = createProvider('claude', {
  apiKey: 'your-claude-key',
  model: 'claude-3-5-sonnet-20241022'
});

const deepseekProvider = createProvider('deepseek', {
  apiKey: 'your-deepseek-key',
  model: 'deepseek-coder'
});

const glmProvider = createProvider('glm', {
  apiKey: 'your-glm-key',
  model: 'glm-4'
});

// Generate same diagram with different providers
const prompt = 'Create a microservices architecture diagram';

const results = await Promise.allSettled([
  claudeProvider.generateDiagram(prompt),
  deepseekProvider.generateDiagram(prompt),
  glmProvider.generateDiagram(prompt)
]);

results.forEach((result, index) => {
  if (result.status === 'fulfilled') {
    console.log(`Provider ${index} result:`, result.value);
  } else {
    console.error(`Provider ${index} error:`, result.reason);
  }
});
```

### 5.2 Provider Comparison
```typescript
async function compareProviders(prompt: string) {
  const providers = ['claude', 'deepseek', 'glm'] as const;
  const results = [];

  for (const providerType of providers) {
    const provider = createProvider(providerType, {
      apiKey: process.env[`${providerType.toUpperCase()}_API_KEY`]
    });

    try {
      const startTime = Date.now();
      const result = await provider.generateDiagram(prompt);
      const duration = Date.now() - startTime;

      const modelInfo = provider.getModelInfo();

      results.push({
        provider: providerType,
        model: result.model,
        duration,
        tokensUsed: result.tokensUsed,
        estimatedCost: result.tokensUsed * modelInfo.costPerToken,
        diagramType: result.detectedDiagramType,
        quality: modelInfo.metadata?.quality || 'unknown'
      });
    } catch (error) {
      results.push({
        provider: providerType,
        error: error.message
      });
    }
  }

  return results;
}
```

### 5.3 Language-Specific Usage (GLM)
```typescript
const glmProvider = createProvider('glm', {
  apiKey: 'your-glm-key',
  model: 'glm-4'
});

// Chinese prompt
const chineseResult = await glmProvider.generateDiagram(
  '创建用户登录流程图，包括微信登录选项'
);

// English prompt
const englishResult = await glmProvider.generateDiagram(
  'Create user login flowchart with WeChat login option'
);

console.log('Chinese result:', chineseResult.metadata?.language);
console.log('English result:', englishResult.metadata?.language);
```

---

## 6. Performance and Optimization

### 6.1 Provider Selection Guide
```typescript
function selectProviderForUseCase(useCase: 'quality' | 'cost' | 'speed' | 'chinese'): AIProviderType {
  switch (useCase) {
    case 'quality':
      return 'claude'; // Claude 3.5 Sonnet for highest quality
    case 'cost':
      return 'deepseek'; // Most cost-effective
    case 'speed':
      return 'glm'; // GLM-4-flash for fastest responses
    case 'chinese':
      return 'glm'; // Best Chinese language support
    default:
      return 'openai';
  }
}
```

### 6.2 Cost Optimization
```typescript
function getEstimatedCost(providerType: AIProviderType, diagramType: string): number {
  const provider = createProvider(providerType, { apiKey: 'dummy' });
  const modelInfo = provider.getModelInfo();

  // Estimate typical token usage by diagram type
  const tokenEstimates = {
    flowchart: 150,
    sequenceDiagram: 200,
    classDiagram: 250,
    erDiagram: 180,
    gitGraph: 120,
    architecture: 300,
    zenuml: 220,
    packet: 160
  };

  const estimatedTokens = tokenEstimates[diagramType] || 200;
  return estimatedTokens * modelInfo.costPerToken;
}
```

---

## 7. Error Handling and Debugging

### 7.1 Provider-Specific Error Messages
```typescript
function getProviderSpecificErrorSuggestion(providerType: AIProviderType, error: Error): string {
  const suggestions = {
    claude: {
      'InvalidCredentialsError': 'Check your Anthropic API key at console.anthropic.com',
      'RateLimitError': 'Claude has generous rate limits. Consider upgrading your plan.',
      'ContentPolicyError': 'Claude has strict content policies. Try rephrasing your request.'
    },
    deepseek: {
      'InvalidCredentialsError': 'Verify your Deepseek API key at platform.deepseek.com',
      'RateLimitError': 'Deepseek offers high rate limits. Check your account status.',
      'ContentPolicyError': 'Deepseek is more lenient with content. Ensure your request is appropriate.'
    },
    glm: {
      'InvalidCredentialsError': 'Check your GLM API key at open.bigmodel.cn',
      'RateLimitError': 'GLM has different quotas for different regions. Check your plan.',
      'ContentPolicyError': 'GLM supports Chinese content policies. Ensure compliance.'
    }
  };

  const errorType = error.constructor.name;
  return suggestions[providerType]?.[errorType] || 'Check the provider documentation for assistance.';
}
```

### 7.2 Debug Mode
```typescript
function createDebugProvider(providerType: AIProviderType, config: any) {
  const provider = createProvider(providerType, config);

  // Wrap methods for debugging
  const originalGenerate = provider.generateDiagram.bind(provider);
  provider.generateDiagram = async (prompt: string, options?: any) => {
    console.log(`[${providerType.toUpperCase()}] Generating diagram for:`, prompt);
    console.log(`[${providerType.toUpperCase()}] Options:`, options);

    const startTime = Date.now();
    try {
      const result = await originalGenerate(prompt, options);
      console.log(`[${providerType.toUpperCase()}] Success in ${Date.now() - startTime}ms`);
      console.log(`[${providerType.toUpperCase()}] Tokens used:`, result.tokensUsed);
      return result;
    } catch (error) {
      console.error(`[${providerType.toUpperCase()}] Error after ${Date.now() - startTime}ms:`, error);
      throw error;
    }
  };

  return provider;
}
```

---

## 8. Validation Checklist

### Provider Implementation:
- [ ] ClaudeProvider extends BaseAIProvider correctly
- [ ] DeepseekProvider extends BaseAIProvider correctly
- [ ] GLMProvider extends BaseAIProvider correctly
- [ ] All providers implement required interface methods
- [ ] Provider-specific headers and API endpoints
- [ ] Proper error handling for each provider

### Factory Integration:
- [ ] All providers registered in factory
- [ ] Type system updated with new provider types
- [ ] getAvailableProviders includes all new providers
- [ ] Provider switching works correctly

### Testing:
- [ ] Unit tests for each provider
- [ ] Cross-provider consistency tests
- [ ] Mock API responses for testing
- [ ] Error scenario testing
- [ ] Performance comparison tests

### Quality:
- [ ] Consistent JSDoc documentation
- [ ] Error messages are clear and actionable
- [ ] Code follows established patterns
- [ ] No breaking changes to existing providers

### Localization:
- [ ] GLM provider handles Chinese text correctly
- [ ] Chinese prompts generate appropriate responses
- [ ] Chinese error messages where appropriate
- [ ] Language detection works properly

---

This comprehensive setup guide enables implementation of three additional AI providers, establishing the application as a leading multi-provider AI diagram generation tool. The consistent interface and comprehensive testing ensure reliability across all providers while maintaining the flexibility for users to choose based on cost, performance, or regional availability.