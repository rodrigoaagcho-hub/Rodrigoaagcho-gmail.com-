import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
}

interface AIChatWindowProps {
  onImageGenerated?: (url: string, prompt: string) => void;
}

export default function AIChatWindow({ onImageGenerated }: AIChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your Notewise AI assistant. I can help you analyze your notes, summarize pages, or research topics. You can also ask me to "generate an image of..."' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (isImageGen = false) => {
    if (!input.trim() || loading) return;

    const userPrompt = input.trim();
    const userMessage: Message = { role: 'user', content: userPrompt };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Detect image generation intent if not explicitly triggered
    const shouldGenImage = isImageGen || /^(generar|generate|crear|create)\s+(una\s+)?(imagen|image|dibujo|drawing)\s+de/i.test(userPrompt);

    try {
      if (shouldGenImage) {
        const response = await fetch('/api/gemini/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: userPrompt }),
        });
        
        const data = await response.json();
        if (data.imageUrl) {
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: data.text || "Here is the image you requested:", 
            imageUrl: data.imageUrl 
          }]);
          if (onImageGenerated) {
            onImageGenerated(data.imageUrl, userPrompt);
          }
        } else {
          throw new Error(data.error || "Failed to generate image");
        }
      } else {
        const response = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [...messages.map(m => ({ role: m.role, content: m.content })), userMessage] }),
        });
        
        const data = await response.json();
        if (data.text) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
        }
      }
    } catch (error: any) {
      console.error("AI Assistant Error:", error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Sorry, I encountered an error: ${error.message}. If it's a permission error, please check your API key in Settings > Secrets.` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white/50 backdrop-blur-md">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.map((m, i) => (
          <div 
            key={i} 
            className={cn(
              "flex gap-3 max-w-[85%]",
              m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
              m.role === 'assistant' ? "bg-purple-100 text-purple-600 border border-purple-200" : "bg-blue-100 text-blue-600 border border-blue-200"
            )}>
              {m.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
            </div>
            <div className={cn(
              "p-3 rounded-2xl text-sm leading-relaxed overflow-hidden",
              m.role === 'assistant' ? "bg-white border border-gray-100 text-gray-800 shadow-sm" : "bg-blue-500 text-white shadow-md font-medium"
            )}>
              <div className="markdown-body">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
              {m.imageUrl && (
                <div className="mt-3 rounded-lg overflow-hidden border border-gray-100 shadow-inner group relative">
                  <img src={m.imageUrl} alt="Generated" className="w-full aspect-square object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold uppercase tracking-wider">Added to Canvas</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center animate-pulse">
              <Bot size={18} />
            </div>
            <div className="p-3 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-purple-500" size={16} />
              <span className="text-xs text-gray-400 font-medium italic">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/80 border-t border-gray-100 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask or 'generate image of...'"
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
          />
          <button 
            onClick={() => handleSend(true)}
            disabled={loading}
            className="p-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-600 disabled:opacity-50 transition-all shadow-lg active:scale-95"
            title="Generate Image"
          >
            <ImageIcon size={18} />
          </button>
          <button 
            onClick={() => handleSend()}
            disabled={loading}
            className="p-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 transition-all shadow-lg active:scale-95"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="flex items-center gap-1.5 px-1">
          <Sparkles className="text-amber-500" size={12} />
          <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">Gemini 3 Pro + Gemini 2.5 Image</span>
        </div>
      </div>
    </div>
  );
}
