import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useReactFlow,
  ReactFlowProvider,
  Panel,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import useFlowStore from '../store/flowStore';
import CustomNode from './CustomNode';
import type { FlowNode } from '../store/flowStore';

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

function FlowCanvas() {
  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange, 
    onConnect, 
    addNode 
  } = useFlowStore();

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');

      // check if the dropped element is valid
      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      
      const newNodeId = crypto.randomUUID();
      const isStart = nodes.length === 0;

      const newNode: FlowNode = {
        id: newNodeId,
        type: 'custom',
        position,
        data: { label: `Node ${nodes.length + 1}`, isStart, description: '' },
      };

      addNode(newNode);
    },
    [screenToFlowPosition, nodes.length, addNode],
  );

  return (
    <div className="w-full h-full" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        onDragOver={onDragOver}
        onDrop={onDrop}
        deleteKeyCode={["Backspace", "Delete"]}
      >
        <Controls />
        <Background />
        <Panel position="top-right" className="bg-white p-2 rounded shadow-md border border-gray-200">
            <div className="text-sm font-medium mb-1">Drag to Add Node</div>
            <div 
                className="cursor-move bg-blue-500 text-white px-3 py-1 rounded text-center text-sm"
                onDragStart={(event) => {
                    event.dataTransfer.setData('application/reactflow', 'custom');
                    event.dataTransfer.effectAllowed = 'move';
                }}
                draggable
            >
                New Node
            </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}

export default function FlowCanvasWrapper() {
    return (
        <ReactFlowProvider>
            <FlowCanvas />
        </ReactFlowProvider>
    )
}