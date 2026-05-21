'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    workspaceName: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock auth - in production use NextAuth
    localStorage.setItem('user', JSON.stringify({
      id: '1',
      email: formData.email,
      name: formData.name || 'Developer Sanjay',
      role: 'owner',
    }));
    window.location.href = '/workspace';
  };

  const handleOauthLogin = (provider: 'google' | 'github') => {
    localStorage.setItem('user', JSON.stringify({
      id: `oauth_${provider}`,
      email: `${provider}@devfusion.com`,
      name: provider === 'google' ? 'Google Developer' : 'GitHub Contributor',
      role: 'member',
    }));
    window.location.href = '/workspace';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            DevCollab AI
          </h1>
          <p className="text-gray-300">Build amazing projects together</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-white/10">
          {/* Toggle */}
          <div className="flex gap-2 mb-8 bg-white/5 p-1 rounded-lg">
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 rounded-md transition font-semibold ${
                mode === 'signup'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Sign Up
            </button>
            <button
              onClick={() => setMode('signin')}
              className={`flex-1 py-2 rounded-md transition font-semibold ${
                mode === 'signin'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Workspace Name</label>
                  <input
                    type="text"
                    required
                    value={formData.workspaceName}
                    onChange={(e) => setFormData({ ...formData, workspaceName: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                    placeholder="My Team"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition mt-6"
            >
              {mode === 'signup' ? 'Create Workspace' : 'Sign In'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d]">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleOauthLogin('google')}
              className="py-2 px-4 rounded-lg glass border border-white/20 text-white hover:bg-white/10 transition font-medium cursor-pointer"
            >
              Google
            </button>
            <button
              onClick={() => handleOauthLogin('github')}
              className="py-2 px-4 rounded-lg glass border border-white/20 text-white hover:bg-white/10 transition font-medium cursor-pointer"
            >
              GitHub
            </button>
          </div>
        </div>

        <p className="text-center text-gray-400 mt-6">
          {mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
          <button
            onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
            className="text-purple-400 hover:text-purple-300 font-semibold"
          >
            {mode === 'signup' ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}
