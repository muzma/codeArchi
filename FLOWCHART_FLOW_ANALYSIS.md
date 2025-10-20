# Complete Flow Analysis: "Direction Top to Down" → Excalidraw Playground

This document traces the complete execution path of how the flowchart example "Direction Top to Down" (`flowchart TD\nStart --> Stop`) renders in the Excalidraw playground.

---

## Flow Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Test Case Definition (flowchart.ts)                              │
│    └─> "Direction Top to Down" example data                         │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 2. UI Rendering (SingleTestCase.tsx)                                │
│    └─> Display example + "Render to Excalidraw" button              │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼ [User clicks button]
┌─────────────────────────────────────────────────────────────────────┐
│ 3. Event Handler (index.tsx → App.handleOnChange)                   │
│    └─> Trigger parsing with definition string                       │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 4. Mermaid Parsing (parseMermaid.ts)                                │
│    ├─> Initialize Mermaid with config                               │
│    ├─> Render SVG with "TD" direction                               │
│    └─> Parse SVG DOM to extract graph data                          │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 5. Flowchart Parser (parser/flowchart.ts)                           │
│    ├─> Extract vertices (Start, Stop) with positions                │
│    └─> Extract edges (Start → Stop) with curve points               │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 6. Excalidraw Conversion (converter/types/flowchart.ts)             │
│    ├─> Convert vertices to rectangles                               │
│    └─> Convert edges to arrows                                      │
└────────────────────┬────────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 7. Excalidraw Rendering (ExcalidrawWrapper.tsx)                     │
│    ├─> Convert skeletons to Excalidraw elements                     │
│    ├─> Update scene                                                 │
│    └─> Auto-zoom to fit content                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step Trace with Code References

### **Step 1: Test Case Definition**

**File:** `playground/testcases/flowchart.ts:5-10`

```typescript
{
  name: "Direction Top to Down",
  definition: `flowchart TD
Start --> Stop
`,
  type: "flowchart",
}
```

**What happens:**
- Test case is exported as part of `FLOWCHART_DIAGRAM_TESTCASES` array
- Contains the Mermaid definition string with `TD` (Top-Down) direction
- This gets loaded into the test cases UI

---

### **Step 2: UI Rendering**

**File:** `playground/SingleTestCase.tsx:16-37`

```typescript
const SingleTestCase = ({ testcase, onChange, index }: SingleTestCaseProps) => {
  const { name, definition, type } = testcase;
  return (
    <>
      <h2 style={{ marginTop: "50px", color: "#f06595" }}>{name}</h2>
      <pre>{definition}</pre>
      <button
        onClick={() => {
          onChange(index);  // ← Triggers rendering
        }}
      >
        {"Render to Excalidraw"}
      </button>

      <MermaidDiagram
        key={definition}
        definition={definition}
        id={`${type}-${index}`}
      />
    </>
  );
};
```

**What happens:**
- Component displays:
  - Test name: "Direction Top to Down"
  - Code block showing: `flowchart TD\nStart --> Stop`
  - "Render to Excalidraw" button
  - Live Mermaid preview (via MermaidDiagram component)
- When user clicks button, `onChange(index)` is called with the test case index

---

### **Step 3: Event Handler**

**File:** `playground/index.tsx:28-52`

```typescript
const handleOnChange = useCallback(
  async (
    definition: MermaidData["definition"],
    activeTestCaseIndex: ActiveTestCaseIndex
  ) => {
    try {
      setActiveTestCaseIndex(activeTestCaseIndex);

      // ← PARSING STARTS HERE
      const mermaid = await parseMermaid(definition);

      setMermaidData({
        definition,
        output: mermaid,  // Parsed graph structure
        error: null,
      });
    } catch (error) {
      setMermaidData({
        definition,
        output: null,
        error: String(error),
      });
    }
  },
  []
);
```

**What happens:**
- Receives definition string: `"flowchart TD\nStart --> Stop"`
- Calls `parseMermaid(definition)` to parse the Mermaid code
- Updates state with parsed output
- State change triggers ExcalidrawWrapper re-render

**File:** `playground/index.tsx:104-107`

```typescript
<ExcalidrawWrapper
  mermaidDefinition={deferredMermaidData.definition}
  mermaidOutput={deferredMermaidData.output}  // ← Parsed data passed here
/>
```

---

### **Step 4: Mermaid Parsing**

**File:** `src/parseMermaid.ts:45-70`

```typescript
export const parseMermaid = async (
  definition: string,
  config: MermaidConfig = MERMAID_CONFIG
): Promise<Flowchart | GraphImage | Sequence | Class> => {
  // 1. Initialize Mermaid with config
  mermaid.initialize({ ...MERMAID_CONFIG, ...config });

  // 2. Get diagram type
  const diagram = await mermaid.mermaidAPI.getDiagramFromText(
    encodeEntities(definition)
  );
  // → Returns diagram.type = "flowchart-v2"

  // 3. Render SVG (this applies the TD direction!)
  const { svg } = await mermaid.render("mermaid-to-excalidraw", definition);

  // 4. Create hidden DOM container
  const svgContainer = document.createElement("div");
  svgContainer.setAttribute(
    "style",
    `opacity: 0; position: relative; z-index: -1;`
  );
  svgContainer.innerHTML = svg;
  svgContainer.id = "mermaid-diagram";
  document.body.appendChild(svgContainer);

  let data;
  switch (diagram.type) {
    case "flowchart-v2": {
      // ← Routes to flowchart parser
      data = parseMermaidFlowChartDiagram(diagram, svgContainer);
      break;
    }
    // ... other types
  }

  // 5. Cleanup DOM
  document.body.removeChild(svgContainer);

  return data;
};
```

**What happens:**
1. **Initialize:** Sets up Mermaid with default config
2. **Detect Type:** Identifies diagram as "flowchart-v2"
3. **Render SVG:** Mermaid internally processes `TD` direction and creates SVG:
   ```html
   <svg>
     <g id="flowchart-Start-...">
       <rect x="..." y="..." />
       <text>Start</text>
     </g>
     <g id="flowchart-Stop-...">
       <rect x="..." y="..." />
       <text>Stop</text>
     </g>
     <path id="L-Start-Stop-0" d="M 50,30 L 50,100" />
   </svg>
   ```
   - **Critical:** The SVG positions already reflect TD (top-down) layout!
4. **Parse DOM:** Calls flowchart-specific parser
5. **Cleanup:** Removes temporary DOM element

**Key Insight:** The "TD" direction is handled by **Mermaid's rendering engine**, which computes vertical positions (top node at lower Y, bottom node at higher Y).

---

### **Step 5: Flowchart Parser**

**File:** `src/parser/flowchart.ts:78-100+`

```typescript
const parseVertex = (
  data: any,
  containerEl: Element,
  classes: { [key: string]: DiagramStyleClassDef }
): Vertex | undefined => {
  // Find Vertex element in SVG DOM
  const el: SVGSVGElement | null = containerEl.querySelector(
    `[id*="flowchart-${data.id}-"]`
  );
  if (!el) {
    return undefined;
  }

  // Check if linked
  let link;
  if (el.parentElement?.tagName.toLowerCase() === "a") {
    link = el.parentElement.getAttribute("xlink:href");
  }

  // ← EXTRACT POSITION from SVG
  const position = computeElementPosition(
    link ? el.parentElement : el,
    containerEl
  );
  // For "Start" vertex: { x: 50, y: 30 }  ← Top position
  // For "Stop" vertex:  { x: 50, y: 150 } ← Bottom position (higher Y)

  // Extract dimensions
  const boundingBox = el.getBBox();
  const dimension = {
    width: boundingBox.width,   // e.g., 80
    height: boundingBox.height, // e.g., 40
  };

  // Extract styles
  const containerStyle = extractContainerStyle(el);
  const labelStyle = extractLabelStyle(el);

  // Extract text
  const text = entityCodesToText(el.querySelector("text")?.textContent || "");

  return {
    id: data.id,
    type: data.type || VERTEX_TYPE.SQUARE,
    text,  // "Start" or "Stop"
    ...position,
    ...dimension,
    containerStyle,
    labelStyle,
    link,
  };
};
```

**For edges:**

```typescript
const parseEdge = (data: any, containerEl: Element): Edge => {
  const el = containerEl.querySelector(`[id="${data.id}"]`);

  // Extract SVG path points
  const reflectionPoints = computeEdgePositions(el);
  // Returns: [
  //   { x: 50, y: 70 },   ← Start point (bottom of "Start" node)
  //   { x: 50, y: 110 }   ← End point (top of "Stop" node)
  // ]

  return {
    id: data.id,
    start: data.start,      // "Start"
    end: data.end,          // "Stop"
    type: data.type,        // "arrow_point"
    text: data.text || "",  // "" (no label)
    stroke: data.stroke,    // "normal"
    startX: reflectionPoints[0].x,
    startY: reflectionPoints[0].y,
    endX: reflectionPoints[reflectionPoints.length - 1].x,
    endY: reflectionPoints[reflectionPoints.length - 1].y,
    reflectionPoints,       // Full curve path
  };
};
```

**Parser output (Flowchart data structure):**

```typescript
{
  type: "flowchart",
  vertices: {
    "Start": {
      id: "Start",
      type: "square",
      text: "Start",
      x: 50,
      y: 30,
      width: 80,
      height: 40,
      containerStyle: { fill: "#...", stroke: "#..." },
      labelStyle: { color: "#..." }
    },
    "Stop": {
      id: "Stop",
      type: "square",
      text: "Stop",
      x: 50,
      y: 150,  // ← Lower Y means bottom position (TD direction)
      width: 80,
      height: 40,
      containerStyle: { ... },
      labelStyle: { ... }
    }
  },
  edges: [
    {
      start: "Start",
      end: "Stop",
      type: "arrow_point",
      text: "",
      stroke: "normal",
      startX: 50,
      startY: 70,   // Bottom of Start node
      endX: 50,
      endY: 150,    // Top of Stop node
      reflectionPoints: [
        { x: 50, y: 70 },
        { x: 50, y: 110 },
        { x: 50, y: 150 }
      ]
    }
  ],
  subGraphs: []
}
```

**Key Insight:** Positions are **absolute coordinates** extracted from the rendered SVG. The TD direction is already baked into these coordinates.

---

### **Step 6: Excalidraw Conversion**

**File:** `src/graphToExcalidraw.ts` (router)

```typescript
export const graphToExcalidraw = (graph: Flowchart | ..., options) => {
  switch (graph.type) {
    case "flowchart":
      return FlowchartToExcalidrawSkeletonConverter.convert(graph, options);
    // ... other types
  }
};
```

**File:** `src/converter/types/flowchart.ts:78-105`

**Converting Vertices:**

```typescript
// For each vertex (Start, Stop)
Object.values(graph.vertices).forEach((vertex) => {
  if (!vertex) return;

  const groupIds = getGroupIds(vertex.id);

  // Compute styles
  const containerStyle = computeExcalidrawVertexStyle(vertex.containerStyle);
  const labelStyle = computeExcalidrawVertexLabelStyle(vertex.labelStyle);

  let containerElement: ExcalidrawElementSkeleton = {
    id: vertex.id,              // "Start" or "Stop"
    type: "rectangle",          // Default shape
    groupIds,
    x: vertex.x,                // ← Direct mapping: 50, 50
    y: vertex.y,                // ← Direct mapping: 30, 150
    width: vertex.width,        // 80, 80
    height: vertex.height,      // 40, 40
    strokeWidth: 2,
    label: {
      groupIds,
      text: getText(vertex),    // "Start" or "Stop"
      fontSize,                 // 20
      ...labelStyle,
    },
    link: vertex.link || null,
    ...containerStyle,
  };

  // Handle special shapes (circle, diamond, etc.)
  switch (vertex.type) {
    case VERTEX_TYPE.CIRCLE:
      containerElement = { ...containerElement, type: "ellipse" };
      break;
    // ... other types
  }

  elements.push(containerElement);
});
```

**Result for vertices:**

```typescript
[
  {
    id: "Start",
    type: "rectangle",
    x: 50,
    y: 30,
    width: 80,
    height: 40,
    strokeWidth: 2,
    label: { text: "Start", fontSize: 20 }
  },
  {
    id: "Stop",
    type: "rectangle",
    x: 50,
    y: 150,  // ← Preserves TD positioning
    width: 80,
    height: 40,
    strokeWidth: 2,
    label: { text: "Stop", fontSize: 20 }
  }
]
```

**Converting Edges:**

```typescript
graph.edges.forEach((edge) => {
  const { startX, startY, reflectionPoints } = edge;

  // Convert to relative coordinates
  const points = reflectionPoints.map((point) => [
    point.x - reflectionPoints[0].x,
    point.y - reflectionPoints[0].y,
  ]);
  // For our edge:
  // Absolute: [{ x: 50, y: 70 }, { x: 50, y: 110 }, { x: 50, y: 150 }]
  // Relative: [[0, 0], [0, 40], [0, 80]]

  elements.push({
    id: `${edge.start}_${edge.end}`,  // "Start_Stop"
    type: "arrow",
    groupIds,
    x: startX,                         // 50
    y: startY,                         // 70
    strokeWidth: edge.stroke === "thick" ? 4 : 2,
    strokeStyle: edge.stroke === "dotted" ? "dashed" : undefined,
    points,                            // [[0, 0], [0, 40], [0, 80]]
    label: edge.text ? { text, fontSize } : undefined,
    ...computeExcalidrawArrowType(edge.type),  // { endArrowhead: "arrow" }
    start: { id: "Start" },            // Bind to Start rectangle
    end: { id: "Stop" },               // Bind to Stop rectangle
  });
});
```

**Result for edge:**

```typescript
{
  id: "Start_Stop",
  type: "arrow",
  x: 50,
  y: 70,
  strokeWidth: 2,
  points: [[0, 0], [0, 40], [0, 80]],  // Vertical line going down
  endArrowhead: "arrow",
  start: { id: "Start" },
  end: { id: "Stop" }
}
```

**Full conversion output:**

```typescript
{
  elements: [
    { /* Start rectangle */ },
    { /* Stop rectangle */ },
    { /* Start → Stop arrow */ }
  ],
  files: undefined
}
```

---

### **Step 7: Excalidraw Rendering**

**File:** `playground/ExcalidrawWrapper.tsx:23-47`

```typescript
useEffect(() => {
  if (!excalidrawAPI) {
    return;
  }

  if (mermaidDefinition === "" || mermaidOutput === null) {
    excalidrawAPI.resetScene();
    return;
  }

  // ← CONVERT TO EXCALIDRAW ELEMENTS
  const { elements, files } = graphToExcalidraw(mermaidOutput, {
    fontSize: DEFAULT_FONT_SIZE,  // 20
  });

  // Convert skeletons to actual Excalidraw elements
  excalidrawAPI.updateScene({
    elements: convertToExcalidrawElements(elements),
  });

  // Auto-zoom to fit content
  excalidrawAPI.scrollToContent(excalidrawAPI.getSceneElements(), {
    fitToContent: true,
  });

  if (files) {
    excalidrawAPI.addFiles(Object.values(files));
  }
}, [mermaidDefinition, mermaidOutput]);
```

**What happens:**
1. **Convert Skeletons:** `convertToExcalidrawElements()` (from `@excalidraw/excalidraw`) converts element skeletons to full Excalidraw elements with IDs, version numbers, etc.
2. **Update Scene:** Replaces canvas content with new elements
3. **Auto-zoom:** Fits the diagram to viewport
4. **Result:** User sees two rectangles ("Start" on top, "Stop" on bottom) connected by a downward arrow

**Visual Result in Excalidraw:**

```
┌──────────┐
│  Start   │
└──────────┘
     │
     ↓
┌──────────┐
│   Stop   │
└──────────┘
```

---

## Data Flow Summary

### **Input:**
```typescript
"flowchart TD\nStart --> Stop"
```

### **After Mermaid Parsing:**
```typescript
{
  type: "flowchart",
  vertices: {
    Start: { x: 50, y: 30, width: 80, height: 40, text: "Start", ... },
    Stop:  { x: 50, y: 150, width: 80, height: 40, text: "Stop", ... }
  },
  edges: [
    {
      start: "Start",
      end: "Stop",
      reflectionPoints: [{ x: 50, y: 70 }, { x: 50, y: 150 }],
      ...
    }
  ],
  subGraphs: []
}
```

### **After Excalidraw Conversion:**
```typescript
{
  elements: [
    {
      id: "Start",
      type: "rectangle",
      x: 50, y: 30,
      width: 80, height: 40,
      label: { text: "Start", fontSize: 20 }
    },
    {
      id: "Stop",
      type: "rectangle",
      x: 50, y: 150,  // ← TD direction preserved
      width: 80, height: 40,
      label: { text: "Stop", fontSize: 20 }
    },
    {
      id: "Start_Stop",
      type: "arrow",
      x: 50, y: 70,
      points: [[0, 0], [0, 80]],  // ← Vertical downward arrow
      endArrowhead: "arrow",
      start: { id: "Start" },
      end: { id: "Stop" }
    }
  ]
}
```

### **Final Rendering:**
- Two rectangles with labels
- Arrow connecting them vertically (top to bottom)
- Auto-zoomed to fit viewport

---

## Key Architectural Insights

### 1. **Direction Handling**
- The `TD` (Top-Down) directive is **NOT** handled by this library
- Mermaid's native renderer computes layout based on direction
- This library extracts **already-positioned** elements from rendered SVG
- Direction is "baked in" to the X/Y coordinates during parsing

### 2. **Two-Stage Rendering**
1. **Mermaid Stage:** Text → SVG (handles layout, direction, styling)
2. **Extraction Stage:** SVG DOM → Graph data (positions, connections)

### 3. **Coordinate Systems**
- **SVG:** Absolute coordinates with origin at top-left
- **Excalidraw:** Same coordinate system (direct mapping)
- **Arrows:** Use relative point coordinates from start position

### 4. **Parser-Converter Separation**
- **Parser:** Domain-agnostic extraction (SVG → data)
- **Converter:** Excalidraw-specific transformation (data → elements)
- Clean separation allows supporting multiple output formats

### 5. **Reactive Flow**
```
User Action → State Update → Parse → State Update → Render
```
- React state changes drive the pipeline
- Deferred values prevent excessive re-renders
- Error handling at each stage

---

## File Reference Map

| Step | File | Lines | Purpose |
|------|------|-------|---------|
| 1 | `playground/testcases/flowchart.ts` | 5-10 | Test case definition |
| 2 | `playground/SingleTestCase.tsx` | 16-37 | UI + button handler |
| 3 | `playground/index.tsx` | 28-52 | Event handler + state |
| 4 | `src/parseMermaid.ts` | 45-70 | Mermaid orchestration |
| 5 | `src/parser/flowchart.ts` | 78-100+ | SVG parsing |
| 6 | `src/converter/types/flowchart.ts` | 78-105+ | Excalidraw conversion |
| 7 | `playground/ExcalidrawWrapper.tsx` | 23-47 | Canvas rendering |

---

## Conclusion

The "Direction Top to Down" example demonstrates the library's architecture:

1. **Mermaid does the heavy lifting** (layout computation)
2. **Parser extracts structured data** (positions, styles, connections)
3. **Converter maps to Excalidraw** (preserving relationships)
4. **React manages state flow** (definition → parsed → rendered)

The TD direction is transparent to the conversion logic because it's already reflected in the SVG positions. This design allows the library to support any Mermaid direction (TD, LR, BT, RL) without special handling.
