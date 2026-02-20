import { useState } from 'react'
import Dashboard from './components/Dashboard'
import AuthScreen from './components/AuthScreen'

function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <AuthScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white font-sans overflow-x-hidden">
      <nav className="fixed top-0 w-full z-50 p-4 border-b border-white/10 bg-black/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-gradient-to-tr from-amber-400 to-yellow-600 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(251,191,36,0.5)]">
              G
            </div>
            <h1 className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500">
              GoldVision
            </h1>
          </div>
          <div className="hidden md:flex gap-6 text-sm font-medium text-slate-300">
            <a href="#" className="text-amber-400 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-amber-400 transition-colors">Predictions</a>
            <a href="#" className="hover:text-amber-400 transition-colors">Alerts</a>
            <a href="#" className="hover:text-amber-400 transition-colors">Malls</a>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">Welcome, <strong className="text-amber-400">{user.name}</strong></span>
            <button
              onClick={() => setUser(null)}
              className="px-4 py-1.5 rounded-full border border-red-500/50 text-red-400 hover:bg-red-500 hover:text-white transition-all text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Dashboard user={user} />
      </main>
    </div>
  )
}

export default App
