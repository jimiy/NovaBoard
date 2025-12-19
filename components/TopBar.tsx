
import React from 'react';
import { 
  Download, Upload, Undo2, Redo2, ZoomIn, ZoomOut, Maximize,
  Share2, User, Grid3X3, Dot, Monitor
} from 'lucide-react';
import { ViewState } from '../types';

interface TopBarProps {
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  viewState: ViewState;
  setViewState: React.Dispatch<React.SetStateAction<ViewState>>;
}

const TopBar: React.FC<TopBarProps> = ({ 
  onExport, onImport, onUndo, onRedo, canUndo, canRedo, viewState, setViewState 
}) => {
  const zoomIn = () => setViewState(prev => ({ ...prev, scale: Math.min(prev.scale + 0.1, 4) }));
  const zoomOut = () => setViewState(prev => ({ ...prev, scale: Math.max(prev.scale - 0.1, 0.25) }));
  const resetView = () => setViewState({ x: 0, y: 0, scale: 1, background: viewState.background });
  
  const toggleBg = () => {
    const next: ViewState['background'][] = ['dots', 'grid', 'none'];
    const currIdx = next.indexOf(viewState.background);
    setViewState(prev => ({ ...prev, background: next[(currIdx + 1) % next.length] }));
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-30 shadow-sm">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Share2 size={18} className="rotate-90" />
          </div>
          <span className="font-bold text-gray-800 text-lg hidden md:inline">NovaBoard</span>
        </div>
        
        <div className="flex items-center bg-gray-100 rounded-lg px-2 py-1 gap-1">
          <button 
            disabled={!canUndo}
            onClick={onUndo}
            className={`p-1.5 rounded hover:bg-white transition-colors ${!canUndo ? 'opacity-30 cursor-not-allowed' : 'text-gray-600'}`}
          >
            <Undo2 size={18} />
          </button>
          <button 
            disabled={!canRedo}
            onClick={onRedo}
            className={`p-1.5 rounded hover:bg-white transition-colors ${!canRedo ? 'opacity-30 cursor-not-allowed' : 'text-gray-600'}`}
          >
            <Redo2 size={18} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-full px-1 py-1">
          <button onClick={zoomOut} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-white rounded-full"><ZoomOut size={16} /></button>
          <button onClick={resetView} className="px-2 text-[10px] font-bold text-gray-700 hover:bg-white rounded py-1">{Math.round(viewState.scale * 100)}%</button>
          <button onClick={zoomIn} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-white rounded-full"><ZoomIn size={16} /></button>
          <div className="w-[1px] h-4 bg-gray-200 mx-1"></div>
          <button onClick={toggleBg} className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-white rounded-full">
            {viewState.background === 'dots' ? <Dot size={18} /> : viewState.background === 'grid' ? <Grid3X3 size={18} /> : <Monitor size={18} />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors">
            <Upload size={20} />
            <input type="file" className="hidden" accept=".json" onChange={onImport} />
          </label>
          <button 
            onClick={onExport}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <Download size={20} />
          </button>
          <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>
          <button className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            Share
          </button>
          <button className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white">
            <User size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
