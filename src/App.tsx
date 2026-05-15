import React, { useState, useEffect, useCallback } from 'react';
import Canvas from './Canvas';
import Toolbar from './Toolbar';
import FloatingWindow from './FloatingWindow';
import AIChatWindow from './AIChatWindow';
import IframeWindow from './IframeWindow';
import { DrawingElement, MediaElement, Point, ToolType, WindowInstance } from './types';
import { Bot, PanelLeft, Plus, Share2, Layers, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Canvas State
  const [activeTool, setActiveTool] = useState<ToolType>('pen');
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [media, setMedia] = useState<MediaElement[]>([]);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  // Window State
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  
  const openWindow = (type: 'browser' | 'ai' | 'youtube', initialUrl?: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const titles = {
      browser: 'Smart Research',
      ai: 'Notewise AI Assistant',
      youtube: 'Visual Learning'
    };
    
    const newWindow: WindowInstance = {
      id,
      title: titles[type],
      type,
      isOpen: true,
      isMinimized: false,
      x: 100 + windows.length * 40,
      y: 100 + windows.length * 40,
      width: 400,
      height: 500,
      zIndex: windows.length + 10,
      url: initialUrl
    };
    
    setWindows([...windows, newWindow]);
  };

  const closeWindow = (id: string) => {
    setWindows(windows.filter(w => w.id !== id));
  };

  const minimizeWindow = (id: string) => {
    setWindows(windows.map(w => w.id === id ? { ...w, isMinimized: !w.isMinimized } : w));
  };

  const focusWindow = (id: string) => {
    const maxZ = Math.max(0, ...windows.map(w => w.zIndex));
    setWindows(windows.map(w => w.id === id ? { ...w, zIndex: maxZ + 1 } : w));
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      const id = Math.random().toString(36).substr(2, 9);
      const newMedia: MediaElement = {
        id,
        type: 'image',
        url,
        x: 200,
        y: 200,
        width: 300,
        height: 200,
        rotation: 0,
        scaleX: 1,
        scaleY: 1
      };
      setMedia(prev => [...prev, newMedia]);
      setActiveTool('select');
    };
    reader.readAsDataURL(file);
  };

  const handleMagicAI = () => {
    // Open AI window and suggest a summary
    const aiWindow = windows.find(w => w.type === 'ai');
    if (!aiWindow) {
      openWindow('ai');
    } else {
      focusWindow(aiWindow.id);
    }
  };

  // Interaction: OCR analyze current canvas
  const analyzeCanvas = async () => {
    // In a real app we would capture the canvas as image
    // For now we simulate or send a predefined prompt
    console.log("Analyzing canvas elements...");
  };

  return (
    <div className="w-screen h-screen bg-[#f3f4f6] relative overflow-hidden font-sans text-gray-900 select-none">
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 right-0 h-16 pointer-events-none flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4 pointer-events-auto">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white shadow-lg">
            <Bot size={24} />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">Notewise AI</h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Infinite Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-white/50 shadow-xl">
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/80 rounded-xl text-xs font-semibold text-gray-600 transition-all">
            <Layers size={16} />
            <span>Pages</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/80 rounded-xl text-xs font-semibold text-gray-600 transition-all">
            <Share2 size={16} />
            <span>Collab</span>
          </button>
          <div className="w-px h-4 bg-gray-300 mx-1" />
          <button className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-lg">
            <Download size={16} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Component */}
      <Canvas 
        tool={activeTool}
        color={color}
        strokeWidth={strokeWidth}
        elements={elements}
        setElements={setElements}
        media={media}
        setMedia={setMedia}
        zoom={zoom}
        setZoom={setZoom}
        offset={offset}
        setOffset={setOffset}
      />

      {/* Floating Toolbar */}
      <Toolbar 
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        color={color}
        setColor={setColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
        onOpenWindow={openWindow}
        onImageUpload={handleImageUpload}
        onMagicAI={handleMagicAI}
      />

      {/* Window System */}
      <AnimatePresence>
        {windows.map(w => (
          <FloatingWindow
            key={w.id}
            window={w}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onFocus={focusWindow}
          >
            {w.type === 'ai' && (
              <AIChatWindow 
                onImageGenerated={(url) => {
                  const id = Math.random().toString(36).substr(2, 9);
                  const newMedia: MediaElement = {
                    id,
                    type: 'image',
                    url,
                    x: (window.innerWidth / 2 - offset.x) / zoom,
                    y: (window.innerHeight / 2 - offset.y) / zoom,
                    width: 300,
                    height: 300,
                    rotation: 0,
                    scaleX: 1,
                    scaleY: 1
                  };
                  setMedia(prev => [...prev, newMedia]);
                }} 
              />
            )}
            {(w.type === 'browser' || w.type === 'youtube') && (
              <IframeWindow type={w.type} initialUrl={w.url} />
            )}
          </FloatingWindow>
        ))}
      </AnimatePresence>

      {/* Bottom Bar / Status */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-4 px-6 py-3 bg-white/70 backdrop-blur-xl border border-white/50 rounded-full shadow-2xl">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Live Sync</span>
          </div>
          <div className="w-px h-4 bg-gray-300" />
          <div className="flex items-center gap-3">
             <span className="text-xs font-medium text-gray-400">Zoom: {Math.round(zoom * 100)}%</span>
             <button 
              onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}
              className="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer"
             >
              Reset View
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
