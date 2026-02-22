export interface OutputEdge {
  to_node_id: string;
  condition: string;
  parameters?: Record<string, string>;
}

export interface OutputNode {
  id: string;
  description: string;
  edges: OutputEdge[];
}

export interface OutputFlow {
  nodes: OutputNode[];
}
