import useFlowStore from '../store/flowStore';
import { validateFlow, type ValidationError, flowSchema } from '../utils/validation';
import { clsx } from 'clsx';
import { useMemo, useRef, useState } from 'react';
import { Upload, Download, Copy, AlertCircle, CheckCircle } from 'lucide-react';

export default function JsonPreview() {
    const { nodes, edges, importFlow } = useFlowStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState<'validation' | 'json'>('validation');
    
    // Validate only when nodes/edges change
    const errors: ValidationError[] = useMemo(() => validateFlow(nodes, edges), [nodes, edges]);

    // Transform to user schema
    const flowJson = useMemo(() => {
        return nodes.map(node => ({
            id: node.id,
            description: node.data.description,
            edges: edges
                .filter(e => e.source === node.id)
                .map(e => ({
                    to_node_id: e.target,
                    condition: e.data?.label || '',
                }))
        }));
    }, [nodes, edges]);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                
                // Validate imported JSON structure (basic check)
                const result = flowSchema.shape.nodes.safeParse(json);
                
                if (result.success) {
                    importFlow(result.data);
                } else {
                    alert("Invalid JSON structure: " + result.error.message);
                }

            } catch (err) {
                alert("Failed to parse JSON file.");
                console.error(err);
            }
            
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
        };
        reader.readAsText(file);
    };

    const downloadJson = () => {
        const blob = new Blob([JSON.stringify(flowJson, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `flow-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const copyJson = () => {
        navigator.clipboard.writeText(JSON.stringify(flowJson, null, 2));
    };

    return (
        <div className="w-full h-full border-l border-gray-200 bg-gray-50 flex flex-col font-sans">
             {/* Tabs Header */}
            <div className="flex border-b border-gray-200 bg-white">
                <button 
                    onClick={() => setActiveTab('validation')}
                    className={clsx(
                        "flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors flex items-center justify-center gap-2",
                        activeTab === 'validation' ? "border-blue-500 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    )}
                >
                    Validation
                    {errors.length > 0 && (
                        <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">{errors.length}</span>
                    )}
                </button>
                <button 
                    onClick={() => setActiveTab('json')}
                    className={clsx(
                        "flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors",
                        activeTab === 'json' ? "border-blue-500 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    )}
                >
                    JSON
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 relative">
                {activeTab === 'validation' && (
                    <div className="space-y-3">
                         {errors.length > 0 ? (
                            <>
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Issues Found</div>
                                {errors.map((err, idx) => (
                                    <div key={idx} className={clsx(
                                        "text-xs p-3 rounded-md border flex items-start gap-2",
                                        err.type === 'error' ? "bg-red-50 border-red-200 text-red-800" : "bg-amber-50 border-amber-200 text-amber-800"
                                    )}>
                                        <AlertCircle size={14} className={clsx("mt-0.5 shrink-0", err.type === 'error' ? "text-red-600" : "text-amber-600")} />
                                        <span className="leading-snug">{err.message}</span>
                                    </div>
                                ))}
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-40 text-center text-gray-500">
                                <CheckCircle size={32} className="text-green-500 mb-2" />
                                <div className="text-sm font-medium text-green-700">All checks passed!</div>
                                <div className="text-xs mt-1">Your flow configuration is valid.</div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'json' && (
                    <div className="h-full flex flex-col">
                        <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-gray-200">
                             <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileChange} 
                                accept=".json" 
                                className="hidden" 
                            />
                            <button 
                                onClick={handleImportClick}
                                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded border border-gray-300 shadow-sm transition-all active:scale-95"
                                title="Import JSON"
                            >
                                <Upload size={14} /> Import
                            </button>
                            <button 
                                onClick={downloadJson}
                                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded border border-gray-300 shadow-sm transition-all active:scale-95"
                                title="Download JSON"
                            >
                                <Download size={14} /> Download
                            </button>
                            <button 
                                onClick={copyJson}
                                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded border border-gray-300 shadow-sm transition-all active:scale-95"
                                title="Copy to Clipboard"
                            >
                                <Copy size={14} /> Copy
                            </button>
                        </div>
                        <div className="flex-1 relative">
                            <pre className="absolute inset-0 bg-slate-900 text-blue-300 p-4 rounded-lg text-[10px] leading-relaxed overflow-auto font-mono shadow-inner border border-slate-800">
                                {JSON.stringify(flowJson, null, 2)}
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
