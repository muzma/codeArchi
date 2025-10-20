import { describe, it, expect, beforeEach } from "vitest";
import { ArchitectureToExcalidrawSkeletonConverter } from "../../../converter/types/architecture";
import type { Architecture } from "../../../parser/architecture";

describe("Architecture to Excalidraw Converter", () => {
  let mockArchitecture: Architecture;

  beforeEach(() => {
    // Setup mock architecture data for testing
    mockArchitecture = {
      type: "architecture",
      subGraphs: [
        {
          id: "cloud1",
          nodeIds: ["api1", "db1"],
          text: "AWS Cloud",
          labelType: "text",
          x: 100,
          y: 100,
          width: 300,
          height: 200,
        },
      ],
      vertices: {
        api1: {
          id: "api1",
          type: "server",
          labelType: "text",
          text: "API Gateway",
          x: 120,
          y: 120,
          width: 80,
          height: 40,
          containerStyle: { fill: "#e1f5fe", stroke: "#01579b" },
          labelStyle: { color: "#333" },
        },
        db1: {
          id: "db1",
          type: "database",
          labelType: "text",
          text: "PostgreSQL",
          x: 250,
          y: 120,
          width: 80,
          height: 40,
          containerStyle: { fill: "#f3e5f5", stroke: "#4a148c" },
          labelStyle: { color: "#333" },
        },
      },
      edges: [
        {
          id: "edge1",
          start: "api1",
          end: "db1",
          type: "arrow",
          text: "connects to",
          labelType: "text",
          stroke: "normal",
          startX: 200,
          startY: 140,
          endX: 250,
          endY: 140,
          reflectionPoints: [
            { x: 200, y: 140 },
            { x: 250, y: 140 },
          ],
          direction: "R",
        },
      ],
    };
  });

  describe("Basic conversion", () => {
    it("should convert architecture to Excalidraw elements", () => {
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      expect(result).toHaveProperty("elements");
      expect(Array.isArray(result.elements)).toBe(true);
    });

    it("should convert all subGraphs to frame elements", () => {
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const frames = result.elements.filter(el => el.type === "rectangle" && el.id === "cloud1");
      expect(frames).toHaveLength(1);

      const frame = frames[0];
      expect(frame.x).toBe(100);
      expect(frame.y).toBe(100);
      expect(frame.width).toBe(300);
      expect(frame.height).toBe(200);
      expect(frame.label?.text).toBe("AWS Cloud");
    });

    it("should convert all vertices to appropriate shapes", () => {
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      // Should have 2 vertices converted to shapes
      const vertices = result.elements.filter(el =>
        (el.type === "rectangle" || el.type === "ellipse") &&
        el.id !== "cloud1"
      );
      expect(vertices).toHaveLength(2);

      // API Gateway (server type) should be rectangle
      const apiElement = vertices.find(el => el.id === "api1");
      expect(apiElement?.type).toBe("rectangle");
      expect(apiElement?.label?.text).toContain("🖥️");
      expect(apiElement?.label?.text).toContain("API Gateway");

      // Database should be ellipse
      const dbElement = vertices.find(el => el.id === "db1");
      expect(dbElement?.type).toBe("ellipse");
      expect(dbElement?.label?.text).toContain("🗄️");
      expect(dbElement?.label?.text).toContain("PostgreSQL");
    });

    it("should convert all edges to arrows", () => {
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const arrows = result.elements.filter(el => el.type === "arrow");
      expect(arrows).toHaveLength(1);

      const arrow = arrows[0];
      expect(arrow.start?.id).toBe("api1");
      expect(arrow.end?.id).toBe("db1");
      expect(arrow.label?.text).toBe("connects to");
    });
  });

  describe("Service type styling", () => {
    it("should apply correct styles for server services", () => {
      const serverService = {
        ...mockArchitecture.vertices.api1,
        type: "server" as const,
      };

      mockArchitecture.vertices = { api1: serverService };
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const serverElement = result.elements.find(el => el.id === "api1");
      expect(serverElement?.backgroundColor).toBe("#e1f5fe");
      expect(serverElement?.strokeColor).toBe("#01579b");
      expect(serverElement?.label?.text).toContain("🖥️");
    });

    it("should apply correct styles for database services", () => {
      const dbService = {
        ...mockArchitecture.vertices.db1,
        type: "database" as const,
      };

      mockArchitecture.vertices = { db1: dbService };
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const dbElement = result.elements.find(el => el.id === "db1");
      expect(dbElement?.backgroundColor).toBe("#f3e5f5");
      expect(dbElement?.strokeColor).toBe("#4a148c");
      expect(dbElement?.label?.text).toContain("🗄️");
    });

    it("should apply correct styles for queue services", () => {
      const queueService = {
        id: "queue1",
        type: "queue" as const,
        labelType: "text" as const,
        text: "Message Queue",
        x: 100,
        y: 100,
        width: 80,
        height: 40,
        containerStyle: {},
        labelStyle: {},
      };

      mockArchitecture.vertices = { queue1: queueService };
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const queueElement = result.elements.find(el => el.id === "queue1");
      expect(queueElement?.backgroundColor).toBe("#fff3e0");
      expect(queueElement?.strokeColor).toBe("#e65100");
      expect(queueElement?.label?.text).toContain("📬");
    });

    it("should apply default styles for unknown service types", () => {
      const unknownService = {
        id: "unknown1",
        type: "unknown" as const,
        labelType: "text" as const,
        text: "Unknown Service",
        x: 100,
        y: 100,
        width: 80,
        height: 40,
        containerStyle: {},
        labelStyle: {},
      };

      mockArchitecture.vertices = { unknown1: unknownService };
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const unknownElement = result.elements.find(el => el.id === "unknown1");
      expect(unknownElement?.backgroundColor).toBe("#f5f5f5");
      expect(unknownElement?.strokeColor).toBe("#424242");
      expect(unknownElement?.label?.text).not.toContain("🖥️");
    });
  });

  describe("Grouping and positioning", () => {
    it("should assign correct group IDs for nested elements", () => {
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      // Elements inside the subgraph should have group IDs
      const apiElement = result.elements.find(el => el.id === "api1");
      const dbElement = result.elements.find(el => el.id === "db1");

      expect(apiElement?.groupIds).toContain("architecture_group_cloud1");
      expect(dbElement?.groupIds).toContain("architecture_group_cloud1");
    });

    it("should handle elements without groups", () => {
      // Remove subgraphs
      mockArchitecture.subGraphs = [];
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const apiElement = result.elements.find(el => el.id === "api1");
      const dbElement = result.elements.find(el => el.id === "db1");

      expect(apiElement?.groupIds || []).toEqual([]);
      expect(dbElement?.groupIds || []).toEqual([]);
    });
  });

  describe("Edge direction handling", () => {
    it("should adjust edge points for direction R", () => {
      mockArchitecture.edges[0].direction = "R";
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const arrow = result.elements.find(el => el.type === "arrow");
      expect(arrow?.points).toBeDefined();
      // Points should be adjusted for right direction
    });

    it("should adjust edge points for direction L", () => {
      mockArchitecture.edges[0].direction = "L";
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const arrow = result.elements.find(el => el.type === "arrow");
      expect(arrow?.points).toBeDefined();
    });

    it("should handle edges without direction", () => {
      delete mockArchitecture.edges[0].direction;
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const arrow = result.elements.find(el => el.type === "arrow");
      expect(arrow?.points).toBeDefined();
      // Points should not be modified when no direction is specified
    });
  });

  describe("Complex architecture scenarios", () => {
    it("should handle multiple groups", () => {
      mockArchitecture.subGraphs = [
        {
          id: "frontend",
          nodeIds: ["web1"],
          text: "Frontend",
          labelType: "text",
          x: 50,
          y: 50,
          width: 200,
          height: 150,
        },
        {
          id: "backend",
          nodeIds: ["api1", "db1"],
          text: "Backend",
          labelType: "text",
          x: 300,
          y: 50,
          width: 200,
          height: 150,
        },
      ];

      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const frames = result.elements.filter(el =>
        el.type === "rectangle" &&
        (el.id === "frontend" || el.id === "backend")
      );
      expect(frames).toHaveLength(2);

      const frontendFrame = frames.find(el => el.id === "frontend");
      const backendFrame = frames.find(el => el.id === "backend");

      expect(frontendFrame?.label?.text).toBe("Frontend");
      expect(backendFrame?.label?.text).toBe("Backend");
    });

    it("should handle circular dependencies", () => {
      mockArchitecture.edges = [
        {
          id: "edge1",
          start: "api1",
          end: "db1",
          type: "arrow",
          text: "queries",
          labelType: "text",
          stroke: "normal",
          startX: 200,
          startY: 140,
          endX: 250,
          endY: 140,
          reflectionPoints: [
            { x: 200, y: 140 },
            { x: 250, y: 140 },
          ],
        },
        {
          id: "edge2",
          start: "db1",
          end: "api1",
          type: "arrow",
          text: "notifications",
          labelType: "text",
          stroke: "normal",
          startX: 250,
          startY: 160,
          endX: 200,
          endY: 160,
          reflectionPoints: [
            { x: 250, y: 160 },
            { x: 200, y: 160 },
          ],
        },
      ];

      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      const arrows = result.elements.filter(el => el.type === "arrow");
      expect(arrows).toHaveLength(2);
    });
  });

  describe("Error handling", () => {
    it("should handle empty architecture", () => {
      const emptyArchitecture: Architecture = {
        type: "architecture",
        subGraphs: [],
        vertices: {},
        edges: [],
      };

      const result = ArchitectureToExcalidrawSkeletonConverter.converter(emptyArchitecture, {
        fontSize: 16,
      });

      expect(result.elements).toEqual([]);
    });

    it("should handle architecture with missing vertices", () => {
      mockArchitecture.vertices = {};
      const result = ArchitectureToExcalidrawSkeletonConverter.converter(mockArchitecture, {
        fontSize: 16,
      });

      // Should still convert subgraphs but not edges (since vertices are missing)
      const frames = result.elements.filter(el => el.type === "rectangle" && el.id === "cloud1");
      expect(frames).toHaveLength(1);

      const arrows = result.elements.filter(el => el.type === "arrow");
      expect(arrows).toHaveLength(0);
    });
  });
});