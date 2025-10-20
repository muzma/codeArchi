import { ExcalidrawConfig } from "./index.js";
import { FlowchartToExcalidrawSkeletonConverter } from "./converter/types/flowchart.js";
import { GraphImageConverter } from "./converter/types/graphImage.js";
import { GraphImage, MermaidToExcalidrawResult } from "./interfaces.js";
import { SequenceToExcalidrawSkeletonConvertor } from "./converter/types/sequence.js";
import { Sequence } from "./parser/sequence.js";
import { Flowchart } from "./parser/flowchart.js";
import { Class } from "./parser/class.js";
import { Architecture } from "./parser/architecture.js";
import { classToExcalidrawSkeletonConvertor } from "./converter/types/class.js";
import { ArchitectureToExcalidrawSkeletonConverter } from "./converter/types/architecture.js";

export const graphToExcalidraw = (
  graph: Flowchart | GraphImage | Sequence | Class | Architecture,
  options: ExcalidrawConfig = {}
): MermaidToExcalidrawResult => {
  switch (graph.type) {
    case "graphImage": {
      return GraphImageConverter.convert(graph, options);
    }

    case "flowchart": {
      return FlowchartToExcalidrawSkeletonConverter.convert(graph, options);
    }

    case "sequence": {
      return SequenceToExcalidrawSkeletonConvertor.convert(graph, options);
    }

    case "class": {
      return classToExcalidrawSkeletonConvertor.convert(graph, options);
    }

    case "architecture": {
      return ArchitectureToExcalidrawSkeletonConverter.convert(graph, options);
    }

    default: {
      throw new Error(
        `graphToExcalidraw: unknown graph type "${
          (graph as any).type
        }, only flowcharts, sequences, classes, and architecture diagrams are supported!"`
      );
    }
  }
};
