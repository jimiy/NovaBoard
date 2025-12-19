
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ToolType, WhiteboardElement, ViewState, Point, AnchorType } from './types';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Canvas from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import ShapeLibrary from './components/ShapeLibrary';

const App: React.FC = () => {
  const [elements, setElements] = useState<WhiteboardElement[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentTool, setCurrentTool] = useState<ToolType>('select');
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [viewState, setViewState] = useState<ViewState>({ x: 0, y: 0, scale: 1, background: 'dots' });
  
  const historyRef = useRef<WhiteboardElement[][]>([]);
  const historyIndexRef = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  
  const clipboardRef = useRef<WhiteboardElement[]>([]);

  // Styling defaults
  const [currentStyle, setCurrentStyle] = useState<WhiteboardElement['style']>({
    stroke: '#000000',
    fill: 'transparent',
    strokeWidth: 2,
    opacity: 1,
    fontSize: 16,
    fontFamily: 'Inter, sans-serif',
    color: '#000000',
    lineStyle: 'solid'
  });

  const saveToHistory = useCallback((currentElements: WhiteboardElement[]) => {
    const nextHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    nextHistory.push(JSON.parse(JSON.stringify(currentElements)));
    if (nextHistory.length > 50) nextHistory.shift();
    
    historyRef.current = nextHistory;
    historyIndexRef.current = nextHistory.length - 1;
    
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const prev = historyRef.current[historyIndexRef.current];
      setElements(JSON.parse(JSON.stringify(prev)));
      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(true);
    }
  }, []);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const next = historyRef.current[historyIndexRef.current];
      setElements(JSON.parse(JSON.stringify(next)));
      setCanUndo(true);
      setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    }
  }, []);

  const handleClearAll = useCallback(() => {
    setElements([]);
    saveToHistory([]);
    setSelectedIds([]);
  }, [saveToHistory]);

  const addElement = useCallback((element: WhiteboardElement) => {
    setElements(prev => {
      const next = [...prev, element];
      saveToHistory(next);
      return next;
    });
    setSelectedIds([element.id]);
  }, [saveToHistory]);

  const updateElement = useCallback((id: string, updates: Partial<WhiteboardElement>) => {
    setElements(prev => prev.map(el => {
      if (el.id === id) {
        const newEl = { ...el, ...updates };
        if (updates.style) {
          newEl.style = { ...el.style, ...updates.style };
        }
        return newEl;
      }
      return el;
    }));
  }, []);

  const finalizeUpdate = useCallback(() => {
    setElements(prev => {
      saveToHistory(prev);
      return prev;
    });
  }, [saveToHistory]);

  const deleteElements = useCallback((ids: string[]) => {
    setElements(prev => {
      const next = prev.filter(el => !ids.includes(el.id));
      saveToHistory(next);
      return next;
    });
    setSelectedIds([]);
  }, [saveToHistory]);

  const rotateSelected = useCallback((degrees: number) => {
    setElements(prev => {
      const next = prev.map(el => {
        if (selectedIds.includes(el.id)) {
          return { ...el, rotation: (el.rotation + degrees) % 360 };
        }
        return el;
      });
      saveToHistory(next);
      return next;
    });
  }, [selectedIds, saveToHistory]);

  const flipSelected = useCallback((axis: 'h' | 'v') => {
    setElements(prev => {
      const next = prev.map(el => {
        if (selectedIds.includes(el.id)) {
          const style = { ...el.style };
          if (axis === 'h') style.flipH = !style.flipH;
          else style.flipV = !style.flipV;
          return { ...el, style };
        }
        return el;
      });
      saveToHistory(next);
      return next;
    });
  }, [selectedIds, saveToHistory]);

  const bringToFront = useCallback((ids: string[]) => {
    setElements(prev => {
      const selected = prev.filter(el => ids.includes(el.id));
      const others = prev.filter(el => !ids.includes(el.id));
      const next = [...others, ...selected];
      saveToHistory(next);
      return next;
    });
  }, [saveToHistory]);

  const sendToBack = useCallback((ids: string[]) => {
    setElements(prev => {
      const selected = prev.filter(el => ids.includes(el.id));
      const others = prev.filter(el => !ids.includes(el.id));
      const next = [...selected, ...others];
      saveToHistory(next);
      return next;
    });
  }, [saveToHistory]);

  const copyElements = useCallback((ids: string[]) => {
    const selected = elements.filter(e => ids.includes(e.id));
    if (selected.length > 0) {
      clipboardRef.current = JSON.parse(JSON.stringify(selected));
    }
  }, [elements]);

  const pasteElements = useCallback(() => {
    if (clipboardRef.current.length === 0) return;
    const newItems = clipboardRef.current.map(item => ({
      ...JSON.parse(JSON.stringify(item)),
      id: uuidv4(),
      x: item.x + 20,
      y: item.y + 20,
      startBinding: undefined,
      endBinding: undefined,
    }));
    
    setElements(prev => {
      const next = [...prev, ...newItems];
      saveToHistory(next);
      return next;
    });
    setSelectedIds(newItems.map(i => i.id));
  }, [saveToHistory]);

  const handleExport = useCallback(() => {
    const data = JSON.stringify(elements);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `whiteboard-${new Date().toISOString().slice(0,10)}.json`;
    link.click();
  }, [elements]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string);
          if (Array.isArray(imported)) {
            setElements(imported);
            saveToHistory(imported);
          }
        } catch (err) {
          console.error("Failed to import board", err);
        }
      };
      reader.readAsText(file);
    }
  }, [saveToHistory]);

  const onToolChange = (tool: ToolType) => {
    if (tool === 'rect') {
        setIsLibraryOpen(!isLibraryOpen);
    } else {
        setIsLibraryOpen(false);
    }
    setCurrentTool(tool);
    setEditingId(null);
  };

  const handleSelectShape = (type: ToolType) => {
    setCurrentTool(type);
    setIsLibraryOpen(false);
  };

  useEffect(() => {
    if (historyRef.current.length === 0) {
      saveToHistory([]);
    }
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    window.addEventListener('contextmenu', handleContextMenu);
    return () => window.removeEventListener('contextmenu', handleContextMenu);
  }, [saveToHistory]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && e.key === 'a') {
        e.preventDefault();
        setSelectedIds(elements.map(el => el.id));
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0 && !editingId) {
        deleteElements(selectedIds);
      }
      if (cmdOrCtrl && e.key === 'c' && selectedIds.length > 0) {
        e.preventDefault();
        copyElements(selectedIds);
      }
      if (cmdOrCtrl && e.key === 'v') {
        e.preventDefault();
        pasteElements();
      }
      if (cmdOrCtrl && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if (cmdOrCtrl && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [elements, selectedIds, editingId, deleteElements, copyElements, pasteElements, handleUndo, handleRedo]);

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-50 overflow-hidden select-none text-gray-900">
      <TopBar 
        onExport={handleExport} 
        onImport={handleImport}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        viewState={viewState}
        setViewState={setViewState}
      />
      
      <div className="flex flex-1 relative overflow-hidden">
        <Sidebar currentTool={currentTool} setCurrentTool={onToolChange} />
        
        {isLibraryOpen && (
            <ShapeLibrary 
                onSelectShape={handleSelectShape} 
                onClose={() => setIsLibraryOpen(false)} 
            />
        )}

        <main className="flex-1 relative bg-white">
          <Canvas 
            elements={elements}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            editingId={editingId}
            setEditingId={setEditingId}
            currentTool={currentTool}
            currentStyle={currentStyle}
            setCurrentStyle={setCurrentStyle}
            viewState={viewState}
            setViewState={setViewState}
            addElement={addElement}
            updateElement={updateElement}
            finalizeUpdate={finalizeUpdate}
            setElements={setElements}
            onDelete={() => deleteElements(selectedIds)}
            onBringToFront={() => bringToFront(selectedIds)}
            onSendToBack={() => sendToBack(selectedIds)}
            onBringForward={() => {}} 
            onSendBackward={() => {}}
            onCopy={() => copyElements(selectedIds)}
            onPaste={pasteElements}
            onRotate={rotateSelected}
            onFlip={flipSelected}
            onUndo={handleUndo}
            onClearAll={handleClearAll}
          />
          
          {selectedIds.length === 1 && !editingId && (
            <PropertiesPanel 
              element={elements.find(el => el.id === selectedIds[0])} 
              updateElement={updateElement}
              finalizeUpdate={finalizeUpdate}
            />
          )}
        </main>
      </div>

      <div className="fixed bottom-4 right-4 bg-white/80 backdrop-blur shadow-lg rounded-full px-4 py-2 flex items-center gap-2 border border-gray-200 z-50">
        <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
                <img 
                    key={i} 
                    src={`https://picsum.photos/32/32?random=${i}`} 
                    className="w-8 h-8 rounded-full border-2 border-white"
                    alt="user"
                />
            ))}
        </div>
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">3 Online</span>
      </div>
    </div>
  );
};

export default App;
