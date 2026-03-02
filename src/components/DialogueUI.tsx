import React, { useState, useEffect, useRef } from 'react';
import { NPC, ChatMessage } from '../types';
import { startChat, sendMessageStream } from '../services/geminiService';
import { Send, X } from 'lucide-react';
import { motion } from 'motion/react';

interface DialogueUIProps {
  npc: NPC;
  onClose: () => void;
}

export default function DialogueUI({ npc, onClose }: DialogueUIProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat
    startChat(npc);
    setMessages([{ role: 'npc', text: npc.greeting }]);
  }, [npc]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    // Add empty NPC message to stream into
    setMessages(prev => [...prev, { role: 'npc', text: '' }]);

    try {
      const stream = sendMessageStream(npc.id, userMsg);
      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].text = fullText;
          return newMsgs;
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl bg-[#1a1a1a]/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      style={{ maxHeight: '60vh' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-3">
          <div 
            className="w-6 h-6 rounded-sm" 
            style={{ backgroundColor: npc.headColor, border: `2px solid ${npc.bodyColor}` }}
          />
          <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">{npc.name}</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[200px] max-h-[300px]">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm font-sans leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-white/10 text-white rounded-br-sm' 
                  : 'bg-black/40 text-gray-200 rounded-bl-sm border border-white/5'
              }`}
            >
              {msg.text}
              {msg.role === 'npc' && isTyping && idx === messages.length - 1 && (
                <span className="inline-block w-1.5 h-3 ml-1 bg-white/50 animate-pulse" />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/10 bg-black/20">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Reply to ${npc.name}...`}
            disabled={isTyping}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent disabled:opacity-50 transition-all font-sans"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2.5 bg-white/10 text-white rounded-xl hover:bg-white/20 disabled:opacity-50 disabled:hover:bg-white/10 transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </motion.div>
  );
}
