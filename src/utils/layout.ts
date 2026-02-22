import type { FlowNode, FlowEdge } from '../store/flowStore';
import type { OutputNode } from '../types/schema';

export const generateLayout = (importedNodes: OutputNode[]): { nodes: FlowNode[], edges: FlowEdge[] } => {
    const nodes: FlowNode[] = [];
    const edges: FlowEdge[] = [];
    const nodeMap = new Map<string, OutputNode>();
    
    importedNodes.forEach(node => nodeMap.set(node.id, node));

    const levels = new Map<string, number>();
    const visited = new Set<string>();
    const queue: { id: string, level: number }[] = [];

    // Find start node
    // nodes with no incoming edges are roots
    const incomingEdges = new Set<string>();
    importedNodes.forEach(n => {
        n.edges.forEach(e => incomingEdges.add(e.to_node_id));
    });

    const roots = importedNodes.filter(n => !incomingEdges.has(n.id));
    // If no roots (cycle), pick first one
    const startNodes = roots.length > 0 ? roots : [importedNodes[0]];

    startNodes.forEach(node => {
        queue.push({ id: node.id, level: 0 });
        visited.add(node.id);
    });
    
    // Add any unvisited nodes to queue eventually to handle disconnected components
    const allNodeIds = new Set(importedNodes.map(n => n.id));

    // BFS for levels
    let head = 0;
    while(head < queue.length || visited.size < importedNodes.length) {
        if (head >= queue.length) {
            // Find unvisited
            const unvisited = Array.from(allNodeIds).find(id => !visited.has(id));
            if (unvisited) {
                queue.push({ id: unvisited, level: 0 });
                visited.add(unvisited);
            } else {
                break; 
            }
        }

        const { id, level } = queue[head++];
        levels.set(id, level);

        const node = nodeMap.get(id);
        if (node) {
            node.edges.forEach(edge => {
                if (!visited.has(edge.to_node_id)) {
                    visited.add(edge.to_node_id);
                    queue.push({ id: edge.to_node_id, level: level + 1 });
                }
            });
        }
    }

    // Position nodes based on levels
    const levelCounts = new Map<number, number>();
    
    // Convert to FlowNodes
    importedNodes.forEach((node, index) => {
        const level = levels.get(node.id) || 0;
        const count = levelCounts.get(level) || 0;
        levelCounts.set(level, count + 1);

        const x = level * 300; // Horizontal spacing
        const y = count * 150; // Vertical spacing

        nodes.push({
            id: node.id,
            type: 'custom',
            position: { x, y },
            data: { 
                label: node.id,
                description: node.description || '',
                isStart: index === 0
            }
        });
        
        nodes[nodes.length - 1].data.isStart = index === 0;

        // Edges
        node.edges.forEach(edge => {
            edges.push({
                id: `e${node.id}-${edge.to_node_id}`,
                source: node.id,
                target: edge.to_node_id,
                label: edge.condition,
                type: 'smoothstep',
                markerEnd: { type: 'arrowclosed' }, // using string for markerEnd type often safer in raw object
                data: { label: edge.condition }
            });
        });
    });

    return { nodes, edges };
};
