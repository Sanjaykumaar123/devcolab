'use client';

import { useState } from 'react';
import { ArrowLeft, Search, Plus, Copy, Check, Sparkles, Code, Terminal, HelpCircle, X, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useStore, Snippet } from '@/lib/store';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export default function SnippetHub() {
  const { snippets, createSnippet, currentProject } = useStore();
  
  const [selectedId, setSelectedId] = useState(snippets[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  // New snippet modal state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSnippet, setNewSnippet] = useState({
    title: '',
    description: '',
    code: '',
    language: 'typescript',
    tags: '',
  });

  // Toast feedback state
  const [toasts, setToasts] = useState<Toast[]>([]);

  const selectedSnippet = snippets.find((s) => s.id === selectedId) || snippets[0];

  const addToast = (message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleCopy = () => {
    if (selectedSnippet) {
      navigator.clipboard.writeText(selectedSnippet.code);
      setCopied(true);
      addToast('Snippet copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const askGeminiToExplain = async () => {
    if (!selectedSnippet) return;
    setAiLoading(true);
    setAiAnalysis(null);
    addToast('Requesting Gemini code analysis...', 'info');

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'code-reviewer',
          input: `Please review and provide detailed usage guide and code analysis for the following snippet:\nTitle: ${selectedSnippet.title}\nLanguage: ${selectedSnippet.language}\nCode:\n${selectedSnippet.code}`,
        }),
      });

      const data = await response.json();
      setAiAnalysis(data.result || data.content);
      addToast('AI Code review loaded successfully!', 'success');
    } catch (e) {
      console.error(e);
      addToast('Gemini analysis failed.', 'warning');
      setAiAnalysis('Gemini analysis failed. Please verify API configurations.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSnippet.title || !newSnippet.code) return;

    createSnippet({
      projectId: currentProject?.id || '1',
      title: newSnippet.title,
      description: newSnippet.description,
      code: newSnippet.code,
      language: newSnippet.language,
      tags: newSnippet.tags.split(',').map((t) => t.trim()).filter(Boolean),
    });

    // Reset selected snippet to the latest created
    setTimeout(() => {
      const latest = useStore.getState().snippets;
      if (latest.length > 0) {
        setSelectedId(latest[latest.length - 1].id);
      }
    }, 100);

    setShowAddForm(false);
    setNewSnippet({ title: '', description: '', code: '', language: 'typescript', tags: '' });
    addToast(`Snippet "${newSnippet.title}" saved!`, 'success');
  };

  const filteredSnippets = snippets.filter(
    (s) =>
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // High-fidelity local code syntax highlighter
  const highlightCode = (codeText: string, lang: string) => {
    if (!codeText) return null;
    const lines = codeText.split('\n');

    return lines.map((line, idx) => {
      // Basic Javascript/Typescript syntax highlight matching
      const words = line.split(/(\s+|\(|\)|\{|\}|\[|\]|;|,|\.|=>)/g);
      
      const parsedLine = words.map((word, wordIdx) => {
        const trimmed = word.trim();
        // JS/TS Keywords
        if (/^(const|let|var|function|return|import|from|export|default|class|extends|if|else|async|await|try|catch|new|throw|Error|type|interface|any|string|number|boolean)$/.test(trimmed)) {
          return <span key={wordIdx} className="text-purple-400 font-bold">{word}</span>;
        }
        // Numbers
        if (/^\d+$/.test(trimmed)) {
          return <span key={wordIdx} className="text-amber-300">{word}</span>;
        }
        // Strings
        if (/^['"`].*?['"`]$/.test(trimmed) || (trimmed.startsWith('\'') || trimmed.startsWith('"') || trimmed.startsWith('`'))) {
          return <span key={wordIdx} className="text-green-400">{word}</span>;
        }
        // Comments
        if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
          return <span key={wordIdx} className="text-gray-500 italic">{word}</span>;
        }
        // Class calls / React Hooks
        if (/^(use[A-Z]\w+|console|Promise|setTimeout|clearTimeout)$/.test(trimmed)) {
          return <span key={wordIdx} className="text-cyan-400 font-medium">{word}</span>;
        }
        return word;
      });

      return (
        <div key={idx} className="table-row">
          <span className="table-cell text-right pr-4 text-gray-600 select-none text-[10px] w-6">{idx + 1}</span>
          <span className="table-cell text-left whitespace-pre leading-relaxed">{parsedLine}</span>
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] p-8 text-white relative">
      
      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2 pointer-events-auto transition-all duration-300 animate-fadeIn ${
              toast.type === 'success'
                ? 'bg-green-950/80 border-green-500/30 text-green-300'
                : toast.type === 'warning'
                ? 'bg-yellow-950/80 border-yellow-500/30 text-yellow-300'
                : 'bg-purple-950/80 border-purple-500/30 text-purple-300'
            }`}
          >
            <span className="text-sm font-bold">
              {toast.type === 'success' ? '✓' : toast.type === 'warning' ? '⚠️' : 'ℹ'}
            </span>
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="p-2 hover:bg-white/10 rounded-lg transition text-gray-300 hover:text-white">
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                📝 AI Snippet Library
              </h1>
              <p className="text-gray-400 text-sm mt-1">Store, analyze, and deploy team-wide utility scripts</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-5 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2 shadow-lg shadow-purple-900/30 text-sm"
          >
            <Plus size={18} />
            Add Snippet
          </button>
        </div>

        {/* Content Layout */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: Search & Snippet Listing */}
          <div className="lg:col-span-1 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search snippets by tag or keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition text-xs"
              />
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredSnippets.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedId(s.id);
                    setAiAnalysis(null);
                  }}
                  className={`w-full p-4 rounded-xl border text-left transition relative overflow-hidden ${
                    selectedId === s.id
                      ? 'glass border-purple-500/40 bg-purple-500/5'
                      : 'glass border-white/5 hover:border-white/10'
                  }`}
                >
                  {selectedId === s.id && (
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-purple-500 to-cyan-500"></div>
                  )}
                  <h3 className="font-bold text-sm text-white mb-1.5">{s.title}</h3>
                  <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{s.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-white/5 rounded border border-white/10 text-cyan-300">
                      {s.language}
                    </span>
                    {s.tags.map((t, idx) => (
                      <span key={idx} className="text-[9px] text-gray-500 bg-white/5 rounded px-1.5 py-0.5">
                        #{t}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
              {filteredSnippets.length === 0 && (
                <p className="text-xs text-gray-500 italic text-center py-8">No matching code snippets found</p>
              )}
            </div>
          </div>

          {/* MIDDLE & RIGHT COLUMN: Main Editor Preview / AI Analysis */}
          <div className="lg:col-span-2 space-y-6">
            {selectedSnippet ? (
              <div className="space-y-6 animate-fadeIn">
                {/* Visualizer Frame */}
                <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                  <div className="px-6 py-4 bg-[#0a0a20]/80 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-mono bg-purple-600/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded font-bold">
                        {selectedSnippet.language}
                      </span>
                      <h2 className="text-xl font-bold text-white leading-tight mt-1.5">{selectedSnippet.title}</h2>
                      <p className="text-xs text-gray-400 mt-1 leading-normal">{selectedSnippet.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={askGeminiToExplain}
                        disabled={aiLoading}
                        className="px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow transition disabled:opacity-50"
                      >
                        <Sparkles size={14} className={aiLoading ? 'animate-spin' : ''} />
                        Explain with AI
                      </button>
                      <button
                        onClick={handleCopy}
                        className="p-2 border border-white/10 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition flex items-center gap-1 text-xs"
                      >
                        {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* High-fidelity code editor viewer */}
                  <div className="p-6 bg-[#04040c] text-gray-300 font-mono text-xs overflow-x-auto border-b border-white/5 max-h-[420px] relative">
                    <div className="table w-full">
                      {highlightCode(selectedSnippet.code, selectedSnippet.language)}
                    </div>
                  </div>
                </div>

                {/* AI Explanation Pane */}
                {(aiLoading || aiAnalysis) && (
                  <div className="glass rounded-2xl border border-purple-500/20 p-6 bg-[#0a0a24]/40 animate-fadeIn">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-1.5 border-b border-white/10 pb-2">
                      <Sparkles size={16} className="text-purple-400 animate-pulse" />
                      Gemini AI Analysis Report
                    </h3>

                    {aiLoading ? (
                      <div className="py-6 flex flex-col items-center justify-center gap-3">
                        <Terminal className="animate-pulse text-purple-400" size={32} />
                        <span className="text-xs text-gray-400 font-mono">Gemini is breaking down syntax complexity...</span>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-300 font-mono whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
                        {aiAnalysis}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass rounded-2xl border border-white/10 p-12 text-center">
                <HelpCircle size={48} className="mx-auto mb-4 text-purple-400 opacity-60" />
                <h3 className="text-lg font-bold text-white mb-2">Select a utility snippet</h3>
                <p className="text-gray-400 text-sm">Choose from the team repository on the left to start code review</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CREATE SNIPPET FLOATING OVERLAY MODAL */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-xl p-6 relative shadow-2xl animate-scaleUp">
            <button
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <Code className="text-purple-400" /> Save New Utility Snippet
            </h3>
            
            <form onSubmit={handleAddSnippet} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Snippet Title</label>
                  <input
                    type="text"
                    required
                    value={newSnippet.title}
                    onChange={(e) => setNewSnippet({ ...newSnippet, title: e.target.value })}
                    placeholder="e.g. useDebounceHook"
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Language</label>
                  <select
                    value={newSnippet.language}
                    onChange={(e) => setNewSnippet({ ...newSnippet, language: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs cursor-pointer"
                  >
                    <option value="typescript" className="bg-[#12122b]">TypeScript</option>
                    <option value="javascript" className="bg-[#12122b]">JavaScript</option>
                    <option value="python" className="bg-[#12122b]">Python</option>
                    <option value="rust" className="bg-[#12122b]">Rust</option>
                    <option value="css" className="bg-[#12122b]">CSS / HTML</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Short Description</label>
                <input
                  type="text"
                  value={newSnippet.description}
                  onChange={(e) => setNewSnippet({ ...newSnippet, description: e.target.value })}
                  placeholder="What does this code do and why use it?"
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Code Content</label>
                <textarea
                  required
                  rows={8}
                  value={newSnippet.code}
                  onChange={(e) => setNewSnippet({ ...newSnippet, code: e.target.value })}
                  placeholder="Paste your source code snippet here..."
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 font-mono text-xs text-white focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newSnippet.tags}
                  onChange={(e) => setNewSnippet({ ...newSnippet, tags: e.target.value })}
                  placeholder="e.g. react, hooks, performance"
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-xs text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold text-xs hover:opacity-90 transition"
                >
                  Save Snippet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
