'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [showBadge, setShowBadge] = useState(false);
  const chatEndRef = useRef(null);

  // Show a notification badge after a few seconds to prompt the user
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowBadge(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const phoneNumber = '24176471085'; // Gabon pre-configured number (+241)
    const encodedText = encodeURIComponent(
      `Bonjour BS Dressing Service,\nJe vous écris depuis votre site web.\n\nMessage : ${message}`
    );
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedText}`;

    // Open WhatsApp URL
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    
    // Reset and close
    setMessage('');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-80 h-96 rounded-2xl glassmorphism border border-border luxury-shadow flex flex-col mb-4 overflow-hidden"
          >
            {/* CHAT HEADER */}
            <div className="bg-neutral-950 p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold font-serif font-bold text-sm">
                    BS
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-neutral-950"></span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Service Client BS</h4>
                  <p className="text-[10px] text-green-500 font-light">En ligne (WhatsApp)</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* CHAT MESSAGES BODY */}
            <div className="flex-grow p-4 overflow-y-auto space-y-3 flex flex-col justify-end bg-neutral-950/20">
              
              {/* SUPPORT BUBBLE */}
              <div className="flex items-start space-x-2 max-w-[85%] self-start">
                <div className="bg-neutral-900 border border-border text-xs text-neutral-300 p-3 rounded-2xl rounded-tl-none leading-relaxed">
                  Bonjour ! Bienvenue chez <strong>BS Dressing Service</strong>. 
                  <br />
                  <br />
                  Quel meuble ou projet d'aménagement intérieur souhaitez-vous concevoir avec nous aujourd'hui ? 
                </div>
              </div>

              {/* AUTOMATED TIME */}
              <p className="text-[9px] text-neutral-500 text-center uppercase tracking-widest my-1">
                Aujourd'hui
              </p>

              <div ref={chatEndRef}></div>
            </div>

            {/* CHAT INPUT FORM */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-neutral-900/50 flex space-x-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Écrivez votre message..."
                className="flex-grow bg-neutral-900 border border-border text-xs text-white px-3 py-2.5 rounded-lg focus:outline-none focus:border-gold placeholder:text-neutral-500"
              />
              <button
                type="submit"
                className="bg-gold text-background p-2.5 rounded-lg hover:bg-gold-light transition-all flex items-center justify-center cursor-pointer active:scale-95"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOAT BUTTON */}
      <motion.button
        onClick={() => {
          setIsOpen(!isOpen);
          setShowBadge(false);
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gold text-black flex items-center justify-center luxury-shadow relative cursor-pointer group"
        style={{
          boxShadow: '0 4px 20px rgba(212, 175, 55, 0.4)'
        }}
      >
        <MessageSquare size={22} className="group-hover:rotate-12 transition-transform duration-300" />
        
        {/* Pulsating Ring */}
        <span className="absolute -inset-0.5 bg-gold rounded-full opacity-35 animate-ping -z-10"></span>
        
        {/* Badge alert */}
        {showBadge && !isOpen && (
          <span className="absolute -top-1 -right-1 bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-background animate-bounce">
            1
          </span>
        )}
      </motion.button>
    </div>
  );
}
