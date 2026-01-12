
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, FileData, DebtType, Severity } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.OBJECT,
      properties: {
        overallHealthScore: { type: Type.NUMBER, description: "Score from 0 to 100" },
        totalHotspots: { type: Type.NUMBER },
        debtBySeverity: {
          type: Type.OBJECT,
          properties: {
            Low: { type: Type.NUMBER },
            Medium: { type: Type.NUMBER },
            High: { type: Type.NUMBER },
            Critical: { type: Type.NUMBER },
          },
          required: ["Low", "Medium", "High", "Critical"]
        },
        debtByType: {
          type: Type.OBJECT,
          properties: {
            Complexity: { type: Type.NUMBER },
            "Testing Gaps": { type: Type.NUMBER },
            Maintainability: { type: Type.NUMBER },
            Security: { type: Type.NUMBER },
            Architecture: { type: Type.NUMBER },
            "DevOps/Containerization": { type: Type.NUMBER },
            "Infrastructure/Config": { type: Type.NUMBER },
            Typing: { type: Type.NUMBER },
          },
          required: ["Complexity", "Testing Gaps", "Maintainability", "Security", "Architecture", "DevOps/Containerization", "Infrastructure/Config", "Typing"]
        }
      },
      required: ["overallHealthScore", "totalHotspots", "debtBySeverity", "debtByType"]
    },
    hotspots: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          filePath: { type: Type.STRING },
          debtType: { type: Type.STRING, description: "Must be one of: Complexity, Testing Gaps, Maintainability, Security, Architecture, DevOps/Containerization, Infrastructure/Config, Typing" },
          severity: { type: Type.STRING, description: "Must be one of: Low, Medium, High, Critical" },
          score: { type: Type.NUMBER, description: "1-100" },
          description: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          linesOfCode: { type: Type.NUMBER }
        },
        required: ["filePath", "debtType", "severity", "score", "description", "suggestion", "linesOfCode"]
      }
    }
  },
  required: ["summary", "hotspots"]
};

export async function analyzeCodebase(files: FileData[]): Promise<AnalysisResult> {
  // To avoid hitting context limits, we prioritize the largest files or key files
  const relevantFiles = files
    .filter(f => {
        const lowerName = f.name.toLowerCase();
        return !lowerName.includes('node_modules') && 
               !lowerName.includes('.git') && 
               !lowerName.includes('dist') &&
               !lowerName.includes('.bin') &&
               !lowerName.includes('obj') &&
               !lowerName.includes('bin') &&
               !lowerName.endsWith('.png') &&
               !lowerName.endsWith('.jpg') &&
               !lowerName.endsWith('.exe') &&
               !lowerName.endsWith('.dll');
    })
    .sort((a, b) => b.size - a.size)
    .slice(0, 20); // Analyze top 20 files for a deep architectural scan

  const codebaseContext = relevantFiles.map(f => `FILE: ${f.name}\nCONTENT:\n${f.content.substring(0, 4000)}`).join('\n\n---\n\n');

  const prompt = `
    You are a world-class software architect and static analysis tool. 
    Analyze the following files from a multi-language codebase for technical debt. 
    
    Language-Specific Guidance:
    - C# (Deep Analysis Required):
      1. Deep Inheritance: Identify long inheritance chains (more than 2-3 levels) that create rigid hierarchies. Suggest composition over inheritance. Categorize as 'Architecture'.
      2. God Objects: Detect large classes (God Objects) with excessive responsibilities, high method counts, or many private fields. Suggest breaking them into smaller, single-responsibility services. Categorize as 'Complexity' or 'Architecture'.
      3. Missing Interfaces: Identify where classes are directly coupled instead of using abstractions (Interfaces), especially for dependencies that require mocking in tests. Categorize as 'Architecture'.
      4. Excessive Boilerplate: Look for redundant code, old-style property syntax where 'auto-properties' or 'records' (C# 9+) could be used, or repetitive try-catch blocks that could be centralized. Categorize as 'Maintainability'.
      5. Async/Await Misuse: Detect 'async void' (except for event handlers), missing '.ConfigureAwait(false)' in library code, or blocking calls like '.Result' or '.Wait()'. Categorize as 'Maintainability'.

    - Go:
      1. 'interface{}' / 'any' Abuse: Identify usage of empty interfaces where concrete types or Go 1.18+ Generics should be used. Categorize as 'Typing'.
      2. Missing/Ignored Error Handling: Detect cases where 'err' is explicitly ignored. Categorize as 'Maintainability'.
      3. Goroutine Leaks & Concurrency: Identify goroutines started without termination mechanisms. Categorize as 'Architecture'.
    
    - Java: Look for similar patterns to C# (Deep inheritance, God objects, excessive boilerplate).
    - Dockerfiles: Identify security issues (running as root), missing HEALTHCHECK, or lack of multi-stage builds.
    - Configuration (YAML/JSON/Terraform): Look for hardcoded secrets and lack of abstractions.
    - Python: Check for missing PEP 484 type hints. Categorize as 'Typing' debt.
    - JS/TS: Standard cognitive complexity checks. In TS, look for 'any' abuse.

    General Analysis Rules:
    1. Cognitive and Cyclomatic Complexity (Long methods, deep nesting).
    2. Testing Gaps (No corresponding test file for business logic).
    3. Maintainability (Bad naming, duplication, lack of documentation).
    4. Security (Hardcoded credentials, unsafe shell executions).
    5. Architecture (Tight coupling, circular dependencies).
    6. Typing (Missing type annotations in Python, 'any' abuse in TS, 'interface{}' abuse in Go).

    Return a comprehensive report in the specified JSON format.
    Provide an overall health score (0-100).
    Only report the most significant "hotspots".

    Codebase Context:
    ${codebaseContext}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA as any,
        temperature: 0.1,
      },
    });

    if (!response.text) throw new Error("Empty response from AI");
    
    const result = JSON.parse(response.text) as AnalysisResult;
    result.summary.totalFiles = files.length;
    return result;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
}
