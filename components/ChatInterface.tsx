
import React, { useState, useRef, useEffect } from 'react';
import { UserStats, ChatMessage } from '../types';
import { Send, Bot, RefreshCw, Trash2, Check, XCircle } from 'lucide-react';
import { generateCoachResponse } from '../services/geminiService';

interface ChatInterfaceProps {
  stats: UserStats;
  onXPModel: (amount: number) => void;
}

const STORAGE_KEY = 'primal_chat_history';
const EXPIRATION_MS = 24 * 60 * 60 * 1000; // 24 Hours

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ stats, onXPModel }) => {
  const [input, setInput] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  
  // Lazy initialization for persistence
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { messages: savedMessages, lastUpdated } = JSON.parse(saved);
        if (Date.now() - lastUpdated < EXPIRATION_MS) {
          return savedMessages;
        }
      } catch (e) {
        console.warn('Failed to parse chat history', e);
      }
    }
    
    // Default initial message
    return [{
      id: 'welcome',
      role: 'model',
      text: `Greetings. I am your PrimalCoach. I see you are Level ${stats.level}. Ready to optimize your nutrition and strength?`,
      timestamp: Date.now()
    }];
  });

  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Persist messages whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        messages,
        lastUpdated: Date.now()
      }));
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Construct history for API
      const historyForApi = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await generateCoachResponse(userMsg.text, historyForApi, stats);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);
      onXPModel(10); // Reward for interaction
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      // Reset confirmation if not clicked again within 3 seconds
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }

    // Execute Clear
    const initialMsg: ChatMessage = {
      id: 'welcome-' + Date.now(),
      role: 'model',
      text: `History wiped. My mind is a blank slate, ready for the hunt.`,
      timestamp: Date.now()
    };
    
    // Explicitly update storage immediately to avoid race conditions
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      messages: [initialMsg],
      lastUpdated: Date.now()
    }));
    
    setMessages([initialMsg]);
    setConfirmClear(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-900/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100">PrimalCoach AI</h3>
            <p className="text-xs text-rose-400">Level {stats.level} Companion</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           {confirmClear && <span className="text-xs text-rose-500 font-bold animate-pulse">SURE?</span>}
           <button 
            onClick={handleClearChat}
            className={`transition-all p-2 rounded-lg ${
              confirmClear 
                ? 'bg-rose-500 text-white hover:bg-rose-600' 
                : 'text-slate-500 hover:text-rose-500 hover:bg-slate-800'
            }`}
            title={confirmClear ? "Confirm Wipe" : "Clear History"}
          >
            {confirmClear ? <Check className="w-5 h-5" /> : <Trash2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-rose-600 text-white rounded-br-none'
                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              }`}
            >
              {msg.text.split('\n').map((line, i) => (
                <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="bg-slate-800 rounded-2xl rounded-bl-none p-4 flex items-center gap-3 border border-slate-700">
              <RefreshCw className="w-4 h-4 text-rose-500 animate-spin" />
              <span className="text-xs text-slate-400 italic">Tracking the scent of knowledge...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about diet, stats, or workouts..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all text-slate-100 placeholder:text-slate-600"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-rose-600 hover:bg-rose-700 text-white p-3 rounded-lg transition-all shadow-lg shadow-rose-900/20 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
