import FlowCanvasWrapper from './components/FlowCanvas';
import Sidebar from './components/Sidebar';
import JsonPreview from './components/JsonPreview';

function App() {
  return (
    <div className="w-screen h-screen flex flex-row overflow-hidden bg-gray-50">
      {/* Canvas Area (Flexible) */}
      <div className="flex-1 h-full relative border-r border-gray-200 shadow-inner">
        <FlowCanvasWrapper />
      </div>

      {/* Right Column (Fixed Width) */}
      <div className="w-[400px] h-full flex flex-col bg-white shadow-xl z-20">
        
        {/* Top: Sidebar (Properties) - Takes remaining space */}
        <div className="flex-1 overflow-hidden relative">
             <Sidebar />
        </div>

        {/* Bottom: JSON Preview - Fixed height or flexible? Let's give it fixed height for now */}
        <div className="h-[400px] border-t border-gray-200 overflow-hidden relative">
             <JsonPreview />
        </div>
      </div>
    </div>
  );
}

export default App;