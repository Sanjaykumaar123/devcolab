'use client';

import { useState, useEffect } from 'react';
import { Menu, Settings, Bell, Search, Plus, CreditCard, Check, Sparkles, UserPlus, Copy, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/lib/store';

export default function WorkspaceDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [newProjectName, setNewProjectName] = useState('');
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);

  // Stripe Sandbox state
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Zustand Store
  const {
    user,
    projects,
    tasks,
    currentWorkspace,
    createProject,
    inviteMember,
    plan,
    upgradeToPro,
    notifications,
    setUser
  } = useStore();

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    const project = createProject(newProjectName);
    if (project) {
      setNewProjectName('');
      setShowProjectModal(false);
    }
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    inviteMember(inviteEmail);
    setInviteEmail('');
    setShowInviteModal(false);
    alert(`Success: Invitation link generated for ${inviteEmail}!`);
  };

  const copyInviteLink = () => {
    const inviteLink = `${window.location.origin}/auth?invite=${currentWorkspace?.id || 'w1'}`;
    navigator.clipboard.writeText(inviteLink);
    setInviteCopied(true);
    setTimeout(() => setInviteCopied(false), 2000);
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentLoading(true);
    // Simulate gateway delay
    setTimeout(() => {
      upgradeToPro();
      setPaymentLoading(false);
      setShowCheckoutModal(false);
      alert('Congratulations! Your workspace has been successfully upgraded to Pro.');
    }, 2000);
  };

  // Compute stats dynamically
  const activeProjectsCount = projects.length;
  const tasksDueCount = tasks.filter(t => t.status !== 'done').length;
  const teamMembersCount = currentWorkspace ? currentWorkspace.members.length : 1;
  
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/workspace' },
    { icon: '📁', label: 'Projects', href: '/workspace/projects' },
    { icon: '🧠', label: 'AI Insights', href: '/workspace/ai' },
    { icon: '📝', label: 'Snippets', href: '/workspace/snippets' },
    { icon: '📚', label: 'Wiki', href: '/workspace/wiki' },
    { icon: '🔔', label: 'Notifications', href: '/workspace/notifications' },
    { icon: '⚙️', label: 'Settings', href: '/workspace/settings' },
  ];

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] flex items-center justify-center text-white font-semibold">
        Loading workspace session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] flex text-white">
      
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } glass border-r border-white/10 transition-all duration-300 flex flex-col fixed h-full z-40`}
      >
        <div className="p-4 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="DevCollab Logo" className="w-8 h-8 rounded-lg border border-purple-500/20 object-cover" />
              <div className="flex flex-col">
                <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent leading-none">
                  DevCollab
                </h1>
                <span className="text-[9px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                  {currentWorkspace?.name || 'Workspace'}
                </span>
              </div>
            </div>
          ) : (
            <img src="/logo.png" alt="DevCollab Logo" className="w-8 h-8 rounded-lg border border-purple-500/20 object-cover" />
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-white/10 rounded-lg transition"
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {sidebarItems.map((item, i) => (
            <Link
              key={i}
              href={item.href}
              className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-white/10 transition group"
            >
              <div className="relative">
                <span className="text-xl">{item.icon}</span>
                {item.label === 'Notifications' && unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                )}
              </div>
              {sidebarOpen && (
                <span className="text-gray-300 group-hover:text-white transition">{item.label}</span>
              )}
            </Link>
          ))}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300 transition group text-left mt-8"
          >
            <span className="text-xl"><LogOut size={18} /></span>
            {sidebarOpen && <span className="text-sm font-semibold">Logout</span>}
          </button>
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-white/10 space-y-2">
            <button
              onClick={() => setShowProjectModal(true)}
              className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition text-sm"
            >
              Create Project
            </button>
            <button
              onClick={() => setShowInviteModal(true)}
              className="w-full py-2 px-4 rounded-lg border border-white/20 hover:bg-white/5 text-gray-300 font-semibold transition text-sm flex items-center justify-center gap-1.5"
            >
              <UserPlus size={14} /> Invite Member
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={`${sidebarOpen ? 'ml-64' : 'ml-20'} flex-1 transition-all duration-300 min-h-screen flex flex-col`}>
        {/* Top Navbar */}
        <nav className="glass border-b border-white/10 sticky top-0 z-30 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search projects, tasks, wikis..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
              />
            </div>
            {plan === 'free' ? (
              <button
                onClick={() => setShowCheckoutModal(true)}
                className="px-3 py-1.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 font-bold text-xs rounded-full flex items-center gap-1 hover:opacity-90 transition animate-pulse"
              >
                <Sparkles size={12} /> Go Pro (Sandbox)
              </button>
            ) : (
              <span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-xs rounded-full flex items-center gap-1 border border-cyan-400/20">
                PRO ACTIVE
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Link href="/workspace/notifications" className="p-2 hover:bg-white/10 rounded-lg transition relative">
              <Bell size={20} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#0f0f23]"></span>
              )}
            </Link>
            <Link href="/workspace/settings" className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-cyan-600 flex items-center justify-center cursor-pointer border border-white/20">
              <span className="text-white font-bold">{user.name?.[0]?.toUpperCase()}</span>
            </Link>
          </div>
        </nav>

        {/* Dashboard Content */}
        <div className="p-8 flex-1">
          <div className="mb-8 flex justify-between items-end flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome, {user.name}</h1>
              <p className="text-gray-400">Manage developer sprints, review files, and brainstorm documentation with AI.</p>
            </div>
            
            {plan === 'free' && (
              <div className="bg-white/5 p-4 rounded-xl border border-white/10 max-w-sm">
                <h4 className="text-sm font-bold text-yellow-400 mb-1">Free Workspace Limits</h4>
                <p className="text-xs text-gray-300">
                  You are using <strong>{activeProjectsCount}/3 projects</strong> and <strong>{teamMembersCount}/5 members</strong>. Upgrading unlocks unlimited assets and premium AI insights.
                </p>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="glass rounded-xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition">
              <div className="text-gray-400 text-sm mb-2">Active Projects</div>
              <div className="text-3xl font-bold">{activeProjectsCount}</div>
              <div className="text-purple-400 text-xs mt-2">{plan === 'free' ? '3 maximum limit' : 'Unlimited active'}</div>
            </div>
            <div className="glass rounded-xl p-6 border border-cyan-500/20 hover:border-cyan-500/40 transition">
              <div className="text-gray-400 text-sm mb-2">Sprint Tasks Remaining</div>
              <div className="text-3xl font-bold">{tasksDueCount}</div>
              <div className="text-cyan-400 text-xs mt-2">Needs developer review</div>
            </div>
            <div className="glass rounded-xl p-6 border border-pink-500/20 hover:border-pink-500/40 transition">
              <div className="text-gray-400 text-sm mb-2">Workspace Members</div>
              <div className="text-3xl font-bold">{teamMembersCount}</div>
              <div className="text-pink-400 text-xs mt-2">{plan === 'free' ? '5 member limit' : 'Unlimited collaborators'}</div>
            </div>
            <div className="glass rounded-xl p-6 border border-green-500/20 hover:border-green-500/40 transition">
              <div className="text-gray-400 text-sm mb-2">Task Completion Rate</div>
              <div className="text-3xl font-bold">{completionRate}%</div>
              <div className="text-green-400 text-xs mt-2">{completedTasks} out of {totalTasks} tasks complete</div>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                📁 Workspace Projects
              </h2>
              <button
                onClick={() => setShowProjectModal(true)}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2"
              >
                <Plus size={18} />
                New Project
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => {
                const projectTasks = tasks.filter(t => t.projectId === project.id);
                const projCompleted = projectTasks.filter(t => t.status === 'done').length;
                const projTotal = projectTasks.length;
                const progressPercent = projTotal > 0 ? Math.round((projCompleted / projTotal) * 100) : 0;

                return (
                  <Link
                    key={project.id}
                    href={`/workspace/projects/${project.id}`}
                    className="glass rounded-xl p-6 border border-purple-500/20 hover:border-purple-500/40 hover:bg-white/5 transition group cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-bold group-hover:text-cyan-400 transition">{project.name}</h3>
                        <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${
                          project.status === 'completed' 
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                            : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mb-6">
                        {projectTasks.length} tasks allocated • {projCompleted} completed
                      </p>
                    </div>
                    <div>
                      <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                        <div
                          className="bg-gradient-to-r from-purple-600 to-cyan-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-400">
                        <span>Sprint Completion</span>
                        <span className="font-semibold text-white">{progressPercent}%</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
              
              {projects.length === 0 && (
                <div className="col-span-full py-12 text-center border border-dashed border-white/10 rounded-xl">
                  <p className="text-gray-400 text-sm mb-4">No active projects found. Let's build something new!</p>
                  <button
                    onClick={() => setShowProjectModal(true)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-xs transition"
                  >
                    Create First Project
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick AI Assist Panel */}
          <div className="glass rounded-xl p-8 border border-cyan-500/20 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">🧠</span>
                <h2 className="text-2xl font-bold">AI Command Center</h2>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                Quickly orchestrate your engineering workflow. Ask the AI assistant to automatically extract standing blockers, structure weekly standup logs, or design complex cloud deployment architectures.
              </p>
            </div>
            <Link
              href="/workspace/ai"
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition shadow-lg text-sm whitespace-nowrap"
            >
              Open AI Command Center
            </Link>
          </div>
        </div>
      </main>

      {/* CREATE PROJECT MODAL */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-4">Create Workspace Project</h3>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next.js Landing Site"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white"
                />
              </div>
              
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg text-sm font-semibold hover:opacity-95 transition"
                >
                  Initialize Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVITE MEMBER MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-2">Invite Workspace Collaborators</h3>
            <p className="text-xs text-gray-400 mb-6">
              Invite other student developers to join this workspace. They will automatically get permissions based on the role structure.
            </p>

            <form onSubmit={handleSendInvite} className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Collaborator Email</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="teammate@university.edu"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="flex-1 px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-600 rounded-lg text-sm font-semibold hover:bg-purple-500 transition"
                  >
                    Send Invitation
                  </button>
                </div>
              </div>
            </form>

            <div className="border-t border-white/10 pt-4">
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Or share direct referral url</label>
              <div className="flex items-center gap-2 bg-white/5 p-2.5 rounded-lg border border-white/5">
                <input
                  type="text"
                  readOnly
                  value={`${typeof window !== 'undefined' ? window.location.origin : ''}/auth?invite=${currentWorkspace?.id || 'w1'}`}
                  className="flex-1 bg-transparent border-none text-xs text-gray-400 font-mono focus:outline-none select-all"
                />
                <button
                  onClick={copyInviteLink}
                  className="p-2 hover:bg-white/10 rounded text-cyan-400 hover:text-cyan-300 transition"
                  title="Copy invite URL to clipboard"
                >
                  {inviteCopied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-6">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5 transition"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STRIPE SANDBOX CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-yellow-500/30 rounded-2xl w-full max-w-md p-6 relative">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-yellow-500/20 rounded text-yellow-400">
                <CreditCard size={20} />
              </div>
              <h3 className="text-xl font-bold">Stripe Sandbox Checkout</h3>
            </div>
            <p className="text-xs text-gray-400 mb-6">
              Upgrade to the **PRO Plan** ($15/month). This is a safe checkout environment.
            </p>

            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Credit Card Number</label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => {
                    const formatted = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                    setCardNumber(formatted);
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Expiry Date</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">CVC Code</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    placeholder="•••"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white font-mono text-sm text-center"
                  />
                </div>
              </div>

              <div className="bg-white/5 p-4 rounded-lg text-xs space-y-2 border border-white/5">
                <div className="flex justify-between">
                  <span className="text-gray-400">DevCollab PRO Plan</span>
                  <span className="font-bold">$15.00 / mo</span>
                </div>
                <div className="flex justify-between text-[11px] text-green-400 font-semibold pt-1 border-t border-white/10">
                  <span>Sandbox Mock Charge</span>
                  <span>$0.00</span>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold rounded-lg text-sm hover:opacity-95 transition flex items-center justify-center gap-2 min-w-[120px] disabled:opacity-50"
                >
                  {paymentLoading ? 'Authorizing...' : 'Charge Sandbox'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
