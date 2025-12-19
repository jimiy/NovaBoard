
import React from 'react';
import { WhiteboardElement } from '../types';
import { COLORS, FILL_COLORS } from '../constants';
import { Type, Move, RotateCcw, Trash2, Layers, CaseSensitive } from 'lucide-react';

interface PropertiesPanelProps {
  element: WhiteboardElement | undefined;
  updateElement: (id: string, updates: Partial<WhiteboardElement>) => void;
  finalizeUpdate: () => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ element, updateElement, finalizeUpdate }) => {
  if (!element) return null;

  const hasFill = [
    'rect', 'circle', 'oval', 'diamond', 'star', 'document', 'parallelogram', 
    'stadium', 'database', 'trapezoid', 'hexagon', 'pentagon', 'sticky', 'table', 'triangle', 'semicircle'
  ].includes(element.type);

  const hasTextProps = ['text', 'sticky', 'line'].includes(element.type);

  const applyStyle = (updates: any) => {
    updateElement(element.id, { style: { ...element.style, ...updates } });
    setTimeout(finalizeUpdate, 0);
  };

  const handleRotate = () => {
    const nextRotation = (element.rotation + 90) % 360;
    updateElement(element.id, { rotation: nextRotation });
    setTimeout(finalizeUpdate, 0);
  };

  return (
    <div className="absolute top-20 right-6 w-64 bg-white shadow-xl rounded-2xl border border-gray-200 p-4 z-40 transition-all">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
        <span className="text-sm font-bold text-gray-700 uppercase tracking-tight">Properties</span>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{element.type}</span>
      </div>

      <div className="space-y-6 custom-scrollbar max-h-[70vh] overflow-y-auto pr-1">
        {/* Color Palette */}
        <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Primary Color</label>
            <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                    <button 
                        key={c}
                        onClick={() => applyStyle({ stroke: c, color: hasTextProps ? c : element.style.color })}
                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${element.style.stroke === c ? 'border-blue-500 shadow-md ring-2 ring-blue-100' : 'border-white shadow-sm'}`}
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>
        </div>

        {hasFill && (
            <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Fill Color</label>
                <div className="flex flex-wrap gap-2">
                    {FILL_COLORS.map(c => (
                        <button 
                            key={c}
                            onClick={() => applyStyle({ fill: c })}
                            className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${element.style.fill === c ? 'border-blue-500 shadow-md ring-2 ring-blue-100' : 'border-white shadow-sm'} ${c === 'transparent' ? 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")]' : ''}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
            </div>
        )}

        {/* Font Properties for lines/text/sticky */}
        {hasTextProps && (
          <div className="p-3 bg-gray-50 rounded-xl space-y-4">
             <div className="flex items-center gap-2 mb-1">
                <CaseSensitive size={14} className="text-gray-400" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Text Style</span>
             </div>
             
             <div>
                <label className="text-[10px] font-bold text-gray-500 mb-1 block">Font Size: {element.style.fontSize || 14}px</label>
                <input 
                    type="range" min="8" max="72" step="2"
                    value={element.style.fontSize || 14}
                    onChange={(e) => updateElement(element.id, { style: { ...element.style, fontSize: parseInt(e.target.value) } })}
                    onMouseUp={finalizeUpdate}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
             </div>

             <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                    <button 
                        key={c}
                        onClick={() => applyStyle({ color: c })}
                        className={`w-5 h-5 rounded border border-gray-200 ${element.style.color === c ? 'ring-2 ring-blue-400' : ''}`}
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>
          </div>
        )}

        <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Stroke Width: {element.style.strokeWidth}px</label>
            <input 
                type="range" min="1" max="20" step="1"
                value={element.style.strokeWidth}
                onChange={(e) => updateElement(element.id, { style: { ...element.style, strokeWidth: parseInt(e.target.value) } })}
                onMouseUp={finalizeUpdate}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
        </div>

        <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Opacity: {Math.round(element.style.opacity * 100)}%</label>
            <input 
                type="range" min="0" max="1" step="0.1"
                value={element.style.opacity}
                onChange={(e) => updateElement(element.id, { style: { ...element.style, opacity: parseFloat(e.target.value) } })}
                onMouseUp={finalizeUpdate}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
        </div>

        <div className="pt-4 border-t border-gray-100 flex gap-2">
            <button 
                onClick={handleRotate}
                className="flex-1 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600 flex items-center justify-center transition-colors"
                title="Rotate 90°"
            >
                <RotateCcw size={16} />
            </button>
            <button 
                className="flex-1 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600 flex items-center justify-center transition-colors"
                title="Layers"
            >
                <Layers size={16} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default PropertiesPanel;
