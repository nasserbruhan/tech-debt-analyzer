
export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum DebtType {
  COMPLEXITY = 'Complexity',
  TESTING = 'Testing Gaps',
  MAINTAINABILITY = 'Maintainability',
  SECURITY = 'Security',
  ARCHITECTURE = 'Architecture',
  DEVOPS = 'DevOps/Containerization',
  INFRASTRUCTURE = 'Infrastructure/Config',
  TYPING = 'Typing'
}

export interface Hotspot {
  filePath: string;
  debtType: DebtType;
  severity: Severity;
  score: number; // 1-100
  description: string;
  suggestion: string;
  linesOfCode: number;
}

export interface AnalysisSummary {
  overallHealthScore: number; // 0-100
  totalFiles: number;
  totalHotspots: number;
  debtBySeverity: {
    [key in Severity]: number;
  };
  debtByType: {
    [key in DebtType]: number;
  };
}

export interface AnalysisResult {
  summary: AnalysisSummary;
  hotspots: Hotspot[];
}

export interface FileData {
  name: string;
  content: string;
  size: number;
}
