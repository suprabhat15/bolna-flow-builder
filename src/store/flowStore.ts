import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
    MarkerType,
  } from '@xyflow/react';
  import { generateLayout } from '../utils/layout';
  import type { OutputNode } from '../types/schema';
  
  export type FlowNodeData = {
    label: string;
    description?: string;
    isStart?: boolean;
  };
  
  export type FlowNode = Node<FlowNodeData>;
  export type FlowEdge = Edge<{ label?: string }>;
  
  interface FlowState {
    nodes: FlowNode[];
    edges: FlowEdge[];
    onNodesChange: OnNodesChange<FlowNode>;
    onEdgesChange: OnEdgesChange<FlowEdge>;
    onConnect: OnConnect;
    addNode: (node: FlowNode) => void;
    updateNodeData: (id: string, data: Partial<FlowNodeData>) => void;
    updateEdgeData: (id: string, data: Partial<{ label: string }>) => void;
    setNodes: (nodes: FlowNode[]) => void;
    setEdges: (edges: FlowEdge[]) => void;
    deleteNode: (id: string) => void;
    updateNodeId: (oldId: string, newId: string) => void;
    importFlow: (nodes: OutputNode[]) => void;
  }
  
  const useFlowStore = create<FlowState>((set, get) => ({
    nodes: [],
    edges: [],
    onNodesChange: (changes) => {
      const nodes = get().nodes;
      const startNodeId = nodes.find((n) => n.data.isStart)?.id;
      
      const filteredChanges = changes.filter((change) => {
        if (change.type === 'remove' && change.id === startNodeId) {
            return false;
        }
        return true;
      });

      set({
        nodes: applyNodeChanges(filteredChanges, nodes),
      });
    },
    onEdgesChange: (changes) => {
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },
    onConnect: (connection: Connection) => {
      const edge: FlowEdge = { 
          ...connection, 
          id: `e${connection.source}-${connection.target}`, 
          type: 'smoothstep', 
          markerEnd: { type: MarkerType.ArrowClosed },
          label: 'New Condition',
          data: { label: 'New Condition' }
      };
      set({
        edges: addEdge(edge, get().edges) as FlowEdge[],
      });
    },
    addNode: (node) => {
      set({ nodes: [...get().nodes, node] });
    },
    updateNodeData: (id, data) => {
      set({
        nodes: get().nodes.map((node) => {
          if (node.id === id) {
            return { ...node, data: { ...node.data, ...data } };
          }
          return node;
        }),
      });
    },
    updateEdgeData: (id, data) => {
        set({
            edges: get().edges.map((edge) => {
                if (edge.id === id) {
                    return { 
                        ...edge, 
                        label: data.label ?? edge.label,
                        data: { ...edge.data, ...data }
                    };
                }
                return edge;
            })
        })
    },
    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),
    deleteNode: (id: string) => {
        const nodes = get().nodes;
        const node = nodes.find(n => n.id === id);
        if (node?.data.isStart) return;

        set({
            nodes: nodes.filter((n) => n.id !== id),
            edges: get().edges.filter((e) => e.source !== id && e.target !== id)
        })
    },
    updateNodeId: (oldId, newId) => {
        const { nodes, edges } = get();
        if (nodes.some((n) => n.id === newId)) {
            throw new Error(`Node ID "${newId}" already exists.`);
        }
        
        set({
            nodes: nodes.map((node) => node.id === oldId ? { ...node, id: newId } : node),
            edges: edges.map((edge) => {
                const newEdge = { ...edge };
                if (edge.source === oldId) newEdge.source = newId;
                if (edge.target === oldId) newEdge.target = newId;
                return newEdge;
            })
        });
    },
    importFlow: (importedNodes) => {
        const { nodes, edges } = generateLayout(importedNodes);
        set({ nodes, edges });
    }
  }));
  
  export default useFlowStore;
  