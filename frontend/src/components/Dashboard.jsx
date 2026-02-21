import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Clock, Activity, MapPin, Bell, CalendarSearch, CheckCircle2, Send, Bot, User } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { generateAIContent, getAIChatSession } from '../gemini';

export default function Dashboard({ user, activeTab }) {
    const [currentPrice, setCurrentPrice] = useState(null);
    const [historicalData, setHistoricalData] = useState([]);
    const [insights, setInsights] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(true);

    // New Feature States
    const [timeframe, setTimeframe] = useState(30);
    const [searchDate, setSearchDate] = useState('');
    const [searchedPrice, setSearchedPrice] = useState(null);
    const [alertThreshold, setAlertThreshold] = useState('');
    const [alertSuccess, setAlertSuccess] = useState(false);
    const [location, setLocation] = useState(null);

    // Gemini Feature States
    const [aiQuery, setAiQuery] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [aiLoading, setAiLoading] = useState(false);
    const chatSessionRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Initialize Chat Session
    useEffect(() => {
        if (!chatSessionRef.current) {
            chatSessionRef.current = getAIChatSession();
            // Initial greeting message
            setChatHistory([
                { role: 'model', text: "Hello! I am the GoldVision AI Analyst. How can I assist you with gold market predictions today?" }
            ]);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, aiLoading]);

    // Initial Data Fetch
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [priceRes, insightRes, predRes] = await Promise.all([
                    fetch('/api/gold/current'),
                    fetch('/api/market/intelligence'),
                    fetch(`/api/gold/predict?date=${new Date().toISOString().split('T')[0]}`)
                ]);
                setCurrentPrice(await priceRes.json());
                setInsights(await insightRes.json());
                setPrediction(await predRes.json());
            } catch (error) {
                console.error("Error fetching initial data:", error);
            }
        };
        fetchInitialData();
    }, []);

    // Timeframe Data Fetch
    useEffect(() => {
        const fetchHistorical = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/gold/historical?days=${timeframe}`);
                const data = await res.json();
                setHistoricalData(data.data);
            } catch (error) {
                console.error("Error fetching historical data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistorical();
    }, [timeframe]);

    // Handle Historical Date Lookup
    const handleDateSearch = async () => {
        if (!searchDate) return;
        try {
            const res = await fetch(`/api/gold/history/${searchDate}`);
            if (res.ok) {
                const data = await res.json();
                setSearchedPrice(data);
            } else {
                setSearchedPrice({ error: 'Data not available for this date' });
            }
        } catch (error) {
            setSearchedPrice({ error: 'Search failed' });
        }
    };

    // Handle Alert Creation
    const handleCreateAlert = async () => {
        if (!alertThreshold) return;
        try {
            await fetch('/api/alerts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user?.email, threshold: parseFloat(alertThreshold) })
            });
            setAlertSuccess(true);
            setTimeout(() => setAlertSuccess(false), 3000);
            setAlertThreshold('');
        } catch (error) {
            console.error("Failed to create alert", error);
        }
    };

    // Handle Gemini AI Chat
    const handleAIChat = async () => {
        if (!aiQuery.trim() || !chatSessionRef.current) return;

        const userMessage = aiQuery.trim();
        setAiQuery('');

        setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
        setAiLoading(true);

        try {
            const result = await chatSessionRef.current.sendMessage(userMessage);
            const responseText = result.response.text();
            setChatHistory(prev => [...prev, { role: 'model', text: responseText }]);
        } catch (e) {
            setChatHistory(prev => [...prev, { role: 'model', text: "Failed to connect to Gemini AI. Please check your API key and connection.", isError: true }]);
        } finally {
            setAiLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAIChat();
        }
    };

    // Geolocation for Malls
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                (err) => console.log(err)
            );
        }
    }, []);

    if (!currentPrice || !insights) return (
        <div className="flex h-64 items-center justify-center">
            <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="space-y-8 animate-fade-in relative z-10">
            {/* Contextual Screen Rendering based on NavBar Selection */}

            {activeTab === 'Dashboard' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <GlassCard className="border-amber-200 bg-amber-50/50 hover:border-amber-300 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-amber-600/80 text-xs font-semibold tracking-wider uppercase mb-1.5">24K Gold (1 Gram)</p>
                                    <h2 className="text-4xl font-extrabold tracking-tight text-slate-800 mb-2 drop-shadow-sm">
                                        ₹{currentPrice.price_24k.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </h2>
                                    <span className="text-[10px] font-bold tracking-widest text-amber-700 bg-amber-100/50 border border-amber-200 px-2.5 py-1 rounded-full uppercase">Live Update</span>
                                </div>
                                <div className="p-3 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl shadow-[0_4px_15px_rgba(245,158,11,0.3)]">
                                    {currentPrice.trend === 'Bullish' ? <TrendingUp className="text-white w-6 h-6 stroke-[2.5]" /> : <TrendingDown className="text-white w-6 h-6 stroke-[2.5]" />}
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard className="hover:border-slate-300 hover:bg-slate-50">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-slate-500 text-xs font-semibold tracking-wider uppercase mb-1.5">22K Gold (1 Gram)</p>
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-700 drop-shadow-sm">
                                        ₹{currentPrice.price_22k.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </h2>
                                </div>
                            </div>
                            <p className="mt-5 text-xs font-bold tracking-wide flex items-center text-emerald-600 uppercase">
                                High Purity Standard
                            </p>
                        </GlassCard>

                        <GlassCard className="hover:border-amber-200 hover:bg-amber-50">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-slate-500 text-xs font-semibold tracking-wider uppercase mb-1.5">AI Market Sentiment</p>
                                    <h2 className="text-2xl font-bold tracking-tight text-amber-600 drop-shadow-sm">{insights.sentiment_label}</h2>
                                </div>
                                <div className="p-2.5 bg-amber-100 rounded-xl border border-amber-200">
                                    <Activity className="text-amber-600 w-5 h-5" />
                                </div>
                            </div>
                            <p className="mt-5 text-xs text-slate-500 font-semibold tracking-wide uppercase">
                                Algorithmic Score: <span className="text-slate-800">{insights.sentiment_score}/100</span>
                            </p>
                        </GlassCard>
                    </div>
                </>
            )}

            {activeTab === 'Analytics' && (
                <div className="animate-fade-in relative z-10 w-full">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <GlassCard className="h-[450px] flex flex-col p-8">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                                    <h3 className="text-xl font-bold flex items-center gap-2.5 text-slate-800 tracking-wide">
                                        <div className="p-2 bg-amber-100 rounded-lg border border-amber-200">
                                            <Activity className="w-5 h-5 text-amber-600" />
                                        </div>
                                        1-Gram Historical Trend
                                    </h3>
                                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                                        {[
                                            { label: '1W', days: 7 },
                                            { label: '1M', days: 30 },
                                            { label: '3M', days: 90 },
                                            { label: '1Y', days: 365 }
                                        ].map((tf) => (
                                            <button
                                                key={tf.label}
                                                onClick={() => setTimeframe(tf.days)}
                                                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${timeframe === tf.days ? 'bg-amber-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                                            >
                                                {tf.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex-1 w-full min-h-0 relative">
                                    {loading && (
                                        <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
                                            <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
                                        </div>
                                    )}
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis dataKey="date" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => val.slice(5)} />
                                            <YAxis domain={['dataMin - 50', 'dataMax + 50']} stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => '₹' + val} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '12px', color: '#1e293b', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                                itemStyle={{ color: '#d97706', fontWeight: 'bold' }}
                                                formatter={(value) => [`₹${value}`, "1g Price"]}
                                            />
                                            <Area type="monotone" dataKey="close" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff' }} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </GlassCard>
                        </div>

                        <div className="space-y-6">
                            <GlassCard className="border-indigo-200 bg-indigo-50/50 hover:border-indigo-300 hover:shadow-[0_8px_30px_rgba(99,102,241,0.15)]">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-indigo-600/80 text-xs font-semibold tracking-wider uppercase mb-1.5">Tomorrow's Prediction</p>
                                        <h2 className="text-3xl font-extrabold tracking-tight text-indigo-600 drop-shadow-sm">
                                            ₹{prediction?.predicted_price_24k_1g.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </h2>
                                    </div>
                                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-[0_4px_15px_rgba(99,102,241,0.3)]">
                                        <Clock className="text-white w-6 h-6 stroke-[2.5]" />
                                    </div>
                                </div>
                                <p className="mt-5 text-xs text-indigo-600/90 font-semibold tracking-wide uppercase flex items-center">
                                    {prediction?.confidence_score}% Confidence (AI Model)
                                </p>
                            </GlassCard>
                            <GlassCard className="bg-white/60">
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2.5 text-slate-800 tracking-wide">
                                    <div className="p-2 bg-amber-100 rounded-lg border border-amber-200">
                                        <CalendarSearch className="w-5 h-5 text-amber-600" />
                                    </div>
                                    Historical Date Lookup
                                </h3>
                                <p className="text-sm text-slate-500 mb-5 tracking-wide">Check past 1-gram accuracy records.</p>
                                <div className="flex gap-3">
                                    <input
                                        type="date"
                                        value={searchDate}
                                        onChange={(e) => setSearchDate(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-amber-400 focus:bg-slate-50 focus:ring-4 focus:ring-amber-400/10 flex-1 transition-all"
                                    />
                                    <button
                                        onClick={handleDateSearch}
                                        className="bg-amber-100 text-amber-700 border border-amber-200 px-6 py-2.5 rounded-xl font-semibold tracking-wide hover:bg-amber-500 hover:text-white hover:shadow-md transition-all duration-300"
                                    >
                                        Search
                                    </button>
                                </div>
                                {searchedPrice && (
                                    <div className="mt-6 w-full bg-slate-50 border border-slate-200 p-6 rounded-2xl shadow-inner">
                                        {searchedPrice.error ? (
                                            <p className="text-red-400 text-sm font-medium">{searchedPrice.error}</p>
                                        ) : (
                                            <div>
                                                <p className="text-xs tracking-wider uppercase text-slate-500 font-semibold mb-2">Price on {searchedPrice.date}</p>
                                                <div className="flex items-baseline gap-4 mt-1">
                                                    <h4 className="text-3xl font-extrabold text-amber-600 drop-shadow-sm">₹{searchedPrice.price_1g_24k}</h4>
                                                    <span className="text-xs uppercase font-bold tracking-widest text-slate-400">24K (1g)</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </GlassCard>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'Predictions' && (
                <div className="max-w-4xl mx-auto space-y-6">
                    <GlassCard className="border-indigo-200 bg-indigo-50/50 shadow-[0_8px_30px_rgba(99,102,241,0.15)] p-10">
                        <div className="text-center mb-8">
                            <div className="inline-flex p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-[0_4px_15px_rgba(99,102,241,0.3)] mb-6">
                                <Clock className="text-white w-10 h-10 stroke-[2]" />
                            </div>
                            <h2 className="text-4xl font-extrabold tracking-tight text-slate-800 mb-4">AI Market Prediction</h2>
                            <p className="text-indigo-600/80 text-lg">Next 24h Algorithmic Forecast</p>
                        </div>
                        <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
                            <div className="text-center p-8 bg-white border border-slate-200 shadow-sm rounded-3xl flex-1 w-full">
                                <p className="text-slate-500 text-sm font-semibold tracking-wider uppercase mb-3">Model Prediction (24K)</p>
                                <h2 className="text-5xl font-extrabold tracking-tight text-indigo-600 drop-shadow-sm">
                                    ₹{prediction?.predicted_price_24k_1g.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </h2>
                                <p className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 rounded-full text-indigo-700 font-semibold tracking-wide text-sm border border-indigo-200">
                                    <Activity className="w-4 h-4" /> {prediction?.confidence_score}% Confidence
                                </p>
                            </div>
                            <div className="text-center p-8 bg-white border border-slate-200 rounded-3xl shadow-sm flex-1 w-full">
                                <p className="text-slate-500 text-sm font-semibold tracking-wider uppercase mb-3">1-Day Trend Direction</p>
                                <div className="flex justify-center items-center gap-3">
                                    {prediction?.trend_direction === 'Upward' ? (
                                        <TrendingUp className="w-12 h-12 text-emerald-500 drop-shadow-sm" />
                                    ) : (
                                        <TrendingDown className="w-12 h-12 text-rose-500 drop-shadow-sm" />
                                    )}
                                    <h2 className="text-4xl font-extrabold text-slate-800">{prediction?.trend_direction}</h2>
                                </div>
                                <p className="mt-6 text-sm text-slate-500 font-medium">Derived from XGBoost + LogReg Core</p>
                            </div>
                        </div>
                    </GlassCard>

                    {/* Gemini AI Custom Interaction Module */}
                    <GlassCard className="p-8 relative overflow-hidden group border-indigo-200 hover:border-indigo-300">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Activity className="w-48 h-48 text-indigo-400" />
                        </div>
                        <div className="relative z-10 flex flex-col h-[500px]">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-[0_4px_15px_rgba(99,102,241,0.3)]">
                                    <Bot className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-800 tracking-wide">Gemini Analyst Chat</h3>
                                    <p className="text-slate-500 mt-1">Live contextual discussion about gold markets and predictions.</p>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto mb-4 p-4 space-y-4 rounded-2xl bg-slate-50 border border-slate-200 custom-scrollbar">
                                {chatHistory.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-indigo-500 text-white rounded-br-sm' : msg.isError ? 'bg-rose-50 text-rose-600 border border-rose-200 rounded-bl-sm' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'}`}>
                                            <div className="flex items-center gap-2 mb-1.5 opacity-60 text-xs font-semibold uppercase tracking-wider">
                                                {msg.role === 'user' ? <><User className="w-3 h-3" /> You</> : <><Bot className="w-3 h-3" /> AI Analyst</>}
                                            </div>
                                            <p className="leading-relaxed text-sm whitespace-pre-wrap">{msg.text}</p>
                                        </div>
                                    </div>
                                ))}
                                {aiLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl rounded-bl-sm">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="flex items-end gap-3 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm">
                                <textarea
                                    className="flex-1 bg-transparent p-3 text-slate-800 placeholder-slate-400 focus:outline-none resize-none max-h-32 text-sm"
                                    rows="1"
                                    placeholder="Ask anything about gold trends..."
                                    value={aiQuery}
                                    onChange={(e) => {
                                        setAiQuery(e.target.value);
                                        e.target.style.height = 'auto';
                                        e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                                    }}
                                    onKeyDown={handleKeyDown}
                                ></textarea>

                                <button
                                    onClick={handleAIChat}
                                    disabled={aiLoading || !aiQuery.trim()}
                                    className="p-3 mb-1 mr-1 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            )}

            {activeTab === 'Alerts' && (
                <div className="max-w-2xl mx-auto space-y-6">
                    <GlassCard className="p-10">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-200">
                                <Bell className="w-8 h-8 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 tracking-wide">Email Price Alerts</h3>
                                <p className="text-slate-500 mt-1">Get notified instantly when targets are hit.</p>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 mb-8 shadow-sm">
                            <p className="text-slate-600 leading-relaxed tracking-wide">
                                Active email link: <strong className="text-amber-600 font-semibold">{user?.email}</strong>
                            </p>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-slate-500 text-sm font-semibold uppercase tracking-wider mb-3">Target Price (1g, 24K)</label>
                                <div className="relative">
                                    <span className="absolute left-5 top-4 text-slate-500 font-bold text-lg">₹</span>
                                    <input
                                        type="number"
                                        placeholder="13500.00"
                                        value={alertThreshold}
                                        onChange={(e) => setAlertThreshold(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-10 pr-6 text-slate-800 text-lg placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:border-indigo-400 focus:bg-slate-50 focus:ring-4 focus:ring-indigo-400/10 transition-all font-medium shadow-sm"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleCreateAlert}
                                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-lg text-white font-bold tracking-wide shadow-[0_4px_15px_rgba(99,102,241,0.3)] hover:shadow-[0_8px_30px_rgba(99,102,241,0.3)] hover:-translate-y-1 transition-all flex justify-center items-center gap-3"
                            >
                                {alertSuccess ? <><CheckCircle2 className="w-6 h-6" /> Target Saved!</> : "+ Activate Alert"}
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}

            {activeTab === 'Malls' && (
                <div className="max-w-4xl mx-auto space-y-6">
                    <GlassCard className="p-8">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200">
                                    <MapPin className="w-8 h-8 text-rose-500" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-800 tracking-wide">Nearby Gold Shops</h3>
                                    <p className="text-slate-500 mt-1">Verified physical merchants in your vicinity.</p>
                                </div>
                            </div>
                            <div className="px-4 py-2 bg-slate-100 rounded-full border border-slate-200 text-xs tracking-wide text-slate-600 uppercase font-semibold">
                                {location ? `GPS: ${location.lat.toFixed(2)}, ${location.lng.toFixed(2)}` : 'Location Required'}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { name: 'Kalyan Jewellers', query: 'Kalyan Jewellers near me' },
                                { name: 'Malabar Gold & Diamonds', query: 'Malabar Gold & Diamonds near me' },
                                { name: 'Joyalukkas', query: 'Joyalukkas near me' },
                                { name: 'Tanishq', query: 'Tanishq near me' }
                            ].map((shop, i) => (
                                <div
                                    key={i}
                                    onClick={() => {
                                        let url = `https://www.google.com/maps/dir/?api=1`;
                                        if (location) {
                                            url += `&origin=${location.lat},${location.lng}&destination=${encodeURIComponent(shop.query)}`;
                                        } else {
                                            url += `&destination=${encodeURIComponent(shop.query)}`;
                                        }
                                        window.open(url, '_blank');
                                    }}
                                    className="flex justify-between items-center p-6 rounded-3xl bg-white hover:bg-slate-50 transition-all cursor-pointer border border-slate-200 hover:border-slate-300 group hover:-translate-y-1 shadow-sm hover:shadow-md"
                                >
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-800 group-hover:text-amber-600 transition-colors mb-2">{shop.name}</h4>
                                        <p className="text-sm text-slate-500 font-medium">{1.2 + i * 0.8} km away • <span className="text-emerald-500 drop-shadow-sm ml-1">4.{9 - i} ⭐</span></p>
                                    </div>
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-[0_4px_15px_rgba(225,29,72,0.3)] group-hover:shadow-[0_8px_25px_rgba(225,29,72,0.4)] group-hover:scale-110 transition-all duration-300">
                                        <MapPin className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
}

// Reusable Glassmorphism Card Component
function GlassCard({ children, className = "" }) {
    return (
        <div className={`p-6 rounded-3xl bg-white/80 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-3xl transition-all duration-300 ${className}`}>
            {children}
        </div>
    );
}
