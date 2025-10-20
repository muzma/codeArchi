# STORY-4.3: Curated Template Content (70+ Templates) - Detailed Story Card

**Epic**: Epic 4 - Template Catalog & Icon Library
**Story ID**: STORY-4.3
**Priority**: High
**Effort**: 8 points
**Status**: Ready for Development
**Assignee**: TBD
**Sprint**: Sprint 4
**Type**: Brownfield Enhancement

---

## User Story

**As a** user seeking inspiration,
**I want** 70+ high-quality, production-ready diagram templates,
**so that** I can quickly create professional diagrams without starting from scratch.

---

## Business Value

- **User Value**: Templates save hours of diagram creation time
- **Quality Signal**: Curated templates demonstrate tool capability
- **Learning Resource**: Templates teach Mermaid syntax by example
- **Competitive Advantage**: Most tools lack extensive template libraries

---

## Story Context

### Existing System Integration:

- **Integrates with**: STORY-4.1 template data structure and STORY-4.2 template catalog UI
- **Technology**: Mermaid.js syntax, JSON template format, SVG preview generation
- **Follows pattern**: Template schema from STORY-4.1, catalog display from STORY-4.2
- **Touch points**:
  - STORY-4.1 JSON schema and file structure
  - STORY-4.2 catalog UI for template browsing and display
  - Existing Mermaid rendering system for preview generation
  - Template loading and validation system from STORY-4.1

### Current System Context:

- Template schema and structure established in STORY-4.1
- Template catalog UI from STORY-4.2 ready to display content
- Mermaid rendering system available for preview generation
- Template validation system ensures quality and consistency
- File organization ready for category-based template storage

---

## Acceptance Criteria

### AC1: Architecture Templates (30+ templates)
- [ ] **Microservices Patterns** (8 templates):
  - Basic microservices with API gateway
  - Event-driven architecture with message bus
  - CQRS pattern with separate read/write services
  - Saga pattern for distributed transactions
  - Circuit breaker pattern
  - Service mesh architecture (Istio-style)
  - Sidecar pattern
  - API gateway with BFF (Backend for Frontend)

- [ ] **Cloud Infrastructure** (10 templates):
  - **AWS**: 3-tier web app (ALB + EC2 + RDS)
  - **AWS**: Serverless architecture (API Gateway + Lambda + DynamoDB)
  - **AWS**: S3-based static website with CloudFront
  - **Azure**: App Service with Azure SQL
  - **Azure**: Event-driven with Event Grid
  - **GCP**: Compute Engine with Cloud SQL
  - **GCP**: Cloud Run with Cloud Functions
  - Multi-cloud architecture (AWS + GCP)
  - Hybrid cloud (on-premise + cloud)
  - Edge computing architecture

- [ ] **DevOps & CI/CD** (6 templates):
  - Basic CI/CD pipeline (source → build → test → deploy)
  - GitOps workflow with ArgoCD
  - Multi-stage deployment (dev → staging → prod)
  - Blue-green deployment
  - Canary deployment
  - Infrastructure as Code workflow (Terraform)

- [ ] **Network & Security** (6 templates):
  - VPC architecture with public/private subnets
  - Zero-trust architecture
  - DMZ network topology
  - Firewall rules diagram
  - Load balancer setup
  - Content delivery network (CDN) architecture

- [ ] Each architecture template includes:
  - Clear service labels
  - Connection types (HTTP, gRPC, message queue, database)
  - Grouping (e.g., VPC, availability zones)
  - Comments explaining key design decisions

### AC2: Data Model Templates (10+ templates)
- [ ] **E-commerce ERD** (2 templates):
  - Basic: Users, Products, Orders, Payments
  - Advanced: + Reviews, Wishlists, Inventory, Shipping

- [ ] **Social Media ERD** (2 templates):
  - Basic: Users, Posts, Comments, Likes
  - Advanced: + Followers, Notifications, Messages, Hashtags

- [ ] **SaaS Application ERD** (2 templates):
  - Multi-tenant: Organizations, Users, Subscriptions, Billing
  - Advanced: + Roles, Permissions, Audit Logs, API Keys

- [ ] **Blog/CMS ERD** (1 template):
  - Posts, Authors, Categories, Tags, Media

- [ ] **Authentication System ERD** (1 template):
  - Users, Sessions, Tokens, OAuth Providers, MFA

- [ ] **CRM System ERD** (1 template):
  - Contacts, Companies, Deals, Tasks, Activities

- [ ] **Inventory Management ERD** (1 template):
  - Products, Warehouses, Stock, Suppliers, Orders

- [ ] Each ERD template includes:
  - Proper cardinality (1:1, 1:N, M:N)
  - Primary keys (PK) and foreign keys (FK) marked
  - Attribute data types (where applicable)
  - Meaningful relationship labels

### AC3: Sequence Diagram Templates (10+ templates)
- [ ] **Authentication Flows** (3 templates):
  - OAuth 2.0 authorization code flow
  - JWT token authentication
  - SAML SSO flow

- [ ] **Payment Processing** (2 templates):
  - Credit card payment with 3D Secure
  - Refund process

- [ ] **Order Fulfillment** (1 template):
  - E-commerce order → payment → shipping → delivery

- [ ] **API Patterns** (4 templates):
  - REST API request/response with caching
  - GraphQL query execution
  - Webhook callback pattern
  - Long polling vs WebSocket

- [ ] Each sequence template includes:
  - Activation bars (showing active processing)
  - Sync vs async messages (solid vs dashed arrows)
  - Alt/opt/loop constructs where applicable
  - Error handling paths

### AC4: Flowchart Templates (10+ templates)
- [ ] **Decision Trees** (3 templates):
  - Customer support escalation
  - Bug triage workflow
  - Loan approval process

- [ ] **Business Processes** (3 templates):
  - Employee onboarding
  - Invoice approval workflow
  - Customer feedback handling

- [ ] **Algorithms** (2 templates):
  - Binary search algorithm
  - Merge sort visualization

- [ ] **Error Handling** (2 templates):
  - HTTP error handling (4xx, 5xx)
  - Retry logic with exponential backoff

- [ ] Each flowchart template includes:
  - Clear decision points with yes/no branches
  - Process flow with start/end points
  - Subprocesses where appropriate
  - Consistent styling and shapes

### AC5: GitGraph Templates (5+ templates)
- [ ] **Development Workflows** (3 templates):
  - GitFlow (main, develop, feature, release, hotfix branches)
  - GitHub Flow (main + feature branches)
  - Trunk-based development (main + short-lived branches)

- [ ] **Release Processes** (2 templates):
  - Semantic versioning release cycle
  - Continuous deployment pipeline

- [ ] Each GitGraph template includes:
  - Proper branch naming conventions
  - Merge vs commit behaviors
  - Tagging for releases
  - Clear commit messages

### AC6: Template Quality Standards
- [ ] **Visual Quality**:
  - Consistent styling and colors
  - Clear, readable labels
  - Appropriate spacing and layout
  - Professional appearance

- [ ] **Technical Accuracy**:
  - Valid Mermaid syntax
  - Accurate representation of concepts
  - Best practices followed
  - No syntax errors or warnings

- [ ] **Educational Value**:
  - Clear comments explaining design decisions
  - Meaningful variable and service names
  - Demonstrates Mermaid features
  - Learning objectives achieved

- [ ] **Customization Support**:
  - Template variables for easy modification
  - Clear customization instructions
  - Logical component separation
  - Extensible structure

### AC7: Template Metadata and Documentation
- [ ] Each template includes comprehensive metadata:
  - Descriptive title (50-60 chars max)
  - Detailed description (100-200 chars)
  - Relevant tags (3-8 per template)
  - Difficulty level (beginner/intermediate/advanced)
  - Estimated customization time (5-30 minutes)
  - Author/contributor attribution

- [ ] Customization instructions:
  - Step-by-step modification guide
  - Variable explanations
  - Common use cases
  - Tips for personalization

- [ ] Technical notes:
  - Mermaid version requirements
  - Plugin dependencies
  - Browser compatibility notes
  - Performance considerations

### AC8: Template File Organization
- [ ] Follow STORY-4.1 file structure:
  ```
  playground/data/templates/
  ├── architecture/
  │   ├── microservices-basic.json
  │   ├── aws-serverless.json
  │   ├── kubernetes-deployment.json
  │   └── ...
  ├── data-model/
  │   ├── ecommerce-basic.json
  │   ├── social-media.json
  │   └── ...
  ├── sequence/
  │   ├── oauth-flow.json
  │   ├── payment-processing.json
  │   └── ...
  ├── flowchart/
  │   ├── decision-tree.json
  │   ├── business-process.json
  │   └── ...
  ├── gitgraph/
  │   ├── gitflow.json
  │   ├── github-flow.json
  │   └── ...
  └── other/
      ├── network-topology.json
      └── ...
  ```

- [ ] Preview images generated for all templates:
  - SVG format for scalability
  - Consistent sizing (400x300px)
  - High-quality rendering
  - Optimized file sizes

### AC9: Template Validation and Testing
- [ ] All templates pass STORY-4.1 schema validation
- [ ] Mermaid code renders without errors
- [ ] Preview images match rendered output
- [ ] Template loads correctly in STORY-4.2 catalog
- [ ] Customization variables work as expected
- [ ] Search and filtering function properly

### AC10: Integration Requirements
- [ ] Templates integrate with STORY-4.1 schema validation
- [ ] Templates display correctly in STORY-4.2 catalog UI
- [ ] Template metadata supports search and filtering
- [ ] Template insertion workflow functions end-to-end
- [ ] Performance meets catalog requirements

---

## Technical Notes

- **Integration Approach**: Create high-quality templates following STORY-4.1 schema for STORY-4.2 catalog
- **Existing Pattern Reference**: Use established template structure and validation from STORY-4.1
- **Key Constraints**: Must maintain quality across 70+ templates while ensuring consistent user experience

---

## Definition of Done

- [ ] Functional requirements met (AC1-AC8)
- [ ] Integration requirements verified (AC9-AC10)
- [ ] All templates created and validated
- [ ] Preview images generated for all templates
- [ ] Template catalog displays content correctly
- [ ] Quality standards met across all templates
- [ ] Documentation is comprehensive and helpful

---

## Risk and Compatibility Check

### Minimal Risk Assessment:

- **Primary Risk**: Maintaining quality across large template collection
- **Mitigation**: Rigorous validation, review process, and quality standards
- **Rollback**: Individual templates can be removed without affecting system

### Compatibility Verification:

- [ ] All templates conform to STORY-4.1 schema
- [ ] Templates render correctly with existing Mermaid system
- [ ] STORY-4.2 catalog displays all templates properly
- [ ] Template insertion workflow works for all content types

---

## Validation Checklist

### Scope Validation:

- [ ] 70+ templates created across all categories
- [ ] Quality standards maintained throughout collection
- [ ] Integration with existing systems verified
- [ ] Documentation comprehensive for all templates

### Clarity Check:

- [ ] Template requirements clearly specified
- [ ] Quality standards well-defined and achievable
- [ ] Integration points with catalog system clear
- [ ] Success criteria measurable and testable

---

## Integration Verification

### IV1: Schema Validation
**Verification Steps**:
- [ ] Validate all templates against STORY-4.1 JSON schema
- [ ] Test template loading system with complete template set
- [ ] Verify all required fields present and valid
- [ ] Test template metadata completeness
- [ ] Validate Mermaid syntax in all templates

**Test**: Automated validation of entire template collection

---

### IV2: Catalog Integration
**Verification Steps**:
- [ ] Load all templates in STORY-4.2 catalog
- [ ] Test search functionality across all template content
- [ ] Verify category filtering works correctly
- [ ] Test template detail view displays correctly
- [ ] Validate template insertion workflow

**Test**: End-to-end catalog testing with complete template set

---

### IV3: Quality Assurance
**Verification Steps**:
- [ ] Review visual quality of all rendered templates
- [ ] Verify educational value and clarity
- [ ] Test customization variables and instructions
- [ ] Validate technical accuracy of all templates
- [ ] Check consistency across template collection

**Test**: Manual quality review and automated testing

---

### IV4: Performance Testing
**Verification Steps**:
- [ ] Test catalog performance with 70+ templates
- [ ] Verify search response times remain acceptable
- [ ] Test preview image loading performance
- [ ] Validate memory usage with large template set
- [ ] Test mobile performance with template catalog

**Test**: Performance benchmarks with complete template collection

---

## Technical Implementation

### Template Creation Process

#### 1. Architecture Template Example
```json
{
  "id": "microservices-api-gateway",
  "title": "Microservices with API Gateway",
  "category": "architecture",
  "description": "Microservices architecture pattern with API gateway handling routing, authentication, and rate limiting",
  "tags": ["microservices", "api-gateway", "services", "scalability", "distributed-systems"],
  "mermaidCode": "architecture-beta\n    service api[internet][API Gateway]\n    service auth[Auth Service]\n    service users[User Service]\n    service orders[Order Service]\n    service products[Product Service]\n    service db[(Database)]\n    \n    api:R --> L:auth\n    api:R --> L:users\n    api:R --> L:orders\n    api:R --> L:products\n    auth:B --> T:db\n    users:B --> T:db\n    orders:B --> T:db\n    products:B --> T:db",
  "previewImage": "microservices-api-gateway.svg",
  "difficulty": "intermediate",
  "estimatedTime": 15,
  "author": "Template Team",
  "version": "1.0.0",
  "lastUpdated": "2025-10-20T10:00:00Z",
  "customization": {
    "variables": [
      {
        "name": "services",
        "type": "array",
        "description": "List of microservices in your system",
        "defaultValue": ["auth", "users", "orders", "products"],
        "required": true
      },
      {
        "name": "databaseType",
        "type": "string",
        "description": "Type of database used",
        "defaultValue": "PostgreSQL",
        "required": false
      }
    ],
    "instructions": "1. Replace service names with your actual services\\n2. Adjust connections based on your service dependencies\\n3. Add or remove services as needed\\n4. Update database configuration if using multiple databases"
  }
}
```

#### 2. Data Model Template Example
```json
{
  "id": "ecommerce-advanced",
  "title": "Advanced E-commerce Schema",
  "category": "data-model",
  "description": "Comprehensive e-commerce database schema with users, products, orders, payments, reviews, and inventory management",
  "tags": ["ecommerce", "database", "erd", "retail", "inventory"],
  "mermaidCode": "erDiagram\n    USER ||--o{ ORDER : places\n    USER ||--o{ REVIEW : writes\n    USER ||--o{ WISHLIST : maintains\n    ORDER ||--|{ ORDER_ITEM : contains\n    ORDER ||--|| PAYMENT : processes\n    PRODUCT ||--o{ ORDER_ITEM : ordered_in\n    PRODUCT ||--o{ REVIEW : has\n    PRODUCT ||--o{ INVENTORY : stored_in\n    CATEGORY ||--o{ PRODUCT : categorizes\n    SUPPLIER ||--o{ PRODUCT : supplies\n    \n    USER {\n        uuid id PK\n        string email UK\n        string password_hash\n        string first_name\n        string last_name\n        timestamp created_at\n        timestamp updated_at\n    }\n    \n    ORDER {\n        uuid id PK\n        uuid user_id FK\n        decimal total_amount\n        string status\n        timestamp created_at\n        timestamp updated_at\n    }",
  "previewImage": "ecommerce-advanced.svg",
  "difficulty": "intermediate",
  "estimatedTime": 20,
  "author": "Template Team",
  "version": "1.0.0",
  "lastUpdated": "2025-10-20T10:00:00Z",
  "customization": {
    "variables": [
      {
        "name": "currency",
        "type": "string",
        "description": "Currency for monetary values",
        "defaultValue": "USD",
        "required": false
      }
    ],
    "instructions": "1. Adjust field types based on your database system\\n2. Add custom fields specific to your business\\n3. Modify relationships based on your business logic\\n4. Consider adding indexes for frequently queried fields"
  }
}
```

### Preview Generation Script
```javascript
// scripts/generate-previews.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

async function generatePreviews() {
  const templatesDir = 'playground/data/templates';
  const outputDir = 'public/templates';

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Process all template files
  const templateFiles = getAllTemplateFiles(templatesDir);

  for (const templateFile of templateFiles) {
    const template = JSON.parse(fs.readFileSync(templateFile, 'utf8'));

    // Generate SVG using Mermaid CLI
    const svgContent = await generateMermaidSVG(template.mermaidCode);

    // Save SVG file
    const svgPath = path.join(outputDir, template.previewImage);
    fs.writeFileSync(svgPath, svgContent);

    console.log(`Generated preview: ${template.previewImage}`);
  }
}

function getAllTemplateFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      getAllTemplateFiles(fullPath, files);
    } else if (item.endsWith('.json')) {
      files.push(fullPath);
    }
  }

  return files;
}

generatePreviews().catch(console.error);
```

---

## Test Cases

### Test Case 1: Template Quality Validation
**Environment**: Template validation environment

**Steps**:
1. Load all 70+ templates
2. Validate against STORY-4.1 schema
3. Test Mermaid rendering for each template
4. Verify preview image generation
5. Check metadata completeness

**Expected Output**:
- All templates pass schema validation
- All templates render without errors
- Preview images generated successfully
- Metadata is complete and accurate

---

### Test Case 2: Catalog Performance
**Environment**: Browser performance testing

**Steps**:
1. Load template catalog with all templates
2. Test search performance across all content
3. Test filtering performance by category
4. Measure initial load time
5. Test memory usage during extended browsing

**Expected Output**:
- Initial load < 2 seconds
- Search responses < 300ms
- Memory usage stable during extended use
- No performance degradation with large template set

---

### Test Case 3: Template Customization
**Environment**: Template customization testing

**Steps**:
1. Select templates with customization variables
2. Test variable modification interface
3. Verify template updates with new values
4. Test template insertion with customizations
5. Validate error handling for invalid inputs

**Expected Output**:
- Customization interface works smoothly
- Templates update correctly with variable changes
- Inserted content reflects customizations
- Error handling provides helpful feedback

---

### Test Case 4: Cross-Platform Compatibility
**Environment**: Multiple browsers and devices

**Steps**:
1. Test template rendering in Chrome, Firefox, Safari, Edge
2. Test catalog functionality on mobile devices
3. Verify template insertion across platforms
4. Test preview image compatibility
5. Validate responsive design with all templates

**Expected Output**:
- Consistent experience across all browsers
- Mobile catalog functions properly
- Template insertion works on all platforms
- Preview images display correctly

---

### Test Case 5: Educational Value Assessment
**Environment**: User experience testing

**Steps**:
1. Have users test templates for learning purposes
2. Evaluate clarity of template documentation
3. Test effectiveness of customization instructions
4. Assess template variety and coverage
5. Gather feedback on template usefulness

**Expected Output**:
- Users find templates educational and useful
- Documentation is clear and helpful
- Customization instructions are effective
- Template collection covers common use cases

---

## Dependencies

**Blocked By**: STORY-4.1 (Template Data Structure), STORY-4.2 (Template Catalog UI)

**Blocks**:
- STORY-4.4 (Icon Library) - may use templates for icon examples
- STORY-4.5 (Asset Optimization) - needs template content for optimization

**External Dependencies**:
- Mermaid CLI for preview generation
- Image optimization tools
- Template validation tools

---

## Reference Documentation

- **PRD**: docs/prd.md (Template content requirements)
- **Architecture Doc**: docs/architecture.md (Content strategy)
- **Epic**: docs/epics/epic-4-template-catalog.md
- **Template Schema**: STORY-4.1 JSON schema definition
- **Mermaid Documentation**: https://mermaid.js.org/
- **Template Guidelines**: Internal template creation standards

---

## Notes for Developers

### 1. Template Quality Standards
- Follow consistent naming conventions
- Use clear, descriptive labels
- Include helpful comments in Mermaid code
- Ensure visual consistency across templates

### 2. Educational Approach
- Templates should teach Mermaid features
- Include best practices in template designs
- Provide learning objectives for each template
- Use real-world examples when possible

### 3. Customization Strategy
- Identify common customization points
- Provide meaningful variables for modification
- Include clear instructions for personalization
- Test customization workflows thoroughly

### 4. Content Organization
- Balance depth and breadth across categories
- Ensure progressive difficulty levels
- Cover common industry use cases
- Maintain consistency in metadata and tagging

### 5. Performance Considerations
- Optimize Mermaid code for rendering performance
- Generate efficient preview images
- Consider template loading impact on catalog
- Test with complete template collection

---

## Story Points Breakdown

- **Architecture Templates (30)**: 3 points
- **Data Model Templates (10)**: 1 point
- **Sequence Diagram Templates (10)**: 1 point
- **Flowchart Templates (10)**: 1 point
- **GitGraph Templates (5)**: 0.5 points
- **Quality Assurance & Validation**: 1 point
- **Documentation & Preview Generation**: 0.5 points
- **Total**: 8 points

---

## Implementation Notes

This story creates a comprehensive collection of 70+ high-quality templates that:

1. **Educate Users**: Templates teach Mermaid syntax and best practices
2. **Save Time**: Professional templates reduce diagram creation time significantly
3. **Inspire Creativity**: Variety of templates sparks new ideas and approaches
4. **Ensure Quality**: Rigorous validation ensures all templates meet high standards
5. **Support Customization**: Variables and instructions enable easy personalization

The template collection will be the cornerstone of the template catalog feature, providing users with immediate value and demonstrating the full capabilities of the Mermaid-to-Excalidraw playground.