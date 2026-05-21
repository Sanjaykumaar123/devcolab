'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Search, Plus, Sparkles, BookOpen, Save, FileText, Check, Settings, History, Undo, HelpCircle, Eye, EyeOff, Layout, X } from 'lucide-react';
import Link from 'next/link';
import { useStore, WikiPage, WikiVersion } from '@/lib/store';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export default function WikiHub() {
  const { wikiPages, createWikiPage, updateWikiPage, rollbackWikiPage, currentProject } = useStore();
  
  const [selectedId, setSelectedId] = useState(wikiPages[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editorVal, setEditorVal] = useState('');
  const [editModeLayout, setEditModeLayout] = useState<'split' | 'write'>('split');

  // AI draft states
  const [promptInput, setPromptInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showHistoryPane, setShowHistoryPane] = useState(false);

  // Custom UI Modals & Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('General');
  const [rollbackConfirmVersion, setRollbackConfirmVersion] = useState<number | null>(null);

  const selectedDoc = wikiPages.find((d) => d.id === selectedId) || wikiPages[0];

  useEffect(() => {
    if (selectedDoc) {
      setEditorVal(selectedDoc.content);
    }
  }, [selectedId, selectedDoc]);

  // Toast helper
  const addToast = (message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleSave = () => {
    if (!selectedDoc) return;
    updateWikiPage(selectedDoc.id, editorVal);
    setIsEditing(false);
    addToast('Document saved successfully!', 'success');
  };

  const handleCreateDocumentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    const projectId = currentProject?.id || '1';
    createWikiPage(
      newDocTitle.trim(),
      `# ${newDocTitle.trim()}\n\nStart writing documentation here...\n\nUse double square brackets like [[Page Title]] to cross-link other articles.`,
      projectId
    );

    setTimeout(() => {
      const pages = useStore.getState().wikiPages;
      if (pages.length > 0) {
        setSelectedId(pages[pages.length - 1].id);
      }
    }, 100);

    setNewDocTitle('');
    setShowCreateModal(false);
    setIsEditing(true);
    addToast(`"${newDocTitle}" document created!`, 'success');
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    setAiLoading(true);
    addToast('Gemini is generating document draft...', 'info');
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'architecture',
          input: `Write a comprehensive, professional engineering wiki article about the topic: ${promptInput}. Write in beautiful markdown format, complete with sections, code blocks, checklists, and guidelines.`,
        }),
      });

      const data = await response.json();
      const generatedContent = data.result || data.content;

      const projectId = currentProject?.id || '1';
      createWikiPage(promptInput, generatedContent, projectId);
      
      setTimeout(() => {
        const pages = useStore.getState().wikiPages;
        if (pages.length > 0) {
          setSelectedId(pages[pages.length - 1].id);
        }
      }, 100);

      setIsEditing(false);
      setPromptInput('');
      addToast('AI Wiki document drafted successfully!', 'success');
    } catch (e) {
      console.error(e);
      addToast('AI drafting failed.', 'warning');
    } finally {
      setAiLoading(false);
    }
  };

  const executeRollback = () => {
    if (!selectedDoc || rollbackConfirmVersion === null) return;
    rollbackWikiPage(selectedDoc.id, rollbackConfirmVersion);
    const restored = useStore.getState().wikiPages.find(p => p.id === selectedDoc.id);
    if (restored) {
      setEditorVal(restored.content);
    }
    addToast(`Restored Version v${rollbackConfirmVersion} successfully!`, 'success');
    setRollbackConfirmVersion(null);
  };

  const filteredDocs = wikiPages.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Notion-like parser for double brackets: [[Page Title]] & standard Markdown syntax
  const parseMarkdown = (text: string) => {
    if (!text) return null;

    // Break lines
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      // 1. Double bracket cross-linking parser helper
      const parseLinksInLine = (chunk: string) => {
        const parts = chunk.split(/(\[\[.*?\]\])/g);
        return parts.map((part, partIdx) => {
          if (part.startsWith('[[') && part.endsWith(']]')) {
            const pageTitle = part.slice(2, -2).trim();
            const targetPage = wikiPages.find(p => p.title.toLowerCase() === pageTitle.toLowerCase());
            if (targetPage) {
              return (
                <button
                  key={`${lineIdx}-${partIdx}`}
                  onClick={() => setSelectedId(targetPage.id)}
                  className="text-cyan-400 hover:text-cyan-300 font-bold underline transition inline-block align-baseline"
                >
                  🔗 {pageTitle}
                </button>
              );
            }
            return (
              <span key={`${lineIdx}-${partIdx}`} className="text-gray-500 line-through font-semibold inline-block align-baseline" title="Page not found">
                ❓ {pageTitle}
              </span>
            );
          }
          
          // Bold formatting parser
          const boldParts = part.split(/(\*\*.*?\*\*)/g);
          return boldParts.map((bPart, bIdx) => {
            if (bPart.startsWith('**') && bPart.endsWith('**')) {
              return <strong key={`${lineIdx}-${partIdx}-${bIdx}`} className="text-white font-bold">{bPart.slice(2, -2)}</strong>;
            }
            return bPart;
          });
        });
      };

      // Header H1
      if (line.startsWith('# ')) {
        return (
          <h1 key={lineIdx} className="text-2xl font-bold border-b border-white/10 pb-2 mb-4 mt-6 text-white first:mt-0">
            {parseLinksInLine(line.substring(2))}
          </h1>
        );
      }
      // Header H2
      if (line.startsWith('## ')) {
        return (
          <h2 key={lineIdx} className="text-xl font-bold text-purple-400 mb-3 mt-5">
            {parseLinksInLine(line.substring(3))}
          </h2>
        );
      }
      // Header H3
      if (line.startsWith('### ')) {
        return (
          <h3 key={lineIdx} className="text-md font-bold text-cyan-400 mb-2 mt-4">
            {parseLinksInLine(line.substring(4))}
          </h3>
        );
      }
      // Bullet lists
      if (line.startsWith('* ') || line.startsWith('- ')) {
        return (
          <li key={lineIdx} className="list-disc pl-2 ml-4 text-gray-300 text-xs mb-1">
            {parseLinksInLine(line.substring(2))}
          </li>
        );
      }
      // Code blocks simple parsing
      if (line.startsWith('```')) {
        return <div key={lineIdx} className="border-t border-white/5 my-1"></div>;
      }
      
      // Empty spaces
      if (!line.trim()) {
        return <div key={lineIdx} className="h-2"></div>;
      }

      // Default text lines
      return (
        <p key={lineIdx} className="text-gray-300 text-xs leading-relaxed mb-1.5 font-sans">
          {parseLinksInLine(line)}
        </p>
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
                📚 AI Wiki Documentation
              </h1>
              <p className="text-gray-400 text-sm mt-1">Generate and collaborate on project playbooks, release logs, and guides</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2 shadow-lg shadow-purple-900/30 text-sm"
          >
            <Plus size={18} />
            New Document
          </button>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* COLUMN 1: Sidebar list */}
          <div className="lg:col-span-1 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search wiki articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition text-xs"
              />
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {filteredDocs.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setSelectedId(doc.id);
                    setIsEditing(false);
                    setShowHistoryPane(false);
                  }}
                  className={`w-full p-3 rounded-xl border text-left transition relative overflow-hidden flex items-start gap-3 ${
                    selectedId === doc.id
                      ? 'glass border-purple-500/40 bg-purple-500/5'
                      : 'glass border-white/5 hover:border-white/10'
                  }`}
                >
                  <BookOpen size={16} className="text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-bold text-xs text-white line-clamp-1 mb-0.5">{doc.title}</h3>
                    <span className="text-[9px] text-gray-500 block">v{doc.history?.length || 1} • {doc.updatedBy}</span>
                  </div>
                </button>
              ))}
              {filteredDocs.length === 0 && (
                <p className="text-xs text-gray-500 italic text-center py-8">No wiki docs found</p>
              )}
            </div>

            {/* Notion Link helper */}
            <div className="glass rounded-xl p-4 border border-white/5 bg-white/5">
              <h4 className="text-xs font-bold text-gray-300 mb-2">💡 Wiki Linking Tips</h4>
              <p className="text-[10px] text-gray-400 leading-relaxed mb-3">
                Easily link wiki documents together. Enclose page names in double square brackets to build dynamic links.
              </p>
              <div className="space-y-1.5">
                <span className="text-[9px] text-purple-400 font-mono block">e.g. [[Project Architecture & Setup]]</span>
                <span className="text-[9px] text-purple-400 font-mono block">e.g. [[Git Branching & PR Guidelines]]</span>
              </div>
            </div>
          </div>

          {/* COLUMN 2 & 3: Selected Doc Viewer / editor */}
          <div className="lg:col-span-2 space-y-4">
            {selectedDoc ? (
              <div className="glass rounded-2xl border border-white/10 p-6 flex flex-col justify-between min-h-[500px]">
                <div>
                  <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-6">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold bg-white/5 px-2 py-0.5 border border-white/10 text-cyan-300 rounded">
                        Wiki Article
                      </span>
                      <h2 className="text-xl font-bold text-white mt-1.5 leading-tight">{selectedDoc.title}</h2>
                    </div>

                    <div className="flex gap-2 items-center">
                      {isEditing && (
                        <div className="flex bg-white/5 rounded-lg border border-white/10 p-0.5 mr-2">
                          <button
                            onClick={() => setEditModeLayout('split')}
                            className={`px-2.5 py-1 rounded text-[10px] font-semibold flex items-center gap-1 transition ${
                              editModeLayout === 'split' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <Layout size={12} /> Split View
                          </button>
                          <button
                            onClick={() => setEditModeLayout('write')}
                            className={`px-2.5 py-1 rounded text-[10px] font-semibold flex items-center gap-1 transition ${
                              editModeLayout === 'write' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <FileText size={12} /> Full Write
                          </button>
                        </div>
                      )}

                      <button
                        onClick={() => setShowHistoryPane(!showHistoryPane)}
                        className={`p-2 rounded-lg border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition ${
                          showHistoryPane ? 'bg-purple-600/20 border-purple-500/30 text-purple-300' : ''
                        }`}
                        title="View Edit History"
                      >
                        <History size={16} />
                      </button>

                      {isEditing ? (
                        <button
                          onClick={handleSave}
                          className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Save size={14} />
                          Save Content
                        </button>
                      ) : (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-gray-300 font-semibold flex items-center gap-1.5 transition"
                        >
                          <FileText size={14} />
                          Edit Guide
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-4">
                      {editModeLayout === 'split' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Markdown Input column */}
                          <div className="space-y-2">
                            <span className="text-[10px] text-gray-400 font-mono block">Write Markdown syntax:</span>
                            <textarea
                              value={editorVal}
                              onChange={(e) => setEditorVal(e.target.value)}
                              rows={18}
                              className="w-full bg-[#04040c] text-green-400 p-4 border border-white/10 rounded-xl font-mono text-xs leading-relaxed focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          {/* Live Render Column */}
                          <div className="space-y-2">
                            <span className="text-[10px] text-purple-400 font-mono block">Live Styled Preview:</span>
                            <div className="w-full bg-[#070718] p-4 border border-white/10 rounded-xl font-mono text-xs leading-relaxed h-[362px] overflow-y-auto border-dashed">
                              {parseMarkdown(editorVal)}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <span className="text-[10px] text-gray-400 font-mono block">Edit Content:</span>
                          <textarea
                            value={editorVal}
                            onChange={(e) => setEditorVal(e.target.value)}
                            rows={18}
                            className="w-full bg-[#04040c] text-green-400 p-4 border border-white/10 rounded-xl font-mono text-xs leading-relaxed focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-mono p-5 bg-white/5 border border-white/5 rounded-xl">
                      {parseMarkdown(selectedDoc.content)}
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-4 mt-6 text-[10px] text-gray-500 flex justify-between">
                  <span>Last updated: {new Date(selectedDoc.updatedAt).toLocaleString()}</span>
                  <span>Author: {selectedDoc.updatedBy}</span>
                </div>
              </div>
            ) : (
              <div className="glass rounded-2xl border border-white/10 p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
                <HelpCircle size={48} className="mx-auto mb-4 text-purple-400 opacity-60" />
                <h3 className="text-lg font-bold text-white mb-2">No documents found</h3>
                <p className="text-gray-400 text-sm">Select or create a document to continue</p>
              </div>
            )}
          </div>

          {/* COLUMN 4: Version History pane OR Gemini Doc Writer */}
          <div className="lg:col-span-1">
            {showHistoryPane && selectedDoc ? (
              <div className="glass rounded-2xl border border-purple-500/30 p-5 bg-[#0a0a24]/30 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <History size={16} className="text-purple-400" />
                    <h3 className="text-sm font-bold text-white">Version History</h3>
                  </div>
                  <button onClick={() => setShowHistoryPane(false)} className="text-xs text-gray-400 hover:text-white">Close</button>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {selectedDoc.history?.slice().reverse().map((version: WikiVersion, idx: number) => (
                    <div key={idx} className="bg-white/5 p-3 rounded-lg border border-white/5 space-y-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-cyan-400">Version v{version.version}</span>
                        <span className="text-gray-500 font-mono">
                          {new Date(version.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[9px] text-gray-400 truncate font-mono">
                        {version.content.substring(0, 40)}...
                      </p>
                      <div className="flex justify-between items-center text-[9px] pt-1">
                        <span className="text-gray-500">By: {version.updatedBy}</span>
                        <button
                          onClick={() => setRollbackConfirmVersion(version.version)}
                          className="px-2 py-0.5 bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white rounded border border-purple-500/30 transition flex items-center gap-0.5"
                        >
                          <Undo size={10} /> Restore
                        </button>
                      </div>
                    </div>
                  ))}
                  {(!selectedDoc.history || selectedDoc.history.length === 0) && (
                    <p className="text-xs text-gray-500 italic">No history logged for this document</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="glass rounded-2xl border border-purple-500/20 p-5 bg-[#0a0a24]/30 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                  <Sparkles size={18} className="text-purple-400 animate-pulse" />
                  <h3 className="text-sm font-bold text-white">Gemini Doc Writer</h3>
                </div>
                <p className="text-[11px] text-gray-400 leading-normal">
                  Enter an engineering topic (e.g. "React Optimization Playbook" or "Release Checklist") to auto-draft a professional wiki template.
                </p>

                <form onSubmit={handleCreateDraft} className="space-y-3">
                  <textarea
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="e.g. Sprint Retrospective Template..."
                    rows={3}
                    className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none font-mono"
                  />

                  <button
                    type="submit"
                    disabled={!promptInput.trim() || aiLoading}
                    className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition disabled:opacity-50 flex items-center justify-center gap-1.5 shadow"
                  >
                    {aiLoading ? (
                      <>
                        <Settings size={12} className="animate-spin" /> Drafting wiki...
                      </>
                    ) : (
                      <>
                        <Sparkles size={12} /> Generate Guide
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CUSTOM CREATE DOCUMENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-300">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl animate-scaleUp">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-4 text-white">Create Wiki Document</h3>
            <form onSubmit={handleCreateDocumentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Production Deployment Guidelines"
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Category</label>
                <select
                  value={newDocCategory}
                  onChange={(e) => setNewDocCategory(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-sm cursor-pointer"
                >
                  <option value="General" className="bg-[#12122b]">General Onboarding</option>
                  <option value="Engineering" className="bg-[#12122b]">Engineering Guides</option>
                  <option value="Operations" className="bg-[#12122b]">Operations & PRs</option>
                </select>
              </div>
              
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg text-sm font-semibold hover:opacity-95 transition text-white"
                >
                  Create Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM ROLLBACK CONFIRMATION MODAL */}
      {rollbackConfirmVersion !== null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl">
            <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2">
              <Undo className="text-purple-400" size={20} /> Restore Version v{rollbackConfirmVersion}
            </h3>
            <p className="text-xs text-gray-400 mb-6 leading-relaxed">
              Are you sure you want to restore Version v{rollbackConfirmVersion} of this wiki page? Any unsaved edits will be replaced.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setRollbackConfirmVersion(null)}
                className="px-4 py-2 border border-white/10 rounded-lg text-xs text-gray-300 hover:bg-white/5 transition"
              >
                Cancel
              </button>
              <button
                onClick={executeRollback}
                className="px-4 py-2 bg-purple-600 rounded-lg text-xs font-semibold hover:bg-purple-500 transition text-white"
              >
                Restore Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
