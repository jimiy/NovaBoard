
import React, { useState, useEffect } from 'react';
import { WhiteboardElement, ViewState } from '../types';
import { 
  Bold, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  ArrowUp, ArrowDown, AlignCenterVertical, Link as LinkIcon, 
  ChevronDown, MoreHorizontal, Lock, ExternalLink,
  Type, Palette
} from 'lucide-react';
import { FONT_FAMILIES, FONT_SIZES, COLORS } from '../constants';

interface ElementToolbarProps {
  element: WhiteboardElement;
  viewState: ViewState;
  updateElement: (id: string, updates: Partial<WhiteboardElement>) => void;
  finalizeUpdate: () => void;
}

const ElementToolbar: React.FC<ElementToolbarProps> = ({ element, viewState, updateElement, finalizeUpdate }) => {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);
  const [showColorMenu, setShowColorMenu] = useState(false);

  // Reset menus when switching elements
  useEffect(() => {
    setShowLinkInput(false);
    setShowFontMenu(false);
    setShowSizeMenu(false);
    setShowColorMenu(false);
  }, [element.id]);

  const toggleStyle = (key: 'fontWeight' | 'textDecoration', value: string, defaultVal: string) => {
    updateElement(element.id, {
      style: {
        ...element.style,
        [key]: element.style[key as keyof typeof element.style] === value ? defaultVal : value
      }
    });
    setTimeout(finalizeUpdate, 10);
  };

  const setAlign = (key: 'textAlign' | 'verticalAlign', value: string) => {
    updateElement(element.id, {
      style: { ...element.style, [key]: value }
    });
    setTimeout(finalizeUpdate, 10);
  };

  const closeAllMenus = () => {
    setShowFontMenu(false);
    setShowSizeMenu(false);
    setShowColorMenu(false);
    setShowLinkInput(false);
  };

  // Position logic: centered above the element
  const top = element.y * viewState.scale + viewState.y - 64;
  const left = (element.x + element.width / 2) * viewState.scale + viewState.x;

  return (
    <div 
      className="fixed z-[100] flex items-center bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-xl border border-gray-100 p-1 gap-0.5 pointer-events-auto h-11 animate-in fade-in zoom-in-95 duration-150"
      style={{ 
        top: Math.max(20, top), 
        left: left,
        transform: 'translateX(-50%)' 
      }}
      onMouseDown={(e) => e.stopPropagation()} // CRITICAL: Stop canvas from deselecting
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center px-1.5 border-r border-gray-100 gap-1 cursor-grab active:cursor-grabbing">
        <div className="grid grid-cols-2 gap-0.5">
           {[...Array(6)].map((_, i) => <div key={i} className="w-0.5 h-0.5 bg-gray-300 rounded-full" />)}
        </div>
      </div>

      {/* Font Family Selection */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100 relative">
        <button 
          onClick={() => { 
            const wasOpen = showFontMenu;
            closeAllMenus();
            setShowFontMenu(!wasOpen);
          }}
          className={`flex items-center gap-1 px-2 py-1.5 rounded transition-colors ${showFontMenu ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-700'}`}
        >
          <span className="text-[13px] font-medium truncate max-w-[70px]">
            {FONT_FAMILIES.find(f => f.value === element.style.fontFamily)?.label || 'Inter'}
          </span>
          <ChevronDown size={12} className="text-gray-400" />
        </button>

        {showFontMenu && (
          <div className="absolute top-12 left-0 w-40 bg-white shadow-2xl rounded-xl border border-gray-100 py-1.5 z-[110] animate-in fade-in slide-in-from-top-2">
            {FONT_FAMILIES.map(font => (
              <button
                key={font.value}
                onClick={() => {
                  updateElement(element.id, { style: { ...element.style, fontFamily: font.value } });
                  setShowFontMenu(false);
                  setTimeout(finalizeUpdate, 10);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors ${element.style.fontFamily === font.value ? 'text-blue-600 bg-blue-50 font-semibold' : 'text-gray-700'}`}
                style={{ fontFamily: font.value }}
              >
                {font.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Font Size Selection */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100 relative">
        <button 
          onClick={() => { 
            const wasOpen = showSizeMenu;
            closeAllMenus();
            setShowSizeMenu(!wasOpen);
          }}
          className={`flex items-center gap-1 px-2 py-1.5 rounded transition-colors ${showSizeMenu ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-700'}`}
        >
          <span className="text-[13px] font-bold w-6 text-center">{element.style.fontSize || 16}</span>
          <ChevronDown size={12} className="text-gray-400" />
        </button>

        {showSizeMenu && (
          <div className="absolute top-12 left-0 w-24 bg-white shadow-2xl rounded-xl border border-gray-100 py-1.5 z-[110] max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2">
            {FONT_SIZES.map(size => (
              <button
                key={size}
                onClick={() => {
                  updateElement(element.id, { style: { ...element.style, fontSize: size } });
                  setShowSizeMenu(false);
                  setTimeout(finalizeUpdate, 10);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${element.style.fontSize === size ? 'text-blue-600 bg-blue-50 font-bold' : 'text-gray-700'}`}
              >
                {size}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Font Color Selection */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100 relative">
        <button 
          onClick={() => {
            const wasOpen = showColorMenu;
            closeAllMenus();
            setShowColorMenu(!wasOpen);
          }}
          className={`p-1.5 rounded transition-colors flex flex-col items-center ${showColorMenu ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
          title="Text Color"
        >
          <div className="relative">
            <span className="text-lg font-serif font-bold italic leading-none" style={{ color: element.style.color || '#000' }}>A</span>
            <div className="absolute -bottom-1 left-0 right-0 h-1 rounded-full" style={{ backgroundColor: element.style.color || '#000' }}></div>
          </div>
        </button>

        {showColorMenu && (
          <div className="absolute top-12 left-0 w-48 bg-white shadow-2xl rounded-xl border border-gray-100 p-2.5 grid grid-cols-5 gap-2 z-[110] animate-in fade-in slide-in-from-top-2">
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => {
                  updateElement(element.id, { style: { ...element.style, color: c } });
                  setShowColorMenu(false);
                  setTimeout(finalizeUpdate, 10);
                }}
                className={`w-6 h-6 rounded-full border border-gray-200 hover:scale-125 transition-transform ${element.style.color === c ? 'ring-2 ring-blue-400 ring-offset-1' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Basic Styles */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100">
        <button 
          onClick={() => toggleStyle('fontWeight', 'bold', 'normal')}
          className={`p-1.5 rounded transition-colors ${element.style.fontWeight === 'bold' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Bold size={18} />
        </button>
        <button 
          onClick={() => toggleStyle('textDecoration', 'underline', 'none')}
          className={`p-1.5 rounded transition-colors ${element.style.textDecoration === 'underline' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Underline size={18} />
        </button>
      </div>

      {/* Horizontal Alignment */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100">
        <button onClick={() => setAlign('textAlign', 'left')} className={`p-1.5 rounded ${element.style.textAlign === 'left' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}><AlignLeft size={18} /></button>
        <button onClick={() => setAlign('textAlign', 'center')} className={`p-1.5 rounded ${element.style.textAlign === 'center' || !element.style.textAlign ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}><AlignCenter size={18} /></button>
        <button onClick={() => setAlign('textAlign', 'right')} className={`p-1.5 rounded ${element.style.textAlign === 'right' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}><AlignRight size={18} /></button>
        <button onClick={() => setAlign('textAlign', 'justify')} className={`p-1.5 rounded ${element.style.textAlign === 'justify' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}><AlignJustify size={18} /></button>
      </div>

      {/* Vertical Alignment */}
      <div className="flex items-center gap-0.5 px-1 border-r border-gray-100">
        <button onClick={() => setAlign('verticalAlign', 'top')} className={`p-1.5 rounded ${element.style.verticalAlign === 'top' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`} title="Top"><ArrowUp size={18} /></button>
        <button onClick={() => setAlign('verticalAlign', 'middle')} className={`p-1.5 rounded ${element.style.verticalAlign === 'middle' || !element.style.verticalAlign ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`} title="Middle"><AlignCenterVertical size={18} /></button>
        <button onClick={() => setAlign('verticalAlign', 'bottom')} className={`p-1.5 rounded ${element.style.verticalAlign === 'bottom' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`} title="Bottom"><ArrowDown size={18} /></button>
      </div>

      {/* Link */}
      <div className="flex items-center px-1 relative">
        <button 
          onClick={() => {
            const wasOpen = showLinkInput;
            closeAllMenus();
            setShowLinkInput(!wasOpen);
          }}
          className={`p-1.5 rounded transition-colors ${element.style.link ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <LinkIcon size={18} />
        </button>

        {showLinkInput && (
          <form 
            onSubmit={(e) => { e.preventDefault(); setShowLinkInput(false); finalizeUpdate(); }}
            className="absolute top-12 left-0 bg-white shadow-2xl rounded-xl border border-gray-100 p-2 w-64 flex items-center gap-2 animate-in fade-in slide-in-from-top-2"
          >
            <input 
              autoFocus
              type="text" 
              placeholder="Enter URL..." 
              className="flex-1 text-sm p-2 border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              value={element.style.link || ''}
              onChange={(e) => updateElement(element.id, { style: { ...element.style, link: e.target.value } })}
            />
            <button type="submit" className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700">
                <ExternalLink size={14} />
            </button>
          </form>
        )}
      </div>

      <div className="w-[1px] h-6 bg-gray-100 mx-1"></div>
      
      <button className="p-1.5 rounded text-gray-600 hover:bg-gray-50"><Lock size={18} /></button>
      <button className="p-1.5 rounded text-gray-600 hover:bg-gray-50"><MoreHorizontal size={18} /></button>
    </div>
  );
};

export default ElementToolbar;
