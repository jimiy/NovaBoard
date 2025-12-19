
import React, { useState } from 'react';
import { SHAPE_LIBRARY } from '../constants';
import { ToolType } from '../types';
import { Search, X, ChevronDown, ChevronRight, Settings2 } from 'lucide-react';

interface ShapeLibraryProps {
  onSelectShape: (type: ToolType) => void;
  onClose: () => void;
}

const ShapeLibrary: React.FC<ShapeLibraryProps> = ({ onSelectShape, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    flowchart: true,
    basic: true,
    direction: true,
    lines: true
  });

  const toggleCategory = (cat: string) => {
    setExpanded(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div className="absolute top-0 left-16 bottom-0 w-72 bg-white border-r border-gray-200 shadow-xl z-50 flex flex-col animate-in slide-in-from-left duration-200">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">图形库</span>
            <span className="text-xs font-medium text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100 flex items-center gap-1">
                主题 👑
            </span>
        </div>
        <div className="flex items-center gap-1">
            <button className="p-1.5 hover:bg-gray-100 rounded text-gray-500"><Settings2 size={16} /></button>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded text-gray-500"><X size={16} /></button>
        </div>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="搜索图形" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
        {Object.entries(SHAPE_LIBRARY).map(([key, cat]) => (
          <div key={key}>
            <button 
              onClick={() => toggleCategory(key)}
              className="flex items-center gap-1 w-full text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 hover:text-gray-800 transition-colors"
            >
              {expanded[key] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              {cat.title}
            </button>
            
            {expanded[key] && (
              <div className="grid grid-cols-4 gap-2">
                {cat.items.map(item => (
                  <button
                    key={item.id}
                    title={item.label}
                    onClick={() => onSelectShape(item.id as ToolType)}
                    className="aspect-square flex flex-col items-center justify-center p-1 hover:bg-blue-50 hover:border-blue-200 border border-transparent rounded-lg transition-all group"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-700 group-hover:text-blue-600">
                      {renderPreview(item.id as ToolType)}
                    </svg>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Simplified preview helper for the sidebar icons
function renderPreview(type: ToolType) {
    switch(type) {
        case 'rect': return <rect x="4" y="4" width="16" height="16" rx="2" />;
        case 'circle': return <circle cx="12" cy="12" r="8" />;
        case 'diamond': return <path d="M12 4L20 12L12 20L4 12Z" />;
        case 'document': return <path d="M4 4H20V16Q16 20 12 16Q8 12 4 16Z" />;
        case 'parallelogram': return <path d="M6 4H20L18 20H4Z" />;
        case 'stadium': return <rect x="4" y="8" width="16" height="8" rx="4" />;
        case 'database': return <path d="M4 6Q12 2 20 6V18Q12 22 4 18V6 M4 6Q12 10 20 6" />;
        case 'trapezoid': return <path d="M8 4H16L20 20H4Z" />;
        case 'hexagon': return <path d="M12 4L20 8V16L12 20L4 16V8Z" />;
        case 'pentagon': return <path d="M12 4L20 10L17 20H7L4 10Z" />;
        case 'star': return <path d="M12 4L14 10H20L15 14L17 20L12 16L7 20L9 14L4 10H10Z" />;
        case 'cross': return <path d="M9 4H15V9H20V15H15V20H9V15H4V9H9Z" />;
        case 'arrow-right': return <path d="M4 12H20M20 12L14 6M20 12L14 18" />;
        case 'arrow-left': return <path d="M20 12H4M4 12L10 6M4 12L10 18" />;
        case 'double-arrow': return <path d="M4 12H20M4 12L8 8M4 12L8 16M20 12L16 8M20 12L16 16" />;
        case 'direction-right': return <path d="M4 8H14L20 12L14 16H4Z" />;
        case 'direction-left': return <path d="M20 8H10L4 12L10 16H20Z" />;
        case 'h-line': return <line x1="4" y1="12" x2="20" y2="12" />;
        case 'v-line': return <line x1="12" y1="4" x2="12" y2="20" />;
        case 'triangle': return <path d="M12 4L20 20H4Z" />;
        case 'semicircle': return <path d="M4 12A8 8 0 0 1 20 12Z" />;
        default: return <rect x="6" y="6" width="12" height="12" />;
    }
}

export default ShapeLibrary;
