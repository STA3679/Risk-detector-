import { useState } from "react";
import { LoginView } from "./components/LoginView";
import { AnalysisForm } from "./components/AnalysisForm";
import { ResultsView } from "./components/ResultsView";
import { AppView, EmployeeData, AnalysisResult } from "./types";
import { Shield, Search, AlertTriangle } from "lucide-react";

export default function App() {
  const [view, setView] = useState<AppView>("LOGIN");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [formData, setFormData] = useState<EmployeeData | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleLogin = () => setView("FORM");

  const handleAnalyze = async (data: EmployeeData) => {
    setIsAnalyzing(true);
    setErrorText("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      const payload = await response.json();
      
      if (!response.ok) {
        throw new Error(payload.error || "Analysis failed due to server error.");
      }
      
      setFormData(data);
      setResult(payload);
      setView("RESULTS");
    } catch (err: any) {
      setErrorText(err.message || "An unknown error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (view === "LOGIN") {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-[100dvh] bg-slate-100 flex items-center justify-center p-4 sm:p-8">
      <div className="mx-auto w-full max-w-[1024px] h-[768px] bg-white text-slate-900 font-sans flex flex-col overflow-hidden border border-slate-200">
        
        {/* Top Navigation / Admin Header */}
        <header className="h-16 border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative flex justify-center items-center w-8 h-8">
              <Shield className="w-8 h-8 text-blue-600 drop-shadow-sm absolute" />
              <div className="absolute z-10 flex items-center justify-center bg-white rounded-full">
                 <AlertTriangle className="w-3 h-3 text-red-500 fill-red-100" />
              </div>
              <Search className="w-4 h-4 text-slate-800 absolute -bottom-0.5 -right-0.5 z-20 stroke-[3]" />
            </div>
            <h1 className="font-bold uppercase tracking-tighter text-lg leading-none pt-1">Risk <span className="text-blue-600">Detector</span></h1>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-[10px] font-medium uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              System Active
            </div>
            <div className="h-4 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400">Administrator</span>
              <span className="bg-slate-100 px-2 py-1 border border-slate-200">ID-9897</span>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {errorText && (
            <div className="m-8 p-4 bg-red-50 border border-red-200 text-red-600 text-[10px] uppercase tracking-widest font-bold absolute z-10 w-[calc(100%-4rem)]">
              Error: {errorText}
            </div>
          )}

          {view === "FORM" && (
            <AnalysisForm onSubmit={handleAnalyze} isLoading={isAnalyzing} />
          )}

          {view === "RESULTS" && result && formData && (
            <ResultsView 
              result={result} 
              data={formData} 
              onReset={() => {
                setResult(null);
                setView("FORM");
              }} 
            />
          )}
        </main>
        
        {/* Footer / Status Bar */}
        <footer className="h-10 shrink-0 border-t border-slate-200 bg-slate-50 flex items-center justify-between px-8 text-[9px] uppercase tracking-[0.2em] font-medium text-slate-400">
          <div>ID: SYSTEM-A88-FF // SESSION: OK // LATENCY: 12MS</div>
          <div className="flex gap-4">
            <span>Audit Log: 0x99281F</span>
            <span>Time: 14:23:41 UTC</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
