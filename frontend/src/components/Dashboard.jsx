import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Clock, Activity, MapPin, Bell, CalendarSearch, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ user }) {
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
        <div className="space-y-6 animate-fade-in relative z-10">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GlassCard className="border-amber-500/30 bg-amber-500/5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-amber-200/70 text-sm font-medium mb-1">24K Gold (1 Gram)</p>
                            <h2 className="text-4xl font-bold tracking-tight text-white mb-1">
                                ₹{currentPrice.price_24k.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h2>
                            <span className="text-xs text-slate-400 bg-black/40 px-2 py-1 rounded-md">Live from API</span>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-xl shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                            {currentPrice.trend === 'Bullish' ? <TrendingUp className="text-black w-6 h-6" /> : <TrendingDown className="text-black w-6 h-6" />}
                        </div>
                    </div>
                </GlassCard>

                <GlassCard>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 text-sm font-medium mb-1">22K Gold (1 Gram)</p>
                            <h2 className="text-3xl font-bold tracking-tight text-slate-200">
                                ₹{currentPrice.price_22k.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                    </div>
                    <p className="mt-4 text-sm font-medium flex items-center text-emerald-400">
                        High Purity Standard
                    </p>
                </GlassCard>

                <GlassCard>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 text-sm font-medium mb-1">AI Market Sentiment</p>
                            <h2 className="text-2xl font-bold tracking-tight text-amber-400">{insights.sentiment_label}</h2>
                        </div>
                        <div className="p-2 bg-amber-500/10 rounded-lg">
                            <Activity className="text-amber-400 w-6 h-6" />
                        </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-300 font-medium">
                        Algorithmic Score: {insights.sentiment_score}/100
                    </p>
                </GlassCard>

                <GlassCard className="border-blue-500/30 bg-blue-500/5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-200/70 text-sm font-medium mb-1">Tomorrow's Prediction</p>
                            <h2 className="text-3xl font-bold tracking-tight text-blue-400">
                                ₹{prediction?.predicted_price_24k_1g.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                            <Clock className="text-white w-6 h-6" />
                        </div>
                    </div>
                    <p className="mt-4 text-sm text-blue-300 font-medium flex items-center">
                        {prediction?.confidence_score}% Confidence (XGBoost)
                    </p>
                </GlassCard>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Chart Section */}
                <div className="lg:col-span-2 space-y-6">
                    <GlassCard className="h-[450px] flex flex-col">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500">
                                <Activity className="w-6 h-6 text-amber-500" />
                                1-Gram Historical Trend
                            </h3>
                            <div className="flex bg-black/40 p-1 rounded-lg border border-white/5">
                                {[
                                    { label: '1W', days: 7 },
                                    { label: '1M', days: 30 },
                                    { label: '3M', days: 90 },
                                    { label: '1Y', days: 365 }
                                ].map((tf) => (
                                    <button
                                        key={tf.label}
                                        onClick={() => setTimeframe(tf.days)}
                                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${timeframe === tf.days ? 'bg-amber-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        {tf.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 w-full min-h-0 relative">
                            {loading && (
                                <div className="absolute inset-0 z-10 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
                                    <div className="w-8 h-8 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
                                </div>
                            )}
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6} />
                                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(val) => val.slice(5)} />
                                    <YAxis domain={['dataMin - 50', 'dataMax + 50']} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(val) => '₹' + val} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: '12px', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                                        itemStyle={{ color: '#fcd34d', fontWeight: 'bold' }}
                                        formatter={(value) => [`₹${value}`, "1g Price"]}
                                    />
                                    <Area type="monotone" dataKey="close" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff' }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </GlassCard>

                    {/* Historical Lookup */}
                    <GlassCard className="bg-gradient-to-r from-slate-900/80 to-slate-800/80">
                        <div className="flex flex-col md:flex-row gap-6 items-center">
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                                    <CalendarSearch className="w-5 h-5 text-amber-400" />
                                    Historical Date Lookup
                                </h3>
                                <p className="text-sm text-slate-400 mb-4">Check past 1-gram accuracy records.</p>
                                <div className="flex gap-3">
                                    <input
                                        type="date"
                                        value={searchDate}
                                        onChange={(e) => setSearchDate(e.target.value)}
                                        className="bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-amber-500/50 flex-1"
                                    />
                                    <button
                                        onClick={handleDateSearch}
                                        className="bg-amber-500/20 text-amber-400 border border-amber-500/50 px-6 py-2 rounded-lg font-medium hover:bg-amber-500 hover:text-black transition-all"
                                    >
                                        Search
                                    </button>
                                </div>
                            </div>

                            {searchedPrice && (
                                <div className="flex-1 w-full bg-black/30 p-4 rounded-xl border border-white/5">
                                    {searchedPrice.error ? (
                                        <p className="text-red-400">{searchedPrice.error}</p>
                                    ) : (
                                        <div>
                                            <p className="text-sm text-slate-400">Price on {searchedPrice.date}</p>
                                            <div className="flex items-baseline gap-4 mt-1">
                                                <h4 className="text-2xl font-bold text-amber-400">₹{searchedPrice.price_1g_24k}</h4>
                                                <span className="text-sm text-slate-400">24K (1g)</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Smart Alerts */}
                    <GlassCard>
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Bell className="w-5 h-5 text-indigo-400" />
                            Email Price Alerts
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                            Set a threshold. We'll automatically email <strong>{user?.email}</strong> when 1-gram 24K gold exceeds this price.
                        </p>
                        <div className="space-y-4">
                            <div className="relative">
                                <span className="absolute left-4 top-2.5 text-slate-400 font-medium">₹</span>
                                <input
                                    type="number"
                                    placeholder="e.g. 7600"
                                    value={alertThreshold}
                                    onChange={(e) => setAlertThreshold(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-8 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50"
                                />
                            </div>
                            <button
                                onClick={handleCreateAlert}
                                className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-sm font-bold shadow-[0_4px_15px_rgba(99,102,241,0.3)] hover:shadow-[0_4px_25px_rgba(99,102,241,0.5)] transition-all flex justify-center items-center gap-2"
                            >
                                {alertSuccess ? <><CheckCircle2 className="w-4 h-4" /> Alert Saved</> : "+ Create Alert"}
                            </button>
                        </div>
                    </GlassCard>

                    {/* Nearby Locations */}
                    <GlassCard>
                        <h3 className="text-lg font-semibold mb-1 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-rose-400" />
                            Nearby Gold Shops
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                            {location ? `Found near you (${location.lat.toFixed(2)}, ${location.lng.toFixed(2)})` : 'Enable location to find nearest shops'}
                        </p>
                        <div className="space-y-3">
                            {['Kalyan Jewellers', 'Malabar Gold & Diamonds', 'Joyalukkas'].map((name, i) => (
                                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 hover:bg-slate-800 transition-colors cursor-pointer border border-white/5">
                                    <div>
                                        <h4 className="text-sm font-medium text-slate-200">{name}</h4>
                                        <p className="text-xs text-slate-400 mt-0.5">{1.2 + i * 0.8} km away • 4.{9 - i} ⭐</p>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg">
                                        <MapPin className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}

// Reusable Glassmorphism Card Component
function GlassCard({ children, className = "" }) {
    return (
        <div className={`p-6 rounded-2xl bg-slate-800/40 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-xl ${className}`}>
            {children}
        </div>
    );
}
