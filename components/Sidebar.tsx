
import React from 'react';
import { TOOLS } from '../constants';
import { ToolType } from '../types';
import { MousePointer2, Hand, Square, ArrowUpRight, Pencil, Type, Table, Eraser, StickyNote } from 'lucide-react';

interface SidebarProps {
  currentTool: ToolType;
  setCurrentTool: (tool: ToolType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentTool, setCurrentTool }) => {
  const categories = [
    { id: 'select', icon: <MousePointer2 size={20} />, label: 'Select' },
    { id: 'pan', icon: <Hand size={20} />, label: 'Pan' },
    { id: 'pencil', icon: <Pencil size={20} />, label: 'Draw' },
    { id: 'rect', icon: <Square size={20} />, label: 'Shapes' },
    { id: 'line', icon: <ArrowUpRight size={20} />, label: 'Connector' },
    { id: 'text', icon: <Type size={20} />, label: 'Text' },
    { id: 'sticky', icon: <StickyNote size={20} />, label: 'Sticky' },
    { id: 'table', icon: <Table size={20} />, label: 'Table' },
    { id: 'eraser', icon: <Eraser size={20} />, label: 'Eraser' },
  ];

  return (
    <aside className="w-16 flex flex-col items-center py-4 bg-white border-r border-gray-200 shadow-sm z-20">
      <div className="flex flex-col gap-2">
        {categories.map((tool) => (
          <button
            key={tool.id}
            title={tool.label}
            onClick={() => setCurrentTool(tool.id as ToolType)}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 ${
              currentTool === tool.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            {tool.icon}
          </button>
        ))}
      </div>
      
      <div className="mt-auto border-t border-gray-100 pt-4 w-full flex flex-col items-center gap-4">
        <div className="w-8 h-8 rounded bg-gray-50 flex items-center justify-center text-[10px] font-bold text-gray-400">
          V1.2
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
