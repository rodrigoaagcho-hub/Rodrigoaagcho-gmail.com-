export type ToolType = 'pen' | 'highlighter' | 'eraser' | 'select' | 'rect' | 'circle' | 'text' | 'image' | 'video' | 'laser';

export interface Point {
  x: number;
  y: number;
}

export interface DrawingElement {
  id: string;
  type: 'line' | 'rect' | 'circle' | 'text';
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  text?: string;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
}

export interface MediaElement {
  id: string;
  type: 'image' | 'video' | 'pdf';
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
}

export interface WindowInstance {
  id: string;
  title: string;
  type: 'browser' | 'ai' | 'youtube' | 'settings' | 'calc';
  isOpen: boolean;
  isMinimized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  url?: string;
}

export interface CanvasState {
  elements: DrawingElement[];
  media: MediaElement[];
  zoom: number;
  offset: Point;
}
