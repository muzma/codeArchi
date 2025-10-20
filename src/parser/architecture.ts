import {
  computeEdgePositions,
  entityCodesToText,
  getTransformAttr,
} from "../utils.js";
import {
  CONTAINER_STYLE_PROPERTY,
  LABEL_STYLE_PROPERTY,
  Position,
  SubGraph,
  Vertex,
} from "../interfaces.js";

import type { Diagram } from "mermaid/dist/Diagram.js";
import { DiagramStyleClassDef } from "mermaid/dist/diagram-api/types.js";

export interface Architecture {
  type: "architecture";
  subGraphs: SubGraph[];
  vertices: { [key: string]: Vertex | undefined };
  edges: ArchitectureEdge[];
}

export interface ArchitectureEdge {
  id?: string;
  start: string;
  end: string;
  type: string;
  text: string;
  labelType: string;
  stroke: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  reflectionPoints: Position[];
  direction?: string; // Architecture specific: :R, :L, :T, :B
}

export interface ArchitectureService {
  id: string;
  type: string; // server, database, queue, etc.
  text: string;
  group?: string; // Optional group membership
  icon?: string; // Service icon type
}

export interface ArchitectureGroup {
  id: string;
  type: string; // cloud, zone, etc.
  text: string;
  services: string[]; // Service IDs in this group
}

const parseSubGraph = (data: any, containerEl: Element): SubGraph => {
  // Extract only node id for better reference
  // e.g. full element id = "flowchart-c1-205" will map to "c1"
  const nodeIds = data.nodes.map((n: string) => {
    if (n.startsWith("flowchart-")) {
      return n.split("-")[1];
    }
    return n;
  });

  // Get position
  const el: SVGSVGElement | null = containerEl.querySelector(
    `[id='${data.id}']`
  );
  if (!el) {
    throw new Error("SubGraph element not found");
  }
  const position = computeElementPosition(el, containerEl);

  // Get dimension
  const boundingBox = el.getBBox();
  const dimension = {
    width: boundingBox.width,
    height: boundingBox.height,
  };

  // Remove irrelevant properties
  data.classes = undefined;
  data.dir = undefined;

  return {
    ...data,
    nodeIds,
    ...position,
    ...dimension,
    text: entityCodesToText(data.title),
  };
};

const parseVertex = (
  data: any,
  containerEl: Element,
  classes: { [key: string]: DiagramStyleClassDef }
): Vertex | undefined => {
  // Find Vertex element
  const el: SVGSVGElement | null = containerEl.querySelector(
    `[id*="flowchart-${data.id}-"]`
  );
  if (!el) {
    return undefined;
  }

  // Check if Vertex attached with link
  let link;
  if (el.parentElement?.tagName.toLowerCase() === "a") {
    link = el.parentElement.getAttribute("xlink:href");
  }

  // Get position
  const position = computeElementPosition(
    link ? el.parentElement : el,
    containerEl
  );
  // Get dimension
  const boundingBox = el.getBBox();
  const dimension = {
    width: boundingBox.width,
    height: boundingBox.height,
  };

  // Extract style
  const labelContainerStyleText = el
    .querySelector(".label-container")
    ?.getAttribute("style");
  const labelStyleText = el.querySelector(".label")?.getAttribute("style");

  const containerStyle: Vertex["containerStyle"] = {};
  labelContainerStyleText?.split(";").forEach((property) => {
    if (!property) {
      return;
    }

    const key = property.split(":")[0].trim() as CONTAINER_STYLE_PROPERTY;
    const value = property.split(":")[1].trim();
    containerStyle[key] = value;
  });

  const labelStyle: Vertex["labelStyle"] = {};
  labelStyleText?.split(";").forEach((property) => {
    if (!property) {
      return;
    }

    const key = property.split(":")[0].trim() as LABEL_STYLE_PROPERTY;
    const value = property.split(":")[1].trim();
    labelStyle[key] = value;
  });

  if (data.classes) {
    const classDef = classes[data.classes];
    if (classDef) {
      classDef.styles?.forEach((style) => {
        const [key, value] = style.split(":");
        containerStyle[key.trim() as CONTAINER_STYLE_PROPERTY] = value.trim();
      });
      classDef.textStyles?.forEach((style) => {
        const [key, value] = style.split(":");
        labelStyle[key.trim() as LABEL_STYLE_PROPERTY] = value.trim();
      });
    }
  }
  return {
    id: data.id,
    labelType: data.labelType,
    text: entityCodesToText(data.text),
    type: data.type,
    link: link || undefined,
    ...position,
    ...dimension,
    containerStyle,
    labelStyle,
  };
};

const parseEdge = (
  data: any,
  edgeIndex: number,
  containerEl: Element
): ArchitectureEdge => {
  // Find edge element
  const edge = containerEl.querySelector<SVGPathElement>(
    `[id*="L-${data.start}-${data.end}-${edgeIndex}"]`
  );

  if (!edge) {
    throw new Error("Edge element not found");
  }

  // Compute edge position data
  const position = computeElementPosition(edge, containerEl);
  const edgePositionData = computeEdgePositions(edge, position);

  // Extract direction from architecture syntax (e.g., :R, :L, :T, :B)
  const direction = extractDirectionFromEdge(data);

  // Remove irrelevant properties
  data.length = undefined;

  return {
    ...data,
    ...edgePositionData,
    text: entityCodesToText(data.text),
    direction,
  };
};

// Extract direction information from architecture edge syntax
const extractDirectionFromEdge = (edgeData: any): string | undefined => {
  // Architecture diagrams use direction markers like :R, :L, :T, :B
  // This information might be embedded in the edge text or type
  if (edgeData.text && typeof edgeData.text === 'string') {
    const directionMatch = edgeData.text.match(/:(R|L|T|B)/);
    if (directionMatch) {
      return directionMatch[1];
    }
  }
  return undefined;
};

// Compute element position
const computeElementPosition = (
  el: Element | null,
  containerEl: Element
): Position => {
  if (!el) {
    throw new Error("Element not found");
  }

  let root = el.parentElement?.parentElement;

  const childElement = el.childNodes[0] as SVGSVGElement;
  let childPosition = { x: 0, y: 0 };
  if (childElement) {
    const { transformX, transformY } = getTransformAttr(childElement);

    const boundingBox = childElement.getBBox();
    childPosition = {
      x:
        Number(childElement.getAttribute("x")) ||
        transformX + boundingBox.x ||
        0,
      y:
        Number(childElement.getAttribute("y")) ||
        transformY + boundingBox.y ||
        0,
    };
  }

  const { transformX, transformY } = getTransformAttr(el);
  const position = {
    x: transformX + childPosition.x,
    y: transformY + childPosition.y,
  };
  while (root && root.id !== containerEl.id) {
    if (root.classList.value === "root" && root.hasAttribute("transform")) {
      const { transformX, transformY } = getTransformAttr(root);
      position.x += transformX;
      position.y += transformY;
    }

    root = root.parentElement;
  }

  return position;
};

// Custom parser for architecture-beta syntax when Mermaid doesn't support it natively
const parseArchitectureBetaText = (definition: string): Architecture => {
  const lines = definition.trim().split('\n').map(l => l.trim());
  const result: Architecture = {
    type: "architecture",
    subGraphs: [],
    vertices: {},
    edges: []
  };

  // Skip first line (architecture-beta)
  const architectureLines = lines.slice(1);

  let currentGroup: SubGraph | null = null;
  let nextXPosition = 100;
  const ySpacing = 80;
  const xSpacing = 150;
  let currentYPosition = 100;

  architectureLines.forEach((line) => {
    // Parse groups: group cloud(cloud)[AWS Cloud]
    if (line.startsWith('group ')) {
      const groupMatch = line.match(/group\s+(\w+)\([^)]+\)\[([^\]]+)\]/);
      if (groupMatch) {
        const [, id, text] = groupMatch;
        currentGroup = {
          id,
          nodeIds: [],
          text,
          labelType: "text",
          x: 50,
          y: currentYPosition - 30,
          width: 400,
          height: 150
        };
        result.subGraphs.push(currentGroup);
      }
    }

    // Parse services: service api(server)[API Gateway] in cloud
    else if (line.startsWith('service ')) {
      const serviceMatch = line.match(/service\s+(\w+)\(([^)]+)\)\[([^\]]+)\](?:\s+in\s+(\w+))?/);
      if (serviceMatch) {
        const [, id, type, text, group] = serviceMatch;

        const x = currentGroup ? nextXPosition : 100;
        const y = currentYPosition;

        result.vertices[id] = {
          id,
          type: type as any, // Cast to any to avoid VERTEX_TYPE constraint
          labelType: "text",
          text,
          x,
          y,
          width: 80,
          height: 40,
          containerStyle: {},
          labelStyle: {}
        };

        if (currentGroup && (!group || group === currentGroup.id)) {
          currentGroup.nodeIds.push(id);
        }

        nextXPosition += xSpacing;
        currentYPosition += ySpacing;
      }
    }

    // Parse edges: api:R --> L:db or api --> db
    else if (line.includes('-->')) {
      const edgeMatch = line.match(/(\w+):?([RLTB])?\s*-->\s*(\w+):?([RLTB])?\s*(?:\[([^\]]+)\])?/);
      if (edgeMatch) {
        const [, start, startDir, end, endDir, edgeText] = edgeMatch;
        const startVertex = result.vertices[start];
        const endVertex = result.vertices[end];

        if (startVertex && endVertex) {
          result.edges.push({
            id: `edge_${start}_${end}`,
            start,
            end,
            type: "arrow",
            text: edgeText || "",
            labelType: "text",
            stroke: "normal",
            startX: startVertex.x + startVertex.width,
            startY: startVertex.y + startVertex.height / 2,
            endX: endVertex.x,
            endY: endVertex.y + endVertex.height / 2,
            reflectionPoints: [
              { x: startVertex.x + startVertex.width, y: startVertex.y + startVertex.height / 2 },
              { x: endVertex.x, y: endVertex.y + endVertex.height / 2 }
            ],
            direction: endDir || startDir
          });
        }
      }
    }
  });

  return result;
};

export const parseMermaidArchitectureDiagram = (
  diagram: Diagram,
  containerEl: Element,
  originalDefinition?: string
): Architecture => {
  // If we have the original definition and it's architecture-beta, use our custom parser
  if (originalDefinition && originalDefinition.trim().startsWith('architecture-beta')) {
    return parseArchitectureBetaText(originalDefinition);
  }

  // Otherwise, try to use Mermaid's native parsing (for when architecture-beta is supported)
  try {
    // Note: In Mermaid 11.x, the diagram.parse() method was deprecated/removed
    // The diagram is already parsed when returned from mermaidAPI.getDiagramFromText()

    // Get mermaid parsed data from parser shared variable `yy`
    //@ts-ignore
    const mermaidParser = diagram.parser.yy;
    const vertices = mermaidParser.getVertices();
    const classes = mermaidParser.getClasses();
    Object.keys(vertices).forEach((id) => {
      vertices[id] = parseVertex(vertices[id], containerEl, classes);
    });

    // Track the count of edges based on the edge id
    const edgeCountMap = new Map<string, number>();
    const edges = mermaidParser
      .getEdges()
      .filter((edge: any) => {
        // Sometimes mermaid parser returns edges which are not present in the DOM hence this is a safety check to only consider edges present in the DOM, issue - https://github.com/mermaid-js/mermaid/issues/5516
        return containerEl.querySelector(`[id*="L-${edge.start}-${edge.end}"]`);
      })
      .map((data: any) => {
        const edgeId = `${data.start}-${data.end}`;

        const count = edgeCountMap.get(edgeId) || 0;
        edgeCountMap.set(edgeId, count + 1);

        return parseEdge(data, count, containerEl);
      });

    const subGraphs = mermaidParser
      .getSubGraphs()
      .map((data: any) => parseSubGraph(data, containerEl));

    return {
      type: "architecture",
      subGraphs,
      vertices,
      edges,
    };
  } catch (error) {
    // Fallback: return empty structure if parsing fails
    return {
      type: "architecture",
      subGraphs: [],
      vertices: {},
      edges: []
    };
  }
};