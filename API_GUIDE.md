# API Documentation

Comprehensive API reference for @excalidraw/mermaid-to-excalidraw

---

## Table of Contents

1. [Main API](#main-api)
2. [Configuration](#configuration)
3. [Return Types](#return-types)
4. [Data Structures](#data-structures)
5. [Type Definitions](#type-definitions)
6. [Usage Examples](#usage-examples)
7. [Error Handling](#error-handling)

---

## Main API

### `parseMermaidToExcalidraw`

Main function to convert Mermaid diagram definitions to Excalidraw elements.

```typescript
function parseMermaidToExcalidraw(
  definition: string,
  config?: MermaidConfig
): Promise<MermaidToExcalidrawResult>
```

#### Parameters

##### `definition` (required)
- **Type**: `string`
- **Description**: Mermaid diagram definition text
- **Example**: `"flowchart TD\n  A-->B\n  B-->C"`

##### `config` (optional)
- **Type**: `MermaidConfig`
- **Description**: Configuration options for Mermaid rendering
- **Default**: See [Configuration](#configuration)

#### Returns

**Type**: `Promise<MermaidToExcalidrawResult>`

Returns a promise that resolves to an object containing:
- `elements`: Array of Excalidraw element skeletons
- `files`: Binary files (images) if applicable

#### Throws

- `Error` - If Mermaid diagram syntax is invalid
- `Error` - If SVG element not found after rendering
- `Error` - If unknown graph type encountered (should not happen with proper fallback)

#### Example

```typescript
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

const definition = `
flowchart TD
  A[Start] --> B{Is it working?}
  B -->|Yes| C[Great!]
  B -->|No| D[Debug]
  D --> A
`;

try {
  const { elements, files } = await parseMermaidToExcalidraw(definition);
  console.log(`Generated ${elements.length} elements`);
} catch (error) {
  console.error("Failed to parse diagram:", error.message);
}
```

---

## Configuration

### `MermaidConfig`

Configuration interface for customizing Mermaid diagram rendering.

```typescript
interface MermaidConfig {
  startOnLoad?: boolean;
  flowchart?: {
    curve?: "linear" | "basis";
  };
  themeVariables?: {
    fontSize?: string;
  };
  maxEdges?: number;
  maxTextSize?: number;
}
```

#### Properties

##### `startOnLoad`
- **Type**: `boolean`
- **Default**: `false`
- **Description**: Whether to start the diagram automatically when the page loads
- **Usage**: Set to `true` if using in a browser environment where you want automatic initialization

```typescript
const config = { startOnLoad: true };
```

##### `flowchart`
- **Type**: `{ curve?: "linear" | "basis" }`
- **Default**: `{ curve: "linear" }`
- **Description**: Flowchart-specific configuration

###### `flowchart.curve`
- **Type**: `"linear" | "basis"`
- **Default**: `"linear"`
- **Description**: The curve style for flowchart edges
  - `"linear"`: Straight lines
  - `"basis"`: Curved lines (B-spline curves)

```typescript
const config = {
  flowchart: {
    curve: "basis"  // Use curved lines
  }
};
```

##### `themeVariables`
- **Type**: `{ fontSize?: string }`
- **Default**: `{ fontSize: "20px" }`
- **Description**: Theme variables for diagram styling

###### `themeVariables.fontSize`
- **Type**: `string`
- **Default**: `"20px"`
- **Description**: Font size for diagram text (CSS format)
- **Note**: Internally multiplied by 1.25 for Mermaid rendering to ensure correct display in Excalidraw

```typescript
const config = {
  themeVariables: {
    fontSize: "25px"  // Larger text
  }
};
```

##### `maxEdges`
- **Type**: `number`
- **Default**: `1000`
- **Description**: Maximum number of edges to render
- **Purpose**: Prevents performance issues with extremely complex diagrams
- **Recommendation**: Increase cautiously for large diagrams

```typescript
const config = {
  maxEdges: 5000  // Allow more edges
};
```

##### `maxTextSize`
- **Type**: `number`
- **Default**: `1000`
- **Description**: Maximum number of characters to render
- **Purpose**: Prevents DoS attacks and performance issues
- **Recommendation**: Increase for diagrams with long text content

```typescript
const config = {
  maxTextSize: 50000  // Allow longer text
};
```

#### Complete Configuration Example

```typescript
const config: MermaidConfig = {
  startOnLoad: false,
  flowchart: {
    curve: "basis"
  },
  themeVariables: {
    fontSize: "30px"
  },
  maxEdges: 2000,
  maxTextSize: 100000
};

const result = await parseMermaidToExcalidraw(definition, config);
```

---

## Return Types

### `MermaidToExcalidrawResult`

The return type of `parseMermaidToExcalidraw`.

```typescript
interface MermaidToExcalidrawResult {
  elements: ExcalidrawElementSkeleton[];
  files?: BinaryFiles;
}
```

#### Properties

##### `elements`
- **Type**: `ExcalidrawElementSkeleton[]`
- **Description**: Array of Excalidraw element skeletons representing the diagram
- **Contains**: Shapes (rectangles, diamonds, ellipses), arrows, text, images

**Element Types**:
- `rectangle` - Rectangle shapes
- `diamond` - Diamond shapes
- `ellipse` - Ellipse/circle shapes
- `arrow` - Connecting arrows
- `text` - Text labels
- `image` - Embedded images (for unsupported diagram types)

##### `files`
- **Type**: `BinaryFiles` (optional)
- **Description**: Binary files (images) if the diagram includes images
- **Usage**: Pass to Excalidraw along with elements

**Structure**:
```typescript
{
  [fileId: string]: {
    mimeType: string;
    dataURL: string;
    created: number;
    lastRetrieved: number;
  }
}
```

#### Example

```typescript
const { elements, files } = await parseMermaidToExcalidraw(definition);

console.log(`Elements: ${elements.length}`);
console.log(`First element type: ${elements[0].type}`);

if (files) {
  console.log(`Files: ${Object.keys(files).length}`);
}
```

---

## Data Structures

### `Vertex`

Represents a node in a flowchart diagram.

```typescript
interface Vertex {
  id: string;
  type: VERTEX_TYPE;
  labelType: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  link?: string;
  containerStyle: { [key in CONTAINER_STYLE_PROPERTY]?: string };
  labelStyle: { [key in LABEL_STYLE_PROPERTY]?: string };
}
```

#### Properties

- `id`: Unique identifier for the vertex
- `type`: Shape type (see `VERTEX_TYPE` enum)
- `labelType`: Label format type
- `text`: Display text
- `x`, `y`: Position coordinates
- `width`, `height`: Dimensions
- `link`: Optional URL link
- `containerStyle`: Shape styling (fill, stroke, etc.)
- `labelStyle`: Text styling (color, etc.)

---

### `SubGraph`

Represents a grouped set of nodes in a flowchart.

```typescript
interface SubGraph {
  id: string;
  nodeIds: string[];
  text: string;
  labelType: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

#### Properties

- `id`: Unique identifier for the subgraph
- `nodeIds`: Array of vertex IDs contained in this subgraph
- `text`: Subgraph label
- `labelType`: Label format type
- `x`, `y`: Position coordinates
- `width`, `height`: Dimensions

---

### `GraphImage`

Represents a diagram rendered as an SVG image (fallback for unsupported types).

```typescript
interface GraphImage {
  type: "graphImage";
  mimeType: string;
  dataURL: string;
  width: number;
  height: number;
}
```

#### Properties

- `type`: Always `"graphImage"`
- `mimeType`: Image MIME type (e.g., `"image/svg+xml"`)
- `dataURL`: Base64-encoded data URL
- `width`, `height`: Image dimensions in pixels

---

## Type Definitions

### Enums

#### `VERTEX_TYPE`

Defines the shape types for flowchart nodes.

```typescript
enum VERTEX_TYPE {
  ROUND = "round",
  STADIUM = "stadium",
  DOUBLECIRCLE = "doublecircle",
  CIRCLE = "circle",
  DIAMOND = "diamond",
}
```

**Values**:
- `ROUND`: Rounded rectangle
- `STADIUM`: Stadium shape (pill shape)
- `DOUBLECIRCLE`: Double circle
- `CIRCLE`: Circle
- `DIAMOND`: Diamond shape

---

#### `CONTAINER_STYLE_PROPERTY`

Defines style properties for shape containers.

```typescript
enum CONTAINER_STYLE_PROPERTY {
  FILL = "fill",
  STROKE = "stroke",
  STROKE_WIDTH = "stroke-width",
  STROKE_DASHARRAY = "stroke-dasharray",
}
```

**Values**:
- `FILL`: Fill color
- `STROKE`: Stroke (border) color
- `STROKE_WIDTH`: Stroke width
- `STROKE_DASHARRAY`: Dash pattern for stroke

---

#### `LABEL_STYLE_PROPERTY`

Defines style properties for labels.

```typescript
enum LABEL_STYLE_PROPERTY {
  COLOR = "color",
}
```

**Values**:
- `COLOR`: Text color

---

### Type Utilities

#### `ExcalidrawElement`

Type for mutable Excalidraw elements.

```typescript
type ExcalidrawElement = Mutable<
  ArrayElement<ImportedDataState["elements"]>
>;
```

---

#### `ExcalidrawVertexElement`

Union type for Excalidraw vertex (shape) elements.

```typescript
type ExcalidrawVertexElement =
  | ExcalidrawRectangleElement
  | ExcalidrawDiamondElement
  | ExcalidrawEllipseElement;
```

---

## Usage Examples

### Example 1: Basic Flowchart

```typescript
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

const definition = `
flowchart LR
  A[Client] --> B[Load Balancer]
  B --> C[Server 1]
  B --> D[Server 2]
  B --> E[Server 3]
`;

const { elements } = await parseMermaidToExcalidraw(definition);

// Use elements with Excalidraw
// excalidrawAPI.addElements(elements);
```

---

### Example 2: Sequence Diagram

```typescript
const definition = `
sequenceDiagram
  participant Alice
  participant Bob
  Alice->>Bob: Hello Bob, how are you?
  Bob-->>Alice: Great!
  Alice-)Bob: See you later!
`;

const { elements } = await parseMermaidToExcalidraw(definition);
```

---

### Example 3: Class Diagram

```typescript
const definition = `
classDiagram
  Animal <|-- Duck
  Animal <|-- Fish
  Animal <|-- Zebra
  Animal : +int age
  Animal : +String gender
  Animal: +isMammal()
  Animal: +mate()
  class Duck{
    +String beakColor
    +swim()
    +quack()
  }
  class Fish{
    -int sizeInFeet
    -canEat()
  }
  class Zebra{
    +bool is_wild
    +run()
  }
`;

const { elements } = await parseMermaidToExcalidraw(definition);
```

---

### Example 4: Custom Configuration

```typescript
const definition = `flowchart TD; A-->B-->C-->D`;

const config = {
  themeVariables: {
    fontSize: "30px"  // Larger font
  },
  flowchart: {
    curve: "basis"  // Curved lines
  },
  maxEdges: 5000
};

const { elements } = await parseMermaidToExcalidraw(definition, config);
```

---

### Example 5: Error Handling

```typescript
async function convertDiagram(definition: string) {
  try {
    const { elements, files } = await parseMermaidToExcalidraw(definition);

    return {
      success: true,
      elements,
      files
    };
  } catch (error) {
    console.error("Conversion failed:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

const result = await convertDiagram("invalid syntax <<<");
if (!result.success) {
  console.log("Error:", result.error);
}
```

---

### Example 6: Integrating with Excalidraw

```typescript
import { Excalidraw } from "@excalidraw/excalidraw";
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";
import { useState } from "react";

function MermaidToExcalidrawConverter() {
  const [excalidrawAPI, setExcalidrawAPI] = useState(null);

  const handleConvert = async () => {
    const definition = `
      flowchart TD
        A[Start] --> B[Process]
        B --> C[End]
    `;

    try {
      const { elements, files } = await parseMermaidToExcalidraw(definition);

      if (excalidrawAPI) {
        excalidrawAPI.updateScene({
          elements,
          files
        });
      }
    } catch (error) {
      console.error("Conversion failed:", error);
    }
  };

  return (
    <div>
      <button onClick={handleConvert}>Convert Mermaid</button>
      <Excalidraw
        ref={(api) => setExcalidrawAPI(api)}
      />
    </div>
  );
}
```

---

### Example 7: Batch Conversion

```typescript
async function convertMultipleDiagrams(definitions: string[]) {
  const results = await Promise.allSettled(
    definitions.map(def => parseMermaidToExcalidraw(def))
  );

  const successful = results.filter(r => r.status === "fulfilled");
  const failed = results.filter(r => r.status === "rejected");

  console.log(`Converted: ${successful.length}/${definitions.length}`);
  console.log(`Failed: ${failed.length}`);

  return {
    successful: successful.map(r =>
      r.status === "fulfilled" ? r.value : null
    ),
    failed: failed.map(r =>
      r.status === "rejected" ? r.reason : null
    )
  };
}

const diagrams = [
  "flowchart TD; A-->B",
  "sequenceDiagram; A->>B: Hi",
  "invalid syntax <<<"
];

const results = await convertMultipleDiagrams(diagrams);
```

---

### Example 8: Dynamic Configuration

```typescript
function getConfigForDiagramSize(
  size: "small" | "medium" | "large"
): MermaidConfig {
  const configs = {
    small: {
      themeVariables: { fontSize: "16px" },
      maxEdges: 500
    },
    medium: {
      themeVariables: { fontSize: "20px" },
      maxEdges: 1000
    },
    large: {
      themeVariables: { fontSize: "24px" },
      maxEdges: 5000
    }
  };

  return configs[size];
}

const definition = "flowchart TD; A-->B-->C";
const config = getConfigForDiagramSize("large");
const { elements } = await parseMermaidToExcalidraw(definition, config);
```

---

### Example 9: Extracting Diagram Metadata

```typescript
async function getDiagramMetadata(definition: string) {
  const { elements, files } = await parseMermaidToExcalidraw(definition);

  // Count element types
  const elementTypes = elements.reduce((acc, el) => {
    acc[el.type] = (acc[el.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate bounding box
  const bounds = elements.reduce(
    (acc, el) => ({
      minX: Math.min(acc.minX, el.x),
      minY: Math.min(acc.minY, el.y),
      maxX: Math.max(acc.maxX, el.x + el.width),
      maxY: Math.max(acc.maxY, el.y + el.height)
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
  );

  return {
    totalElements: elements.length,
    elementTypes,
    bounds,
    hasFiles: !!files && Object.keys(files).length > 0
  };
}

const metadata = await getDiagramMetadata(definition);
console.log(metadata);
// {
//   totalElements: 10,
//   elementTypes: { rectangle: 4, arrow: 6 },
//   bounds: { minX: 0, minY: 0, maxX: 500, maxY: 300 },
//   hasFiles: false
// }
```

---

## Error Handling

### Error Types

#### 1. Syntax Errors

**Thrown by**: Mermaid parser
**Example**:
```typescript
const definition = "flowchart TD\n  A-->>"; // Invalid syntax

try {
  await parseMermaidToExcalidraw(definition);
} catch (error) {
  console.error("Syntax error:", error.message);
}
```

#### 2. SVG Rendering Errors

**Thrown by**: `parseMermaid`
**Message**: "SVG element not found"
**Example**:
```typescript
try {
  await parseMermaidToExcalidraw(definition);
} catch (error) {
  if (error.message === "SVG element not found") {
    console.error("Failed to render SVG");
  }
}
```

#### 3. Unknown Graph Type Errors

**Thrown by**: `graphToExcalidraw`
**Example**:
```typescript
try {
  await parseMermaidToExcalidraw(definition);
} catch (error) {
  if (error.message.includes("unknown graph type")) {
    console.error("Unsupported diagram type");
  }
}
```

### Best Practices

#### 1. Always Use Try-Catch

```typescript
try {
  const result = await parseMermaidToExcalidraw(definition);
} catch (error) {
  // Handle error
}
```

#### 2. Validate Input

```typescript
function isValidMermaidDefinition(definition: string): boolean {
  return definition.trim().length > 0 &&
         /^(flowchart|sequenceDiagram|classDiagram|graph)/.test(definition);
}

if (isValidMermaidDefinition(definition)) {
  await parseMermaidToExcalidraw(definition);
}
```

#### 3. Provide User Feedback

```typescript
try {
  setLoading(true);
  const { elements } = await parseMermaidToExcalidraw(definition);
  setSuccess("Diagram converted successfully!");
} catch (error) {
  setError(`Failed to convert: ${error.message}`);
} finally {
  setLoading(false);
}
```

---

## TypeScript Support

The library is written in TypeScript and provides full type definitions.

### Importing Types

```typescript
import type {
  MermaidConfig,
  ExcalidrawConfig,
  MermaidToExcalidrawResult,
  Vertex,
  SubGraph,
  GraphImage,
  VERTEX_TYPE,
  CONTAINER_STYLE_PROPERTY,
  LABEL_STYLE_PROPERTY
} from "@excalidraw/mermaid-to-excalidraw";
```

### Type Guards

```typescript
function isGraphImage(
  result: Flowchart | Sequence | Class | GraphImage
): result is GraphImage {
  return result.type === "graphImage";
}
```

---

## Browser Compatibility

### Required Features
- ES Modules support
- Promises/async-await
- SVG rendering
- DOM manipulation
- Base64 encoding

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## Performance Considerations

### Limits
- **Default maxEdges**: 1000
- **Default maxTextSize**: 1000
- **Recommendation**: Increase cautiously for complex diagrams

### Optimization Tips

1. **Use appropriate limits**:
```typescript
const config = {
  maxEdges: 2000,      // Only if needed
  maxTextSize: 10000   // Only if needed
};
```

2. **Cache results**:
```typescript
const cache = new Map();

async function cachedConvert(definition: string) {
  if (cache.has(definition)) {
    return cache.get(definition);
  }

  const result = await parseMermaidToExcalidraw(definition);
  cache.set(definition, result);
  return result;
}
```

3. **Debounce user input**:
```typescript
import { debounce } from "lodash";

const debouncedConvert = debounce(
  async (definition) => {
    const result = await parseMermaidToExcalidraw(definition);
    // Update UI
  },
  300
);
```

---

*Last Updated: 2025-10-21*
*API Version: 1.1.0*
