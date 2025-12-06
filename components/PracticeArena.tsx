import React, { useState, useEffect, useRef } from 'react';
import { Play, Mic, MicOff, Plus, Terminal, Loader2, Brain, Activity, FileText, ArrowLeft, Maximize2, RotateCcw } from 'lucide-react';
import { CodeEditor } from './CodeEditor';
import { Mermaid } from './Mermaid';
import { GeminiLiveService } from '../services/geminiService';
import { QuestionService } from '../services/questionService';
import { ToolContext, CodingProblem } from '../types';
import { marked } from 'marked';

interface PracticeArenaProps {
  onBack: () => void;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({ onBack }) => {
  const [problem, setProblem] = useState<CodingProblem>({
      title: "Two Sum",
      difficulty: "Easy",
      description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\n### Example 1:\n```\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\n```",
      starterCode: "function twoSum(nums, target) {\n  // Your code here\n  \n}",
      testCases: "[{\"input\": \"[2,7,11,15], 9\", \"expected\": \"[0,1]\"}]"
  });
  
  const [activeTab, setActiveTab] = useState<'MINDMAP' | 'FLOWCHART' | 'WHITEBOARD'>('WHITEBOARD');
  const [mindmap, setMindmap] = useState("");
  const [flowchart, setFlowchart] = useState("");
  const [whiteboard, setWhiteboard] = useState("# AI Scratchpad\n\nConnect to the tutor to get help with logic, visualization, or hints.");
  const [aiCursor, setAiCursor] = useState({ x: 50, y: 50 });
  const [activeSection, setActiveSection] = useState<'problem' | 'visualizer' | 'editor' | 'console' | null>(null);

  const [code, setCode] = useState(problem.starterCode);
  const [consoleOutput, setConsoleOutput] = useState("Console ready. Click Run to test.");
  const [activeLine, setActiveLine] = useState<number | undefined>(undefined);
  
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [volume, setVolume] = useState(0);
  const [loading, setLoading] = useState(false);
  const serviceRef = useRef<GeminiLiveService | null>(null);

  useEffect(() => {
    if (problem.starterCode && problem.starterCode !== "// Code will appear here") {
        setCode(problem.starterCode);
    }
  }, [problem]);

  useEffect(() => {
    const toolHandlers: ToolContext = {
      updateMindmap: (c) => { setMindmap(c); setActiveTab('MINDMAP'); },
      updateFlowchart: (c) => { setFlowchart(c); setActiveTab('FLOWCHART'); },
      updateWhiteboard: (c) => { setWhiteboard(c); setActiveTab('WHITEBOARD'); },
      writeCode: (c) => setCode(c),
      setActiveLine: (line) => setActiveLine(line),
      moveCursor: (x, y) => setAiCursor({ x, y }),
      showTopicInfo: () => {}, 
      changeProblem: async (topic, difficulty) => {
          setLoading(true);
          try {
             const newProblem = await QuestionService.generateProblem(topic, difficulty);
             setProblem(newProblem);
             setWhiteboard(`## Plan for: ${newProblem.title}\n\n- AI generated this based on your request: "${topic}" (${difficulty}).`);
             setConsoleOutput(`Generated new problem: ${newProblem.title}`);
          } catch(e) {
             setConsoleOutput("Error generating problem via Voice.");
          } finally {
             setLoading(false);
          }
      },
      highlightSection: (section) => {
          setActiveSection(section);
          setTimeout(() => setActiveSection(null), 3000);
      }
    };

    serviceRef.current = new GeminiLiveService(toolHandlers, (v) => setVolume(v));
    return () => { serviceRef.current?.disconnect(); };
  }, []);

  const manualGenerate = async () => {
      setLoading(true);
      try {
          const topics = ["Arrays", "Linked Lists", "Recursion", "Trees"];
          const randomTopic = topics[Math.floor(Math.random() * topics.length)];
          const newProblem = await QuestionService.generateProblem(randomTopic, "Medium");
          setProblem(newProblem);
      } catch (e) {
          alert("Failed to generate question.");
      } finally {
          setLoading(false);
      }
  };

  const runCode = async () => {
      setConsoleOutput("Running tests...");
      const result = await QuestionService.executeCode(code, problem);
      let out = result.passed ? "✅ ALL TESTS PASSED!\n\n" : "❌ TESTS FAILED\n\n";
      out += `Summary: ${result.output}\n`;
      result.details.forEach((d, i) => {
          out += `\nTest ${i+1}: ${d.passed ? 'PASS' : 'FAIL'}\nInput: ${d.input}\nExpected: ${d.expected}\nActual: ${d.actual}\n`;
      });
      setConsoleOutput(out);
  };

  const toggleVoice = async () => {
      if (isVoiceActive) {
          await serviceRef.current?.disconnect();
          setIsVoiceActive(false);
      } else {
          try {
              await serviceRef.current?.connect(
                  `You are an expert coding tutor in the Practice Arena. 
                  Current Problem: ${problem.title}.
                  Difficulty: ${problem.difficulty}.
                  Description: ${problem.description}.
                  
                  Role:
                  1. HELP: If user is stuck, use 'update_whiteboard' to provide hints.
                  2. VISUALIZE: If they ask about logic, draw it with 'update_flowchart'.
                  3. NEW PROBLEM: If asked, use 'change_problem'.
                  `,
                  'MENTOR'
              );
              setIsVoiceActive(true);
          } catch (e) {
              alert("Failed to connect voice.");
          }
      }
  }

  const renderMarkdown = (text: string) => ({ __html: marked.parse(text) as string });

  return (
    <div className="h-screen w-full bg-[#020617] flex flex-col font-sans overflow-hidden text-slate-200">
       
       {/* Header */}
       <header className="h-14 border-b border-slate-800 bg-[#0f172a] flex items-center justify-between px-4 shrink-0 z-20">
          <div className="flex items-center gap-4 min-w-0">
             <button onClick={onBack} className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-lg transition-colors">
                 <ArrowLeft size={18} />
             </button>
             <div className="flex flex-col min-w-0">
                 <h2 className="text-white font-semibold text-sm truncate flex items-center gap-2">
                     {problem.title} 
                     <span className={`px-1.5 py-0.5 text-[10px] rounded border ${problem.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        {problem.difficulty}
                     </span>
                 </h2>
             </div>
             
             <button 
                onClick={manualGenerate} 
                disabled={loading}
                className="ml-4 flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md text-slate-300 transition-colors border border-slate-700"
             >
                 {loading ? <Loader2 size={12} className="animate-spin"/> : <RotateCcw size={12}/>} 
                 <span className="hidden sm:inline">New Problem</span>
             </button>
          </div>
          
          <div className="flex items-center gap-3">
             {isVoiceActive && (
                <div className="flex gap-0.5 items-center h-4 mx-2">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-1 bg-indigo-500 rounded-full transition-all duration-75" style={{ height: `${Math.max(20, volume * 100 * (Math.random() + 0.5))}%` }} />
                    ))}
                </div>
             )}

             <button 
                onClick={toggleVoice}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                    isVoiceActive 
                    ? 'bg-red-500/10 text-red-500 border border-red-500/50' 
                    : 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/20'
                }`}
             >
                 {isVoiceActive ? <><MicOff size={14}/> End Tutor</> : <><Mic size={14}/> AI Tutor</>}
             </button>
             
             <div className="h-6 w-px bg-slate-700 mx-1"></div>

             <button 
               onClick={runCode}
               className="px-4 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-2 shadow-lg shadow-green-900/20 transition-all active:scale-95"
             >
                 <Play size={14} fill="currentColor" /> Run Code
             </button>
          </div>
       </header>

       {/* 3-Pane Layout */}
       <div className="flex-1 flex overflow-hidden">
          
          {/* Pane 1: Problem Description */}
          <div className={`w-[25%] min-w-[300px] bg-[#0f172a] border-r border-slate-800 flex flex-col transition-all duration-500 ${activeSection === 'problem' ? 'ring-2 ring-indigo-500 z-10' : ''}`}>
              <div className="flex-1 overflow-y-auto p-6 prose prose-invert prose-sm max-w-none custom-scrollbar">
                  <div dangerouslySetInnerHTML={renderMarkdown(problem.description)} />
              </div>
          </div>

          {/* Pane 2: Visualizer */}
          <div className={`w-[35%] bg-[#0B1120] border-r border-slate-800 flex flex-col relative transition-all duration-500 ${activeSection === 'visualizer' ? 'ring-2 ring-indigo-500 z-10' : ''}`}>
              {/* Tab Header */}
              <div className="flex items-center gap-1 p-1 bg-[#111827] border-b border-slate-800">
                <button onClick={() => setActiveTab('WHITEBOARD')} className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'WHITEBOARD' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>Scratchpad</button>
                <button onClick={() => setActiveTab('MINDMAP')} className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'MINDMAP' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>Map</button>
                <button onClick={() => setActiveTab('FLOWCHART')} className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'FLOWCHART' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>Flow</button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden relative w-full h-full">
                  <div className="absolute inset-0 w-full h-full">
                    {activeTab === 'MINDMAP' && (mindmap ? <Mermaid chart={mindmap} /> : <div className="flex h-full items-center justify-center text-slate-600 text-xs">No diagram yet</div>)}
                    {activeTab === 'FLOWCHART' && (flowchart ? <Mermaid chart={flowchart} /> : <div className="flex h-full items-center justify-center text-slate-600 text-xs">No diagram yet</div>)}
                    {activeTab === 'WHITEBOARD' && (
                        <div className="p-6 prose prose-invert prose-sm max-w-none h-full overflow-y-auto custom-scrollbar">
                            <div dangerouslySetInnerHTML={renderMarkdown(whiteboard)} />
                        </div>
                    )}
                  </div>

                  {/* AI Cursor Overlay */}
                  <div 
                    className="absolute w-4 h-4 bg-red-500 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.6)] pointer-events-none transition-all duration-300 ease-out z-50 flex items-center justify-center"
                    style={{ left: `${aiCursor.x}%`, top: `${aiCursor.y}%`, opacity: isVoiceActive ? 1 : 0 }}
                  >
                     <div className="absolute w-full h-full bg-red-500 rounded-full animate-ping opacity-75"></div>
                  </div>
              </div>
          </div>

          {/* Pane 3: Code Editor & Console */}
          <div className={`flex-1 flex flex-col relative bg-[#1e1e1e] transition-all duration-500 ${activeSection === 'editor' ? 'ring-2 ring-indigo-500 z-10' : ''}`}>
             <div className="flex-1 flex flex-col min-h-0">
                 <div className="bg-[#1e1e1e] text-[10px] text-slate-500 px-4 py-1 flex justify-between items-center border-b border-slate-800 select-none">
                     <span>SOLUTION.JS</span>
                     <span className="text-emerald-500">Autosaved</span>
                 </div>
                 <CodeEditor 
                    code={code} 
                    language="javascript" 
                    onChange={setCode}
                    activeLine={activeLine} 
                 />
             </div>
             {/* Output Console */}
             <div className={`h-[30%] min-h-[150px] bg-[#0f172a] border-t border-slate-800 flex flex-col transition-all ${activeSection === 'console' ? 'ring-2 ring-indigo-500' : ''}`}>
                 <div className="px-3 py-1 border-b border-slate-800 text-[10px] text-slate-400 font-bold tracking-wider flex items-center gap-2 bg-slate-900">
                     <Terminal size={10} /> CONSOLE
                 </div>
                 <pre className="flex-1 p-3 font-mono text-xs text-slate-300 overflow-auto whitespace-pre-wrap custom-scrollbar leading-relaxed">
                     {consoleOutput}
                 </pre>
             </div>
          </div>

       </div>
    </div>
  );
};