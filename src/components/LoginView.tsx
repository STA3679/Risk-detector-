import { motion } from "motion/react";
import { useState } from "react";
import { Shield, Search, AlertTriangle } from "lucide-react";

interface LoginViewProps {
  onLogin: () => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [adminId, setAdminId] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((adminId === "9897" || adminId === "-9897") && token === "1234") {
      setError(false);
      onLogin();
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-slate-100 p-4 font-sans text-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-white border border-slate-200 shadow-xl overflow-hidden p-8"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6 flex justify-center items-center w-20 h-20">
            <Shield className="w-16 h-16 text-blue-600 drop-shadow-md absolute" />
            <div className="absolute z-10 flex items-center justify-center p-1 bg-white rounded-full shadow-sm">
               <AlertTriangle className="w-6 h-6 text-red-500 fill-red-100" />
            </div>
            <Search className="w-12 h-12 text-slate-800 absolute -bottom-1 -right-1 z-20 drop-shadow-md" />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tighter mb-1 text-slate-900">Risk <span className="text-blue-600">Detector</span></h2>
          <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-slate-500 text-center">
            Detect • Analyze • Prevent
          </p>
        </div>

        <form
          className="space-y-6"
          onSubmit={handleSubmit}
        >
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-2">Administrator ID</label>
            <div className="relative">
              <input
                type="text"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="ID-XXXX"
                required
                className="w-full bg-white border border-slate-200 py-3 px-4 text-sm focus:outline-none focus:border-slate-900 transition-colors font-mono"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-2">Access Token</label>
            <div className="relative">
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-white border border-slate-200 py-3 px-4 text-sm focus:outline-none focus:border-slate-900 transition-colors font-mono"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-xs font-bold text-center mt-2">
              Invalid ID or Access Token.
            </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-black text-white py-4 px-4 text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center"
            >
              Authenticate
            </button>
          </div>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-100 text-center text-[9px] uppercase tracking-widest text-slate-400 font-mono">
          SYSTEM_ACCESS_REGULATION_CONFIDENTIAL
        </div>
      </motion.div>
    </div>
  );
}
