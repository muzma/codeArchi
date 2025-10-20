import mermaid, { MermaidConfig } from "mermaid";
import { GraphImage } from "./interfaces.js";
import { MERMAID_CONFIG } from "./constants.js";
import { encodeEntities } from "./utils.js";
import { Flowchart, parseMermaidFlowChartDiagram } from "./parser/flowchart.js";
import { Sequence, parseMermaidSequenceDiagram } from "./parser/sequence.js";
import { Class, parseMermaidClassDiagram } from "./parser/class.js";
import { Architecture, parseMermaidArchitectureDiagram } from "./parser/architecture.js";

// Fallback to Svg
const convertSvgToGraphImage = (svgContainer: HTMLDivElement) => {
  // Extract SVG width and height
  // TODO: make width and height change dynamically based on user's screen dimension
  const svgEl = svgContainer.querySelector("svg");
  if (!svgEl) {
    throw new Error("SVG element not found");
  }
  const rect = svgEl.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  // Set width and height explictly since in firefox it gets set to 0
  // if the width and height are not expilcitly set
  // eg in some cases like er Diagram, gnatt, width and height is set as 100%
  // which sets the dimensions as 0 in firefox and thus the diagram isn't rendered
  svgEl.setAttribute("width", `${width}`);
  svgEl.setAttribute("height", `${height}`);

  // Convert SVG to image
  const mimeType = "image/svg+xml";
  const decoded = unescape(encodeURIComponent(svgEl.outerHTML));
  const base64 = btoa(decoded);
  const dataURL = `data:image/svg+xml;base64,${base64}`;

  const graphImage: GraphImage = {
    type: "graphImage",
    mimeType,
    dataURL,
    width,
    height,
  };

  return graphImage;
};

export const parseMermaid = async (
  definition: string,
  config: MermaidConfig = MERMAID_CONFIG
): Promise<Flowchart | GraphImage | Sequence | Class | Architecture> => {
  mermaid.initialize({ ...MERMAID_CONFIG, ...config });

  // Check if this is an architecture diagram
  const isArchitectureBeta = definition.trim().startsWith('architecture-beta');

  let diagram;

  if (isArchitectureBeta) {
    // For architecture, try native parsing first, then fallback to flowchart for DOM extraction
    try {
      diagram = await mermaid.mermaidAPI.getDiagramFromText(
        encodeEntities(definition)
      );
    } catch (error) {
      // If native parsing fails, try parsing as flowchart for DOM extraction
      try {
        const flowchartDefinition = definition.replace('architecture-beta', 'flowchart TD');
        diagram = await mermaid.mermaidAPI.getDiagramFromText(
          encodeEntities(flowchartDefinition)
        );
      } catch (flowchartError) {
        // If that also fails, create a minimal diagram for DOM rendering
        const minimalDefinition = 'flowchart TD\nA[Architecture Diagram]';
        diagram = await mermaid.mermaidAPI.getDiagramFromText(
          encodeEntities(minimalDefinition)
        );
      }
    }
  } else {
    // Normal parsing for non-architecture diagrams
    diagram = await mermaid.mermaidAPI.getDiagramFromText(
      encodeEntities(definition)
    );
  }

  // Render the SVG diagram
  const renderDefinition = (isArchitectureBeta && diagram.type !== 'architecture')
    ? definition.replace('architecture-beta', 'flowchart TD')
    : definition;

  const { svg } = await mermaid.render("mermaid-to-excalidraw", renderDefinition);

  // Append Svg to DOM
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
    case "architecture": {
      // Parse with our custom architecture parser for native architecture-beta support
      data = parseMermaidArchitectureDiagram(diagram, svgContainer, definition);
      break;
    }
    case "flowchart-v2": {
      if (isArchitectureBeta) {
        // Parse with our custom architecture parser (fallback for when native parsing fails)
        data = parseMermaidArchitectureDiagram(diagram, svgContainer, definition);
      } else {
        data = parseMermaidFlowChartDiagram(diagram, svgContainer);
      }
      break;
    }

    case "sequence": {
      data = parseMermaidSequenceDiagram(diagram, svgContainer);
      break;
    }

    case "classDiagram": {
      data = parseMermaidClassDiagram(diagram, svgContainer);
      break;
    }
    // fallback to image if diagram type not-supported
    default: {
      data = convertSvgToGraphImage(svgContainer);
    }
  }
  svgContainer.remove();

  return data;
};
