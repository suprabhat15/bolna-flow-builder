import { z } from 'zod';
import type { FlowNode, FlowEdge } from '../store/flowStore';

export const edgeSchema = z.object({
  to_node_id: z.string(),
  condition: z.string().min(1, "Condition is required"),
  parameters: z.record(z.string(), z.string()).optional(),
});

export const nodeSchema = z.object({
  id: z.string().min(1, "ID is required"),
  description: z.string().min(1, "Description is required"),
  edges: z.array(edgeSchema),
});

export const flowSchema = z.object({
  nodes: z.array(nodeSchema),
});

export type ValidationError = {
  nodeId?: string;
  message: string;
  type: 'error' | 'warning';
};

export const validateFlow = (nodes: FlowNode[], edges: FlowEdge[]): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Check for start node
  const startNodes = nodes.filter((n) => n.data.isStart);
  if (startNodes.length === 0 && nodes.length > 0) {
    errors.push({ message: "No start node defined.", type: 'error' });
  }
  if (startNodes.length > 1) {
      errors.push({ message: "Multiple start nodes found.", type: 'error' });
  }

  // Check valid nodes
  nodes.forEach((node) => {
    if (!node.data.description || node.data.description.trim() === "") {
      errors.push({ nodeId: node.id, message: `Node "${node.id}": Description is required.`, type: 'error' });
    }
  });

  // Check disconnected nodes (Warning)
  if (startNodes.length > 0) {
      const visited = new Set<string>();
      const queue = [startNodes[0].id];
      visited.add(startNodes[0].id);

      while (queue.length > 0) {
          const currentId = queue.shift()!;
          const outgoing = edges.filter((e) => e.source === currentId);
          for (const edge of outgoing) {
              if (!visited.has(edge.target)) {
                  visited.add(edge.target);
                  queue.push(edge.target);
              }
          }
      }

      const unreached = nodes.filter((n) => !visited.has(n.id));
      unreached.forEach((n) => {
          errors.push({ nodeId: n.id, message: `Node "${n.id}" is unreachable from Start.`, type: 'warning' });
      });
  }

  return errors;
};