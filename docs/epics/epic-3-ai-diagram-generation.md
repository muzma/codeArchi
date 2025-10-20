# Epic 3: AI Diagram Generation

<!-- Powered by BMAD™ Core -->

**Epic ID**: EPIC-3
**Status**: Planned
**Priority**: High
**Estimated Effort**: 5 Stories, 4 Weeks
**Dependencies**: Epic 2 (Insert Menu UI)
**Target Release**: v2.0.0 Phase 3

---

## Epic Goal

Enable users to generate Mermaid diagrams from natural language prompts using configurable LLM providers (OpenAI, Claude, Deepseek, GLM), providing a seamless AI-powered diagramming experience in the playground.

---

## Business Value

- **Innovation**: First open-source Mermaid-to-Excalidraw tool with AI generation
- **User Experience**: Dramatically reduces time to create diagrams from hours to seconds
- **Accessibility**: Makes diagramming accessible to users unfamiliar with Mermaid syntax
- **Market Differentiation**: Competes with commercial tools (Eraser.io, Whimsical) while remaining open-source
- **Flexibility**: Multi-provider support prevents vendor lock-in and enables cost optimization

---

## Integration Requirements

- Client-side AI API integration with user-provided API keys
- Pluggable provider architecture supporting multiple LLMs
- Secure credential storage in browser localStorage
- Error handling for rate limits, timeouts, invalid responses
- Integration with Insert menu (AI Diagram submenu)

---

## Technical Approach

### Provider Abstraction Architecture

```
playground/services/ai/
├── IAIProvider.ts              # Interface definition
├── BaseAIProvider.ts           # Abstract base class
├── providers/
│   ├── OpenAIProvider.ts       # GPT-4, GPT-3.5
│   ├── ClaudeProvider.ts       # Claude 3.5 Sonnet
│   ├── DeepseekProvider.ts     # Deepseek API
│   └── GLMProvider.ts          # GLM (Zhipu AI)
├── ProviderFactory.ts          # Provider instantiation
└── errors/
    ├── AIProviderError.ts
    ├── RateLimitError.ts
    ├── InvalidCredentialsError.ts
    └── TimeoutError.ts
```

### Provider Interface

```typescript
interface IAIProvider {
  // Generate Mermaid diagram from natural language prompt
  generateDiagram(
    prompt: string,
    options?: {
      diagramType?: 'flowchart' | 'sequence' | 'architecture' | 'erd' | 'auto';
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<{
    mermaidCode: string;
    explanation?: string;
    tokensUsed?: number;
  }>;

  // Validate API credentials
  validateCredentials(): Promise<boolean>;

  // Get rate limit info
  getRateLimits(): {
    requestsPerMinute: number;
    tokensPerRequest: number;
  };

  // Provider metadata
  getProviderInfo(): {
    name: string;
    models: string[];
    pricingUrl: string;
  };
}
```

### Prompt Engineering Strategy

**System Prompt Template**:
```
You are an expert at creating Mermaid diagram syntax. Generate valid Mermaid code based on the user's description.

Rules:
1. Output ONLY valid Mermaid syntax, no explanations in the code
2. Use the {diagramType} diagram syntax (or auto-detect if not specified)
3. Include clear, descriptive labels
4. Keep diagrams concise but comprehensive
5. Add comments (starting with %%) to explain complex logic

Respond with:
- mermaidCode: The complete Mermaid diagram code
- explanation: Brief explanation of the diagram structure (optional)
```

---

## User Stories

### Story 3.1: AI Provider Abstraction Layer

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `IAIProvider` interface in `playground/services/ai/IAIProvider.ts` with methods:
   - `generateDiagram(prompt, options): Promise<{mermaidCode, explanation}>`
   - `validateCredentials(): Promise<boolean>`
   - `getRateLimits(): {requestsPerMinute, tokensPerRequest}`
   - `getProviderInfo(): {name, models, pricingUrl}`
2. Implement `BaseAIProvider` abstract class with common logic:
   - Error handling and retry logic (3 retries with exponential backoff)
   - Timeout management (30s default)
   - Request/response logging for debugging
3. Define error types: `AIProviderError`, `RateLimitError`, `InvalidCredentialsError`, `TimeoutError`
4. Provider factory function creates provider instance based on user selection
5. Unit tests with mocked API responses cover happy path and error scenarios

**Integration Verification**:
- IV1: Provider interface does not introduce dependencies to core library (playground-only code)
- IV2: Error types integrate with existing playground error handling
- IV3: TypeScript types prevent runtime type errors

**Code Example**:
```typescript
abstract class BaseAIProvider implements IAIProvider {
  protected apiKey: string;
  protected timeout: number = 30000;

  async generateDiagram(prompt: string, options?: AIOptions) {
    try {
      const response = await this.makeRequest(prompt, options);
      return this.parseResponse(response);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected abstract makeRequest(prompt: string, options?: AIOptions): Promise<any>;
  protected abstract parseResponse(response: any): AIResponse;
}
```

---

### Story 3.2: OpenAI Provider Implementation

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Implement `OpenAIProvider.ts` extending `BaseAIProvider`
2. Support GPT-4 and GPT-3.5-turbo models (user-configurable in settings)
3. Construct effective system prompt for Mermaid generation
4. Parse OpenAI response, extract Mermaid code block from markdown
5. Handle malformed responses (missing code blocks, invalid syntax)
6. Implement client-side rate limiting (10 requests/minute by default)
7. Handle OpenAI-specific errors:
   - Quota exceeded (402 status)
   - Invalid API key (401 status)
   - Content policy violations (400 status with specific error code)
8. Unit and integration tests with mocked OpenAI API

**Integration Verification**:
- IV1: API key stored securely in localStorage with clear warning about plaintext storage
- IV2: Network errors display user-friendly messages with retry options
- IV3: Generated Mermaid code is validated using `mermaid.parse()` before insertion

**API Integration**:
```typescript
class OpenAIProvider extends BaseAIProvider {
  private model: 'gpt-4' | 'gpt-3.5-turbo' = 'gpt-4';

  async makeRequest(prompt: string, options?: AIOptions) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: MERMAID_SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    return response.json();
  }
}
```

---

### Story 3.3: Additional AI Provider Implementations (Claude, Deepseek, GLM)

**Priority**: High
**Effort**: 8 points
**Acceptance Criteria**:
1. Implement `ClaudeProvider.ts` for Anthropic Claude API:
   - Support Claude 3.5 Sonnet model
   - Handle Claude's message format and streaming responses
2. Implement `DeepseekProvider.ts` for Deepseek API:
   - Support Deepseek-V2 and Deepseek-Coder models
   - Handle Deepseek-specific rate limits
3. Implement `GLMProvider.ts` for GLM (Zhipu AI):
   - Support GLM-4 model
   - Handle Chinese language prompts if applicable
4. Each provider follows `IAIProvider` interface consistently
5. Provider-specific configuration:
   - Model selection (dropdown in settings)
   - Temperature (0.0-1.0 slider)
   - Max tokens (input field with validation)
6. Error handling tailored to each provider's API error formats
7. Unit tests for each provider with mocked responses

**Integration Verification**:
- IV1: Switching providers does not require page reload
- IV2: Each provider's credentials stored separately in localStorage (namespaced keys)
- IV3: Provider selection UI clearly indicates which provider is active (badge or color)

**Provider Comparison Table**:
| Provider | Models | Rate Limits | Pricing |
|----------|--------|-------------|---------|
| OpenAI | GPT-4, GPT-3.5 | 10k TPM | $0.01-0.06/1k tokens |
| Claude | Claude 3.5 Sonnet | 50k TPM | $0.003-0.015/1k tokens |
| Deepseek | Deepseek-V2 | Custom | $0.001/1k tokens |
| GLM | GLM-4 | Custom | ¥0.01/1k tokens |

---

### Story 3.4: AI Diagram Dialog and User Experience

**Priority**: Critical
**Effort**: 5 points
**Acceptance Criteria**:
1. Create `AIDialogForm.tsx` modal component with:
   - **Prompt Input**: Multi-line text area with placeholder examples
   - **Diagram Type Selector**: Dropdown (Auto-detect, Flowchart, Sequence, Architecture, ERD, GitGraph)
   - **AI Provider Selector**: Dropdown (OpenAI, Claude, Deepseek, GLM)
   - **API Key Input**: Masked password field with show/hide toggle
   - **Save for Session**: Checkbox to persist API key
   - **Generate Button**: Primary action with loading state
2. Display loading indicator during AI request:
   - Animated spinner
   - Estimated time remaining (based on average response time)
   - Cancel button to abort request
3. Show generated Mermaid code in preview pane:
   - Syntax-highlighted code editor
   - Live preview of rendered diagram
   - Edit before inserting capability
4. Display AI explanation/reasoning if provided (collapsible section)
5. Error states with actionable messages:
   - "Invalid API key - check settings" → Link to settings
   - "Rate limit exceeded - try again in X seconds" → Countdown timer
   - "Generated code is invalid - try rephrasing prompt" → Show syntax errors
6. Success state with options:
   - "Insert to Canvas" button
   - "Copy to Clipboard" button
   - "Regenerate" button (keeps same prompt, tries again)

**Integration Verification**:
- IV1: Dialog does not block playground interactions (can be minimized/moved)
- IV2: API key input follows security best practices (autocomplete="off", paste allowed)
- IV3: Generated diagram previews using same rendering pipeline as manual code entry

**UX Flow**:
```
1. User clicks "AI Diagram" in Insert menu
2. Dialog opens with focus on prompt input
3. User types prompt (e.g., "User authentication flow with OAuth")
4. User selects diagram type (Sequence) and provider (OpenAI)
5. User enters API key (or uses saved key)
6. User clicks "Generate"
7. Loading state shows progress
8. AI returns Mermaid code
9. Preview pane shows rendered diagram
10. User reviews, optionally edits, then clicks "Insert to Canvas"
```

---

### Story 3.5: AI Settings and Credential Management

**Priority**: High
**Effort**: 3 points
**Acceptance Criteria**:
1. Create AI Settings panel accessible from:
   - Insert menu → AI Diagram → ⚙️ Settings icon
   - Playground settings → AI Configuration tab
2. For each provider, display:
   - **API Key Input**: Masked field with show/hide toggle, "Test Connection" button
   - **Model Selection**: Dropdown with available models
   - **Temperature**: Slider (0.0-1.0) with tooltip explaining effect
   - **Max Tokens**: Number input (500-4000)
   - **Usage Stats**: Requests made this session, tokens consumed (if available from API)
3. Settings stored in localStorage with structure:
   ```json
   {
     "mermaid-to-excalidraw:ai": {
       "openai": {
         "apiKey": "sk-...",
         "model": "gpt-4",
         "temperature": 0.7,
         "maxTokens": 2000
       },
       "claude": { ... }
     }
   }
   ```
4. **Security Warning**: Prominent notice that API keys are stored in plaintext in browser
5. Option to clear all AI credentials (with confirmation dialog)
6. Help links to each provider's API documentation:
   - OpenAI: https://platform.openai.com/docs/api-reference
   - Claude: https://docs.anthropic.com/claude/reference/getting-started
   - Deepseek: (provider docs)
   - GLM: https://open.bigmodel.cn/dev/api
7. Export/import settings (JSON file download/upload for users managing multiple workspaces)

**Integration Verification**:
- IV1: Settings changes take effect immediately without page reload
- IV2: "Test Connection" validates credentials before user attempts diagram generation
- IV3: Settings panel accessible via keyboard navigation (Tab, Enter, Escape)

**Security Considerations**:
- Display warning: "⚠️ API keys are stored in browser localStorage in plaintext. Never use production keys."
- Option to use environment variables (for self-hosted deployments)
- Future: Backend proxy service to avoid storing keys client-side

---

## Success Metrics

- **Generation Success Rate**: 90%+ of prompts generate valid Mermaid syntax
- **Response Time**: Median response time < 5 seconds across all providers
- **User Satisfaction**: 80%+ of generated diagrams used without major edits
- **Error Handling**: 100% of API errors result in actionable user messages
- **Security**: 0 credential leaks, clear warnings about storage

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| AI generates invalid Mermaid syntax | High | Validate with `mermaid.parse()` before insertion, improve system prompts |
| API rate limits exceed user expectations | Medium | Clear messaging, client-side rate limiting, queue system |
| API keys stored insecurely in localStorage | High | Security warnings, future backend proxy, environment variable support |
| Provider API changes break integration | Medium | Abstract interface, version-specific adapters, comprehensive tests |
| Cost concerns with expensive models (GPT-4) | Medium | Default to cheaper models, display cost estimates, support multiple providers |
| CORS issues with AI API calls | High | Document CORS workarounds, provide backend proxy for self-hosted deployments |

---

## Dependencies

**Upstream**:
- Epic 2 (Insert Menu UI) - Provides UI framework for AI dialog

**Downstream**:
- None

**External**:
- OpenAI API (requires API key)
- Anthropic Claude API (requires API key)
- Deepseek API (requires API key)
- GLM API (requires API key)
- Mermaid.js for syntax validation

---

## Prompt Engineering Examples

### Example 1: Architecture Diagram
**Prompt**: "Microservices architecture with API gateway, user service, order service, and PostgreSQL database"

**Generated Mermaid**:
```mermaid
architecture-beta
    group api(cloud)[API Gateway]
    group services(cloud)[Services]
    group data(cloud)[Data Layer]

    service gateway(server)[API Gateway] in api
    service user(server)[User Service] in services
    service order(server)[Order Service] in services
    service db(database)[PostgreSQL] in data

    gateway:R --> L:user
    gateway:R --> L:order
    user:B --> T:db
    order:B --> T:db
```

### Example 2: Sequence Diagram
**Prompt**: "User login with JWT authentication flow"

**Generated Mermaid**:
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthService
    participant Database

    User->>Frontend: Enter credentials
    Frontend->>AuthService: POST /login
    AuthService->>Database: Validate credentials
    Database-->>AuthService: User found
    AuthService->>AuthService: Generate JWT token
    AuthService-->>Frontend: Return JWT + user data
    Frontend->>Frontend: Store JWT in localStorage
    Frontend-->>User: Redirect to dashboard
```

---

## Acceptance Criteria for Epic Completion

- ✅ All 4 AI providers implemented and tested (OpenAI, Claude, Deepseek, GLM)
- ✅ Provider abstraction layer enables easy addition of new providers
- ✅ AI dialog integrated with Insert menu
- ✅ Settings panel allows credential and model management
- ✅ 90%+ of test prompts generate valid Mermaid syntax
- ✅ Error handling covers all failure scenarios
- ✅ Security warnings displayed prominently
- ✅ Documentation includes prompt engineering tips

---

**Epic Owner**: AI/ML Team + Frontend Team
**Stakeholders**: Product Manager, Security Team, UX Designer
