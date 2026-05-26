import { motion } from "motion/react";
import { AnalysisResult, EmployeeData } from "../types";
import { AlertCircle, ChevronDown, ChevronRight, FileText, Search } from "lucide-react";
import { useState } from "react";

export function ResultsView({ 
  result, 
  data, 
  onReset 
}: { 
  result: AnalysisResult; 
  data: EmployeeData; 
  onReset: () => void 
}) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const highRiskCount = result.results.filter(r => r.classification === "High Risk").length;
  const mediumRiskCount = result.results.filter(r => r.classification === "Medium Risk").length;
  const lowRiskCount = result.results.filter(r => r.classification === "Low Risk").length;

  const averageRisk = result.results.length > 0 
    ? (result.results.reduce((acc, curr) => acc + curr.riskScore, 0) / result.results.length).toFixed(1)
    : "0";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col w-full h-full bg-slate-50 relative"
    >
      {/* Top Banner */}
      <header className="bg-white border-b border-slate-200 px-8 py-6 shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Bulk Assessment Complete</h2>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-500 uppercase tracking-widest">
            <span>{data.fileName || "Uploaded Form Data"}</span>
            <span>•</span>
            <span>{result.results.length} Profiles Analyzed</span>
            <span>•</span>
            <span>Trust Index: {result.trustScore}%</span>
          </div>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 transition-colors"
        >
          <Search className="w-3 h-3" />
          Assess Another
        </button>
      </header>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-slate-200 bg-white shrink-0">
        <div className="p-6 border-r border-slate-200">
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-2">Average Risk</label>
          <div className="text-3xl font-light font-mono tracking-tighter text-slate-900">{averageRisk}<span className="text-sm text-slate-400">/10</span></div>
        </div>
        <div className="p-6 border-r border-slate-200">
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-2">High Risk</label>
          <div className="text-3xl font-light font-mono tracking-tighter text-red-600">{highRiskCount}</div>
        </div>
        <div className="p-6 border-r border-slate-200">
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-2">Medium Risk</label>
          <div className="text-3xl font-light font-mono tracking-tighter text-amber-500">{mediumRiskCount}</div>
        </div>
        <div className="p-6">
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-2">Low Risk</label>
          <div className="text-3xl font-light font-mono tracking-tighter text-emerald-600">{lowRiskCount}</div>
        </div>
      </div>

      {/* Detail List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-6 flex items-center gap-2">
            <div className="w-1 h-4 bg-slate-300"></div>
            Individual Assessments
          </div>
          
          {result.results.map((person, idx) => {
            const isExpanded = expandedIndex === idx;
            const isHigh = person.classification === "High Risk";
            const isMed = person.classification === "Medium Risk";
            const colorClass = isHigh ? "bg-red-50 border-red-200" : isMed ? "bg-amber-50 border-amber-200" : "bg-emerald-50 border-emerald-200";
            const textClass = isHigh ? "text-red-700" : isMed ? "text-amber-700" : "text-emerald-700";
            
            return (
              <div key={idx} className="bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div 
                  className={`p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6 cursor-pointer select-none`}
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                >
                  <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                    <div>
                      <h3 className="font-bold text-slate-900 truncate">{person.employeeName}</h3>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest truncate">{person.role} • {person.department}</p>
                    </div>
                    
                    <div className="flex justify-start sm:justify-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest border ${colorClass} ${textClass}`}>
                        {person.classification}
                      </span>
                    </div>

                    <div className="flex justify-start sm:justify-end items-center gap-6">
                      <div className="text-right">
                        <div className="text-xs uppercase tracking-widest text-slate-400 mb-1">Risk Factor</div>
                        <div className="font-mono text-xl leading-none">
                          <span className={textClass}>{person.riskScore}</span><span className="text-slate-300 text-sm">/10</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-slate-300 hidden sm:block">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-1 h-4 bg-slate-900"></div>
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-900">AI Rationalization</h4>
                    </div>
                    <ul className="space-y-3">
                      {person.reasons.map((reason, rIdx) => (
                        <li key={rIdx} className="flex gap-4">
                          <span className="text-[10px] font-mono text-slate-400 pt-0.5 shrink-0">0{rIdx + 1}</span>
                          <p className="text-sm text-slate-700 leading-relaxed font-sans">{reason}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
