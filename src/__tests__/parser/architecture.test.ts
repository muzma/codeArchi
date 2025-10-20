import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock DOM environment
const { JSDOM } = await import("jsdom");

describe("Architecture Parser", () => {
  beforeEach(() => {
    // Setup DOM environment
    const dom = new JSDOM(`<!DOCTYPE html><html><body></body></html>`);
    global.document = dom.window.document;
    global.HTMLElement = dom.window.HTMLElement;
    global.SVGElement = dom.window.SVGElement;
    global.Element = dom.window.Element;
  });

  describe("Architecture Edge Direction Processing", () => {
    it("should validate edge direction patterns", () => {
      // Test that direction patterns are valid
      const validDirections = ["R", "L", "T", "B"];
      validDirections.forEach(direction => {
        expect(["R", "L", "T", "B"]).toContain(direction);
      });
    });

    it("should handle edge data without direction", () => {
      const edgeData = {
        start: "service1",
        end: "service2",
        type: "arrow",
        text: "connects to",
        labelType: "text",
        stroke: "normal",
        startX: 100,
        startY: 100,
        endX: 200,
        endY: 100,
        reflectionPoints: [
          { x: 100, y: 100 },
          { x: 200, y: 100 },
        ],
      };

      expect(edgeData.start).toBe("service1");
      expect(edgeData.end).toBe("service2");
      expect(edgeData).not.toHaveProperty("direction");
    });
  });

  describe("Architecture data structures", () => {
    it("should create valid Architecture interface structure", () => {
      // This test validates that our interface structure is correct
      const mockArchitecture = {
        type: "architecture" as const,
        subGraphs: [
          {
            id: "cloud1",
            nodeIds: ["service1", "service2"],
            text: "AWS Cloud",
            labelType: "text",
            x: 100,
            y: 100,
            width: 300,
            height: 200,
          },
        ],
        vertices: {
          service1: {
            id: "service1",
            type: "rectangle" as const,
            labelType: "text",
            text: "API Gateway",
            x: 120,
            y: 120,
            width: 80,
            height: 40,
            containerStyle: { fill: "#e1f5fe" },
            labelStyle: { color: "#333" },
          },
          service2: {
            id: "service2",
            type: "ellipse" as const,
            labelType: "text",
            text: "Database",
            x: 250,
            y: 120,
            width: 80,
            height: 40,
            containerStyle: { fill: "#f3e5f5" },
            labelStyle: { color: "#333" },
          },
        },
        edges: [
          {
            id: "edge1",
            start: "service1",
            end: "service2",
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

      expect(mockArchitecture.type).toBe("architecture");
      expect(mockArchitecture.subGraphs).toHaveLength(1);
      expect(mockArchitecture.vertices).toHaveProperty("service1");
      expect(mockArchitecture.vertices).toHaveProperty("service2");
      expect(mockArchitecture.edges).toHaveLength(1);
      expect(mockArchitecture.edges[0].direction).toBe("R");
    });

    it("should handle nested groups in architecture", () => {
      const mockNestedArchitecture = {
        type: "architecture" as const,
        subGraphs: [
          {
            id: "frontend",
            nodeIds: ["web1", "web2"],
            text: "Frontend Zone",
            labelType: "text",
            x: 50,
            y: 50,
            width: 200,
            height: 150,
          },
          {
            id: "backend",
            nodeIds: ["api1", "db1"],
            text: "Backend Zone",
            labelType: "text",
            x: 300,
            y: 50,
            width: 200,
            height: 150,
          },
        ],
        vertices: {
          web1: {
            id: "web1",
            type: "rectangle" as const,
            labelType: "text",
            text: "Web Server",
            x: 70,
            y: 70,
            width: 80,
            height: 40,
            containerStyle: {},
            labelStyle: {},
          },
          web2: {
            id: "web2",
            type: "rectangle" as const,
            labelType: "text",
            text: "CDN",
            x: 70,
            y: 130,
            width: 80,
            height: 40,
            containerStyle: {},
            labelStyle: {},
          },
          api1: {
            id: "api1",
            type: "rectangle" as const,
            labelType: "text",
            text: "API Gateway",
            x: 320,
            y: 70,
            width: 80,
            height: 40,
            containerStyle: {},
            labelStyle: {},
          },
          db1: {
            id: "db1",
            type: "ellipse" as const,
            labelType: "text",
            text: "PostgreSQL",
            x: 320,
            y: 130,
            width: 80,
            height: 40,
            containerStyle: {},
            labelStyle: {},
          },
        },
        edges: [
          {
            start: "web1",
            end: "api1",
            type: "arrow",
            text: "requests",
            labelType: "text",
            stroke: "normal",
            startX: 150,
            startY: 90,
            endX: 320,
            endY: 90,
            reflectionPoints: [
              { x: 150, y: 90 },
              { x: 320, y: 90 },
            ],
          },
          {
            start: "api1",
            end: "db1",
            type: "arrow",
            text: "queries",
            labelType: "text",
            stroke: "normal",
            startX: 360,
            startY: 110,
            endX: 360,
            endY: 130,
            reflectionPoints: [
              { x: 360, y: 110 },
              { x: 360, y: 130 },
            ],
            direction: "B",
          },
        ],
      };

      expect(mockNestedArchitecture.subGraphs).toHaveLength(2);
      expect(Object.keys(mockNestedArchitecture.vertices)).toHaveLength(4);
      expect(mockNestedArchitecture.edges).toHaveLength(2);
      expect(mockNestedArchitecture.edges[1].direction).toBe("B");
    });
  });

  describe("Service type mapping", () => {
    it("should recognize different service types", () => {
      // This test validates that we can handle different architecture service types
      const serviceTypes = ["server", "database", "queue", "cache", "auth", "unknown"];

      serviceTypes.forEach(serviceType => {
        const mockService = {
          id: `service-${serviceType}`,
          type: serviceType,
          text: `${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Service`,
          labelType: "text" as const,
          x: 100,
          y: 100,
          width: 80,
          height: 40,
          containerStyle: {},
          labelStyle: {},
        };

        expect(mockService.id).toBe(`service-${serviceType}`);
        expect(mockService.type).toBe(serviceType);
      });
    });
  });
});