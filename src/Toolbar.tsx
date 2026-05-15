import React from 'react';
import { motion } from 'motion/react';
import { 
  Pencil, 
  Highlighter, 
  Eraser, 
  MousePointer2, 
  Square, 
  Circle as CircleIcon, 
  Type, 
  Image as ImageIcon, 
  Youtube, 
  Globe, 
  MessageSquare,
  Sparkles,
  Settings,
  MoreVertical,
  Minus,
  Plus
} from 'lucide-react';
import { ToolType } from './types';
import { cn } from './lib/utils';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  color: string;
  setColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  onOpenWindow: (type: 'browser' | 'ai' | 'youtube') => void;
  onImageUpload: (file: File) => void;
  onMagicAI: () => void;
}

const tools = [
  { id: 'select', icon: MousePointer2, label: 'Select' },
  { id: 'pen', icon: Pencil, label: 'Pen' },
  { id: 'highlighter', icon: Highlighter, label: 'Highlighter' },
  { id: 'eraser', icon: Eraser, label: 'Eraser' },
  { id: 'rect', icon: Square, label: 'Rectangle' },
  { id: 'circle', icon: CircleIcon, label: 'Circle' },
  { id: 'text', icon: Type, label: 'Text' },
  { id: 'image', icon: ImageIcon, label: 'Image' },
  { id: 'magic', icon: Sparkles, label: 'AI Magic' },
];

const colors = [
  '#000000', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'
];

export default function Toolbar({ 
  activeTool, 
  setActiveTool, 
  color, 
  setColor,
  strokeWidth,
  setStrokeWidth,
  onOpenWindow,
  onImageUpload,
  onMagicAI
}: ToolbarProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleToolClick = (id: string) => {
    if (id === 'image') {
      fileInputRef.current?.click();
    } else if (id === 'magic') {
      onMagicAI();
    } else {
      setActiveTool(id as ToolType);
    }
  };

  return (
    <motion.div 
      drag
      dragMomentum={false}
      initial={{ x: 20, y: 100 }}
      className="fixed z-50 flex flex-col gap-2 p-2 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImageUpload(file);
        }}
      />
      <div className="flex flex-col gap-1">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => handleToolClick(t.id)}
            className={cn(
              "p-2.5 rounded-xl transition-all duration-200 group relative",
              activeTool === t.id 
                ? "bg-blue-500 text-white shadow-lg scale-110" 
                : "hover:bg-white/50 text-gray-600 hover:text-black"
            )}
            title={t.label}
          >
            <t.icon size={20} />
          </button>
        ))}
      </div>

      <div className="h-px bg-gray-200 mx-2 my-1" />

      <div className="flex flex-col gap-2 items-center px-1">
        <div className="grid grid-cols-2 gap-1.5">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={cn(
                "w-4 h-4 rounded-full border border-black/10 transition-transform",
                color === c && "scale-125 border-black/30 ring-2 ring-blue-400 ring-offset-2"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        
        <div className="flex flex-col items-center gap-1 mt-1">
          <button 
            onClick={() => setStrokeWidth(Math.max(1, strokeWidth - 1))}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <Minus size={12} />
          </button>
          <div className="text-[10px] font-bold text-gray-500 leading-none">
            {strokeWidth}
          </div>
          <button 
             onClick={() => setStrokeWidth(Math.min(20, strokeWidth + 1))}
             className="p-1 hover:bg-gray-100 rounded"
          >
            <Plus size={12} />
          </button>
        </div>
      </div>

      <div className="h-px bg-gray-200 mx-2 my-1" />

      <div className="flex flex-col gap-1">
        <button 
          onClick={() => onOpenWindow('browser')}
          className="p-2.5 rounded-xl hover:bg-blue-50 text-blue-600 transition-all hover:scale-110"
          title="Browser"
        >
          <Globe size={20} />
        </button>
        <button 
          onClick={() => onOpenWindow('ai')}
          className="p-2.5 rounded-xl hover:bg-purple-50 text-purple-600 transition-all hover:scale-110"
          title="AI Assistant"
        >
          <MessageSquare size={20} />
        </button>
        <button 
          onClick={() => onOpenWindow('youtube')}
          className="p-2.5 rounded-xl hover:bg-red-50 text-red-600 transition-all hover:scale-110"
          title="YouTube"
        >
          <Youtube size={20} />
        </button>
      </div>

      <div className="h-px bg-gray-200 mx-2 my-1" />
      
      <button className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-500">
        <Settings size={20} />
      </button>
    </motion.div>
  );
}
