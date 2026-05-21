'use client';

import Link from 'next/link';
import { ArrowRight, Zap, Brain, Users, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#0f0f23] via-[#1a0a3d] to-[#0f0f23]">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            DevCollab AI
          </div>
          <div className="flex gap-4">
            <Link
              href="/auth"
              className="px-6 py-2 rounded-lg text-white hover:bg-white/10 transition"
            >
              Sign In
            </Link>
            <Link
              href="/auth"
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white hover:opacity-90 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-6xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-fadeIn">
              Manage Projects.
            </span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-fadeIn" style={{ animationDelay: '0.1s' }}>
              Collaborate in Real-Time.
            </span>
            <br />
            <span className="text-white animate-fadeIn" style={{ animationDelay: '0.2s' }}>
              Let AI Handle the Chaos.
            </span>
          </h1>

          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            GitHub + Notion + Jira + Cursor AI + Slack for student developer teams. An AI Operating System that thinks like your technical lead.
          </p>

          <div className="flex gap-4 justify-center flex-wrap animate-fadeIn" style={{ animationDelay: '0.4s' }}>
            <Link
              href="/workspace"
              className="px-8 py-4 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2 group"
            >
              Create Workspace <ArrowRight className="group-hover:translate-x-1 transition" size={20} />
            </Link>
            <button className="px-8 py-4 rounded-lg glass text-white font-semibold hover:bg-white/10 transition flex items-center gap-2">
              <Sparkles size={20} />
              Watch Demo
            </button>
          </div>

          {/* Hero Image / Dashboard Preview */}
          <div className="mt-20 rounded-2xl overflow-hidden glass p-1">
            <div className="bg-gradient-to-b from-purple-900/40 to-transparent rounded-xl p-8 h-96 flex items-center justify-center relative">
              <div className="absolute inset-0 opacity-10">
                <div className="grid grid-cols-4 gap-4 p-8">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="h-20 bg-white/10 rounded-lg"></div>
                  ))}
                </div>
              </div>
              <div className="text-center relative z-10">
                <Brain className="mx-auto mb-4 text-cyan-400 animate-pulse" size={48} />
                <p className="text-gray-300">AI-Powered Dashboard Preview</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              AI Capabilities
            </span>
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="glass rounded-xl p-6 hover:bg-white/10 transition border border-purple-500/20 hover:border-purple-500/40 group cursor-pointer"
              >
                <div className="text-3xl mb-4 group-hover:scale-110 transition">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2 text-white">{feature.title}</h3>
                <p className="text-gray-300 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Team?</h2>
          <p className="text-gray-300 mb-8">Join student developers building the future of project management.</p>
          <Link
            href="/auth"
            className="inline-block px-10 py-4 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition"
          >
            Create Your Workspace Today
          </Link>
        </div>
      </section>
    </div>
  );
}

const features = [
  {
    icon: '🧠',
    title: 'AI Sprint Planner',
    description: 'Automatically break down features into tasks with dependencies and timelines.',
  },
  {
    icon: '⚠️',
    title: 'Blocker Detector',
    description: 'AI identifies stuck tasks and predicts project delays before they happen.',
  },
  {
    icon: '🎯',
    title: 'Standup Generator',
    description: 'Convert work descriptions into structured standup notes automatically.',
  },
  {
    icon: '🔍',
    title: 'Code Reviewer',
    description: 'Paste code and get instant feedback on bugs, performance, and security.',
  },
  {
    icon: '😴',
    title: 'Burnout Detector',
    description: 'Monitor team health and detect stress patterns before burnout happens.',
  },
  {
    icon: '🏗️',
    title: 'Architecture Generator',
    description: 'Describe an idea and get a complete system architecture and tech stack.',
  },
];
