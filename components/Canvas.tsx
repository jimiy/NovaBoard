
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { WhiteboardElement, ToolType, ViewState, Point, AnchorType, ElementBinding, LineStyle } from '../types';
import SVGElement from './SVGElement';
import ElementToolbar from './ElementToolbar';
import { COLORS } from '../constants';
import { 
  Copy, Clipboard, Trash2, ArrowUp, ArrowDown, 
  RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Undo2, Eraser, Minus, GripVertical
} from 'lucide-react';

interface CanvasProps {
  elements: WhiteboardElement[];
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  currentTool: ToolType;
  currentStyle: WhiteboardElement['style'];
  setCurrentStyle: React.Dispatch<React.SetStateAction<WhiteboardElement['style']>>;
  viewState: ViewState;
  setViewState: React.Dispatch<React.SetStateAction<ViewState>>;
  addElement: (el: WhiteboardElement) => void;
  updateElement: (id: string, updates: Partial<WhiteboardElement>) => void;
  finalizeUpdate: () => void;
  setElements: React.Dispatch<React.SetStateAction<WhiteboardElement[]>>;
  onDelete: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onRotate: (degrees: number) => void;
  onFlip: (axis: 'h' | 'v') => void;
  onUndo: () => void;
  onClearAll: () => void;
}

const Canvas: React.FC<CanvasProps> = ({
  elements, selectedIds, setSelectedIds, editingId, setEditingId, 
  currentTool, currentStyle, setCurrentStyle, viewState, setViewState, 
  addElement, updateElement, finalizeUpdate, setElements,
  onDelete, onBringToFront, onSendToBack, onBringForward, onSendBackward, onCopy, onPaste,
  onRotate, onFlip, onUndo, onClearAll
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isMarquee, setIsMarquee] = useState(false);
  const [isConnecting, setIsConnecting] = useState<{ startEl: string, anchor: AnchorType } | null>(null);
  const [erasedSomething, setErasedSomething] = useState(false);
  
  const [startPoint, setStartPoint] = useState<Point>({ x: 0, y: 0 });
  const [marqueeRect, setMarqueeRect] = useState<{x:number, y:number, w:number, h:number} | null>(null);
  const [activeElement, setActiveElement] = useState<WhiteboardElement | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, isElement: boolean } | null>(null);
  const [snapTarget, setSnapTarget] = useState<ElementBinding | null>(null);

  const groupBounds = useMemo(() => {
    if (selectedIds.length === 0) return null;
    const selected = elements.filter(el => selectedIds.includes(el.id));
    if (selected.length === 0) return null;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    selected.forEach(el => {
      minX = Math.min(minX, el.x);
      minY = Math.min(minY, el.y);
      maxX = Math.max(maxX, el.x + el.width);
      maxY = Math.max(maxY, el.y + el.height);
    });
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }, [selectedIds, elements]);

  const getCanvasCoords = (e: React.MouseEvent | MouseEvent): Point => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - viewState.x) / viewState.scale;
    const y = (e.clientY - rect.top - viewState.y) / viewState.scale;
    return { x, y };
  };

  const getAnchorPos = (el: WhiteboardElement, anchor: AnchorType): Point => {
    switch(anchor) {
      case 'top': return { x: el.x + el.width / 2, y: el.y };
      case 'bottom': return { x: el.x + el.width / 2, y: el.y + el.height };
      case 'left': return { x: el.x, y: el.y + el.height / 2 };
      case 'right': return { x: el.x + el.width, y: el.y + el.height / 2 };
    }
  };

  const findElementAt = (coords: Point) => {
    return [...elements].reverse().find(el => (
      coords.x >= el.x && coords.x <= el.x + el.width &&
      coords.y >= el.y && coords.y <= el.y + el.height
    ));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (editingId) return;
    setContextMenu(null);

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const isMultiSelectKey = isMac ? e.metaKey : e.ctrlKey;

    if (e.button === 1 || (e.button === 0 && currentTool === 'pan')) {
      setIsPanning(true);
      setStartPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    if (e.button !== 0) return;

    const coords = getCanvasCoords(e);
    
    // Eraser Tool Implementation
    if (currentTool === 'eraser') {
      const clicked = findElementAt(coords);
      if (clicked) {
        setElements(prev => prev.filter(el => el.id !== clicked.id));
        setErasedSomething(true);
      }
      setIsDragging(true);
      return;
    }

    // Check for Anchor handles first
    if (currentTool === 'select' && selectedIds.length === 1) {
        const el = elements.find(item => item.id === selectedIds[0]);
        if (el && el.type !== 'line' && el.type !== 'pencil') {
            const anchors: AnchorType[] = ['top', 'bottom', 'left', 'right'];
            for (const a of anchors) {
                const pos = getAnchorPos(el, a);
                const dist = Math.sqrt(Math.pow(coords.x - pos.x, 2) + Math.pow(coords.y - pos.y, 2));
                if (dist < 8 / viewState.scale) {
                    setIsConnecting({ startEl: el.id, anchor: a });
                    setStartPoint(pos);
                    
                    const id = uuidv4();
                    const connector: WhiteboardElement = {
                        id,
                        type: 'line',
                        x: pos.x,
                        y: pos.y,
                        width: 0,
                        height: 0,
                        startBinding: { elementId: el.id, anchor: a },
                        style: { ...currentStyle, arrowStyle: 'end' },
                        rotation: 0,
                        text: ''
                    };
                    setActiveElement(connector);
                    return;
                }
            }
        }
    }

    if (currentTool === 'select') {
      if (groupBounds) {
        const handleSize = 8 / viewState.scale;
        const rotationHandleY = groupBounds.y - 30 / viewState.scale;
        const rotationHandleX = groupBounds.x + groupBounds.width / 2;
        const distToRotation = Math.sqrt(Math.pow(coords.x - rotationHandleX, 2) + Math.pow(coords.y - rotationHandleY, 2));
        
        if (distToRotation < 12 / viewState.scale) {
            setIsRotating(true);
            setStartPoint(coords);
            return;
        }

        const resizeHandle = getResizeHandle(coords, groupBounds, handleSize);
        if (resizeHandle) {
          setIsResizing(resizeHandle);
          setStartPoint(coords);
          return;
        }
      }

      const clicked = findElementAt(coords);
      
      if (clicked) {
        if (isMultiSelectKey) {
          if (selectedIds.includes(clicked.id)) {
            setSelectedIds(selectedIds.filter(id => id !== clicked.id));
          } else {
            setSelectedIds([...selectedIds, clicked.id]);
          }
        } else {
          if (!selectedIds.includes(clicked.id)) {
            setSelectedIds([clicked.id]);
          }
        }
        setIsDragging(true);
        setStartPoint(coords);
      } else {
        if (!isMultiSelectKey) setSelectedIds([]);
        setIsMarquee(true);
        setStartPoint(coords);
        setMarqueeRect({ x: coords.x, y: coords.y, w: 0, h: 0 });
      }
    } else {
      const id = uuidv4();
      const newEl: WhiteboardElement = {
        id,
        type: currentTool,
        x: coords.x,
        y: coords.y,
        width: 0,
        height: 0,
        style: { ...currentStyle },
        rotation: 0,
        points: currentTool === 'pencil' ? [coords] : undefined,
        text: '',
        tableData: currentTool === 'table' ? Array(3).fill(null).map(() => Array(3).fill(null).map(() => ({ id: uuidv4(), text: '' }))) : undefined
      };
      
      setActiveElement(newEl);
      setIsDragging(true);
      setStartPoint(coords);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const coords = getCanvasCoords(e);

    if (isPanning) {
      const dx = e.clientX - startPoint.x;
      const dy = e.clientY - startPoint.y;
      setViewState(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setStartPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    // Drag to Erase Implementation
    if (isDragging && currentTool === 'eraser') {
      const clicked = findElementAt(coords);
      if (clicked) {
        setElements(prev => prev.filter(el => el.id !== clicked.id));
        setErasedSomething(true);
      }
      return;
    }

    if (isConnecting && activeElement) {
        setSnapTarget(null);
        let nearestSnap: ElementBinding | null = null;
        let minDist = 20 / viewState.scale;

        elements.forEach(el => {
            if (el.id === isConnecting.startEl || el.type === 'line' || el.type === 'pencil') return;
            const anchors: AnchorType[] = ['top', 'bottom', 'left', 'right'];
            anchors.forEach(a => {
                const pos = getAnchorPos(el, a);
                const d = Math.sqrt(Math.pow(coords.x - pos.x, 2) + Math.pow(coords.y - pos.y, 2));
                if (d < minDist) {
                    minDist = d;
                    nearestSnap = { elementId: el.id, anchor: a };
                }
            });
        });

        if (nearestSnap) {
            setSnapTarget(nearestSnap);
            const targetEl = elements.find(el => el.id === nearestSnap!.elementId)!;
            const pos = getAnchorPos(targetEl, nearestSnap!.anchor);
            setActiveElement(prev => prev ? ({ ...prev, width: pos.x - prev.x, height: pos.y - prev.y }) : null);
        } else {
            setActiveElement(prev => prev ? ({ ...prev, width: coords.x - prev.x, height: coords.y - prev.y }) : null);
        }
        return;
    }

    if (isMarquee) {
      const nextRect = {
        x: Math.min(startPoint.x, coords.x),
        y: Math.min(startPoint.y, coords.y),
        w: Math.abs(coords.x - startPoint.x),
        h: Math.abs(coords.y - startPoint.y),
      };
      setMarqueeRect(nextRect);
      const found = elements.filter(el => 
        el.x >= nextRect.x && 
        el.x + el.width <= nextRect.x + nextRect.w &&
        el.y >= nextRect.y &&
        el.y + el.height <= nextRect.y + nextRect.h
      ).map(el => el.id);
      setSelectedIds(found);
      return;
    }

    if (isRotating && groupBounds) {
        const centerX = groupBounds.x + groupBounds.width / 2;
        const centerY = groupBounds.y + groupBounds.height / 2;
        const angle = Math.atan2(coords.y - centerY, coords.x - centerX) * (180 / Math.PI) + 90;
        
        setElements(prev => prev.map(el => {
            if (selectedIds.includes(el.id)) {
                return { ...el, rotation: angle };
            }
            return el;
        }));
        return;
    }

    if (isResizing && groupBounds) {
        const dx = coords.x - startPoint.x;
        const dy = coords.y - startPoint.y;
        
        let nw = groupBounds.width, nh = groupBounds.height;
        let nx = groupBounds.x, ny = groupBounds.y;

        if (isResizing.includes('right')) nw += dx;
        if (isResizing.includes('left')) { nx += dx; nw -= dx; }
        if (isResizing.includes('bottom')) nh += dy;
        if (isResizing.includes('top')) { ny += dy; nh -= dy; }

        const sx = nw / groupBounds.width;
        const sy = nh / groupBounds.height;

        setElements(prev => prev.map(el => {
            if (selectedIds.includes(el.id)) {
                return {
                    ...el,
                    x: nx + (el.x - groupBounds.x) * sx,
                    y: ny + (el.y - groupBounds.y) * sy,
                    width: el.width * sx,
                    height: el.height * sy
                };
            }
            return el;
        }));
        setStartPoint(coords);
        return;
    }

    if (!isDragging) return;

    if (currentTool === 'select' && selectedIds.length > 0) {
      const dx = coords.x - startPoint.x;
      const dy = coords.y - startPoint.y;
      setElements(prev => prev.map(el => {
        if (selectedIds.includes(el.id)) {
            return { ...el, x: el.x + dx, y: el.y + dy };
        }
        return el;
      }));
      setStartPoint(coords);
    } else if (activeElement) {
      if (currentTool === 'pencil') {
        setActiveElement(prev => prev ? ({
          ...prev,
          points: [...(prev.points || []), coords]
        }) : null);
      } else {
        const width = coords.x - activeElement.x;
        const height = coords.y - activeElement.y;
        setActiveElement(prev => prev ? ({ ...prev, width, height }) : null);
      }
    }
  };

  const handleMouseUp = () => {
    if (erasedSomething) {
      finalizeUpdate();
      setErasedSomething(false);
    }
    
    if (isResizing || isDragging || isMarquee || isRotating || isConnecting) finalizeUpdate();
    
    if (isConnecting && activeElement) {
        const finalConnector = { ...activeElement, endBinding: snapTarget || undefined };
        addElement(finalConnector);
        setIsConnecting(null);
        setSnapTarget(null);
        setActiveElement(null);
        return;
    }

    setIsPanning(false);
    setIsMarquee(false);
    setMarqueeRect(null);
    setIsResizing(null);
    setIsRotating(false);
    setIsDragging(false);
    
    if (activeElement) {
      let finalEl = { ...activeElement };
      
      // Normalize pencil tool: Calculate true bounding box and offset points
      if (finalEl.type === 'pencil' && finalEl.points && finalEl.points.length > 0) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        finalEl.points.forEach(p => {
          minX = Math.min(minX, p.x);
          minY = Math.min(minY, p.y);
          maxX = Math.max(maxX, p.x);
          maxY = Math.max(maxY, p.y);
        });
        
        // Add a small buffer for stroke width to avoid clipping issues with selection
        finalEl.x = minX;
        finalEl.y = minY;
        finalEl.width = maxX - minX;
        finalEl.height = maxY - minY;
        // Store points relative to x, y
        finalEl.points = finalEl.points.map(p => ({ x: p.x - minX, y: p.y - minY }));
        
        if (finalEl.points.length > 1) {
            addElement(finalEl);
        }
      } else {
        if (finalEl.width < 0) { finalEl.x += finalEl.width; finalEl.width = Math.abs(finalEl.width); }
        if (finalEl.height < 0) { finalEl.y += finalEl.height; finalEl.height = Math.abs(finalEl.height); }
        if (Math.abs(finalEl.width) > 5 || Math.abs(finalEl.height) > 5) {
          addElement(finalEl);
        }
      }
      setActiveElement(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const coords = getCanvasCoords(e);
    const clicked = findElementAt(coords);

    if (clicked && !selectedIds.includes(clicked.id)) {
        setSelectedIds([clicked.id]);
    }
    setContextMenu({ x: e.clientX, y: e.clientY, isElement: !!clicked });
  };

  const getResizeHandle = (point: Point, bounds: any, tolerance: number) => {
    const { x, y, width, height } = bounds;
    if (Math.abs(point.x - (x + width)) < tolerance && Math.abs(point.y - (y + height)) < tolerance) return 'bottom-right';
    if (Math.abs(point.x - x) < tolerance && Math.abs(point.y - y) < tolerance) return 'top-left';
    if (Math.abs(point.x - (x + width)) < tolerance && Math.abs(point.y - y) < tolerance) return 'top-right';
    if (Math.abs(point.x - x) < tolerance && Math.abs(point.y - (y + height)) < tolerance) return 'bottom-left';
    return null;
  };

  const computedElements = useMemo(() => {
    return elements.map(el => {
      if (el.type === 'line' && (el.startBinding || el.endBinding)) {
        const next = { ...el };
        if (el.startBinding) {
          const bound = elements.find(b => b.id === el.startBinding!.elementId);
          if (bound) {
            const pos = getAnchorPos(bound, el.startBinding!.anchor);
            next.x = pos.x;
            next.y = pos.y;
          }
        }
        if (el.endBinding) {
          const bound = elements.find(b => b.id === el.endBinding!.elementId);
          if (bound) {
            const pos = getAnchorPos(bound, el.endBinding!.anchor);
            next.width = pos.x - next.x;
            next.height = pos.y - next.y;
          }
        }
        return next;
      }
      return el;
    });
  }, [elements]);

  const editingElement = computedElements.find(el => el.id === editingId);

  const getCanvasCursorClass = () => {
    if (isPanning) return 'cursor-grabbing';
    if (currentTool === 'eraser') return 'cursor-eraser';
    if (currentTool === 'pan') return 'cursor-grab';
    return 'canvas-container';
  };

  return (
    <div 
      ref={containerRef}
      className={`absolute inset-0 ${viewState.background === 'dots' ? 'bg-dots' : viewState.background === 'grid' ? 'bg-grid' : 'bg-white'} ${getCanvasCursorClass()}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={(e) => {
          const coords = getCanvasCoords(e);
          const clicked = [...computedElements].reverse().find(el => {
            if (el.type === 'line') {
              const margin = 20;
              const minX = Math.min(el.x, el.x + el.width) - margin;
              const maxX = Math.max(el.x, el.x + el.width) + margin;
              const minY = Math.min(el.y, el.y + el.height) - margin;
              const maxY = Math.max(el.y, el.y + el.height) + margin;
              return coords.x >= minX && coords.x <= maxX && coords.y >= minY && coords.y <= maxY;
            }
            return coords.x >= el.x && coords.x <= el.x + el.width &&
                   coords.y >= el.y && coords.y <= el.y + el.height;
          });
          if (clicked) setEditingId(clicked.id);
      }}
      onWheel={(e) => {
          if (e.ctrlKey) {
              e.preventDefault();
              const delta = e.deltaY > 0 ? -0.05 : 0.05;
              setViewState(prev => ({ ...prev, scale: Math.max(0.25, Math.min(4, prev.scale + delta)) }));
          } else {
              setViewState(prev => ({ ...prev, x: prev.x - e.deltaX, y: prev.y - e.deltaY }));
          }
      }}
      onContextMenu={handleContextMenu}
    >
      <svg width="100%" height="100%" className="pointer-events-none overflow-visible">
        <g transform={`translate(${viewState.x}, ${viewState.y}) scale(${viewState.scale})`}>
          {computedElements.map(el => (
            <SVGElement 
              key={el.id} 
              element={el} 
              isSelected={selectedIds.includes(el.id)} 
            />
          ))}
          
          {activeElement && <SVGElement element={activeElement} isSelected={false} isDraft={true} />}
          
          {isMarquee && marqueeRect && (
            <rect 
                x={marqueeRect.x} y={marqueeRect.y} 
                width={marqueeRect.w} height={marqueeRect.h} 
                className="selection-box"
            />
          )}

          {selectedIds.length === 1 && !isDragging && (
            (() => {
                const el = computedElements.find(item => item.id === selectedIds[0]);
                if (!el || el.type === 'line' || el.type === 'pencil') return null;
                const anchors: AnchorType[] = ['top', 'bottom', 'left', 'right'];
                return anchors.map(a => {
                    const pos = getAnchorPos(el, a);
                    return (
                        <circle 
                            key={a}
                            cx={pos.x} cy={pos.y}
                            r={4 / viewState.scale}
                            fill="#3b82f6"
                            className="anchor pulse"
                            style={{ pointerEvents: 'auto' }}
                        />
                    );
                });
            })()
          )}

          {snapTarget && (
            (() => {
                const el = computedElements.find(item => item.id === snapTarget.elementId);
                if (!el) return null;
                const pos = getAnchorPos(el, snapTarget.anchor);
                return (
                    <circle 
                        cx={pos.x} cy={pos.y}
                        r={8 / viewState.scale}
                        fill="rgba(59, 130, 246, 0.4)"
                        stroke="#3b82f6"
                        strokeWidth={1 / viewState.scale}
                    />
                );
            })()
          )}

          {groupBounds && (
            <g>
                <rect 
                    x={groupBounds.x - 2} y={groupBounds.y - 2} 
                    width={groupBounds.width + 4} height={groupBounds.height + 4} 
                    fill="none" stroke="#3b82f6" strokeWidth={1 / viewState.scale} strokeDasharray="4 4" 
                />
                
                <line 
                    x1={groupBounds.x + groupBounds.width / 2} y1={groupBounds.y} 
                    x2={groupBounds.x + groupBounds.width / 2} y2={groupBounds.y - 20 / viewState.scale} 
                    stroke="#3b82f6" strokeWidth={1 / viewState.scale}
                />
                <circle 
                    cx={groupBounds.x + groupBounds.width / 2} cy={groupBounds.y - 25 / viewState.scale} 
                    r={5 / viewState.scale} 
                    fill="white" stroke="#3b82f6" strokeWidth={1.5 / viewState.scale}
                    className="cursor-pointer"
                />

                {[
                    { x: groupBounds.x, y: groupBounds.y },
                    { x: groupBounds.x + groupBounds.width, y: groupBounds.y },
                    { x: groupBounds.x, y: groupBounds.y + groupBounds.height },
                    { x: groupBounds.x + groupBounds.width, y: groupBounds.y + groupBounds.height }
                ].map((h, i) => (
                    <rect 
                        key={i} 
                        x={h.x - 4 / viewState.scale} y={h.y - 4 / viewState.scale} 
                        width={8 / viewState.scale} height={8 / viewState.scale} 
                        fill="white" stroke="#3b82f6" strokeWidth={1 / viewState.scale} 
                    />
                ))}
            </g>
          )}
        </g>
      </svg>

      {/* Pencil Preset Sub-Toolbar */}
      {currentTool === 'pencil' && (
        <div className="absolute top-4 left-20 bg-white shadow-2xl rounded-2xl border border-gray-100 p-2 flex items-center gap-3 animate-in fade-in slide-in-from-left duration-200 z-40">
           <div className="flex items-center gap-1.5 px-2 border-r border-gray-100">
               <GripVertical size={16} className="text-gray-300" />
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">画笔预设</span>
           </div>
           
           <div className="flex gap-1.5">
               {COLORS.slice(0, 5).map(c => (
                   <button 
                       key={c}
                       onClick={() => setCurrentStyle(prev => ({ ...prev, stroke: c }))}
                       className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-125 ${currentStyle.stroke === c ? 'border-blue-500 ring-2 ring-blue-100 shadow-sm' : 'border-white shadow-sm'}`}
                       style={{ backgroundColor: c }}
                   />
               ))}
           </div>
           
           <div className="h-6 w-[1px] bg-gray-100 mx-1"></div>
           
           <div className="flex items-center gap-2">
               <input 
                   type="range" min="1" max="15" step="1"
                   value={currentStyle.strokeWidth}
                   onChange={(e) => setCurrentStyle(prev => ({ ...prev, strokeWidth: parseInt(e.target.value) }))}
                   className="w-20 h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
               />
               <span className="text-[11px] font-bold text-gray-600 w-4">{currentStyle.strokeWidth}</span>
           </div>

           <div className="h-6 w-[1px] bg-gray-100 mx-1"></div>

           <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-lg">
               <button 
                   onClick={() => setCurrentStyle(prev => ({ ...prev, lineStyle: 'solid' }))}
                   className={`p-1.5 rounded ${currentStyle.lineStyle === 'solid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                   title="实线"
               >
                   <div className="w-5 h-[2px] bg-current"></div>
               </button>
               <button 
                   onClick={() => setCurrentStyle(prev => ({ ...prev, lineStyle: 'dashed' }))}
                   className={`p-1.5 rounded flex items-center gap-0.5 ${currentStyle.lineStyle === 'dashed' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                   title="虚线"
               >
                   <div className="w-2 h-[2px] bg-current"></div>
                   <div className="w-2 h-[2px] bg-current"></div>
               </button>
           </div>
        </div>
      )}

      {selectedIds.length === 1 && computedElements.find(el => el.id === selectedIds[0]) && !editingId && (
        <ElementToolbar 
            element={computedElements.find(el => el.id === selectedIds[0])!} 
            viewState={viewState} 
            updateElement={updateElement} 
            finalizeUpdate={finalizeUpdate}
        />
      )}

      {contextMenu && (
        <div 
            className="fixed z-[200] bg-white shadow-2xl rounded-xl border border-gray-100 py-1.5 w-60 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onMouseDown={e => e.stopPropagation()}
        >
            <button onClick={() => { onUndo(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <div className="flex items-center gap-2"><Undo2 size={16} /> 撤销 (Undo)</div>
            </button>
            <div className="h-[1px] bg-gray-100 my-1 mx-2" />
            
            {contextMenu.isElement ? (
                <>
                    <button onClick={() => { onCopy(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <div className="flex items-center gap-2"><Copy size={16} /> 复制 (Copy)</div>
                    </button>
                    <button onClick={() => { onPaste(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <div className="flex items-center gap-2"><Clipboard size={16} /> 粘贴 (Paste)</div>
                    </button>
                    <div className="h-[1px] bg-gray-100 my-1 mx-2" />
                    <div className="px-3 py-1.5 flex gap-1 justify-around">
                        <button onClick={() => { onRotate(-90); setContextMenu(null); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Rotate Left 90°"><RotateCcw size={18} /></button>
                        <button onClick={() => { onRotate(90); setContextMenu(null); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Rotate Right 90°"><RotateCw size={18} /></button>
                        <button onClick={() => { onFlip('h'); setContextMenu(null); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Flip Horizontal"><FlipHorizontal size={18} /></button>
                        <button onClick={() => { onFlip('v'); setContextMenu(null); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Flip Vertical"><FlipVertical size={18} /></button>
                    </div>
                    <div className="h-[1px] bg-gray-100 my-1 mx-2" />
                    <button onClick={() => { onBringToFront(); setContextMenu(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <ArrowUp size={16} /> 置于顶层
                    </button>
                    <button onClick={() => { onSendToBack(); setContextMenu(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <ArrowDown size={16} /> 置于底层
                    </button>
                    <div className="h-[1px] bg-gray-100 my-1 mx-2" />
                    <button onClick={() => { onDelete(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                        <div className="flex items-center gap-2"><Trash2 size={16} /> 删除 (Delete)</div>
                    </button>
                </>
            ) : (
                <button onClick={() => { onPaste(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <div className="flex items-center gap-2"><Clipboard size={16} /> 粘贴 (Paste)</div>
                </button>
            )}
            
            <div className="h-[1px] bg-gray-100 my-1 mx-2" />
            <button onClick={() => { onClearAll(); setContextMenu(null); }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-red-700 hover:bg-red-50 font-bold">
                <div className="flex items-center gap-2"><Eraser size={16} /> 清除全部画布</div>
            </button>
        </div>
      )}

      {editingId && editingElement && (
        <div 
            className="absolute z-[100] flex items-center justify-center p-1"
            style={{
                left: editingElement.x * viewState.scale + viewState.x,
                top: editingElement.y * viewState.scale + viewState.y,
                width: Math.max(editingElement.width * viewState.scale, 150),
                height: Math.max(editingElement.height * viewState.scale, 40),
                pointerEvents: 'auto',
                transform: `rotate(${editingElement.rotation}deg)`
            }}
        >
            <textarea
                autoFocus
                className="w-full h-full bg-white/95 backdrop-blur rounded-lg shadow-2xl border-2 border-blue-500 outline-none resize-none overflow-hidden flex items-center justify-center text-center px-4 py-2 leading-normal"
                style={{
                    fontSize: (editingElement.style.fontSize || 14) * viewState.scale,
                    fontFamily: editingElement.style.fontFamily || 'Inter, sans-serif',
                    color: editingElement.style.color || '#333',
                    fontWeight: '600'
                }}
                value={editingElement.text || ''}
                onChange={(e) => updateElement(editingElement.id, { text: e.target.value })}
                onBlur={() => { setEditingId(null); finalizeUpdate(); }}
            />
        </div>
      )}
    </div>
  );
};

export default Canvas;
