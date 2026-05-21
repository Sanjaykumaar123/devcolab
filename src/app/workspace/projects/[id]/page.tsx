'use client';

import { useState, useEffect, useRef, use } from 'react';
import {
  ArrowLeft,
  Folder,
  FolderOpen,
  File,
  FileCode,
  Terminal as TerminalIcon,
  Play,
  Sparkles,
  Send,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Code,
  Users,
  Wand2,
  Bug,
  LayoutGrid,
  ExternalLink,
  ChevronRight,
  User,
  Plus,
  GitBranch,
  List,
  Calendar,
  Paperclip,
  Clock,
  Check,
  X,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useStore, Task, TaskComment } from '@/lib/store';

// Mock codebase files
const MOCK_FILES: Record<string, { name: string; lang: string; content: string }> = {
  'src/app/page.tsx': {
    name: 'page.tsx',
    lang: 'typescript',
    content: `'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';

export default function Home() {
  const [activeTab, setActiveTab] = useState('welcome');

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          Welcome to DevFusion AI Workspace
        </h1>
        <p className="text-gray-400 mt-4 max-w-xl mx-auto">
          The collaborative project management OS designed specifically for high-velocity student developer teams.
        </p>
      </div>
    </main>
  );
}`,
  },
  'src/components/Navbar.tsx': {
    name: 'Navbar.tsx',
    lang: 'typescript',
    content: `'use client';

import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="border-b border-white/10 bg-slate-900/60 backdrop-blur px-8 py-4 flex justify-between items-center sticky top-0 z-50">
      <div className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
        DevFusion AI
      </div>
      <div className="flex gap-6 text-sm text-gray-300">
        <Link href="#features" className="hover:text-white transition">Features</Link>
        <Link href="#pricing" className="hover:text-white transition">Pricing</Link>
        <Link href="#about" className="hover:text-white transition">About</Link>
      </div>
    </nav>
  );
}`,
  },
  'src/styles/globals.css': {
    name: 'globals.css',
    lang: 'css',
    content: `@import "tailwindcss";

:root {
  --background: #09090b;
  --foreground: #f4f4f5;
  --glow-color: #8b5cf6;
}

body {
  background-color: var(--background);
  color: var(--foreground);
  font-family: 'Geist Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

.gradient-glow {
  box-shadow: 0 0 40px rgba(139, 92, 246, 0.15);
}`,
  },
  'tests/auth.test.ts': {
    name: 'auth.test.ts',
    lang: 'typescript',
    content: `import { describe, it, expect } from 'vitest';
import { authenticateUser } from '@/lib/auth';

describe('Authentication Engine Tests', () => {
  it('should successfully validate standard login credentials', () => {
    const session = authenticateUser('sanjay@devfusion.com', 'hackathon2026');
    expect(session).toBeDefined();
    expect(session.user.role).toBe('owner');
  });

  it('should block incorrect login passwords', () => {
    expect(() => {
      authenticateUser('sanjay@devfusion.com', 'wrong_pass');
    }).toThrowError('Unauthorized credentials');
  });
});`,
  },
  'package.json': {
    name: 'package.json',
    lang: 'json',
    content: `{
  "name": "devfusion-hack",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "test": "vitest run"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "socket.io-client": "^4.8.0",
    "framer-motion": "^12.0.0"
  }
}`,
  },
};

export default function WorkspaceIDE({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [activeView, setActiveView] = useState<'editor' | 'kanban'>('editor');
  const [activeFile, setActiveFile] = useState('src/app/page.tsx');
  const [fileContents, setFileContents] = useState<Record<string, string>>({});
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    src: true,
    'src/components': true,
    'src/styles': true,
    tests: true,
  });

  // Sprint Kanban Board Views
  const [kanbanSubView, setKanbanSubView] = useState<'kanban' | 'list' | 'calendar'>('kanban');

  // Terminal States
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'DevFusion AI Interactive Terminal Shell [v1.0.3]',
    'Ready for input. Type "help" or select terminal controls.',
    '',
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Collaboration States
  const [chatMessages, setChatMessages] = useState([
    { user: 'Priya', message: 'Just pushed initial components directory.', time: '09:12' },
    { user: 'Amit', message: 'Excellent work. Sanjay, can you check the auth tests?', time: '09:18' },
  ]);
  const [chatInput, setChatInput] = useState('');

  // AI Copilot States
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotDiff, setCopilotDiff] = useState<string | null>(null);
  const [copilotFeedback, setCopilotFeedback] = useState<string | null>(null);

  // App running states
  const [isServerRunning, setIsServerRunning] = useState(false);

  // Task details modal state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newCommentContent, setNewCommentContent] = useState('');
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [newLabelText, setNewLabelText] = useState('');

  // Create Task Form State
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [createTaskForm, setCreateTaskForm] = useState({
    title: '',
    description: '',
    status: 'todo' as Task['status'],
    priority: 'P1' as Task['priority'],
    assignee: 'Sanjay',
    dueDate: '2026-05-25',
    labelsString: 'feature',
  });

  // Zustand Store
  const {
    user: currentUser,
    tasks,
    createTask,
    updateTask,
    moveTask,
    addTaskComment,
    projects,
    setCurrentProject,
    presenceList,
    initSocket,
    disconnectSocket
  } = useStore();

  const projectTasks = tasks.filter(t => t.projectId === projectId);
  const activeProj = projects.find(p => p.id === projectId) || { name: 'DevCollab Project' };

  // Load files in editor
  useEffect(() => {
    const loadedContents: Record<string, string> = {};
    Object.keys(MOCK_FILES).forEach((key) => {
      loadedContents[key] = MOCK_FILES[key].content;
    });
    setFileContents(loadedContents);

    // Set current active project in store
    const proj = projects.find(p => p.id === projectId);
    if (proj) {
      setCurrentProject(proj);
    }

    // Initialize socket connection for this project room
    initSocket(projectId);

    return () => {
      disconnectSocket();
    };
  }, [projectId]);

  // Handle auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  // Sync selected task with updated store copy if model changes
  useEffect(() => {
    if (selectedTask) {
      const freshTask = tasks.find(t => t.id === selectedTask.id);
      if (freshTask) {
        setSelectedTask(freshTask);
      }
    }
  }, [tasks]);

  // Terminal command handler
  const executeCommand = (cmd: string) => {
    const inputCmd = cmd.trim();
    if (!inputCmd) return;

    setTerminalHistory((prev) => [...prev, `devfusion-project$ ${inputCmd}`]);

    const parts = inputCmd.split(' ');
    const mainCommand = parts[0];

    switch (mainCommand) {
      case 'help':
        setTerminalHistory((prev) => [
          ...prev,
          'Available Commands:',
          '  npm run dev   - Start the local Next.js development server',
          '  npm test      - Execute system unit tests and code validation suite',
          '  git status    - Display repository changes and working branch statistics',
          '  git diff      - Show pending code edits',
          '  clear         - Clear terminal screen log history',
          '  help          - Display this instructions help menu',
        ]);
        break;
      case 'clear':
        setTerminalHistory([]);
        break;
      case 'npm':
        if (parts[1] === 'test') {
          setTerminalHistory((prev) => [
            ...prev,
            '⚡ Starting test suite via Vitest...',
            '📂 Loading test modules: [tests/auth.test.ts]',
            ' RUNS  tests/auth.test.ts',
            ' PASS  tests/auth.test.ts (2 tests passed)',
            '  ✓ Authentication Engine Tests > should successfully validate standard login credentials (12ms)',
            '  ✓ Authentication Engine Tests > should block incorrect login passwords (3ms)',
            '💯 Test results: 2 passed, 2 total (100% success rate)',
            '✨ All code validation checks verified!',
          ]);
        } else if (parts[1] === 'run' && parts[2] === 'dev') {
          setIsServerRunning(true);
          setTerminalHistory((prev) => [
            ...prev,
            '▶️ next dev',
            '▲ Next.js v15.0.0-hackathon',
            '  - Local:        http://localhost:3000',
            '  - Network:      http://192.168.1.15:3000',
            '⚡ Initializing compiler engine...',
            '✓ Compiled client-side bundles successfully in 280ms',
            '🛰️ Hot Module Replacement (HMR) active and ready.',
          ]);
        } else {
          setTerminalHistory((prev) => [...prev, 'Error: Invalid npm command syntax. Type "help" for options.']);
        }
        break;
      case 'git':
        if (parts[1] === 'status') {
          setTerminalHistory((prev) => [
            ...prev,
            'On branch main',
            'Your branch is up to date with \'origin/main\'.',
            '',
            'Changes not staged for commit:',
            '  (use "git add <file>..." to update what will be committed)',
            `\tmodified:   ${activeFile}`,
            '',
            'no changes added to commit (use "git add" and/or "git commit -a")',
          ]);
        } else if (parts[1] === 'diff') {
          setTerminalHistory((prev) => [
            ...prev,
            `diff --git a/${activeFile} b/${activeFile}`,
            `--- a/${activeFile}`,
            `+++ b/${activeFile}`,
            '@@ -1,4 +1,5 @@',
            '- // Initial development code setup',
            '+ // Optimizing performance via Gemini AI Copilot refactoring model',
          ]);
        } else {
          setTerminalHistory((prev) => [...prev, 'Error: Unknown git command option. Type "help" for guidelines.']);
        }
        break;
      default:
        setTerminalHistory((prev) => [
          ...prev,
          `sh: command not found: "${mainCommand}". Type "help" to see valid options.`,
        ]);
    }
    setTerminalInput('');
  };

  // AI Assistant Copilot features
  const handleAICopilot = async (action: 'review' | 'optimize' | 'bugs') => {
    setCopilotLoading(true);
    setCopilotDiff(null);
    setCopilotFeedback(null);

    try {
      const activeCode = fileContents[activeFile];
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: action === 'bugs' ? 'blocker-detector' : action === 'review' ? 'code-reviewer' : 'architecture',
          input: `File: ${activeFile}\nCode:\n${activeCode}`,
        }),
      });

      const data = await response.json();
      const aiResponse = data.result || data.content;

      if (action === 'optimize') {
        const replacementText = activeCode + '\n\n// Added security and structural optimizations by Gemini AI\nexport const config = { runtime: "edge" };';
        setFileContents((prev) => ({
          ...prev,
          [activeFile]: replacementText,
        }));
        setCopilotDiff('✅ Successfully injected Gemini optimized structures into editor window.');
        setCopilotFeedback(aiResponse);
      } else {
        setCopilotFeedback(aiResponse);
      }
    } catch (e) {
      console.error(e);
      setCopilotFeedback('AI Copilot encountered verification error. Please ensure API settings are correct.');
    } finally {
      setCopilotLoading(false);
    }
  };

  // Custom code typing handler
  const handleCodeChange = (newVal: string) => {
    setFileContents((prev) => ({
      ...prev,
      [activeFile]: newVal,
    }));
  };

  // Chat message submit handler
  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [...prev, { user: currentUser?.name || 'Sanjay', message: chatInput, time: timeStr }]);
    setChatInput('');

    // Quick AI feedback simulation
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          user: 'Gemini AI Lead',
          message: 'Analyzed query. I recommend running "npm test" to verify file stability after making additions.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1500);
  };

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      moveTask(taskId, targetStatus);
    }
  };

  // Task Card Comments Submission
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentContent.trim() || !selectedTask) return;

    addTaskComment(selectedTask.id, newCommentContent);
    setNewCommentContent('');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createTaskForm.title.trim()) return;

    const labels = createTaskForm.labelsString
      .split(',')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    createTask({
      projectId,
      title: createTaskForm.title,
      description: createTaskForm.description,
      status: createTaskForm.status,
      priority: createTaskForm.priority,
      assignee: createTaskForm.assignee,
      dueDate: createTaskForm.dueDate,
      labels,
      attachments: [],
    });

    setCreateTaskForm({
      title: '',
      description: '',
      status: 'todo',
      priority: 'P1',
      assignee: 'Sanjay',
      dueDate: '2026-05-25',
      labelsString: 'feature',
    });

    setShowCreateTaskModal(false);
  };

  // Add Label directly in task details modal
  const handleAddLabel = () => {
    if (!newLabelText.trim() || !selectedTask) return;
    const currentLabels = selectedTask.labels || [];
    if (!currentLabels.includes(newLabelText.trim())) {
      updateTask(selectedTask.id, {
        labels: [...currentLabels, newLabelText.trim()],
      });
    }
    setNewLabelText('');
  };

  // Remove Label
  const handleRemoveLabel = (label: string) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, {
      labels: selectedTask.labels.filter(l => l !== label),
    });
  };

  // Add Attachment URL
  const handleAddAttachment = () => {
    if (!newAttachmentUrl.trim() || !selectedTask) return;
    const currentAttachments = selectedTask.attachments || [];
    updateTask(selectedTask.id, {
      attachments: [...currentAttachments, newAttachmentUrl.trim()],
    });
    setNewAttachmentUrl('');
  };

  return (
    <div className="min-h-screen bg-[#0b0b1e] text-white flex flex-col font-sans overflow-hidden">
      
      {/* Top IDE Navbar */}
      <header className="h-14 border-b border-white/10 bg-[#0d0d26]/80 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-4">
          <Link href="/workspace" className="p-1.5 hover:bg-white/10 rounded-lg transition text-gray-400 hover:text-white">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xl">📁</span>
            <div>
              <h2 className="font-bold text-sm leading-none bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                {activeProj.name}
              </h2>
              <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1.5 mt-0.5">
                <GitBranch size={10} className="text-cyan-500" /> main
              </span>
            </div>
          </div>
        </div>

        {/* View toggles */}
        <div className="flex bg-white/5 p-1 rounded-lg border border-white/5 text-xs font-semibold">
          <button
            onClick={() => setActiveView('editor')}
            className={`px-4 py-1.5 rounded-md transition flex items-center gap-1.5 ${
              activeView === 'editor' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code size={14} /> Code Workspace (IDE)
          </button>
          <button
            onClick={() => setActiveView('kanban')}
            className={`px-4 py-1.5 rounded-md transition flex items-center gap-1.5 ${
              activeView === 'kanban' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <LayoutGrid size={14} /> Sprint Kanban Board
          </button>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => executeCommand('npm run dev')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              isServerRunning
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'bg-green-600 hover:bg-green-500 text-white'
            }`}
          >
            <Play size={12} className={isServerRunning ? 'animate-pulse' : ''} />
            {isServerRunning ? 'Server Active: Port 3000' : 'Run App Server'}
          </button>
          <button
            onClick={() => executeCommand('npm test')}
            className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-gray-300 flex items-center gap-1.5 transition"
          >
            <CheckCircle2 size={12} className="text-purple-400" />
            Run Test Checks
          </button>
        </div>
      </header>

      {/* Main split dashboard view */}
      {activeView === 'editor' ? (
        <div className="flex-1 flex overflow-hidden">
          {/* LEFT: File Tree Sidebar */}
          <aside className="w-56 border-r border-white/10 bg-[#070717]/95 flex flex-col justify-between select-none">
            <div className="p-4">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Files</h3>
              <div className="space-y-1 text-xs">
                {/* Folder: src */}
                <div>
                  <div
                    onClick={() => setOpenFolders((prev) => ({ ...prev, src: !prev.src }))}
                    className="flex items-center gap-1.5 py-1 px-2 hover:bg-white/5 rounded cursor-pointer text-gray-300 hover:text-white transition"
                  >
                    {openFolders.src ? <FolderOpen size={14} className="text-cyan-400" /> : <Folder size={14} className="text-cyan-400" />}
                    <strong>src</strong>
                  </div>

                  {openFolders.src && (
                    <div className="pl-4 mt-0.5 space-y-0.5">
                      {/* Subfolder: components */}
                      <div>
                        <div
                          onClick={() => setOpenFolders((prev) => ({ ...prev, 'src/components': !prev['src/components'] }))}
                          className="flex items-center gap-1.5 py-0.5 px-2 hover:bg-white/5 rounded cursor-pointer text-gray-300 hover:text-white transition"
                        >
                          {openFolders['src/components'] ? <FolderOpen size={12} className="text-purple-400" /> : <Folder size={12} className="text-purple-400" />}
                          <strong>components</strong>
                        </div>
                        {openFolders['src/components'] && (
                          <div className="pl-4">
                            <div
                              onClick={() => setActiveFile('src/components/Navbar.tsx')}
                              className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition ${
                                activeFile === 'src/components/Navbar.tsx' ? 'bg-purple-600/30 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                              }`}
                            >
                              <FileCode size={12} className="text-cyan-400" /> Navbar.tsx
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Subfolder: styles */}
                      <div>
                        <div
                          onClick={() => setOpenFolders((prev) => ({ ...prev, 'src/styles': !prev['src/styles'] }))}
                          className="flex items-center gap-1.5 py-0.5 px-2 hover:bg-white/5 rounded cursor-pointer text-gray-300 hover:text-white transition"
                        >
                          {openFolders['src/styles'] ? <FolderOpen size={12} className="text-pink-400" /> : <Folder size={12} className="text-pink-400" />}
                          <strong>styles</strong>
                        </div>
                        {openFolders['src/styles'] && (
                          <div className="pl-4">
                            <div
                              onClick={() => setActiveFile('src/styles/globals.css')}
                              className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition ${
                                activeFile === 'src/styles/globals.css' ? 'bg-purple-600/30 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                              }`}
                            >
                              <Code size={12} className="text-pink-400" /> globals.css
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Root files inside src */}
                      <div
                        onClick={() => setActiveFile('src/app/page.tsx')}
                        className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition ${
                          activeFile === 'src/app/page.tsx' ? 'bg-purple-600/30 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <FileCode size={12} className="text-cyan-400" /> page.tsx
                      </div>
                    </div>
                  )}
                </div>

                {/* Folder: tests */}
                <div>
                  <div
                    onClick={() => setOpenFolders((prev) => ({ ...prev, tests: !prev.tests }))}
                    className="flex items-center gap-1.5 py-1 px-2 hover:bg-white/5 rounded cursor-pointer text-gray-300 hover:text-white transition"
                  >
                    {openFolders.tests ? <FolderOpen size={14} className="text-cyan-400" /> : <Folder size={14} className="text-cyan-400" />}
                    <strong>tests</strong>
                  </div>
                  {openFolders.tests && (
                    <div className="pl-4 mt-0.5 space-y-0.5">
                      <div
                        onClick={() => setActiveFile('tests/auth.test.ts')}
                        className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition ${
                          activeFile === 'tests/auth.test.ts' ? 'bg-purple-600/30 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <FileCode size={12} className="text-purple-400" /> auth.test.ts
                      </div>
                    </div>
                  )}
                </div>

                {/* Root project files */}
                <div
                  onClick={() => setActiveFile('package.json')}
                  className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition ${
                    activeFile === 'package.json' ? 'bg-purple-600/30 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <File size={14} className="text-yellow-500" /> package.json
                </div>
              </div>
            </div>

            {/* Real-Time Live Presence Indicators */}
            <div className="p-4 border-t border-white/10 bg-white/5 text-xs text-gray-400">
              <h4 className="font-semibold text-white mb-2 flex items-center gap-1">
                <Users size={12} className="text-cyan-400" /> Live Collaborators
              </h4>
              <div className="space-y-1.5">
                {presenceList.map((peer, pIdx) => (
                  <div key={peer.socketId || pIdx} className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                      <span className="text-[11px] text-gray-300">
                        {peer.userName} {peer.userId === currentUser?.email && '(You)'}
                      </span>
                      <span className="text-[9px] text-gray-500 font-mono">({peer.role})</span>
                    </div>
                    {peer.viewingTaskId && (
                      <span className="pl-3.5 text-[9px] text-cyan-400 italic">
                        viewing task: {tasks.find(t => t.id === peer.viewingTaskId)?.title.substring(0, 15)}...
                      </span>
                    )}
                  </div>
                ))}
                {presenceList.length === 0 && (
                  <div className="flex items-center gap-2 text-[11px] text-gray-500 italic">
                    Connecting to presence server...
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* CENTER: Code Editor Window & Integrated Terminal */}
          <section className="flex-1 flex flex-col overflow-hidden bg-[#0a0a1a]">
            {/* Editor Path Bar */}
            <div className="h-9 border-b border-white/10 bg-[#09091b] px-4 flex items-center justify-between text-xs text-gray-400 font-mono">
              <span className="flex items-center gap-1.5">
                <FileCode size={12} className="text-cyan-400" />
                {activeFile}
              </span>
              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-cyan-400">
                UTF-8
              </span>
            </div>

            {/* Main Code Editor Panel */}
            <div className="flex-1 relative flex font-mono text-sm leading-relaxed overflow-hidden">
              {/* Line Numbers gutter */}
              <div className="w-10 bg-[#060613] text-gray-600 text-right pr-2 select-none py-4 border-r border-white/5">
                {[...Array(30)].map((_, i) => (
                  <div key={i} className="text-[11px] leading-6 h-6">
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Textarea Editor Area */}
              <textarea
                value={fileContents[activeFile] || ''}
                onChange={(e) => handleCodeChange(e.target.value)}
                spellCheck="false"
                className="flex-1 bg-transparent text-[#d1d1f0] p-4 focus:outline-none resize-none overflow-y-auto leading-6 h-full font-mono outline-none border-none select-text"
              />

              {/* Float AI Copilot Panel */}
              <div className="absolute right-4 top-4 z-40 bg-[#0f0f29]/95 glass border border-purple-500/30 rounded-xl p-3 shadow-2xl w-72">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles size={12} className="text-purple-400 animate-pulse" />
                    Gemini Copilot
                  </span>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-semibold uppercase">
                    Active
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mb-3 leading-normal">
                  Perform AI tasks on <strong className="text-cyan-300">{activeFile.split('/').pop()}</strong>.
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleAICopilot('optimize')}
                    disabled={copilotLoading}
                    className="p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-semibold transition disabled:opacity-50 flex flex-col items-center gap-1 text-center"
                  >
                    <Wand2 size={12} /> Optimize
                  </button>
                  <button
                    onClick={() => handleAICopilot('bugs')}
                    disabled={copilotLoading}
                    className="p-1.5 rounded-lg bg-pink-600/30 hover:bg-pink-600/40 text-pink-300 border border-pink-500/30 text-[10px] font-semibold transition disabled:opacity-50 flex flex-col items-center gap-1 text-center"
                  >
                    <Bug size={12} /> Scan Bugs
                  </button>
                  <button
                    onClick={() => handleAICopilot('review')}
                    disabled={copilotLoading}
                    className="p-1.5 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/40 text-cyan-300 border border-cyan-500/30 text-[10px] font-semibold transition disabled:opacity-50 flex flex-col items-center gap-1 text-center"
                  >
                    <CheckCircle2 size={12} /> Review
                  </button>
                </div>

                {copilotLoading && (
                  <div className="mt-3 text-[10px] text-cyan-400 flex items-center justify-center gap-2">
                    <RotateCcw size={10} className="animate-spin" /> Processing AI modules...
                  </div>
                )}

                {copilotDiff && (
                  <div className="mt-3 text-[9px] bg-green-500/10 border border-green-500/30 p-2 rounded text-green-400 leading-normal">
                    {copilotDiff}
                  </div>
                )}

                {copilotFeedback && !copilotLoading && (
                  <div className="mt-3 max-h-36 overflow-y-auto text-[10px] bg-white/5 border border-white/10 p-2 rounded text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                    {copilotFeedback}
                  </div>
                )}
              </div>
            </div>

            {/* Integrated Terminal Panel */}
            <div className="h-48 border-t border-white/10 bg-[#04040d] flex flex-col overflow-hidden">
              <div className="h-7 bg-[#060613] px-4 flex items-center justify-between border-b border-white/5 text-[10px] text-gray-400 font-bold uppercase select-none">
                <span className="flex items-center gap-1">
                  <TerminalIcon size={12} className="text-cyan-400" />
                  Terminal Console
                </span>
                <span className="flex items-center gap-2">
                  <button onClick={() => setTerminalHistory([])} className="hover:text-white transition text-purple-400">Clear logs</button>
                  <span>•</span>
                  <span className="text-cyan-400 font-semibold font-mono">BASH Shell</span>
                </span>
              </div>
              <div className="flex-1 p-3 overflow-y-auto font-mono text-[11px] text-green-400 space-y-1 select-text">
                {terminalHistory.map((line, idx) => (
                  <div key={idx} className="whitespace-pre-wrap leading-normal">
                    {line}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executeCommand(terminalInput);
                }}
                className="h-8 border-t border-white/5 bg-[#030309] px-3 flex items-center text-xs text-white"
              >
                <span className="text-cyan-400 font-bold mr-2 select-none font-mono">devfusion-project$</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder='Type a command (e.g. "npm test", "git status", "help")...'
                  className="flex-1 bg-transparent text-white focus:outline-none border-none outline-none font-mono text-[11px]"
                />
              </form>
            </div>
          </section>

          {/* RIGHT: Live Visual Preview & Interactive Chat Sidebar */}
          <section className="w-80 border-l border-white/10 bg-[#070717]/95 flex flex-col overflow-hidden">
            {/* Live Visual Preview Panel */}
            <div className="h-1/2 border-b border-white/10 flex flex-col">
              <div className="h-8 bg-[#060613] px-3 flex items-center justify-between border-b border-white/5 text-[10px] font-bold text-gray-400 uppercase select-none">
                <span className="flex items-center gap-1.5">
                  <LayoutGrid size={12} className="text-cyan-400" />
                  Live Localhost Render
                </span>
                <span className="flex items-center gap-1 text-[9px] bg-green-500/20 text-green-400 border border-green-500/30 px-1.5 py-0.5 rounded-full font-semibold animate-pulse">
                  Live Sync
                </span>
              </div>

              <div className="flex-1 p-4 bg-[#0a0a20] flex items-center justify-center relative overflow-hidden">
                {!isServerRunning ? (
                  <div className="text-center p-4">
                    <AlertTriangle size={32} className="mx-auto mb-2 text-yellow-500 opacity-80" />
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Local server is currently inactive. Click **"Run App Server"** in the top navigation bar to mount visual live preview.
                    </p>
                  </div>
                ) : (
                  <div className="w-full h-full rounded border border-white/10 bg-slate-950 flex flex-col justify-between overflow-hidden shadow-2xl relative">
                    {/* Mock Browser Title Bar */}
                    <div className="h-6 bg-slate-900 border-b border-white/10 flex items-center justify-between px-2 text-[9px] text-gray-400">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-pink-500 rounded-full"></span>
                        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                      </div>
                      <div className="bg-slate-950/80 border border-white/5 rounded px-4 py-0.5 text-[8px] flex items-center gap-1">
                        localhost:3000 <ExternalLink size={8} />
                      </div>
                      <div className="w-4"></div>
                    </div>

                    {/* Preview Screen rendering code edits */}
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        {/* Header rendering */}
                        <div className="flex justify-between items-center text-[9px] border-b border-white/5 pb-1 mb-2">
                          <span className="font-bold text-cyan-400">DevCollab</span>
                          <div className="flex gap-1.5 text-gray-400">
                            <span>Features</span>
                            <span>Pricing</span>
                          </div>
                        </div>

                        {/* Title rendering */}
                        <h4 className="text-center font-bold text-white text-[11px] leading-tight bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mt-2">
                          Welcome to DevFusion AI Workspace
                        </h4>
                        <p className="text-center text-[8px] text-gray-400 mt-1 max-w-[160px] mx-auto leading-normal">
                          The collaborative project management OS designed for student teams.
                        </p>
                      </div>

                      <div className="text-[8px] text-center text-gray-500 border-t border-white/5 pt-1.5 mt-2">
                        © 2026 DevFusion AI. All rights reserved.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Team Chat & AI Log */}
            <div className="h-1/2 flex flex-col overflow-hidden">
              <div className="h-8 bg-[#060613] px-3 flex items-center justify-between border-b border-white/5 text-[10px] font-bold text-gray-400 uppercase select-none">
                <span className="flex items-center gap-1.5">
                  <Users size={12} className="text-cyan-400" />
                  Team Chat & AI Log
                </span>
              </div>
              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className="text-xs">
                    <div className="flex items-center justify-between mb-0.5">
                      <strong
                        className={`text-[10px] ${
                          msg.user.includes('You') || msg.user === currentUser?.name
                            ? 'text-cyan-400'
                            : msg.user.includes('AI')
                            ? 'text-purple-400'
                            : 'text-yellow-400'
                        }`}
                      >
                        {msg.user}
                      </strong>
                      <span className="text-[8px] text-gray-500 font-mono">{msg.time}</span>
                    </div>
                    <p className="text-gray-300 text-[11px] bg-white/5 p-2 rounded-lg border border-white/5 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleChatSend();
                }}
                className="p-2 border-t border-white/10 bg-[#060613] flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a team message..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 placeholder-gray-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 transition"
                >
                  <Send size={12} />
                </button>
              </form>
            </div>
          </section>
        </div>
      ) : (
        /* KANBAN/LIST/CALENDAR MULTI-VIEW BOARD */
        <div className="flex-1 p-8 overflow-y-auto bg-[#070717]/80">
          <div className="max-w-7xl mx-auto">
            
            {/* Sub-navigation Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  📋 {kanbanSubView === 'kanban' ? 'Scrum Kanban Board' : kanbanSubView === 'list' ? 'Sprint Task Grid' : 'Milestone Calendar'}
                </h3>
                <p className="text-sm text-gray-400 mt-1">Manage project task states, check dates, and collaborate in real-time.</p>
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                {/* View Toggles */}
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 text-xs font-semibold">
                  <button
                    onClick={() => setKanbanSubView('kanban')}
                    className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                      kanbanSubView === 'kanban' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <LayoutGrid size={14} /> Kanban
                  </button>
                  <button
                    onClick={() => setKanbanSubView('list')}
                    className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                      kanbanSubView === 'list' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <List size={14} /> List View
                  </button>
                  <button
                    onClick={() => setKanbanSubView('calendar')}
                    className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                      kanbanSubView === 'calendar' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Calendar size={14} /> Calendar
                  </button>
                </div>

                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold text-xs hover:opacity-90 transition flex items-center gap-1.5"
                >
                  <Plus size={14} /> Create Task Card
                </button>
              </div>
            </div>

            {/* RENDER KANBAN VIEW */}
            {kanbanSubView === 'kanban' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {(['todo', 'in-progress', 'review', 'done'] as Task['status'][]).map((col) => {
                  const columnTasks = projectTasks.filter((t) => t.status === col);
                  return (
                    <div
                      key={col}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, col)}
                      className="glass rounded-xl p-4 border border-white/5 bg-[#09091b]/50 flex flex-col min-h-[500px]"
                    >
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                        <h4 className="font-bold text-xs uppercase text-gray-400 tracking-wider flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              col === 'done'
                                ? 'bg-green-500'
                                : col === 'review'
                                ? 'bg-yellow-500'
                                : col === 'in-progress'
                                ? 'bg-cyan-500'
                                : 'bg-gray-500'
                            }`}
                          ></span>
                          {col === 'in-progress' ? 'In Progress' : col === 'review' ? 'In Review' : col === 'done' ? 'Done' : 'To Do'}
                        </h4>
                        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full font-bold text-cyan-300">
                          {columnTasks.length}
                        </span>
                      </div>

                      <div className="flex-1 space-y-3">
                        {columnTasks.map((task) => (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, task.id)}
                            onClick={() => setSelectedTask(task)}
                            className="glass rounded-lg p-3.5 border border-white/5 hover:border-purple-500/30 hover:bg-white/5 transition flex flex-col justify-between cursor-pointer active:scale-95"
                          >
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span
                                  className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-mono font-bold ${
                                    task.priority === 'P0'
                                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                      : task.priority === 'P1'
                                      ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                      : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                                  }`}
                                >
                                  {task.priority} Priority
                                </span>
                                <span className="text-[9px] text-gray-400 flex items-center gap-1 font-semibold">
                                  <User size={10} className="text-purple-400" /> {task.assignee}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-white leading-snug mb-2">{task.title}</h5>
                              <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed mb-3">
                                {task.description}
                              </p>
                            </div>

                            <div className="border-t border-white/5 pt-3 flex justify-between items-center text-[10px] text-gray-400">
                              <span className="text-[9px] flex items-center gap-1 text-purple-400 font-mono">
                                <Clock size={10} /> {task.dueDate}
                              </span>
                              <div className="flex items-center gap-2">
                                {task.comments.length > 0 && (
                                  <span className="flex items-center gap-0.5 text-gray-500">
                                    <MessageSquare size={10} /> {task.comments.length}
                                  </span>
                                )}
                                {task.attachments.length > 0 && (
                                  <span className="flex items-center gap-0.5 text-gray-500">
                                    <Paperclip size={10} /> {task.attachments.length}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        {columnTasks.length === 0 && (
                          <div className="text-center text-[10px] text-gray-600 border border-dashed border-white/5 rounded-lg py-8">
                            Drag & drop task cards here
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* RENDER LIST VIEW */}
            {kanbanSubView === 'list' && (
              <div className="glass rounded-xl border border-white/10 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10 text-gray-400 font-semibold uppercase tracking-wider">
                      <th className="p-4">Task Name</th>
                      <th className="p-4">Assignee</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">Due Date</th>
                      <th className="p-4 text-center">Comments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {projectTasks.map((task) => (
                      <tr
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="hover:bg-white/5 cursor-pointer transition"
                      >
                        <td className="p-4 font-bold text-white">{task.title}</td>
                        <td className="p-4 flex items-center gap-1.5 text-gray-300">
                          <User size={12} className="text-purple-400" /> {task.assignee}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            task.status === 'done'
                              ? 'bg-green-500/20 text-green-400'
                              : task.status === 'review'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : task.status === 'in-progress'
                              ? 'bg-cyan-500/20 text-cyan-400'
                              : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            {task.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            task.priority === 'P0' ? 'bg-red-500/10 text-red-400' : task.priority === 'P1' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-cyan-500/10 text-cyan-400'
                          }`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-gray-400">{task.dueDate}</td>
                        <td className="p-4 text-center text-gray-400 font-semibold">{task.comments.length}</td>
                      </tr>
                    ))}
                    {projectTasks.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-500">
                          No tasks allocated inside this project grid.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* RENDER CALENDAR VIEW (Fixed to May 2026) */}
            {kanbanSubView === 'calendar' && (
              <div className="glass rounded-xl border border-white/10 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-md font-bold text-white">May 2026</h4>
                  <span className="text-xs text-gray-400 font-mono">Student Sprint Calendar</span>
                </div>
                
                {/* Weekday headers */}
                <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs text-gray-400 font-semibold">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2">
                  {/* Empty cells for starting offset (May 1 2026 is a Friday, so offset is 5) */}
                  {[...Array(5)].map((_, idx) => (
                    <div key={`offset-${idx}`} className="bg-transparent h-24 border border-white/5 rounded-lg opacity-25"></div>
                  ))}

                  {/* May days */}
                  {[...Array(31)].map((_, idx) => {
                    const day = idx + 1;
                    const dateStr = `2026-05-${day < 10 ? '0' + day : day}`;
                    const dayTasks = projectTasks.filter(t => t.dueDate === dateStr);

                    return (
                      <div key={day} className="bg-white/5 h-24 border border-white/10 rounded-lg p-2 flex flex-col justify-between overflow-hidden hover:bg-white/10 transition">
                        <div className="text-xs font-bold text-gray-400">{day}</div>
                        <div className="flex-1 overflow-y-auto space-y-1 mt-1">
                          {dayTasks.map(task => (
                            <div
                              key={task.id}
                              onClick={() => setSelectedTask(task)}
                              className="text-[9px] truncate bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/30 px-1 py-0.5 rounded cursor-pointer text-white"
                              title={task.title}
                            >
                              {task.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* TASK DETAIL MODAL */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-2xl p-6 relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedTask(null)}
              className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition"
            >
              <X size={18} />
            </button>

            {/* Header details */}
            <div className="mb-4">
              <span className={`text-[9px] uppercase px-2 py-0.5 rounded font-mono font-bold ${
                selectedTask.priority === 'P0' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-cyan-500/20 text-cyan-400'
              }`}>
                {selectedTask.priority} Priority
              </span>
              <h3 className="text-2xl font-bold text-white mt-2">{selectedTask.title}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/5">
              {/* Left pane: description and comments */}
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Description</h4>
                  <p className="text-sm text-gray-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                    {selectedTask.description || 'No detailed description set for this task card.'}
                  </p>
                </div>

                {/* Attachments Section */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Attachments</h4>
                  <div className="space-y-2">
                    {selectedTask.attachments?.map((url, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
                        <span className="text-xs text-gray-400 truncate">{url}</span>
                        <a href={url} target="_blank" className="p-1 text-cyan-400 hover:text-cyan-300 transition text-[10px]">
                          View
                        </a>
                      </div>
                    ))}
                    {(!selectedTask.attachments || selectedTask.attachments.length === 0) && (
                      <p className="text-xs text-gray-500 italic">No files attached</p>
                    )}
                    
                    <div className="flex gap-2 mt-2">
                      <input
                        type="text"
                        placeholder="Paste file URL (e.g. image link)"
                        value={newAttachmentUrl}
                        onChange={(e) => setNewAttachmentUrl(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:outline-none"
                      />
                      <button
                        onClick={handleAddAttachment}
                        className="px-3 py-1 bg-purple-600 rounded-lg text-xs font-semibold hover:bg-purple-500 transition"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>
                </div>

                {/* Comments block */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-cyan-400" />
                    Task Discussion & Mentions
                  </h4>
                  
                  <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-2">
                    {selectedTask.comments?.map((comment) => (
                      <div key={comment.id} className="text-xs bg-white/5 p-3 rounded-lg border border-white/5">
                        <div className="flex justify-between items-center mb-1">
                          <strong className="text-cyan-400">{comment.user}</strong>
                          <span className="text-[9px] text-gray-500 font-mono">
                            {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-gray-300 leading-normal">{comment.content}</p>
                      </div>
                    ))}
                    {(!selectedTask.comments || selectedTask.comments.length === 0) && (
                      <p className="text-xs text-gray-500 italic">No comments yet. @mention teammates in discussions.</p>
                    )}
                  </div>

                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newCommentContent}
                      onChange={(e) => setNewCommentContent(e.target.value)}
                      placeholder="Write comment (e.g. @Priya I pushed changes)..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      disabled={!newCommentContent.trim()}
                      className="p-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition disabled:opacity-50"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              </div>

              {/* Right pane: metadata modifiers */}
              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/5 h-fit">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Status</label>
                  <select
                    value={selectedTask.status}
                    onChange={(e) => updateTask(selectedTask.id, { status: e.target.value as Task['status'] })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none focus:border-purple-500"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Assignee</label>
                  <select
                    value={selectedTask.assignee}
                    onChange={(e) => updateTask(selectedTask.id, { assignee: e.target.value })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none focus:border-purple-500"
                  >
                    <option value="Sanjay">Sanjay</option>
                    <option value="Priya">Priya</option>
                    <option value="Amit">Amit</option>
                    <option value="Rohan">Rohan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Priority</label>
                  <select
                    value={selectedTask.priority}
                    onChange={(e) => updateTask(selectedTask.id, { priority: e.target.value as Task['priority'] })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="P0">P0 (Critical)</option>
                    <option value="P1">P1 (Major)</option>
                    <option value="P2">P2 (Minor)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Due Date</label>
                  <input
                    type="date"
                    value={selectedTask.dueDate}
                    onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Labels</label>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {selectedTask.labels?.map((label, lIdx) => (
                      <span
                        key={lIdx}
                        className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold"
                      >
                        {label}
                        <button onClick={() => handleRemoveLabel(label)} className="hover:text-red-400">
                          <X size={8} />
                        </button>
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="New label"
                      value={newLabelText}
                      onChange={(e) => setNewLabelText(e.target.value)}
                      className="flex-1 bg-[#12122b] border border-white/10 rounded px-2 py-1 text-[10px] text-white focus:outline-none"
                    />
                    <button
                      onClick={handleAddLabel}
                      className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold hover:bg-white/10 transition"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-4">Create New Task Card</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement API Gateway route"
                  value={createTaskForm.title}
                  onChange={(e) => setCreateTaskForm({ ...createTaskForm, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Description</label>
                <textarea
                  placeholder="Task scope details..."
                  value={createTaskForm.description}
                  onChange={(e) => setCreateTaskForm({ ...createTaskForm, description: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Status</label>
                  <select
                    value={createTaskForm.status}
                    onChange={(e) => setCreateTaskForm({ ...createTaskForm, status: e.target.value as Task['status'] })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Priority</label>
                  <select
                    value={createTaskForm.priority}
                    onChange={(e) => setCreateTaskForm({ ...createTaskForm, priority: e.target.value as Task['priority'] })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="P0">P0 (Critical)</option>
                    <option value="P1">P1 (Major)</option>
                    <option value="P2">P2 (Minor)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Assignee</label>
                  <select
                    value={createTaskForm.assignee}
                    onChange={(e) => setCreateTaskForm({ ...createTaskForm, assignee: e.target.value })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="Sanjay">Sanjay</option>
                    <option value="Priya">Priya</option>
                    <option value="Amit">Amit</option>
                    <option value="Rohan">Rohan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Due Date</label>
                  <input
                    type="date"
                    value={createTaskForm.dueDate}
                    onChange={(e) => setCreateTaskForm({ ...createTaskForm, dueDate: e.target.value })}
                    className="w-full bg-[#12122b] border border-white/10 text-white rounded-lg p-2 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase">Labels (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. backend, bug, hotfix"
                  value={createTaskForm.labelsString}
                  onChange={(e) => setCreateTaskForm({ ...createTaskForm, labelsString: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateTaskModal(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-xs text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg text-xs font-semibold hover:opacity-95 transition"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
