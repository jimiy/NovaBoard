
export type ToolType = 
  | 'select' | 'rect' | 'circle' | 'diamond' | 'star' | 'sticky' | 'line' | 'pencil' | 'text' | 'table' | 'eraser' | 'pan'
  | 'document' | 'parallelogram' | 'stadium' | 'database' | 'trapezoid' | 'hexagon' | 'pentagon' | 'cross' 
  | 'arrow-right' | 'arrow-left' | 'double-arrow' | 'curved-arrow' | 'direction-left' | 'direction-right'
  | 'h-line' | 'v-line' | 'triangle' | 'semicircle' | 'arc' | 'oval';

export type AnchorType = 'top' | 'bottom' | 'left' | 'right';

export interface ElementBinding {
  elementId: string;
  anchor: AnchorType;
}

export type BrushType = 'pen' | 'pencil' | 'marker' | 'highlighter';
export type LineType = 'straight' | 'curved' | 'polyline';
export type ArrowStyle = 'none' | 'end' | 'both';
export type LineStyle = 'solid' | 'dashed' | 'dotted';

export interface Point {
  x: number;
  y: number;
}

export interface TableCell {
  text: string;
  id: string;
}

export interface WhiteboardElement {
  id: string;
  type: ToolType;
  x: number;
  y: number;
  width: number;
  height: number;
  points?: Point[]; 
  text?: string;
  tableData?: TableCell[][];
  brushType?: BrushType;
  startBinding?: ElementBinding;
  endBinding?: ElementBinding;
  style: {
    stroke: string;
    fill: string;
    strokeWidth: number;
    opacity: number;
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    borderRadius?: number;
    lineType?: LineType;
    lineStyle?: LineStyle;
    arrowStyle?: ArrowStyle;
    fontWeight?: 'normal' | 'bold';
    textDecoration?: 'none' | 'underline';
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    verticalAlign?: 'top' | 'middle' | 'bottom';
    link?: string;
    flipH?: boolean;
    flipV?: boolean;
  };
  rotation: number;
}

export interface ViewState {
  x: number;
  y: number;
  scale: number;
  background: 'dots' | 'grid' | 'none';
}
