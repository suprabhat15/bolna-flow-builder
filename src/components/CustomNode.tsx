import { Handle, Position, type NodeProps } from '@xyflow/react';
import { clsx } from 'clsx';
import type { FlowNode } from '../store/flowStore';

export default function CustomNode({ data, selected }: NodeProps<FlowNode>) {
  return (
    <div
      className={clsx(
        "px-4 py-2 shadow-md rounded-md bg-white border-2 min-w-[150px]",
        selected ? "border-blue-500" : "border-gray-200",
        data.isStart && "border-green-500 bg-green-50"
      )}
    >
      {/* Target Handle (Input) */}
      {!data.isStart && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-gray-400"
        />
      )}
      
      <div className="flex flex-col">
        <div className="font-bold text-sm text-gray-700 flex items-center justify-between">
            {data.label}
            {data.isStart && <span className="text-[10px] bg-green-200 text-green-800 px-1 rounded ml-2">START</span>}
        </div>
        {data.description && (
            <div className="text-xs text-gray-500 mt-1 truncate max-w-[140px]">{data.description}</div>
        )}
      </div>

      {/* Source Handle (Output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-gray-400"
      />
    </div>
  );
}
