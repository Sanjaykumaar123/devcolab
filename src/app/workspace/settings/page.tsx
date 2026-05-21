'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Shield, Key, Sliders, Database, Users, HelpCircle, Check, GitBranch, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useStore, UserProfile } from '@/lib/store';

export default function SettingsPage() {
  const { user, updateProfile, plan } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [githubLink, setGithubLink] = useState('');
  
  const [geminiKey, setGeminiKey] = useState('');
  const [savedStatus, setSavedStatus] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setSkillsStr(user.skills?.join(', ') || '');
      setGithubLink(user.githubLink || '');
    }

    const key = localStorage.getItem('NEXT_PUBLIC_GEMINI_API_KEY') || '';
    setGeminiKey(key);
  }, [user]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse skills
    const skills = skillsStr
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    // Save profile details to Zustand Store
    updateProfile({
      name,
      email,
      bio,
      skills,
      githubLink,
    });

    // Save Gemini Key
    if (geminiKey) {
      localStorage.setItem('NEXT_PUBLIC_GEMINI_API_KEY', geminiKey);
    } else {
      localStorage.removeItem('NEXT_PUBLIC_GEMINI_API_KEY');
    }

    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] p-8 text-white">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/workspace" className="p-2 hover:bg-white/10 rounded-lg transition text-gray-300 hover:text-white">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              ⚙️ Profile & Settings
            </h1>
            <p className="text-gray-400 text-sm mt-1">Configure profile details, workspace configurations, and AI settings</p>
          </div>
        </div>

        {savedStatus && (
          <div className="mb-6 text-xs bg-green-500/10 border border-green-500/30 p-3 rounded-2xl text-green-400 flex items-center gap-2 animate-fadeIn font-semibold">
            <Check size={16} /> Configuration profiles updated successfully.
          </div>
        )}

        {/* Content Tabs / Forms */}
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Section 1: User Profile */}
          <div className="glass rounded-2xl border border-white/5 p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 pb-2 border-b border-white/10">
              <Sliders size={16} /> User & Workspace Profile
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">User Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500 text-sm transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500 text-sm transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Short Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500 text-sm transition resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="e.g. React, Next.js, Node.js"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500 text-sm transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 flex items-center gap-1">
                  <GitBranch size={12} /> GitHub Link
                </label>
                <input
                  type="url"
                  value={githubLink}
                  onChange={(e) => setGithubLink(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500 text-sm transition"
                />
              </div>
            </div>
          </div>

          {/* Section 2: AI Configurations */}
          <div className="glass rounded-2xl border border-purple-500/20 p-6 bg-[#0a0a24]/30 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2 pb-2 border-b border-white/10">
              <Key size={16} /> Gemini AI Orchestration Settings
            </h3>
            
            <p className="text-xs text-gray-400 leading-normal">
              By default, all sandbox services use high-fidelity fallback mock responses so the codebase runs smoothly during presentation demos. 
              To configure live API-driven answers, enter your Google AI Studio key below.
            </p>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Gemini Developer API Key</label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 font-mono text-xs focus:ring-1 focus:ring-purple-500 transition"
              />
              <span className="text-[10px] text-gray-500 mt-1.5 block">
                Get a developer key from the <a href="https://aistudio.google.com/app/apikeys" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline hover:text-cyan-300">Google AI Studio Portal</a>.
              </span>
            </div>
          </div>

          {/* Section 3: Integrations & Database */}
          <div className="glass rounded-2xl border border-white/5 p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 pb-2 border-b border-white/10">
              <Database size={16} /> Services & Database Bindings
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold">Zustand Global State Engine</h4>
                  <span className="text-[10px] text-gray-500">Managing project contexts locally</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded">
                  Connected
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold">Socket.io WebSocket Server (Port 3001)</h4>
                  <span className="text-[10px] text-gray-500">Real-time team synchronization tunnel</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded">
                  Connected
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold">Workspace Plan Subscription</h4>
                  <span className="text-[10px] text-gray-500">Currently subscribed tier</span>
                </div>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                  plan === 'pro'
                    ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
                    : 'text-gray-400 bg-white/5 border-white/10'
                }`}>
                  {plan.toUpperCase()} TIER
                </span>
              </div>
            </div>
          </div>

          {/* Form Submit Footer */}
          <div className="flex justify-end gap-2 pt-4">
            <Link
              href="/workspace"
              className="px-5 py-3 rounded-lg border border-white/10 hover:bg-white/5 text-sm text-gray-300 font-semibold transition"
            >
              Back to Dashboard
            </Link>
            
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold text-sm hover:opacity-90 transition shadow-lg shadow-purple-900/30 flex items-center gap-1.5"
            >
              <Save size={16} /> Save Configurations
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
