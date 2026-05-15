import React, { useState } from 'react';
import { RefreshCw, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';

interface IframeWindowProps {
  initialUrl?: string;
  type: 'browser' | 'youtube';
}

export default function IframeWindow({ initialUrl, type }: IframeWindowProps) {
  const [url, setUrl] = useState(initialUrl || (type === 'youtube' ? 'https://www.youtube.com/embed' : 'https://www.google.com/search?q=Notewise+App'));
  const [inputUrl, setInputUrl] = useState(url);

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    let targetUrl = inputUrl;
    if (type === 'youtube' && inputUrl.includes('watch?v=')) {
      targetUrl = inputUrl.replace('watch?v=', 'embed/');
    }
    setUrl(targetUrl);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="h-10 px-3 flex items-center gap-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-black/5 rounded disabled:opacity-30">
            <ArrowLeft size={14} className="text-gray-600" />
          </button>
          <button className="p-1.5 hover:bg-black/5 rounded disabled:opacity-30">
            <ArrowRight size={14} className="text-gray-600" />
          </button>
          <button className="p-1.5 hover:bg-black/5 rounded">
            <RefreshCw size={14} className="text-gray-600" />
          </button>
        </div>
        
        <form onSubmit={handleGo} className="flex-1">
          <div className="relative group">
            <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none">
              <ShieldCheck size={12} className="text-green-500" />
            </div>
            <input 
              type="text" 
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="w-full bg-gray-100 hover:bg-gray-200 focus:bg-white border-transparent focus:border-blue-400 border rounded-lg py-1 pl-8 pr-3 text-xs text-gray-700 outline-none transition-all"
              placeholder={type === 'youtube' ? "Paste YouTube URL" : "Enter URL or search..."}
            />
          </div>
        </form>
      </div>

      <div className="flex-1 bg-white relative">
        <iframe 
          src={url}
          className="w-full h-full border-none"
          title="Window Content"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
}
