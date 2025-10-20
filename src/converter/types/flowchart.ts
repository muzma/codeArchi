import { GraphConverter } from "../GraphConverter.js";
import { ExcalidrawElementSkeleton } from "@excalidraw/excalidraw/types/data/transform.js";

import {
  getText,
  computeExcalidrawVertexStyle,
  computeExcalidrawVertexLabelStyle,
  computeExcalidrawArrowType,
} from "../helpers.js";
import { VERTEX_TYPE } from "../../interfaces.js";
import { Flowchart } from "../../parser/flowchart.js";

const computeGroupIds = (
  graph: Flowchart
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
        groupIds.push(`subgraph_group_${curr.id}`);
      }

      while (true) {
        if (curr.parent) {
          groupIds.push(`subgraph_group_${curr.parent}`);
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

export const FlowchartToExcalidrawSkeletonConverter = new GraphConverter({
  converter: (graph: Flowchart, options) => {
    console.log('='.repeat(80));
    console.log('[FLOWCHART CONVERTER] Starting conversion...');
    console.log(`[FLOWCHART CONVERTER] SubGraphs: ${graph.subGraphs.length}`);
    console.log(`[FLOWCHART CONVERTER] Vertices: ${Object.keys(graph.vertices).length}`);
    console.log(`[FLOWCHART CONVERTER] Edges: ${graph.edges.length}`);

    // Log subgraph details
    graph.subGraphs.forEach(sg => {
      console.log(`[FLOWCHART CONVERTER] SubGraph "${sg.id}": nodes=[${sg.nodeIds.join(', ')}]`);
    });

    // Log edge details
    graph.edges.forEach(edge => {
      console.log(`[FLOWCHART CONVERTER] Edge: ${edge.start} --> ${edge.end} (type: ${edge.type})`);
    });
    console.log('='.repeat(80));

    const elements: ExcalidrawElementSkeleton[] = [];
    const fontSize = options.fontSize;
    const { getGroupIds, getParentId } = computeGroupIds(graph);

    // SubGraphs
    console.log('[SUBGRAPH PROCESSING] Processing subgraphs...');
    graph.subGraphs.reverse().forEach((subGraph) => {
      const groupIds = getGroupIds(subGraph.id);

      const containerElement: ExcalidrawElementSkeleton = {
        id: subGraph.id,
        type: "rectangle",
        groupIds,
        x: subGraph.x,
        y: subGraph.y,
        width: subGraph.width,
        height: subGraph.height,
        label: {
          groupIds,
          text: getText(subGraph),
          fontSize,
          verticalAlign: "top",
        },
      };

      console.log(`[SUBGRAPH PROCESSING] ✓ Added subgraph element: id="${subGraph.id}", type="${containerElement.type}"`);
      elements.push(containerElement);
    });

    // Vertices
    console.log('[VERTEX PROCESSING] Processing vertices...');
    Object.values(graph.vertices).forEach((vertex) => {
      if (!vertex) {
        return;
      }
      console.log(`[VERTEX PROCESSING] Processing vertex: id="${vertex.id}", type="${vertex.type}"`);
      const groupIds = getGroupIds(vertex.id);

      // Compute custom style
      const containerStyle = computeExcalidrawVertexStyle(
        vertex.containerStyle
      );
      const labelStyle = computeExcalidrawVertexLabelStyle(vertex.labelStyle);

      let containerElement: ExcalidrawElementSkeleton = {
        id: vertex.id,
        type: "rectangle",
        groupIds,
        x: vertex.x,
        y: vertex.y,
        width: vertex.width,
        height: vertex.height,
        strokeWidth: 2,
        label: {
          groupIds,
          text: getText(vertex),
          fontSize,
          ...labelStyle,
        },
        link: vertex.link || null,
        ...containerStyle,
      };

      switch (vertex.type) {
        case VERTEX_TYPE.STADIUM: {
          containerElement = { ...containerElement, roundness: { type: 3 } };
          break;
        }
        case VERTEX_TYPE.ROUND: {
          containerElement = { ...containerElement, roundness: { type: 3 } };
          break;
        }
        case VERTEX_TYPE.DOUBLECIRCLE: {
          const CIRCLE_MARGIN = 5;
          // Create new groupId for double circle
          groupIds.push(`doublecircle_${vertex.id}}`);
          // Create inner circle element
          const innerCircle: ExcalidrawElementSkeleton = {
            type: "ellipse",
            groupIds,
            x: vertex.x + CIRCLE_MARGIN,
            y: vertex.y + CIRCLE_MARGIN,
            width: vertex.width - CIRCLE_MARGIN * 2,
            height: vertex.height - CIRCLE_MARGIN * 2,
            strokeWidth: 2,
            roundness: { type: 3 },
            label: {
              groupIds,
              text: getText(vertex),
              fontSize,
            },
          };
          containerElement = { ...containerElement, groupIds, type: "ellipse" };
          elements.push(innerCircle);
          break;
        }
        case VERTEX_TYPE.CIRCLE: {
          containerElement.type = "ellipse";
          break;
        }
        case VERTEX_TYPE.DIAMOND: {
          containerElement.type = "diamond";
          break;
        }
      }

      console.log(`[VERTEX PROCESSING] ✓ Added vertex element: id="${vertex.id}", type="${containerElement.type}"`);
      elements.push(containerElement);
    });

    // Edges
    graph.edges.forEach((edge) => {
      console.log(`[EDGE PROCESSING] Processing edge: ${edge.start} --> ${edge.end}`);

      let groupIds: string[] = [];
      const startParentId = getParentId(edge.start);
      const endParentId = getParentId(edge.end);
      console.log(`[EDGE PROCESSING] Start parent: ${startParentId}, End parent: ${endParentId}`);

      if (startParentId && startParentId === endParentId) {
        groupIds = getGroupIds(startParentId);
        console.log(`[EDGE PROCESSING] Same parent - groupIds: ${groupIds.join(', ')}`);
      }

      // Get arrow position data
      const { startX, startY, reflectionPoints } = edge;

      // Calculate Excalidraw arrow's points
      const points = reflectionPoints.map((point) => [
        point.x - reflectionPoints[0].x,
        point.y - reflectionPoints[0].y,
      ]);

      // Get supported arrow type
      const arrowType = computeExcalidrawArrowType(edge.type);

      const arrowId = `${edge.start}_${edge.end}`;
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
      console.log(`[EDGE PROCESSING] Looking for start element with id: ${edge.start}`);
      const startVertex = elements.find((e) => e.id === edge.start);
      console.log(`[EDGE PROCESSING] Start element found: ${!!startVertex}, type: ${startVertex?.type}`);

      console.log(`[EDGE PROCESSING] Looking for end element with id: ${edge.end}`);
      const endVertex = elements.find((e) => e.id === edge.end);
      console.log(`[EDGE PROCESSING] End element found: ${!!endVertex}, type: ${endVertex?.type}`);

      if (!startVertex || !endVertex) {
        console.warn(`[EDGE PROCESSING] ⚠️  EDGE SKIPPED: ${edge.start} --> ${edge.end}`);
        console.warn(`[EDGE PROCESSING] Reason: startVertex=${!!startVertex}, endVertex=${!!endVertex}`);
        console.warn(`[EDGE PROCESSING] Available element IDs: ${elements.map(e => e.id).join(', ')}`);
        return;
      }

      console.log(`[EDGE PROCESSING] ✓ Edge binding successful: ${edge.start} --> ${edge.end}`);
      containerElement.start = {
        id: startVertex.id || "",
      };
      containerElement.end = {
        id: endVertex.id || "",
      };

      elements.push(containerElement);
    });

    return {
      elements,
    };
  },
});
