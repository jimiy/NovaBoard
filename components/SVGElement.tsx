
import React from 'react';
import { WhiteboardElement, LineStyle } from '../types';

interface SVGElementProps {
  element: WhiteboardElement;
  isSelected: boolean;
  isDraft?: boolean;
}

const SVGElement: React.FC<SVGElementProps> = ({ element, isSelected, isDraft }) => {
  const { type, x, y, width, height, style, points, rotation, text, tableData } = element;
  
  const flipScaleX = style.flipH ? -1 : 1;
  const flipScaleY = style.flipV ? -1 : 1;
  
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  const getDashArray = (ls: LineStyle | undefined, sw: number) => {
    if (ls === 'dashed') return `${sw * 4}, ${sw * 2}`;
    if (ls === 'dotted') return `${sw}, ${sw * 2}`;
    return undefined;
  };

  const groupTransform = `rotate(${rotation}, ${centerX}, ${centerY}) translate(${centerX}, ${centerY}) scale(${flipScaleX}, ${flipScaleY}) translate(${-centerX}, ${-centerY})`;

  const commonProps = {
    fill: style.fill,
    stroke: style.stroke,
    strokeWidth: style.strokeWidth,
    strokeOpacity: style.opacity,
    fillOpacity: style.opacity,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeDasharray: getDashArray(style.lineStyle, style.strokeWidth),
  };

  const renderTextOverlay = () => {
    if (!text || type === 'text' || type === 'sticky' || type === 'table' || type === 'line') return null;
    
    const verticalAlign = style.verticalAlign === 'top' ? 'items-start' : style.verticalAlign === 'bottom' ? 'items-end' : 'items-center';
    
    return (
        <foreignObject x={x} y={y} width={width} height={height}>
            <div className={`w-full h-full flex ${verticalAlign} justify-center p-2 overflow-hidden`}>
                <p 
                    className="break-words select-none pointer-events-none w-full"
                    style={{ 
                        fontSize: style.fontSize, 
                        fontFamily: style.fontFamily || 'Inter, sans-serif',
                        color: style.color || style.stroke,
                        fontWeight: style.fontWeight || 'normal',
                        textDecoration: style.textDecoration || 'none',
                        textAlign: style.textAlign || 'center',
                        transform: `scale(${flipScaleX}, ${flipScaleY})`,
                        transformOrigin: 'center'
                    }}
                >
                    {text}
                </p>
            </div>
        </foreignObject>
    );
  };

  const renderShape = () => {
    switch (type) {
      case 'rect':
        return <rect x={x} y={y} width={width} height={height} rx={style.borderRadius || 4} {...commonProps} />;
      case 'circle':
      case 'oval':
        return <ellipse cx={x + width/2} cy={y + height/2} rx={Math.abs(width/2)} ry={Math.abs(height/2)} {...commonProps} />;
      case 'diamond':
        return <polygon points={`${x + width/2},${y} ${x + width},${y + height/2} ${x + width/2},${y + height} ${x},${y + height/2}`} {...commonProps} />;
      case 'star':
        return <polygon points={`${x + width/2},${y} ${x + width * 0.65},${y + height * 0.35} ${x + width},${y + height * 0.35} ${x + width * 0.75},${y + height * 0.65} ${x + width * 0.85},${y + height} ${x + width/2},${y + height * 0.75} ${x + width * 0.15},${y + height} ${x + width * 0.25},${y + height * 0.65} ${x},${y + height * 0.35} ${x + width * 0.35},${y + height * 0.35}`} {...commonProps} />;
      case 'document':
        return <path d={`M ${x} ${y} H ${x+width} V ${y+height*0.8} Q ${x+width*0.75} ${y+height} ${x+width*0.5} ${y+height*0.8} Q ${x+width*0.25} ${y+height*0.6} ${x} ${y+height*0.8} Z`} {...commonProps} />;
      case 'parallelogram':
        return <polygon points={`${x + width * 0.2},${y} ${x + width},${y} ${x + width * 0.8},${y + height} ${x},${y + height}`} {...commonProps} />;
      case 'stadium':
        return <rect x={x} y={y} width={width} height={height} rx={height / 2} {...commonProps} />;
      case 'database':
        return (
          <g>
            <path d={`M ${x} ${y + height * 0.15} V ${y + height * 0.85} Q ${x + width / 2} ${y + height} ${x + width} ${y + height * 0.85} V ${y + height * 0.15} Q ${x + width / 2} ${y + height * 0.3} ${x} ${y + height * 0.15} Z`} fill={style.fill} stroke={style.stroke} strokeWidth={style.strokeWidth} />
            <path d={`M ${x} ${y + height * 0.15} Q ${x + width / 2} ${y} ${x + width} ${y + height * 0.15} Q ${x + width / 2} ${y + height * 0.3} ${x} ${y + height * 0.15} Z`} fill={style.fill} stroke={style.stroke} strokeWidth={style.strokeWidth} />
          </g>
        );
      case 'trapezoid':
        return <polygon points={`${x + width * 0.2},${y} ${x + width * 0.8},${y} ${x + width},${y + height} ${x},${y + height}`} {...commonProps} />;
      case 'hexagon':
        return <polygon points={`${x + width / 2},${y} ${x + width},${y + height / 4} ${x + width},${y + height * 0.75} ${x + width / 2},${y + height} ${x},${y + height * 0.75} ${x},${y + height / 4}`} {...commonProps} />;
      case 'pentagon':
        return <polygon points={`${x + width / 2},${y} ${x + width},${y + height * 0.38} ${x + width * 0.81},${y + height} ${x + width * 0.19},${y + height} ${x},${y + height * 0.38}`} {...commonProps} />;
      case 'triangle':
        return <polygon points={`${x + width / 2},${y} ${x + width},${y + height} ${x},${y + height}`} {...commonProps} />;
      case 'cross':
        const s = width / 3;
        return <polygon points={`${x+s},${y} ${x+2*s},${y} ${x+2*s},${y+s} ${x+width},${y+s} ${x+width},${y+2*s} ${x+2*s},${y+2*s} ${x+2*s},${y+height} ${x+s},${y+height} ${x+s},${y+2*s} ${x},${y+2*s} ${x},${y+s} ${x+s},${y+s}`} {...commonProps} />;
      case 'direction-right':
        return <polygon points={`${x},${y+height*0.25} ${x+width*0.7},${y+height*0.25} ${x+width},${y+height/2} ${x+width*0.7},${y+height*0.75} ${x},${y+height*0.75}`} {...commonProps} />;
      case 'direction-left':
        return <polygon points={`${x+width},${y+height*0.25} ${x+width*0.3},${y+height*0.25} ${x},${y+height/2} ${x+width*0.3},${y+height*0.75} ${x+width},${y+height*0.75}`} {...commonProps} />;
      case 'h-line':
        return <line x1={x} y1={y+height/2} x2={x+width} y2={y+height/2} {...commonProps} />;
      case 'v-line':
        return <line x1={x+width/2} y1={y} x2={x+width/2} y2={y+height} {...commonProps} />;
      case 'semicircle':
        return <path d={`M ${x} ${y+height} A ${width/2} ${height} 0 0 1 ${x+width} ${y+height} Z`} {...commonProps} />;
      
      case 'sticky':
        return (
          <g>
            <rect x={x} y={y} width={width} height={height} fill={style.fill === 'transparent' ? '#fef3c7' : style.fill} stroke="none" filter="drop-shadow(1px 2px 3px rgba(0,0,0,0.1))" />
            <foreignObject x={x + 10} y={y + 10} width={width - 20} height={height - 20}>
                <div 
                    className="w-full h-full text-xs font-medium text-gray-800 break-words flex items-center justify-center text-center"
                    style={{ 
                        fontFamily: style.fontFamily || 'Inter, sans-serif',
                        color: style.color || style.stroke,
                        transform: `scale(${flipScaleX}, ${flipScaleY})`,
                        transformOrigin: 'center'
                    }}
                >
                    {text}
                </div>
            </foreignObject>
          </g>
        );
      case 'pencil':
        if (!points || points.length < 2) return null;
        
        // Offset path calculation: if normalized, use x,y as base; if draft, use points as absolute
        const getX = (px: number) => isDraft ? px : x + px;
        const getY = (py: number) => isDraft ? py : y + py;

        let d = `M ${getX(points[0].x)} ${getY(points[0].y)}`;
        if (points.length === 2) {
          d += ` L ${getX(points[1].x)} ${getY(points[1].y)}`;
        } else {
          for (let i = 1; i < points.length - 1; i++) {
            const cp = points[i];
            const next = points[i + 1];
            const mx = (cp.x + next.x) / 2;
            const my = (cp.y + next.y) / 2;
            d += ` Q ${getX(cp.x)} ${getY(cp.y)}, ${getX(mx)} ${getY(my)}`;
          }
          d += ` L ${getX(points[points.length - 1].x)} ${getY(points[points.length - 1].y)}`;
        }
        return <path d={d} {...commonProps} fill="none" opacity={style.opacity} />;
      case 'line':
        const midX = x + width / 2;
        const midY = y + height / 2;
        const fontSize = style.fontSize || 14;
        const textWidth = text ? text.length * (fontSize * 0.6) + 16 : 0;
        const textHeight = fontSize + 8;
        return (
            <g>
                <defs>
                    <marker id={`arrow-${element.id}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill={style.stroke} />
                    </marker>
                </defs>
                <path 
                  d={`M ${x} ${y} L ${x + width} ${y + height}`} 
                  {...commonProps}
                  fill="none" 
                  markerEnd={style.arrowStyle === 'end' ? `url(#arrow-${element.id})` : undefined} 
                />
                {text && (
                  <g>
                    <rect 
                      x={midX - textWidth / 2} 
                      y={midY - textHeight / 2} 
                      width={textWidth} 
                      height={textHeight} 
                      fill="white" 
                      rx={textHeight / 2} 
                      className="filter drop-shadow-sm" 
                    />
                    <text 
                      x={midX} 
                      y={midY + fontSize * 0.35} 
                      textAnchor="middle" 
                      style={{ 
                        fill: style.color || '#333', 
                        fontSize: fontSize,
                        fontFamily: style.fontFamily || 'Inter, sans-serif',
                        fontWeight: '600'
                      }}
                    >
                      {text}
                    </text>
                  </g>
                )}
            </g>
        );
      case 'text':
        return (
            <foreignObject x={x} y={y} width={Math.max(width, 100)} height={Math.max(height, 40)}>
                <div 
                    style={{ 
                        fontSize: style.fontSize, 
                        fontFamily: style.fontFamily || 'Inter, sans-serif',
                        color: style.color || style.stroke,
                        fontWeight: style.fontWeight || 'normal',
                        textDecoration: style.textDecoration || 'none',
                        textAlign: style.textAlign || 'center',
                        transform: `scale(${flipScaleX}, ${flipScaleY})`,
                        transformOrigin: 'center'
                    }} 
                    className="w-full h-full p-1 font-medium bg-transparent whitespace-pre-wrap flex items-center justify-center"
                >
                    {text}
                </div>
            </foreignObject>
        );
      case 'table':
        if (!tableData) return null;
        const rows = tableData.length;
        const cols = tableData[0].length;
        const cw = width / cols;
        const ch = height / rows;
        return (
            <g>
                {tableData.map((row, r) => row.map((cell, c) => (
                    <g key={cell.id}>
                        <rect x={x + c * cw} y={y + r * ch} width={cw} height={ch} fill={style.fill} stroke={style.stroke} strokeWidth={0.5} />
                    </g>
                )))}
            </g>
        );
      default: return null;
    }
  };

  return (
    <g transform={type === 'line' ? '' : groupTransform} className={isSelected ? 'filter drop-shadow-sm' : ''}>
      {renderShape()}
      {renderTextOverlay()}
      {isSelected && (
        <rect 
            x={x - 2} y={y - 2} width={width + 4} height={height + 4} 
            fill="none" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="2 2" 
        />
      )}
    </g>
  );
};

export default SVGElement;
