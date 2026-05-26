// Types for the Front-End

export interface EmployeeData {
  fileData?: string;
  fileName?: string;
}

export interface EmployeeAnalysis {
  employeeName: string;
  role: string;
  department: string;
  classification: "Low Risk" | "Medium Risk" | "High Risk";
  riskScore: number;
  reasons: string[];
}

export interface AnalysisResult {
  trustScore: number;
  results: EmployeeAnalysis[];
}

export type AppView = "LOGIN" | "FORM" | "RESULTS";
