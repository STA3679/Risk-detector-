import { useState, useRef } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Upload, FileSpreadsheet, FileText, X } from "lucide-react";
import type { EmployeeData } from "../types";
import { read, utils } from "xlsx";

export function AnalysisForm({ onSubmit, isLoading }: { onSubmit: (data: EmployeeData) => void; isLoading: boolean; }) {
  const [data, setData] = useState<EmployeeData>({
    fileData: "",
    fileName: ""
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === "text/plain" || file.name.endsWith(".txt") || file.type === "text/csv" || file.name.endsWith(".csv")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        const truncatedText = text.length > 50000 ? text.substring(0, 50000) + "\n...[DATA TRUNCATED FOR SPEED]..." : text;
        setData((prev) => ({
          ...prev,
          fileData: truncatedText,
          fileName: file.name
        }));
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const csvStr = utils.sheet_to_csv(ws, { blankrows: false });
        const truncatedCsv = csvStr.length > 50000 ? csvStr.substring(0, 50000) + "\n...[DATA TRUNCATED FOR SPEED]..." : csvStr;
        
        setData((prev) => ({
          ...prev,
          fileData: truncatedCsv,
          fileName: file.name
        }));
      } catch (err) {
        console.error("Error parsing file", err);
        alert("Failed to parse CSV/XLSX file.");
      }
    };
    reader.readAsBinaryString(file);
  };
  
  const clearFile = () => {
    setData((prev) => ({ ...prev, fileData: "", fileName: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col p-8 overflow-y-auto relative"
    >
      <div className="max-w-4xl w-full mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-6 bg-slate-900"></div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-900">
                Bulk Risk Assessment Profile
              </h2>
            </div>
            <p className="text-xs text-slate-500 uppercase tracking-widest ml-3">
              Upload personnel records or log data for systemic threat modeling.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSubmit(data)}
            disabled={isLoading || !data.fileData}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white py-3 px-6 text-[10px] uppercase tracking-widest font-bold transition-colors flex items-center"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 mr-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                Analyzing...
              </>
            ) : (
              <>
                Initiate Evaluation
              </>
            )}
          </button>
        </div>

        <div className="pt-8">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-2">
              Log/Data Extraction (CSV/XLSX/TXT)
            </label>
            <div className="border-2 border-dashed border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center text-center transition-colors hover:bg-slate-100">
              <input 
                type="file" 
                accept=".txt, text/plain, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" 
                onChange={handleFileUpload}
                ref={fileInputRef}
                className="hidden" 
                id="bulk-upload"
              />
              
              {data.fileName ? (
                <div className="flex items-center gap-4 bg-white border border-slate-200 py-3 px-4 shadow-sm w-full max-w-sm justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {data.fileName.endsWith('.txt') ? (
                      <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <FileSpreadsheet className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    <div className="text-left overflow-hidden">
                      <p className="text-sm font-bold text-slate-900 truncate">{data.fileName}</p>
                      <p className="text-[10px] text-slate-400 font-mono uppercase">Data extracted & ready</p>
                    </div>
                  </div>
                  <button type="button" onClick={clearFile} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label htmlFor="bulk-upload" className="cursor-pointer flex flex-col items-center text-slate-500">
                  <div className="w-12 h-12 bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4 text-slate-400 group-hover:text-amber-500 transition-colors">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest text-slate-900 mb-1">Upload Data Sheet</p>
                  <p className="text-xs">Drag and drop or click to browse</p>
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border border-amber-200 bg-amber-50 flex items-start gap-4 mt-12">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="text-xs text-amber-900">
            <p className="font-bold uppercase tracking-widest mb-1">Operational Security Notice</p>
            <p className="leading-relaxed">
              Data processed here is subject to confidentiality and insider threat policy guidelines. 
              The machine learning analysis should be treated as an advisory factor alongside human HR and Security audits.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
