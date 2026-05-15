import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Square, GripVertical, ExternalLink } from 'lucide-react';
import { cn } from './lib/utils';
import { WindowInstance } from './types';

interface FloatingWindowProps {
  window: WindowInstance;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onFocus: (id: string) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onMove?: (id: string, x: number, y: number) => void;
  children: React.ReactNode;
}

export default function FloatingWindow({
  window,
  onClose,
  onMinimize,
  onFocus,
  children
}: FloatingWindowProps) {
  if (!window.isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ 
        opacity: window.isMinimized ? 0 : 1, 
        scale: window.isMinimized ? 0.8 : 1,
        y: window.isMinimized ? 100 : 0,
        pointerEvents: window.isMinimized ? 'none' : 'auto'
      }}
      drag
      dragMomentum={false}
      dragListener={false}
      dragControls={undefined} // handled by handle
      onPointerDown={() => onFocus(window.id)}
      style={{ 
        zIndex: window.zIndex,
        left: window.x,
        top: window.y,
        width: window.width,
        height: window.height
      }}
      className={cn(
        "fixed bg-white/90 backdrop-blur-2xl rounded-2xl border border-white/50 shadow-2xl flex flex-col overflow-hidden",
        window.isMinimized && "hidden"
      )}
    >
      {/* Header / Drag Handle */}
      <div 
        className="h-10 px-4 flex items-center justify-between bg-white/50 border-bottom border-gray-100/50 cursor-move select-none"
        onPointerDown={(e) => {
          // Custom drag logic or motion drag controls can be used
        }}
      >
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-2 h-2 rounded-full",
            window.type === 'browser' ? 'bg-blue-400' :
            window.type === 'ai' ? 'bg-purple-400' :
            window.type === 'youtube' ? 'bg-red-400' : 'bg-gray-400'
          )} />
          <span className="text-xs font-semibold text-gray-700 truncate max-w-[150px]">
            {window.title}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button 
            onClick={() => onMinimize(window.id)}
            className="p-1.5 hover:bg-black/5 rounded-lg transition-colors"
          >
            <Minus size={14} className="text-gray-500" />
          </button>
          <button 
            onClick={() => onClose(window.id)}
            className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"
          >
            <X size={14} className="text-gray-500 hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {children}
      </div>

      {/* Resize Handle (Optional/Simplified) */}
      <div className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize" />
    </motion.div>
  );
}
