import { useState } from 'react';
import useFlowStore from '../store/flowStore';
import { clsx } from 'clsx';
import { Trash2, X } from 'lucide-react';
import type { FlowNode } from '../store/flowStore';

function NodeProperties({ node }: { node: FlowNode }) {
  const { edges, updateNodeData, updateNodeId, setEdges, deleteNode } = useFlowStore();
  const [nodeId, setNodeId] = useState(node.id);
  const [idError, setIdError] = useState('');

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setNodeId(e.target.value);
      setIdError('');
  }

  const handleIdBlur = () => {
      if (nodeId !== node.id) {
          try {
              updateNodeId(node.id, nodeId);
          } catch (err: unknown) {
              if (err instanceof Error) {
                  setIdError(err.message);
              } else {
                  setIdError('An unknown error occurred.');
              }
              setNodeId(node.id); 
          }
      }
  }

  const outgoingEdges = edges.filter((e) => e.source === node.id);

  return (
    <div className="border-l border-gray-200 bg-white flex flex-col h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-semibold text-lg text-gray-800">Node Properties</h2>
      </div>

      <div className="p-4 space-y-4">
        {/* Node ID */}
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Node ID</label>
          <input
            type="text"
            value={nodeId}
            onChange={handleIdChange}
            onBlur={handleIdBlur}
            className={clsx(
              "w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2",
              idError ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200"
            )}
          />
          {idError && <div className="text-xs text-red-500 mt-1">{idError}</div>}
        </div>

        {/* Node Label/Name */}
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Name</label>
          <input
            type="text"
            value={node.data.label}
            onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Description</label>
          <textarea
            value={node.data.description || ''}
            onChange={(e) => updateNodeData(node.id, { description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 min-h-[80px]"
            placeholder="Describe what this node does..."
          />
          {!node.data.description && (
              <div className="text-xs text-amber-500 mt-1">Description is required.</div>
          )}
        </div>

        <div className="pt-4 border-t border-gray-100">
             <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-medium text-gray-500 uppercase">Outgoing Edges</label>
             </div>
             
             {outgoingEdges.length === 0 ? (
                 <div className="text-sm text-gray-400 italic mb-2">No outgoing edges</div>
             ) : (
                 <div className="space-y-3">
                     {outgoingEdges.map((edge) => (
                         <div key={edge.id} className="bg-gray-50 p-2 rounded border border-gray-200 relative group">
                             <button 
                                onClick={() => {
                                    setEdges(edges.filter((e) => e.id !== edge.id));
                                }}
                                className="absolute top-1 right-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                 <X size={14} />
                             </button>
                             <div className="text-xs text-gray-500 mb-1">Target: <span className="font-medium text-gray-700">{edge.target}</span></div>
                             <input 
                                type="text"
                                placeholder="Condition..."
                                value={edge.data?.label || ''} 
                                onChange={(e) => {
                                    const newLabel = e.target.value;
                                    setEdges(edges.map((ed) => 
                                        ed.id === edge.id 
                                        ? { ...ed, label: newLabel, data: { ...ed.data, label: newLabel } } 
                                        : ed
                                    ));
                                }}
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400"
                             />
                         </div>
                     ))}
                 </div>
             )}
        </div>

        <div className="pt-4 mt-auto">
            <button 
                onClick={() => deleteNode(node.id)}
                disabled={!!node.data.isStart}
                className={clsx(
                  "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-colors text-sm font-medium",
                  node.data.isStart 
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                    : "bg-red-50 text-red-600 hover:bg-red-100"
                )}
                title={node.data.isStart ? "Start node cannot be deleted" : "Delete Node"}
            >
                <Trash2 size={16} />
                Delete Node
            </button>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { nodes } = useFlowStore();
  const selectedNode = nodes.find((n) => n.selected);
  
  if (!selectedNode) {
    return (
      <div className="border-l border-gray-200 bg-gray-50 p-4 text-gray-500 text-sm">
        Click a node to edit its properties.
      </div>
    );
  }

  return <NodeProperties key={selectedNode.id} node={selectedNode} />;
}