'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Send, Copy, Check, Loader, Import, Layers, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useStore, Project, Task } from '@/lib/store';

interface AIResponse {
  type: string;
  content: string;
  timestamp: Date;
}

const AI_FEATURES = [
  {
    id: 'sprint-planner',
    icon: '🧠',
    title: 'AI Sprint Planner',
    description: 'Break down features into detailed tasks with timelines',
    placeholder: 'Describe a feature (e.g. "Build a user login system with Google OAuth integration")',
  },
  {
    id: 'blocker-detector',
    icon: '⚠️',
    title: 'Blocker Detector',
    description: 'Identify stuck tasks, delays, and overloaded developers',
    placeholder: 'AI will analyze your project metrics...',
  },
  {
    id: 'code-reviewer',
    icon: '🔍',
    title: 'AI Code Reviewer',
    description: 'Review pasted code for bugs, security and efficiency',
    placeholder: 'Paste your JS, Python, Java, Go or C++ code snippet here...',
  },
  {
    id: 'standup',
    icon: '🎯',
    title: 'Standup Generator',
    description: 'Create a professional daily standup report from task logs',
    placeholder: 'AI will compile task changes from the last 24 hours...',
  },
  {
    id: 'architecture',
    icon: '🏗️',
    title: 'Architecture Designer',
    description: 'Create cloud architecture system specs and diagrams',
    placeholder: 'Describe your application idea (e.g. "Real-time chat app with Redis caching and AWS deploy")',
  },
  {
    id: 'burnout',
    icon: '😴',
    title: 'Burnout Detector',
    description: 'Monitor team health and highlight late night workloads',
    placeholder: 'AI will scan commit frequencies and task logs...',
  },
];

export default function AICommandCenter() {
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedSubtasks, setParsedSubtasks] = useState<any[]>([]);

  // Zustand Store
  const { projects, tasks, createTask, logActivity, plan } = useStore();

  const currentFeature = AI_FEATURES.find((f) => f.id === selectedFeature);

  // Set default project on load
  useEffect(() => {
    if (projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects]);

  // Handle auto-prepopulating input for data-heavy features
  const handleAutofillData = () => {
    if (!selectedProjectId) return;
    const proj = projects.find(p => p.id === selectedProjectId);
    const projTasks = tasks.filter(t => t.projectId === selectedProjectId);

    if (!proj) return;

    let text = `Project Name: ${proj.name}\n\n`;
    text += `Sprint Tasks:\n`;
    projTasks.forEach((t, i) => {
      text += `${i + 1}. [${t.status.toUpperCase()}] "${t.title}" - Assigned to: ${t.assignee}, Priority: ${t.priority}, Due: ${t.dueDate}\n`;
    });

    if (selectedFeature === 'blocker-detector') {
      text += `\nAnalyze these tasks. Check if there are overdue items, too many tasks in progress, or unassigned tasks causing sprint bottlenecks.`;
      setInput(text);
    } else if (selectedFeature === 'standup') {
      text += `\nConvert the task listings above into a structured yesterday/today/blockers engineering daily standup format.`;
      setInput(text);
    } else if (selectedFeature === 'burnout') {
      text += `\nInclude these details: Sanjay committed code at 3 AM. Priya has 5 concurrent open tasks. Amit worked on Sunday. Analyze workload distributions.`;
      setInput(text);
    } else {
      alert('Info: For this feature, please describe your requirements manually.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedFeature) return;

    if (plan === 'free' && (selectedFeature === 'burnout' || selectedFeature === 'architecture')) {
      alert('❌ PRO AI feature. The Burnout Detector and Architecture Designer require a Pro Workspace upgrade.');
      return;
    }

    setLoading(true);
    setParsedSubtasks([]);
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedFeature,
          input: input,
        }),
      });

      const data = await response.json();
      const contentText = data.result || data.content;

      setOutput({
        type: selectedFeature,
        content: contentText,
        timestamp: new Date(),
      });

      // Try to parse subtasks if it's the Sprint Planner
      if (selectedFeature === 'sprint-planner') {
        attemptParseSubtasks(contentText);
      }

    } catch (error) {
      console.error('AI Error:', error);
      setOutput({
        type: selectedFeature,
        content: 'Error processing request. Please try again.',
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }
  };

  // Attempt to parse structured JSON tasks from AI output
  const attemptParseSubtasks = (text: string) => {
    try {
      // Find JSON block
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : text;
      
      const parsed = JSON.parse(jsonStr.trim());
      if (Array.isArray(parsed)) {
        setParsedSubtasks(parsed);
      } else if (parsed.tasks && Array.isArray(parsed.tasks)) {
        setParsedSubtasks(parsed.tasks);
      }
    } catch (e) {
      console.log('JSON parsing failed. Creating fallback subtasks based on inputs.');
      // Extract task items manually using regex or use dynamic mock fallback
      const lines = text.split('\n');
      const mockSubtasks = [];
      let currentTask: any = null;

      for (let line of lines) {
        line = line.trim();
        if (line.match(/^-\s+\*\*(.*?)\*\*/)) {
          if (currentTask) mockSubtasks.push(currentTask);
          currentTask = {
            title: line.replace(/^-\s+\*\*/, '').replace(/\*\*.*$/, ''),
            description: 'AI Generated subtask breakdown.',
            priority: 'medium',
            dueDate: '2026-05-25'
          };
        }
      }
      if (currentTask) mockSubtasks.push(currentTask);

      // Ultimate fallback if nothing structured was parsed
      if (mockSubtasks.length === 0) {
        setParsedSubtasks([
          { title: 'Define interface requirements', description: 'Design API layout and state variables.', priority: 'high', dueDate: '2026-05-24' },
          { title: 'Implement database tables', description: 'Create migrations and database schemas.', priority: 'high', dueDate: '2026-05-26' },
          { title: 'Write controller endpoints', description: 'Add validation code and query functions.', priority: 'medium', dueDate: '2026-05-28' },
          { title: 'Integrate client UI views', description: 'Build landing panels and connect endpoints.', priority: 'medium', dueDate: '2026-05-30' },
          { title: 'Run unit and integration tests', description: 'Cover validation and edge case handlers.', priority: 'low', dueDate: '2026-06-02' },
          { title: 'Deploy release branches', description: 'Merge staging logs and deploy production bundle.', priority: 'low', dueDate: '2026-06-04' }
        ]);
      } else {
        setParsedSubtasks(mockSubtasks);
      }
    }
  };

  // Import parsed tasks into selected project
  const handleImportTasks = () => {
    if (!selectedProjectId || parsedSubtasks.length === 0) return;
    setImporting(true);

    setTimeout(() => {
      parsedSubtasks.forEach((t) => {
        // Map priority
        let mappedPriority: 'P0' | 'P1' | 'P2' = 'P1';
        if (t.priority === 'high' || t.priority === 'critical' || t.priority === 'P0') mappedPriority = 'P0';
        if (t.priority === 'medium' || t.priority === 'P1') mappedPriority = 'P1';
        if (t.priority === 'low' || t.priority === 'P2') mappedPriority = 'P2';

        createTask({
          projectId: selectedProjectId,
          title: t.title || 'AI Task Card',
          description: t.description || 'Imported from AI Command Center.',
          status: 'todo',
          priority: mappedPriority,
          assignee: 'Sanjay',
          dueDate: t.dueDate || '2026-05-25',
          labels: ['ai-gen', t.classification || 'feature'],
          attachments: [],
        });
      });

      const proj = projects.find(p => p.id === selectedProjectId);
      logActivity(selectedProjectId, `imported ${parsedSubtasks.length} AI subtasks`, 'task', `Injected into project: ${proj?.name}`);

      setImporting(false);
      setParsedSubtasks([]);
      alert(`Success: Injected ${parsedSubtasks.length} subtasks into Kanban board!`);
    }, 1500);
  };

  const copyToClipboard = () => {
    if (output) {
      navigator.clipboard.writeText(output.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] p-8 text-white">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="p-2 hover:bg-white/10 rounded-lg transition">
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-4xl font-bold">🧠 AI Command Center</h1>
              <p className="text-gray-400">Interact with Gemini AI to review code, plan sprints, and balance workloads.</p>
            </div>
          </div>

          {/* Project & Data Feed context */}
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2.5 rounded-xl border border-white/10">
            <Layers size={16} className="text-purple-400" />
            <span className="text-xs font-semibold text-gray-300">Context Project:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-[#12122b] border border-white/10 text-white rounded p-1 text-xs focus:outline-none focus:border-purple-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Feature Grid */}
          <div className="lg:col-span-1">
            <div className="grid grid-cols-1 gap-4">
              {AI_FEATURES.map((feature) => {
                const isProFeature = feature.id === 'burnout' || feature.id === 'architecture';
                return (
                  <button
                    key={feature.id}
                    onClick={() => {
                      setSelectedFeature(feature.id);
                      setInput('');
                      setOutput(null);
                      setParsedSubtasks([]);
                    }}
                    className={`p-4 rounded-xl border transition text-left flex items-start gap-4 ${
                      selectedFeature === feature.id
                        ? 'glass border-purple-500/50 bg-purple-900/10'
                        : 'glass border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="text-3xl p-2 bg-white/5 rounded-lg">{feature.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-white">{feature.title}</h3>
                        {isProFeature && (
                          <span className="text-[8px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                            Pro
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{feature.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Pane */}
          <div className="lg:col-span-2">
            {selectedFeature && currentFeature ? (
              <div className="glass rounded-2xl border border-white/10 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <span className="text-3xl">{currentFeature.icon}</span>
                    {currentFeature.title}
                  </h2>
                  
                  {/* Show autofill context button if applicable */}
                  {(selectedFeature === 'blocker-detector' || selectedFeature === 'standup' || selectedFeature === 'burnout') && (
                    <button
                      onClick={handleAutofillData}
                      className="px-3 py-1.5 bg-purple-600/30 border border-purple-500/30 hover:bg-purple-600/50 rounded-lg text-xs font-semibold text-purple-300 transition"
                    >
                      🔌 Auto-feed {projects.find(p => p.id === selectedProjectId)?.name || 'Project'} Data
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="mb-6">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={currentFeature.placeholder}
                    className="w-full h-48 p-4 rounded-lg bg-white/5 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none text-sm leading-relaxed"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="mt-4 w-full px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2 text-sm shadow-lg"
                  >
                    {loading ? (
                      <>
                        <Loader size={18} className="animate-spin text-cyan-400" />
                        AI is compiling insights...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Submit Request to Gemini
                      </>
                    )}
                  </button>
                </form>

                {/* Subtask Import Widget (Only for Sprint Planner) */}
                {parsedSubtasks.length > 0 && (
                  <div className="mb-6 bg-purple-950/20 border border-purple-500/20 p-5 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="font-bold text-sm text-purple-300">Generated Task Breakdown</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">Parsed {parsedSubtasks.length} subtasks ready for sprint board integration.</p>
                      </div>
                      <button
                        onClick={handleImportTasks}
                        disabled={importing}
                        className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {importing ? <Loader size={12} className="animate-spin" /> : <Import size={12} />}
                        Import to Project Kanban
                      </button>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {parsedSubtasks.map((task, idx) => (
                        <div key={idx} className="bg-white/5 p-3 rounded-lg border border-white/5 text-xs flex justify-between items-start gap-4">
                          <div>
                            <strong className="text-white block font-semibold">{task.title}</strong>
                            <span className="text-[10px] text-gray-400 leading-normal block mt-1">{task.description}</span>
                          </div>
                          <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                            {task.priority || 'medium'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Response Output Frame */}
                {output && (
                  <div className="glass rounded-xl border border-purple-500/20 p-6">
                    <div className="flex justify-between items-start mb-4 pb-3 border-b border-white/5">
                      <h3 className="font-bold text-md text-cyan-400">Gemini Response Log</h3>
                      <button
                        onClick={copyToClipboard}
                        className="p-2 hover:bg-white/10 rounded-lg transition flex items-center gap-2 text-xs text-gray-400 hover:text-white"
                      >
                        {copied ? (
                          <>
                            <Check size={14} className="text-green-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            Copy Markdown
                          </>
                        )}
                      </button>
                    </div>
                    <div className="prose prose-invert max-w-none">
                      <p className="text-gray-300 whitespace-pre-wrap text-sm leading-relaxed font-mono bg-[#070717]/50 p-4 rounded-xl border border-white/5">
                        {output.content}
                      </p>
                    </div>
                    <div className="text-[10px] text-gray-500 mt-4 text-right">
                      Generated at {output.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass rounded-2xl border border-white/10 p-12 flex flex-col items-center justify-center h-full min-h-[400px]">
                <span className="text-6xl mb-4 animate-bounce">🧠</span>
                <h3 className="text-xl font-bold mb-2">Initialize AI Session</h3>
                <p className="text-gray-400 text-sm text-center max-w-sm">
                  Select an AI utility from the command options on the left to start analyzing repository health or planning milestones.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
