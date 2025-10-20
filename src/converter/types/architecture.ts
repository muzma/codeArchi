import { GraphConverter } from "../GraphConverter.js";
import { ExcalidrawElementSkeleton } from "@excalidraw/excalidraw/types/data/transform.js";

import {
  getText,
  computeExcalidrawVertexStyle,
  computeExcalidrawVertexLabelStyle,
  computeExcalidrawArrowType,
} from "../helpers.js";
import { VERTEX_TYPE } from "../../interfaces.js";
import { Architecture } from "../../parser/architecture.js";
import { nanoid } from "nanoid";

const computeGroupIds = (
  graph: Architecture
): {
  getGroupIds: (elementId: string) => string[];
  getParentId: (elementId: string) => string | null;
} => {
  // Parse the diagram into a tree for rendering and grouping
  const tree: {
    [key: string]: {
      id: string;
      parent: string | null;
      isLeaf: boolean; // true = vertex, false = subGraph
    };
  } = {};
  graph.subGraphs.map((subGraph) => {
    subGraph.nodeIds.forEach((nodeId) => {
      tree[subGraph.id] = {
        id: subGraph.id,
        parent: null,
        isLeaf: false,
      };
      tree[nodeId] = {
        id: nodeId,
        parent: subGraph.id,
        isLeaf: graph.vertices[nodeId] !== undefined,
      };
    });
  });
  const mapper: {
    [key: string]: string[];
  } = {};
  [...Object.keys(graph.vertices), ...graph.subGraphs.map((c) => c.id)].forEach(
    (id) => {
      if (!tree[id]) {
        return;
      }
      let curr = tree[id];
      const groupIds: string[] = [];
      if (!curr.isLeaf) {
        groupIds.push(`architecture_group_${curr.id}`);
      }

      while (true) {
        if (curr.parent) {
          groupIds.push(`architecture_group_${curr.parent}`);
          curr = tree[curr.parent];
        } else {
          break;
        }
      }

      mapper[id] = groupIds;
    }
  );

  return {
    getGroupIds: (elementId) => {
      return mapper[elementId] || [];
    },
    getParentId: (elementId) => {
      return tree[elementId] ? tree[elementId].parent : null;
    },
  };
};

// Map architecture service types to visual representations
const mapServiceTypeToStyle = (serviceType: string): {
  type: "rectangle" | "ellipse" | "diamond";
  containerStyle: any;
  icon?: string;
} => {
  switch (serviceType?.toLowerCase()) {
    case "server":
    case "api":
      return {
        type: "rectangle",
        containerStyle: { backgroundColor: "#e1f5fe", strokeColor: "#01579b" },
        icon: "🖥️",
      };
    case "database":
    case "db":
      return {
        type: "ellipse",
        containerStyle: { backgroundColor: "#f3e5f5", strokeColor: "#4a148c" },
        icon: "🗄️",
      };
    case "queue":
    case "mq":
      return {
        type: "rectangle",
        containerStyle: { backgroundColor: "#fff3e0", strokeColor: "#e65100" },
        icon: "📬",
      };
    case "cache":
      return {
        type: "ellipse",
        containerStyle: { backgroundColor: "#fce4ec", strokeColor: "#880e4f" },
        icon: "⚡",
      };
    case "auth":
    case "security":
      return {
        type: "diamond",
        containerStyle: { backgroundColor: "#e8f5e8", strokeColor: "#1b5e20" },
        icon: "🔐",
      };
    default:
      return {
        type: "rectangle",
        containerStyle: { backgroundColor: "#f5f5f5", strokeColor: "#424242" },
      };
  }
};

// Apply architecture-specific direction handling for edges
const adjustEdgePointsForDirection = (
  points: number[][],
  direction?: string
): number[][] => {
  if (!direction) {
    return points;
  }

  // Adjust arrow positioning based on direction markers
  // This is a simplified implementation - could be enhanced for more sophisticated routing
  switch (direction) {
    case "R": // Right
      // Ensure arrow points more horizontally
      return points.map((point, index) => {
        if (index > 0) {
          return [point[0] * 1.2, point[1] * 0.8];
        }
        return point;
      });
    case "L": // Left
      // Ensure arrow points more horizontally to the left
      return points.map((point, index) => {
        if (index > 0) {
          return [point[0] * 0.8, point[1] * 1.1];
        }
        return point;
      });
    case "T": // Top
      // Ensure arrow points more vertically
      return points.map((point, index) => {
        if (index > 0) {
          return [point[0] * 0.9, point[1] * 1.2];
        }
        return point;
      });
    case "B": // Bottom
      // Ensure arrow points more vertically downward
      return points.map((point, index) => {
        if (index > 0) {
          return [point[0] * 1.1, point[1] * 0.9];
        }
        return point;
      });
    default:
      return points;
  }
};

export const ArchitectureToExcalidrawSkeletonConverter = new GraphConverter({
  converter: (graph: Architecture, options) => {
    const elements: ExcalidrawElementSkeleton[] = [];
    const fontSize = options.fontSize;
    const { getGroupIds, getParentId } = computeGroupIds(graph);

    // SubGraphs (Architecture Groups/Zones) - render as frames
    graph.subGraphs.reverse().forEach((subGraph) => {
      const groupIds = getGroupIds(subGraph.id);

      const frameElement: ExcalidrawElementSkeleton = {
        id: subGraph.id,
        type: "rectangle",
        groupIds,
        x: subGraph.x,
        y: subGraph.y,
        width: subGraph.width,
        height: subGraph.height,
        strokeWidth: 2,
        backgroundColor: "#fafafa",
        strokeColor: "#757575",
        label: {
          groupIds: [`frame_label_${subGraph.id}`],
          text: getText(subGraph),
          fontSize: fontSize + 2, // Slightly larger for group labels
          verticalAlign: "top",
        },
      };

      elements.push(frameElement);
    });

    // Vertices (Architecture Services)
    Object.values(graph.vertices).forEach((vertex) => {
      if (!vertex) {
        return;
      }
      const groupIds = getGroupIds(vertex.id);

      // Map service type to visual style
      const serviceTypeStyle = mapServiceTypeToStyle(vertex.type);

      // Compute custom style
      const containerStyle = computeExcalidrawVertexStyle(
        vertex.containerStyle
      );
      const labelStyle = computeExcalidrawVertexLabelStyle(vertex.labelStyle);

      // Merge service type styles with computed styles
      const mergedContainerStyle = {
        ...(serviceTypeStyle.containerStyle || {}),
        ...containerStyle,
      };

      let label = getText(vertex);

      // Add icon to label if available
      if (serviceTypeStyle.icon) {
        label = `${serviceTypeStyle.icon} ${label}`;
      }

      let containerElement: ExcalidrawElementSkeleton = {
        id: vertex.id,
        type: serviceTypeStyle.type,
        groupIds,
        x: vertex.x,
        y: vertex.y,
        width: vertex.width,
        height: vertex.height,
        strokeWidth: 2,
        label: {
          groupIds,
          text: label,
          fontSize,
          ...labelStyle,
        },
        link: vertex.link || null,
        ...mergedContainerStyle,
      };

      // Add rounded corners for certain service types
      if (serviceTypeStyle.type === "rectangle") {
        containerElement = {
          ...containerElement,
          roundness: { type: 2 } // Slightly rounded corners
        };
      } else if (serviceTypeStyle.type === "ellipse" || serviceTypeStyle.type === "diamond") {
        containerElement = {
          ...containerElement,
          roundness: { type: 3 } // Fully rounded
        };
      }

      elements.push(containerElement);
    });

    // Edges (Architecture Connections)
    graph.edges.forEach((edge) => {
      let groupIds: string[] = [];
      const startParentId = getParentId(edge.start);
      const endParentId = getParentId(edge.end);
      if (startParentId && startParentId === endParentId) {
        groupIds = getGroupIds(startParentId);
      }

      // Get arrow position data
      const { startX, startY, reflectionPoints } = edge;

      // Calculate Excalidraw arrow's points
      let points = reflectionPoints.map((point) => [
        point.x - reflectionPoints[0].x,
        point.y - reflectionPoints[0].y,
      ] as [number, number]);

      // Apply direction-based adjustments
      points = adjustEdgePointsForDirection(points, edge.direction) as [number, number][];

      // Get supported arrow type
      const arrowType = computeExcalidrawArrowType(edge.type);

      const arrowId = `${edge.start}_${edge.end}_${nanoid(4)}`;
      const containerElement: ExcalidrawElementSkeleton = {
        id: arrowId,
        type: "arrow",
        groupIds,
        x: startX,
        y: startY,
        // 4 and 2 are the Excalidraw's stroke width of thick and thin respectively
        // TODO: use constant exported from Excalidraw package
        strokeWidth: edge.stroke === "thick" ? 4 : 2,
        strokeStyle: edge.stroke === "dotted" ? "dashed" : undefined,
        points,
        ...(edge.text
          ? { label: { text: getText(edge), fontSize, groupIds } }
          : {}),
        roundness: {
          type: 2,
        },
        ...arrowType,
      };

      // Bind start and end vertex to arrow
      const startVertex = elements.find((e) => e.id === edge.start);
      const endVertex = elements.find((e) => e.id === edge.end);
      if (!startVertex || !endVertex) {
        return;
      }

      (containerElement as any).start = {
        id: startVertex.id || "",
      };
      (containerElement as any).end = {
        id: endVertex.id || "",
      };

      elements.push(containerElement);
    });

    return {
      elements,
    };
  },
});