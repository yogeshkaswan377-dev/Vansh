import { forwardRef, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PersonNode } from "./PersonNode";
import { useTreeLayout } from "@/hooks/useTreeLayout";
import type { PersonDTO } from "@vansh/shared-types";

const nodeTypes = { person: PersonNode };

interface TreeCanvasProps {
  persons: PersonDTO[];
  selfId: string | null;
  selectedId: string | null;
  onSelect: (personId: string | null) => void;
}

export const TreeCanvas = forwardRef<HTMLDivElement, TreeCanvasProps>(
  function TreeCanvas({ persons, selfId, selectedId, onSelect }, ref) {
    const { nodes, edges } = useTreeLayout(persons, selfId, selectedId);

    const handleNodeClick: NodeMouseHandler<Node> = useCallback(
      (_e, node) => onSelect(node.id),
      [onSelect],
    );

    const handlePaneClick = useCallback(() => onSelect(null), [onSelect]);

    return (
      <div ref={ref} className="h-full w-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={handleNodeClick}
          onPaneClick={handlePaneClick}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} color="#e2e8f0" />
          <Controls showInteractive={false} className="vansh-export-hide" />
          <MiniMap
            pannable
            zoomable
            className="vansh-export-hide"
            nodeColor={(n) => {
              const d = n.data as { isSelf?: boolean };
              return d.isSelf ? "#f59e0b" : "#cbd5e1";
            }}
          />
        </ReactFlow>
      </div>
    );
  },
);