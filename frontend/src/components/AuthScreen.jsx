import React, { useState } from 'react';
import { Lock, Mail, User, Sparkles } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function AuthScreen({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
            const payload = isLogin ? { email, password, name: "User" } : { email, password, name };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.detail || 'Authentication failed');
            }

            if (!isLogin) {
                // Switch to login after successful signup
                setIsLogin(true);
                setError("Account created! Please sign in.");
            } else {
                onLogin(data.user);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin
                }
            });
            if (error) throw error;
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50">
            {/* Decorative blurry blobs matching the app's aesthetic */}
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-100/60 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-yellow-100/50 rounded-full blur-[150px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-100/40 rounded-full blur-[200px] pointer-events-none" />

            <div className="w-full max-w-md p-10 rounded-[2rem] bg-white/80 border border-slate-200/60 backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] z-10 transition-all duration-500 hover:shadow-[0_8px_40px_rgb(245,158,11,0.15)]">
                <div className="flex items-center justify-center gap-3.5 mb-10">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_4px_15px_rgba(245,158,11,0.3)] transition-transform duration-300 hover:scale-105 hover:rotate-3">
                        <Sparkles className="text-white w-7 h-7 stroke-[2]" />
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-yellow-500 drop-shadow-sm">
                        GoldVision
                    </h1>
                </div>

                <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center tracking-wide">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>

                {error && (
                    <div className={`p-4 rounded-xl mb-6 text-sm font-medium tracking-wide border backdrop-blur-md ${error.includes('created') ? 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-sm' : 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm'}`}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div className="relative group">
                            <span className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></span>
                            <User className="absolute left-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300" />
                            <input
                                type="text"
                                placeholder="Full Name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 transition-all font-medium tracking-wide shadow-sm"
                            />
                        </div>
                    )}

                    <div className="relative group">
                        <span className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></span>
                        <Mail className="absolute left-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300" />
                        <input
                            type="email"
                            placeholder="Email Address"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 transition-all font-medium tracking-wide shadow-sm"
                        />
                    </div>

                    <div className="relative group">
                        <span className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></span>
                        <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300" />
                        <input
                            type="password"
                            placeholder="Password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 transition-all font-medium tracking-wide shadow-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 mt-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold uppercase tracking-widest hover:shadow-[0_4px_15px_rgba(245,158,11,0.3)] transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
                    </button>

                    <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-slate-200"></div>
                        <span className="flex-shrink-0 mx-4 text-slate-400 text-sm font-medium tracking-wide">Or continue with</span>
                        <div className="flex-grow border-t border-slate-200"></div>
                    </div>

                    <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 text-slate-700 font-semibold tracking-wide shadow-sm"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Google
                    </button>
                </form>

                <p className="mt-6 text-center text-slate-500 text-sm">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={() => { setIsLogin(!isLogin); setError(''); }}
                        className="text-amber-600 font-semibold hover:text-amber-500 transition-colors"
                    >
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </p>
            </div>
        </div >
    );
}
