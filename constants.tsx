
import React from 'react';
import { 
  MousePointer2, Square, Circle, Diamond, Star, StickyNote, 
  ArrowUpRight, Pencil, Type, Table, Eraser, Hand
} from 'lucide-react';
import { ToolType } from './types';

export const TOOLS: { id: ToolType; icon: React.ReactNode; label: string }[] = [
  { id: 'select', icon: <MousePointer2 size={20} />, label: 'Selection' },
  { id: 'pan', icon: <Hand size={20} />, label: 'Pan' },
  { id: 'pencil', icon: <Pencil size={20} />, label: 'Freehand' },
  { id: 'rect', icon: <Square size={20} />, label: 'Shapes' },
  { id: 'line', icon: <ArrowUpRight size={20} />, label: 'Connector' },
  { id: 'text', icon: <Type size={20} />, label: 'Text' },
  { id: 'sticky', icon: <StickyNote size={20} />, label: 'Sticky Note' },
  { id: 'table', icon: <Table size={20} />, label: 'Table' },
  { id: 'eraser', icon: <Eraser size={20} />, label: 'Eraser' },
];

export const FONT_FAMILIES = [
  { label: 'Inter', value: 'Inter, sans-serif' },
  { label: '宋体', value: 'SimSun, STSong, serif' },
  { label: '黑体', value: 'SimHei, STHeiti, sans-serif' },
  { label: '仿宋', value: 'FangSong, STFangsong, serif' },
  { label: '楷体', value: 'KaiTi, STKaiti, serif' },
];

export const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];

export const SHAPE_LIBRARY = {
  flowchart: {
    title: '流程图 (Flowchart)',
    items: [
      { id: 'rect', label: '圆角矩形' },
      { id: 'diamond', label: '菱形' },
      { id: 'document', label: '文档图形' },
      { id: 'parallelogram', label: '平行四边形' },
      { id: 'stadium', label: '开始结束' },
      { id: 'oval', label: '椭圆' },
      { id: 'circle', label: '圆形' },
      { id: 'database', label: '数据库' },
      { id: 'trapezoid', label: '梯形' },
      { id: 'hexagon', label: '六边形' },
    ]
  },
  basic: {
    title: '基础图形 (Basic)',
    items: [
      { id: 'rect', label: '矩形' },
      { id: 'triangle', label: '三角形' },
      { id: 'star', label: '星型' },
      { id: 'semicircle', label: '半圆型' },
      { id: 'pentagon', label: '五边形' },
      { id: 'cross', label: '十字' },
    ]
  },
  direction: {
    title: '方向 (Direction)',
    items: [
      { id: 'arrow-right', label: '箭头右' },
      { id: 'arrow-left', label: '箭头左' },
      { id: 'double-arrow', label: '双向箭头' },
      { id: 'direction-left', label: '方向左' },
      { id: 'direction-right', label: '方向右' },
    ]
  },
  lines: {
    title: '直线 (Lines)',
    items: [
      { id: 'h-line', label: '水平线' },
      { id: 'v-line', label: '垂直线' },
    ]
  }
};

export const COLORS = [
  '#000000', '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
  '#8b5cf6', '#ec4899', '#ffffff'
];

export const FILL_COLORS = [
  'transparent', '#dbeafe', '#fee2e2', '#d1fae5', '#fef3c7', 
  '#ede9fe', '#fce7f3', '#f3f4f6'
];
