import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Bot, Send, Flame, TrendingUp, Package, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashBoard() {
  const [flashSaleHours, setFlashSaleHours] = useState(12);
  const [stats, setStats] = useState({ totalRevenue: 0, activeProducts: 0, totalCustomers: 0 });
  
  // AI Chatbot State
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  // Set Flash Sale
  const handleSetFlashSale = async () => {
    try {
      const endDate = new Date();
      endDate.setHours(endDate.getHours() + Number(flashSaleHours));
      
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/admin/config/flashSaleEndDate`, {
        value: endDate.toISOString()
      });
      
      if(res.data.success) {
        toast.success(`Flash sale extended by ${flashSaleHours} hours!`);
      }
    } catch (err) {
      toast.error('Failed to update flash sale');
    }
  };

  const handleStopFlashSale = async () => {
    try {
      const pastDate = new Date();
      pastDate.setHours(pastDate.getHours() - 1); // Expired
      
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/admin/config/flashSaleEndDate`, {
        value: pastDate.toISOString()
      });
      
      if(res.data.success) {
        toast.success('Flash sale stopped immediately!');
      }
    } catch (err) {
      toast.error('Failed to stop flash sale');
    }
  };

  // AI Assistant Logic
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Create context without previous context for simplicity, or include last 4 messages
      const ctx = messages.slice(-4).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }));
      
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/admin/ai/chat`, {
        message: input,
        previousContext: ctx
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response.data.message }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Could not connect to AI Engine." }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/stats`);
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch admin stats", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold tracking-tight mb-2">Admin Dashboard</h1>
      
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">${stats.totalRevenue}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-800">Active Products</CardTitle>
            <Package className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-900">{stats.activeProducts}</div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{stats.totalCustomers}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Flash Sale Manager Widget */}
        <Card className="col-span-1 lg:col-span-1 border-orange-200 bg-orange-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <Flame className="w-5 h-5" /> Flash Sale Manager
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Set the duration for the mega flash sale on the main store.
            </p>
            <div className="flex gap-2">
              <Input 
                type="number" 
                value={flashSaleHours} 
                onChange={(e) => setFlashSaleHours(e.target.value)} 
                className="w-24 bg-white"
              />
              <span className="flex items-center text-sm font-medium">Hours</span>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSetFlashSale} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white">
                Start Sale
              </Button>
              <Button onClick={handleStopFlashSale} variant="destructive" className="flex-1">
                Stop Sale
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Admin AI Copilot Chat */}
        <Card className="col-span-1 lg:col-span-2 shadow-md overflow-hidden flex flex-col h-[500px]">
          <div className="bg-slate-900 text-white p-4 flex items-center gap-3">
            <Bot className="w-6 h-6 text-blue-400" />
            <div>
              <h3 className="font-semibold text-lg">Admin AI Copilot</h3>
              <p className="text-xs text-slate-400">Database God-Mode Enabled</p>
            </div>
          </div>
          
          <div ref={chatRef} className="flex-1 overflow-y-auto p-4 bg-slate-50 flex flex-col gap-3">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                <Bot className="w-12 h-12 opacity-50" />
                <p>I can generate sales reports and update product prices.</p>
                <div className="flex gap-2 mt-2">
                  <span className="bg-slate-200 text-slate-600 text-xs px-2 py-1 rounded">"Sales report for 7 days"</span>
                  <span className="bg-slate-200 text-slate-600 text-xs px-2 py-1 rounded">"Change shoes price to $999"</span>
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`max-w-[80%] rounded-lg p-3 text-sm ${m.role === 'user' ? 'bg-blue-600 text-white self-end' : 'bg-white border border-slate-200 text-slate-800 self-start shadow-sm'}`}>
                  {m.content}
                </div>
              ))
            )}
            {loading && (
              <div className="bg-white border border-slate-200 text-slate-800 self-start shadow-sm rounded-lg p-3 text-sm animate-pulse">
                Thinking and querying database...
              </div>
            )}
          </div>
          
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Ask the AI to generate reports or update prices..." 
              className="flex-1 bg-slate-50"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()} className="bg-slate-900 text-white hover:bg-slate-800">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>

      </div>
    </div>
  );
}
