import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchCartItems } from "@/store/shop/cart-slice/index";
import { askChatbot } from '@/api/ai';
import { MessageSquare, Mic, MicOff } from 'lucide-react';
import { Button } from '../ui/button';

export default function HeaderChatbot({ user }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastProducts, setLastProducts] = useState([]); 
  const chatRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChipClick = (chipText) => {
    setInput(chipText);
    setTimeout(() => {
      const formEvent = new Event('submit', { cancelable: true });
      document.getElementById('header-chatbot-form')?.dispatchEvent(formEvent);
    }, 50);
  };

  const sendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;
    setMessages(msgs => [...msgs, { from: 'user', text: input }]);
    setLoading(true);
    setInput('');
    try {
      const res = await askChatbot(input, user?.id, lastProducts);
      
      if (res.products && res.products.length > 0) {
        setLastProducts(res.products);
      }
      
      if (res.intent === 'multi_step' && user?.id) {
        dispatch(fetchCartItems(user.id));
      }

      setMessages(msgs => [...msgs, { 
        from: 'ai', 
        text: res.answer || 'No answer.', 
        products: res.products, 
        action: res.action, 
        paymentUrl: res.paymentUrl 
      }]);
    } catch (e) {
      setMessages(msgs => [...msgs, { from: 'ai', text: 'Sorry, I am having trouble connecting.' }]);
    }
    setLoading(false);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Commerce. Please use Chrome or Edge.");
      return;
    }

    if (isListening) return; // Prevent multiple starts

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Works well for Hindi-English mix
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  return (
    <>
      <Button 
        onClick={() => setOpen(o => !o)} 
        variant='outline' 
        size='icon' 
        className={`rounded-full relative ${open ? 'bg-primary text-white border-primary' : ''}`}
      >
        <MessageSquare className='h-5 w-5' />
        <span className='sr-only'>Toggle AI Chatbot</span>
        {/* Subtle dot to draw attention */}
        {!open && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-white animate-pulse"></span>}
      </Button>

      {open && (
        <div
          style={{
            position: 'fixed',
            top: 70, // Just below header
            right: 24, // On the right edge
            width: 360,
            maxHeight: 'calc(100vh - 100px)',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: 16,
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
            border: '1px solid rgba(0, 0, 0, 0.05)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
          className="animate-fade-in-up"
        >
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.05)', fontWeight: 600, background: '#111', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="flex items-center gap-2">
              <span className="text-xl">✨</span> LUXE AI Copilot
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white transition-colors" style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', lineHeight: 1 }}>&times;</button>
          </div>

          {/* Quick Suggestion Chips */}
          <style>{`.hide-scroll::-webkit-scrollbar { display: none; }`}</style>
          <div className="hide-scroll" style={{ display: 'flex', overflowX: 'auto', gap: '8px', padding: '12px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <button type="button" onClick={() => handleChipClick('Track my order')} className="bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 hover:border-primary hover:text-primary transition-all shadow-sm flex-shrink-0">Track Order 📦</button>
            <button type="button" onClick={() => handleChipClick('Show me today\'s deals')} className="bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 hover:border-primary hover:text-primary transition-all shadow-sm flex-shrink-0">Today's Deals 🏷️</button>
            <button type="button" onClick={() => handleChipClick('Suggest me a gift')} className="bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 hover:border-primary hover:text-primary transition-all shadow-sm flex-shrink-0">Find Gifts 🎁</button>
            <button type="button" onClick={() => handleChipClick('Checkout my cart')} className="bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 hover:border-primary hover:text-primary transition-all shadow-sm flex-shrink-0">Checkout 💳</button>
          </div>

          <div ref={chatRef} style={{ flex: 1, padding: 16, overflowY: 'auto', background: '#f9fafb', minHeight: '300px' }}>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-50">
                <MessageSquare className="w-12 h-12 text-slate-400" />
                <p className="text-sm">Hi {user?.userName}! I'm your AI Personal Shopper.<br/> Ask me anything about products, orders, or returns.</p>
              </div>
            )}
            
            {messages.map((msg, i) => (
              <div key={i} style={{ marginBottom: 16, display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
                {msg.from === 'ai' && (
                  <span style={{ marginRight: 8, fontSize: 20, display: 'flex', alignItems: 'center' }}>🤖</span>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '260px' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      background: msg.from === 'user' ? '#111' : 'white',
                      color: msg.from === 'user' ? 'white' : '#334155',
                      borderRadius: 16,
                      borderBottomRightRadius: msg.from === 'user' ? 4 : 16,
                      borderBottomLeftRadius: msg.from === 'ai' ? 4 : 16,
                      padding: '10px 16px',
                      wordBreak: 'break-word',
                      fontSize: 14,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                      border: msg.from === 'ai' ? '1px solid #e2e8f0' : 'none',
                    }}
                  >
                    {msg.text}
                  </span>
                  
                  {/* Rich UI: Render Product Cards if Agent returns them */}
                  {msg.products && msg.products.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                      {msg.products.map(p => (
                        <div key={p._id} style={{ background: 'white', borderRadius: '8px', padding: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', gap: '10px', border: '1px solid #e2e8f0' }}>
                          <img src={p.image} alt={p.title} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px', background: '#f8fafc' }} />
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>{p.title}</div>
                            <div style={{ fontSize: '13px', color: '#2563eb', fontWeight: '700' }}>${p.salePrice > 0 ? p.salePrice : p.price}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Rich UI: Render Checkout Button if action is checkout */}
                  {msg.action === 'checkout' && (
                    <button 
                      onClick={() => {
                        setOpen(false);
                        navigate('/shop/checkout');
                      }}
                      className="bg-emerald-500 text-white border-none rounded-lg p-3 font-semibold cursor-pointer shadow-md hover:bg-emerald-600 transition-colors w-full text-sm mt-2"
                    >
                      Proceed to Checkout 💳
                    </button>
                  )}
                  {/* Rich UI: Render PayPal Button if action is pay_now */}
                  {msg.action === 'pay_now' && msg.paymentUrl && (
                    <a 
                      href={msg.paymentUrl}
                      className="bg-[#003087] text-white border-none rounded-lg p-3 font-semibold cursor-pointer shadow-md hover:bg-[#002050] transition-colors w-full text-sm mt-2 flex items-center justify-center gap-2 no-underline"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.11c-.473 0-.867.379-.953.844l-.697 4.31-.04.241c-.086.524-.537.911-1.06.911H7.076z"/></svg>
                      Pay via PayPal
                    </a>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="text-primary text-sm font-medium ml-8 flex items-center gap-1">AI is thinking <span className="flex gap-0.5"><span className="animate-bounce">.</span><span className="animate-bounce" style={{animationDelay: '0.1s'}}>.</span><span className="animate-bounce" style={{animationDelay: '0.2s'}}>.</span></span></div>}
          </div>
          
          <form id="header-chatbot-form" onSubmit={sendMessage} style={{ display: 'flex', borderTop: '1px solid #e2e8f0', padding: 12, background: 'white', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={loading}
              className={`p-2 rounded-full transition-all flex-shrink-0 ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              title="Bolkar search karein (Voice Search)"
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={isListening ? "Sun raha hoon..." : "Ask anything..."}
              style={{ flex: 1, border: '1px solid #e2e8f0', outline: 'none', fontSize: 14, padding: '10px 14px', borderRadius: '8px', background: '#f8fafc' }}
              disabled={loading || isListening}
              className="focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-black text-white rounded-lg px-4 py-2 font-medium transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
