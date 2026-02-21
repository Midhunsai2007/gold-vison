import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import AuthScreen from './components/AuthScreen'
import { supabase } from './supabaseClient'

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Dashboard');

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ name: session.user.user_metadata.full_name || session.user.email, email: session.user.email });
      }
    });

    // Listen for auth changes (like returning from Google auth redirect)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ name: session.user.user_metadata.full_name || session.user.email, email: session.user.email });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    // We optionally still allow local logout, but if it's a Supabase session, we sign out of Supabase
    await supabase.auth.signOut();
    setUser(null);
  };

  if (!user) {
    return <AuthScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans overflow-x-hidden relative">
      {/* Decorative blurred background orbs */}
      <div className="absolute top-0 left-[10%] w-[500px] h-[500px] bg-amber-100/60 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-[10%] w-[600px] h-[600px] bg-yellow-100/50 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] left-[40%] w-[400px] h-[400px] bg-orange-100/40 rounded-full blur-[120px] pointer-events-none" />

      <nav className="fixed top-0 w-full z-50 p-4 border-b border-slate-200/60 bg-white/70 backdrop-blur-2xl shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center font-bold text-white shadow-[0_4px_10px_rgba(245,158,11,0.3)]">
              G
            </div>
            <h1 className="text-xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-yellow-500 drop-shadow-sm">
              GoldVision
            </h1>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-semibold tracking-wide text-slate-500">
            {['Dashboard', 'Analytics', 'Predictions', 'Alerts', 'Malls'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`transition-all ${activeTab === tab ? 'text-amber-600 drop-shadow-sm scale-105' : 'hover:text-amber-500'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">Welcome, <strong className="text-amber-600">{user.name}</strong></span>
            <button
              onClick={handleLogout}
              className="px-4 py-1.5 rounded-full border border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Dashboard user={user} activeTab={activeTab} />
      </main>
    </div>
  )
}

export default App
